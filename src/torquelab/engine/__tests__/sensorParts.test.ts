import { describe, expect, it } from 'vitest';
import {
  PART_IDS,
  PART_MODELS,
  egrAir,
  mafFlow,
  mafVoltage,
  mean,
  ntcTemperature,
  ntcVoltage,
  ohmsBetween,
  readPart,
  solveDc,
  startState,
  type PartFaultId,
  type PartId,
  type PartState,
} from '@/torquelab/engine/sensors';
import { R, V } from '@/torquelab/engine/sensors/circuit';
import { PART_SPECS } from '@/torquelab/data/sensors/parts';

const FAULTS: (PartFaultId | null)[] = [null, 'open', 'short-ground', 'short-supply', 'resistance', 'part'];
const at = (id: PartId, p: Omit<Partial<PartState>, 'x'> & { x?: Record<string, number> } = {}) => {
  const m = PART_MODELS[id];
  const s = startState(m);
  return m.simulate({ ...s, ...p, x: { ...s.x, ...p.x } });
};

/** One way to solve each step of each "Check yourself" task */
const SOLUTIONS: Record<PartId, Parameters<typeof at>[1][]> = {
  ect: [{ x: { temp: 80 } }, { fault: 'open', x: { temp: 80 } }, { fault: 'short-ground', x: { temp: 80 } }],
  map: [{ fault: 'resistance' }, { fault: 'resistance', key: 'on' }, { key: 'on' }],
  maf: [{ x: { rpm: 800, pulse: 130 } }, { fault: 'part' }],
  rail: [{ x: { pressure: 1000 } }, { fault: 'part', key: 'on' }],
  app: [{ fault: 'part', x: { pedal: 20 } }, { fault: 'part', x: { pedal: 40 } }, { fault: 'part', x: { pedal: 60 } }],
  wheel: [{ x: { speed: 90 } }, { x: { speed: 90, slip: 40 } }, { x: { speed: 90, slip: 100 } }],
  o2: [{ x: { lambda: 0.92 } }, { x: { lambda: 0.92, temp: 200 } }, { fault: 'part', x: { lambda: 0.95 } }],
  injector: [{ x: { duration: 1.45, pressure: 700 } }, { x: { duration: 0.8, pressure: 1700 } }],
  egr: [{ x: { command: 0 } }, { x: { command: 70 } }, { fault: 'part', x: { command: 80 } }],
  vgt: [{ x: { rpm: 1500, command: 66 } }, { x: { rpm: 3500, command: 66 } }, { x: { rpm: 3500, command: 33 } }],
  metering: [{ x: { rpm: 1000, duty: 35 } }, { x: { rpm: 3000, duty: 30 } }, { fault: 'open' }],
};

describe('circuit solver', () => {
  it('splits a voltage and measures resistance', () => {
    const els = [V('a', '0', 5, 1e-6), R('a', 'b', 2200), R('b', '0', 330)];
    expect(solveDc(els).b).toBeCloseTo((5 * 330) / 2530, 3);
    expect(ohmsBetween([R('a', 'b', 100), R('a', 'b', 100)], 'a', 'b')).toBeCloseTo(50, 3);
    expect(ohmsBetween([R('a', '0', 100), R('b', '0', 1e9)], 'a', 'b')).toBe(Infinity);
  });
});

