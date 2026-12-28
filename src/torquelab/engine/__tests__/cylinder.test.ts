import { describe, expect, it } from 'vitest';
import { cylinderVolumeM3, displacementCc, pistonTravelMm } from '../calculations/geometry';
import { cylinderCycle, engineConstants, initialState, loopWorkJ, sampleCycle, stepEngine, stepReference } from '../simulation';
import type { SimInputs } from '../simulation';
import { explainCycle } from '@/torquelab/data/simulator/cylinder';
import { dyno, engine, idle, model, run, stock, withMaps } from './helpers';

const c = engineConstants(engine);
const shifted = (deg: number) => {
  const cal = stock();
  const t = cal.maps.injectionTiming;
  return withMaps(cal, { injectionTiming: { ...t, values: t.values.map((r) => r.map((v) => v + deg)) } });
};
const at = (input: SimInputs, cal = stock()) => {
  const m = model(cal);
  const out = run(m, input, 6, idle(m)).out;
  return { out, cy: cylinderCycle(out, engine.geometry, c) };
};
const POINTS: SimInputs[] = [
  { ignition: true, pedal: 0, load: 'neutral', dynoRpm: 0 },
  dyno(1500, 0.3),
  dyno(2000),
  dyno(3000, 0.6),
  dyno(4000),
];

describe('crank geometry', () => {
  it('travels one stroke and sweeps one cylinder', () => {
    const g = engine.geometry;
    expect(pistonTravelMm(g.strokeMm, 0)).toBeCloseTo(0, 9);
    expect(pistonTravelMm(g.strokeMm, 180)).toBeCloseTo(g.strokeMm, 9);
    const swept = (cylinderVolumeM3(g, 180) - cylinderVolumeM3(g, 0)) * 1e6;
    expect(swept).toBeCloseTo(displacementCc(g) / g.cylinders, 6);
    expect(cylinderVolumeM3(g, 180) / cylinderVolumeM3(g, 0)).toBeCloseTo(g.compressionRatio, 9);
  });
});

describe('cylinder pressure agrees with the simulator', () => {
  it.each(POINTS)('p–V loop area gives the simulated torque ($load, pedal $pedal, $dynoRpm rpm)', (input) => {
    for (const shift of [-8, 0, 8]) {
      const { out, cy } = at(input, shifted(shift));
      const torque = (loopWorkJ(cy) * c.cylinders) / (4 * Math.PI);
      expect(Math.abs(torque - out.indicatedTorqueNm) / out.indicatedTorqueNm).toBeLessThan(0.01);
    }
  });

  it('needs a believable share of the fuel energy to do it', () => {
    for (const input of POINTS)
      for (const shift of [-8, 0, 8]) {
        const { cy } = at(input, shifted(shift));
        expect(cy.heatShare).toBeGreaterThan(0.55);
        expect(cy.heatShare).toBeLessThan(0.9);
      }
  });

  it('stock full load peaks at a realistic pressure shortly after TDC', () => {
    const { cy } = at(dyno(2000));
    expect(cy.peakBar).toBeGreaterThan(130);
    expect(cy.peakBar).toBeLessThan(180);
    expect(cy.peakDeg).toBeGreaterThanOrEqual(8);
    expect(cy.peakDeg).toBeLessThanOrEqual(18);
  });
});

describe('what each calibration change does to the curve', () => {
  it('advancing raises and brings forward the peak; retarding lowers it', () => {
    const [late, base, early] = [-6, 0, 6].map((d) => at(dyno(2000), shifted(d)).cy);
    expect(early.peakBar).toBeGreaterThan(base.peakBar + 10);
    expect(early.peakDeg).toBeLessThan(base.peakDeg);
    expect(late.peakBar).toBeLessThan(base.peakBar - 10);
    expect(late.ca50Deg).toBeGreaterThan(base.ca50Deg);
  });

  it('follows the order injection → burn → half burned', () => {
    for (const input of POINTS) {
      const { cy } = at(input);
      expect(cy.soiDeg).toBeLessThan(cy.socDeg);
      expect(cy.socDeg).toBeLessThan(cy.ca50Deg);
      expect(cy.eoiDeg).toBeGreaterThan(cy.soiDeg);
    }
  });

  it('with no fuel the curve is pure compression and does no work', () => {
    const m = model();
    const { state } = run(m, dyno(3000, 0.5), 3, idle(m));
    const { out } = run(m, dyno(3000, 0), 1, state);
    expect(out.fuelMg).toBeLessThan(0.05);
    const cy = cylinderCycle(out, engine.geometry, c);
    expect(cy.firing).toBe(false);
    expect(cy.bar).toEqual(cy.motoredBar);
    expect(Math.abs(loopWorkJ(cy))).toBeLessThan(1);
  });

  it('is finite everywhere, even with the engine stopped', () => {
    const { out } = stepEngine(model(), initialState({ warm: true }), { ignition: false, pedal: 0, load: 'neutral', dynoRpm: 0 }, 0);
    const cy = cylinderCycle(out, engine.geometry, c);
    for (const v of [...cy.bar, ...cy.tempK, ...cy.heatRate, cy.peakBar, cy.eoiDeg, cy.ca50Deg]) expect(Number.isFinite(v)).toBe(true);
  });

  it('samples between whole degrees and clamps at the ends', () => {
    const { cy } = at(dyno(2000));
    expect(sampleCycle(cy.deg, 12.5)).toBeCloseTo(12.5, 9);
    expect(sampleCycle(cy.deg, 999)).toBe(180);
    expect(sampleCycle(cy.deg, -999)).toBe(-180);
  });
});

describe('stock reference running alongside', () => {
  it('matches the engine exactly when the calibrations are the same', () => {
    const m = model();
    let s = idle(m);
    let ref = { ...s };
    for (let i = 0; i < 300; i++) {
      const input = dyno(2200, 0.7);
      const r = stepReference(m, ref, s, input, 0.01);
      const a = stepEngine(m, s, input, 0.01);
      expect(r.out.torqueNm).toBeCloseTo(a.out.torqueNm, 6);
      ref = r.state;
      s = a.state;
    }
  });

  it('runs at the tuned engine’s speed but builds its own boost', () => {
    const cal = stock();
    const b = cal.maps.boostTarget;
    const tuned = model(withMaps(cal, { boostTarget: { ...b, values: b.values.map((r) => r.map((v) => v * 0.6)) } }));
    let s = idle(tuned);
    let ref = { ...s };
    let last = null as unknown as ReturnType<typeof stepReference>;
    for (let i = 0; i < 600; i++) {
      last = stepReference(model(cal), ref, s, dyno(2500), 0.01);
      ref = last.state;
      s = stepEngine(tuned, s, dyno(2500), 0.01).state;
    }
    expect(Math.abs(last.out.rpm - s.rpm)).toBeLessThan(10);
    expect(ref.boostBar).toBeGreaterThan(s.boostBar + 0.2);
  });
});

describe('plain-language reading of the curve', () => {
  const read = (shift: number) => {
    const { out, cy } = at(dyno(2000), shifted(shift));
    return explainCycle(out, cy).id;
  };
  it('recognises good, early and late timing', () => {
    expect(read(0)).toBe('good');
    expect(read(7)).toBe('early');
    expect(read(-6)).toBe('late');
  });
});
