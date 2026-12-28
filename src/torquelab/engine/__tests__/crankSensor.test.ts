import { describe, expect, it } from 'vitest';
import {
  CRANK,
  SAMPLES,
  coilPeakV,
  compileCrank,
  detectPulses,
  probeTable,
  readMeter,
  swing,
  visualSlowdown,
  type CrankFault,
  type CrankState,
  type CrankType,
  type MeterMode,
  type NodeId,
} from '../sensors';

const base: CrankState = { type: 'hall', rpm: 800, gapMm: 1, key: 'running', connected: true, fault: null };
const make = (p: Partial<CrankState>) => compileCrank({ ...base, ...p });
const meter = (p: Partial<CrankState>, mode: MeterMode, red: NodeId, black: NodeId, deg = 0) => readMeter(make(p), mode, red, black, deg);
const TYPES: CrankType[] = ['inductive', 'hall'];

describe('healthy crank sensor', () => {
  it.each(TYPES)('%s: 58 pulses a turn and the right speed from cranking to redline', (type) => {
    for (const rpm of [150, 800, 2500, 6000]) {
      const d = make({ type, rpm }).decoded;
      expect(d.status).toBe('synchronised');
      expect(d.pulses).toBe(58);
      expect(d.rpm).toBeCloseTo(rpm, 6);
    }
  });

  it('inductive voltage rises with speed and falls with gap', () => {
    const peak = (rpm: number, gapMm: number) => swing(make({ type: 'inductive', rpm, gapMm }).ecu).max;
    expect(peak(1600, 1) / peak(800, 1)).toBeCloseTo(2, 5);
    expect(peak(800, 2)).toBeLessThan(peak(800, 1) * 0.4);
    expect(coilPeakV(800, 1)).toBe(CRANK.refPeakV);
  });

  it('Hall voltage does not change with speed or with a gap in range', () => {
    const a = swing(make({ rpm: 200 }).ecu);
    for (const b of [swing(make({ rpm: 6000 }).ecu), swing(make({ gapMm: 1.8 }).ecu)]) {
      expect(b.max).toBeCloseTo(a.max, 6);
      expect(b.min).toBeCloseTo(a.min, 6);
    }
    expect(a.max).toBe(5);
    expect(a.min).toBeLessThan(0.1);
  });

  it('a wide gap loses the inductive signal at cranking speed but not at higher speed', () => {
    expect(make({ type: 'inductive', rpm: 200, gapMm: 2.4 }).decoded.status).toBe('no-signal');
    expect(make({ type: 'inductive', rpm: 2000, gapMm: 2.4 }).decoded.status).toBe('synchronised');
    // The Hall sensor either sees the tooth or it doesn't, whatever the speed.
    for (const rpm of [200, 2000]) {
      expect(make({ rpm, gapMm: 2.1 }).decoded.status).toBe('synchronised');
      expect(make({ rpm, gapMm: 2.8 }).decoded.status).toBe('no-signal');
    }
  });
});

describe('faults act through the circuit', () => {
  const status = (type: CrankType, fault: CrankFault) => make({ type, fault, rpm: 1500 }).decoded;
  it.each<[CrankType, CrankFault, string, string | null]>([
    ['hall', 'open-signal', 'no-signal', 'P0335'],
    ['hall', 'open-supply', 'no-signal', 'P0335'],
    ['hall', 'open-ground', 'no-signal', 'P0335'],
    ['hall', 'short-ground', 'no-signal', 'P0335'],
    ['hall', 'short-supply', 'no-signal', 'P0335'],
    ['hall', 'high-resistance-ground', 'no-signal', 'P0335'],
    ['hall', 'broken-tooth', 'irregular', 'P0336'],
    ['inductive', 'open-signal', 'no-signal', 'P0335'],
    ['inductive', 'open-ground', 'no-signal', 'P0335'],
    ['inductive', 'short-ground', 'no-signal', 'P0335'],
    ['inductive', 'short-supply', 'no-signal', 'P0335'],
    ['inductive', 'broken-tooth', 'irregular', 'P0336'],
    // 150 Ω in series with a 10 kΩ input hardly matters: there is no supply current to push the ground up.
    ['inductive', 'high-resistance-ground', 'synchronised', null],
  ])('%s with %s → %s', (type, fault, expected, code) => {
    const d = status(type, fault);
    expect(d.status).toBe(expected);
    expect(d.code).toBe(code);
    if (expected !== 'synchronised') expect(d.rpm).toBeNull();
  });

  it('a bad Hall ground lifts the low level by current × resistance', () => {
    const low = swing(make({ fault: 'high-resistance-ground' }).ecu).min;
    const total = CRANK.pullUpOhm + CRANK.onOhm;
    // Kirchhoff at the sensor ground: Vg / Rg = I_sensor + (5 − Vg) / R_total
    const vg = make({ fault: 'high-resistance-ground' }).nodes.h3.v[0];
    expect(vg / CRANK.badGroundOhm).toBeCloseTo(CRANK.sensorA + (5 - vg) / total, 6);
    expect(low).toBeGreaterThan(CRANK.logicLowV);
  });

  it('an open signal wire leaves the sensor working at the connector', () => {
    const cy = make({ type: 'inductive', fault: 'open-signal' });
    expect(swing(cy.ecu).max).toBe(0);
    expect(swing(probeTable(cy, 'h1', 'h2')).max).toBeGreaterThan(4);
  });

  it('a broken tooth leaves one double-length space', () => {
    expect(detectPulses(make({ fault: 'broken-tooth' }).ecu, 'hall')).toHaveLength(57);
  });
});