describe('sensor and actuator models', () => {
  it('reads each healthy sensor back to the value the student set', () => {
    expect(ntcTemperature(ntcVoltage(37))).toBeCloseTo(37, 6);
    expect(mafFlow(mafVoltage(20))).toBeCloseTo(20, 6);
    expect(at('ect', { x: { temp: 20 } }).value).toBeCloseTo(20, 0);
    expect(at('map', { x: { pressure: 250 } }).value! / 250).toBeCloseTo(1, 1);
    expect(at('map', { key: 'on', x: { pressure: 250 } }).value! / 100).toBeCloseTo(1, 1);
    expect(Math.abs(at('rail', { x: { pressure: 1800 } }).value! - 1800)).toBeLessThan(10);
    expect(at('app', { x: { pedal: 80 } }).value! / 80).toBeCloseTo(1, 1);
    expect(at('wheel', { x: { speed: 90 } }).value).toBeCloseTo(90, 3);
  });

  it('matches the voltages in the brief at the ECU', () => {
    expect(at('ect', { x: { temp: 80 } }).volts.e1[0]).toBeCloseTo(0.65, 2);
    expect(at('map', { x: { pressure: 100 } }).volts.e3[0]).toBeCloseTo(1.64, 1);
    expect(at('rail', { x: { pressure: 300 } }).volts.e3[0]).toBeCloseTo(1.1, 1);
    expect(at('maf', { x: { rpm: 800, pulse: 0 } }).value).toBeCloseTo(13.4, 0);
    const amps = at('wheel').volts.e2.map((v) => v / 115);
    expect(Math.min(...amps) * 1000).toBeCloseTo(7, 1);
    expect(Math.max(...amps) * 1000).toBeCloseTo(14, 1);
  });

  it('shifts the signal up when the sensor ground has resistance', () => {
    for (const id of ['ect', 'map', 'rail', 'maf'] as const) {
      const lane = (f: PartFaultId | null) => mean(at(id, { fault: f, x: id === 'ect' ? { temp: 80 } : {} }).lanes[0].table);
      expect(lane('resistance')).toBeGreaterThan(lane(null) + 0.1);
    }
  });

  it('keeps pedal track 2 at half of track 1 and catches the worn spot only where it is', () => {
    for (const pedal of [0, 35, 70, 100]) {
      const c = at('app', { x: { pedal } });
      expect(c.volts.e6[0] / c.volts.e3[0]).toBeCloseTo(0.5, 2);
    }
    expect(at('app', { fault: 'part', x: { pedal: 20 } }).healthy).toBe(true);
    expect(at('app', { fault: 'part', x: { pedal: 40 } }).healthy).toBe(false);
  });

  it('tells a locked wheel from a broken wire', () => {
    expect(at('wheel', { x: { slip: 100 } })).toMatchObject({ status: 'locked', healthy: true, code: null });
    expect(at('wheel', { fault: 'open' })).toMatchObject({ code: 'C0035', healthy: false });
  });

  it('gives no oxygen signal when cold and a false lean reading with an exhaust leak', () => {
    expect(at('o2', { x: { lambda: 0.9, temp: 200 } }).status).toBe('cold');
    expect(at('o2', { x: { lambda: 0.9, temp: 600 } }).value).toBeGreaterThan(0.8);
    expect(at('o2', { x: { lambda: 1.1, temp: 600 } }).value).toBeLessThan(0.1);
    expect(at('o2', { fault: 'part', x: { lambda: 0.9, temp: 600 } }).status).toBe('lean');
  });

  it('drives the injector with a boosted peak, a lower hold, a pilot and a main injection', () => {
    const c = at('injector', { x: { duration: 1, pressure: 1000 } });
    const amps = c.motion.amps;
    expect(Math.max(...amps)).toBeGreaterThan(19);
    expect(Math.max(...amps)).toBeLessThan(22);
    const hold = mean(amps.slice(1250, 1450));
    expect(hold).toBeGreaterThan(10.5);
    expect(hold).toBeLessThan(13.5);
    expect(Math.min(...c.lanes[1].table)).toBeLessThan(-50); // kick at switch-off
    let openings = 0;
    c.motion.lift.forEach((v, i, t) => { if (i && v > 0.1 && t[i - 1] <= 0.1) openings++; });
    expect(openings).toBe(2);
    expect(at('injector', { x: { pressure: 1800 } }).phys.quantity).toBeGreaterThan(at('injector', { x: { pressure: 600 } }).phys.quantity);
  });

  it('shows the armature landing as a kink in the injector current', () => {
    const free = at('injector').motion.amps;
    const stuck = at('injector', { fault: 'part' }).motion.amps;
    // While the armature moves it opposes the current, so the current falls faster after the peak.
    const from = Math.round(0.002 / 2e-6) + 40;
    expect(mean(free.slice(from, from + 25))).toBeLessThan(mean(stuck.slice(from, from + 25)));
  });

  it('compares command and result on the actuators', () => {
    expect(at('egr', { x: { command: 60 } }).phys.position).toBeCloseTo(0.6, 1);
    expect(at('egr', { x: { command: 60 } }).phys.air).toBeLessThan(egrAir(0));
    expect(at('egr', { fault: 'part', x: { command: 60 } }).code).toBe('P0401');
    expect(at('vgt', { fault: 'part' }).code).toBe('P0299');
    expect(at('metering', { fault: 'open' }).phys.pressure).toBeGreaterThan(at('metering').phys.pressure); // normally open
    expect(at('metering', { fault: 'part' }).code).toBe('P0087');
  });
});

describe.each(PART_IDS)('%s page', (id) => {
  const model = PART_MODELS[id];
  const spec = PART_SPECS[id];

  it('has text for everything the model can report, and only lists codes it explains', () => {
    const listed = spec.codes.map((c) => c.code);
    for (const fault of FAULTS)
      for (const key of ['off', 'on', 'running'] as const)
        for (const share of [0, 0.4, 1]) {
          const x = Object.fromEntries(model.controls.map((c) => [c.id, c.min + (c.max - c.min) * share]));
          const c = model.simulate({ x, key, connected: true, fault });
          expect(spec.status[c.status], `${c.status}`).toBeDefined();
          if (c.code) expect(listed).toContain(c.code);
          c.readouts.forEach((r) => expect(spec.readouts[r.id], r.id).toBeDefined());
          c.lanes.forEach((l) => expect(spec.lanes[l.id], l.id).toBeDefined());
          Object.values(c.volts).forEach((t) => expect(t.every(Number.isFinite)).toBe(true));
        }
    model.controls.forEach((c) => expect(spec.controls[c.id]).toBeDefined());
    expect(spec.pins).toHaveLength(model.pins.length);
    expect(spec.challenge.steps).toHaveLength(model.challenge.length);
  });

  it('puts the live dot on the curve when healthy', () => {
    const c = at(id);
    const y = model.curve.y(c.state.x[model.curve.x], c.state);
    expect(Math.abs(model.curve.dot(c) - y) / Math.max(Math.abs(y), 0.01)).toBeLessThan(0.03);
  });

  it('has a challenge that is solvable step by step but not solved on opening', () => {
    expect(model.challenge[0](at(id))).toBe(false);
    const done = SOLUTIONS[id].map((s, i) => model.challenge[i](at(id, s)));
    expect(done).toEqual(model.challenge.map(() => true));
  });

  const failing = (fault: PartFaultId | null) =>
    spec.steps.flatMap((t) => {
      if (!t.setup || !t.good) return [];
      const { key, connected, mode, red, black, x } = t.setup;
      const c = at(id, { key, connected, fault, x });
      const r = readPart(model, c, mode, red, black);
      return r.value !== null && r.note !== 'no-path' && r.value >= t.good[0] && r.value <= t.good[1] ? [] : [`${t.title}: ${r.value}`];
    });

  it('passes every guided test when healthy', () => expect(failing(null)).toEqual([]));

  it.each(['open', 'short-ground', 'short-supply', 'resistance'] as const)('finds "%s" with the guided tests', (f) => expect(failing(f)).not.toEqual([]));
});