describe('virtual meter', () => {
  it('Hall supply: key off, key on, running, unplugged', () => {
    expect(meter({ key: 'off' }, 'dcv', 'h1', 'h3').value).toBeCloseTo(0, 6);
    for (const p of [{ key: 'on' }, { key: 'running' }, { key: 'on', connected: false }] as Partial<CrankState>[])
      expect(meter(p, 'dcv', 'h1', 'h3').value).toBeCloseTo(5, 1);
    expect(meter({ key: 'on', fault: 'open-supply' }, 'dcv', 'h1', 'h3')).toEqual({ value: 0, note: 'no-path' });
    expect(meter({ key: 'on', connected: false, fault: 'open-ground' }, 'dcv', 'h1', 'h3')).toEqual({ value: 0, note: 'no-path' });
  });

  it('a bad ground only shows under load', () => {
    const f = { fault: 'high-resistance-ground' } as const;
    expect(meter({ ...f, key: 'on' }, 'dcv', 'h3', 'chassis').value).toBeGreaterThan(1.4);
    expect(meter({ ...f, key: 'on', connected: false }, 'dcv', 'h3', 'chassis').value).toBe(0);
    expect(meter({ key: 'on' }, 'dcv', 'h3', 'chassis').value).toBeLessThan(0.05);
  });

  it('Hall signal: 0 or 5 V standing still, average when running, pulse rate in Hz', () => {
    expect(meter({ key: 'on' }, 'dcv', 'h2', 'h3', 60).value).toBeLessThan(0.1); // tooth at the tip
    expect(meter({ key: 'on' }, 'dcv', 'h2', 'h3', 351).value).toBeCloseTo(5, 1); // in the gap
    const avg = meter({}, 'dcv', 'h2', 'h3').value!;
    expect(avg).toBeGreaterThan(2);
    expect(avg).toBeLessThan(3.2);
    expect(meter({}, 'hz', 'h2', 'h3').value).toBeCloseTo(773.3, 1);
  });

  it('inductive sensor makes its own AC voltage, even unplugged', () => {
    for (const connected of [true, false]) {
      expect(meter({ type: 'inductive', connected }, 'acv', 's1', 's2').value).toBeGreaterThan(1);
      expect(Math.abs(meter({ type: 'inductive', connected }, 'dcv', 's1', 's2').value!)).toBeLessThan(0.05);
    }
    expect(meter({ type: 'inductive', key: 'on' }, 'acv', 's1', 's2').value).toBe(0);
    expect(meter({ type: 'inductive', connected: false }, 'acv', 's1', 'chassis').note).toBe('no-path');
  });

  it('resistance: coil when isolated, refused when powered, meaningless on Hall', () => {
    const off = { key: 'off', connected: false } as const;
    expect(meter({ ...off, type: 'inductive' }, 'ohm', 's1', 's2')).toEqual({ value: 900, note: null });
    expect(meter({ ...off, type: 'inductive' }, 'ohm', 's1', 'chassis')).toEqual({ value: null, note: 'no-path' });
    const inCircuit = meter({ type: 'inductive', key: 'off' }, 'ohm', 'h1', 'h2');
    expect(inCircuit.value).toBeLessThan(900);
    expect(inCircuit.note).toBe('parallel');
    expect(meter({ type: 'inductive', connected: false }, 'ohm', 's1', 's2').note).toBe('powered');
    expect(meter(off, 'ohm', 's1', 's3')).toEqual({ value: null, note: 'hall-ohm' });
    expect(meter({ ...off, fault: 'high-resistance-ground' }, 'ohm', 'h3', 'chassis').value).toBe(150);
    expect(meter({ ...off, fault: 'open-ground' }, 'ohm', 'h3', 'chassis').value).toBeNull();
    expect(meter({ ...off, fault: 'short-ground' }, 'ohm', 'h2', 'chassis').value).toBeLessThan(1);
  });
});

describe('clock and safety', () => {
  it('turns faster on screen as speed rises, and says how much it is slowed', () => {
    let last = 0;
    for (const rpm of [100, 400, 800, 2000, 4000, 6000]) {
      const shown = (6 * rpm) / visualSlowdown(rpm);
      expect(shown).toBeGreaterThan(last);
      expect(shown).toBeLessThan(120);
      last = shown;
    }
  });

  it('never produces NaN in any state', () => {
    const faults: (CrankFault | null)[] = [null, 'open-signal', 'open-supply', 'open-ground', 'short-ground', 'short-supply', 'high-resistance-ground', 'broken-tooth'];
    for (const type of TYPES)
      for (const key of ['off', 'on', 'running'] as const)
        for (const connected of [true, false])
          for (const fault of faults) {
            const cy = make({ type, key, connected, fault });
            const all = [cy.ecu, ...Object.values(cy.nodes).map((x) => x.v)];
            expect(all.every((t) => t.length === SAMPLES && t.every(Number.isFinite))).toBe(true);
          }
  });
});
