/**
 * Virtual dyno: drivetrain mechanics, the inertia ramp test, correction to
 * reference air, measurement noise, run summaries and fair-comparison checks.
 */
import { describe, expect, it } from 'vitest';
import {
  DEFAULT_DRIVETRAIN,
  DEFAULT_DRUM,
  RAD_S_PER_RPM,
  atmosphericFactor,
  compareRuns,
  conditionDifferences,
  correctionFactor,
  coupledAcceleration,
  createNoise,
  defaultDynoConfig,
  engineFactor,
  engineTorqueFromDrum,
  figuresOf,
  mulberry32,
  reflectedInertia,
  runDyno,
  wheelTorqueSteady,
  type DynoConfig,
  type DynoPoint,
} from '../dyno';
import { initialState, stepEngine } from '../simulation/model';
import { engine, fill1D, model, scale2D, stock, withMaps } from './helpers';

const base = defaultDynoConfig(engine);
const cfg = (over: Partial<DynoConfig> = {}): DynoConfig => ({ ...base, ...over });
const s = stock();
const ramp = runDyno(engine, s, cfg({ testType: 'ramp' }));
const step = runDyno(engine, s, cfg({ testType: 'step' }));
const near = (pts: DynoPoint[], rpm: number) => pts.reduce((a, b) => (Math.abs(b.rpm - rpm) < Math.abs(a.rpm - rpm) ? b : a));

describe('drivetrain mechanics', () => {
  const d = DEFAULT_DRIVETRAIN;
  const drum = DEFAULT_DRUM;

  it('reflects drum and driveline inertia to the crankshaft by the square of the speed ratio', () => {
    const J = reflectedInertia(d, drum);
    const n = d.gearRatio * d.finalDrive;
    expect(J.driveline).toBeCloseTo(d.drivelineInertiaKgm2 / n ** 2, 10);
    expect(J.drum).toBeCloseTo(drum.inertiaKgm2 * (d.tyreRadiusM / (drum.radiusM * n)) ** 2, 10);
    expect(J.total).toBeCloseTo(J.engine + J.driveline + J.drum, 10);
  });

  it('back-calculation from the drum is the exact inverse of the coupled dynamics', () => {
    for (const [rpm, torque, limit] of [[1500, 200, null], [2500, 340, null], [3800, 260, 150 * RAD_S_PER_RPM], [4200, 5, null]] as const) {
      const fwd = coupledAcceleration(d, drum, rpm, torque, limit);
      const back = engineTorqueFromDrum(d, drum, rpm, fwd.drumTorqueNm, fwd.alpha);
      expect(back.engineTorqueNm).toBeCloseTo(torque, 6);
      expect(back.lossNm).toBeCloseTo(fwd.lossNm, 6);
    }
  });

  it('conserves energy: engine power = drum power + drivetrain loss + power into rotating parts', () => {
    const J = reflectedInertia(d, drum);
    const torque = 300;
    const f = coupledAcceleration(d, drum, 2500, torque);
    expect(torque).toBeCloseTo(f.drumTorqueNm + f.lossNm + J.vehicle * f.alpha, 6);
  });

  it('caps acceleration with the absorber, which then carries part of the drum torque', () => {
    const free = coupledAcceleration(d, drum, 2500, 300);
    const capped = coupledAcceleration(d, drum, 2500, 300, free.alpha / 2);
    expect(capped.alpha).toBeCloseTo(free.alpha / 2, 10);
    expect(capped.absorberNm).toBeGreaterThan(0);
    expect(free.absorberNm).toBe(0);
  });

  it('steady losses grow with load and speed; wheel torque is what is left', () => {
    const lo = wheelTorqueSteady(d, 2000, 100);
    const hi = wheelTorqueSteady(d, 2000, 300);
    const fast = wheelTorqueSteady(d, 4000, 300);
    expect(hi.lossNm).toBeGreaterThan(lo.lossNm);
    expect(fast.lossNm).toBeGreaterThan(hi.lossNm);
    expect(hi.wheelTorqueNm).toBeCloseTo(300 - hi.lossNm, 10);
  });
});

describe('external load mode', () => {
  it('leaves engine speed to the caller', () => {
    const m = model();
    const st = { ...initialState({ warm: true }), phase: 'running' as const, rpm: 2000 };
    const { state } = stepEngine(m, st, { ignition: true, pedal: 1, load: 'external', dynoRpm: 0 }, 0.01);
    expect(state.rpm).toBe(2000);
  });
});

describe('inertia ramp test', () => {
  const J = reflectedInertia(base.drivetrain, base.drum);

  it('calculates wheel power from drum inertia and acceleration (P = J·α·ω)', () => {
    for (const p of ramp.points) {
      const alpha = p.accelRpmS * RAD_S_PER_RPM;
      expect(p.wheel.torqueNm).toBeCloseTo(J.drum * alpha, 6);
      expect(p.wheel.powerKw).toBeCloseTo((J.drum * alpha * p.rpm * RAD_S_PER_RPM) / 1000, 3);
    }
    expect(ramp.basis).toEqual({ engine: 'estimated', wheel: 'measured' });
  });

  it('back-calculated engine power matches the engine’s true output when noise is off', () => {
    for (const p of ramp.points) expect(p.rawEngine.torqueNm).toBeCloseTo(p.actual.torqueNm, 6);
  });

  it('accelerates through the speed range and finishes', () => {
    expect(ramp.incomplete).toBe(false);
    expect(ramp.points[0].rpm).toBeGreaterThanOrEqual(base.startRpm);
    expect(ramp.points[ramp.points.length - 1].rpm).toBeGreaterThan(base.endRpm - base.binRpm);
    expect(ramp.points.every((p) => p.accelRpmS > 0)).toBe(true);
    expect(ramp.durationS).toBeGreaterThan(3);
  });

  it('is a real transient test, not the steady-state sweep: turbo lag shows at the start', () => {
    const r = near(ramp.points, 1500);
    const st = near(step.points, 1500);
    expect(r.boostBar).toBeLessThan(st.boostBar - 0.1);
    expect(r.actual.torqueNm).toBeLessThan(st.actual.torqueNm);
    expect(ramp.points.slice(0, 5).some((p) => p.limiter === 'turboLag' || p.limiter === 'smoke')).toBe(true);
  });

  it('shows lower wheel power than a step test: rotating parts absorb power while accelerating', () => {
    expect(ramp.points.every((p) => p.inertiaPowerKw > 0)).toBe(true);
    expect(ramp.summary.wheel.peakPowerKw).toBeLessThan(step.summary.wheel.peakPowerKw);
  });

  it('a heavier drum ramps more slowly, so less power goes into the vehicle’s rotating parts', () => {
    const heavy = runDyno(engine, s, cfg({ drum: { ...base.drum, inertiaKgm2: base.drum.inertiaKgm2 * 2 } }));
    expect(heavy.durationS).toBeGreaterThan(ramp.durationS * 1.6);
    const a = near(ramp.points, 3000);
    const b = near(heavy.points, 3000);
    expect(b.accelRpmS).toBeLessThan(a.accelRpmS * 0.65);
    expect(b.inertiaPowerKw).toBeLessThan(a.inertiaPowerKw);
    expect(b.wheel.powerKw).toBeGreaterThan(a.wheel.powerKw);
  });

  it('more drivetrain inertia lowers wheel power but not back-calculated engine power', () => {
    const heavyWheels = runDyno(engine, s, cfg({ drivetrain: { ...base.drivetrain, drivelineInertiaKgm2: 12 } }));
    const a = near(ramp.points, 3000);
    const b = near(heavyWheels.points, 3000);
    expect(b.wheel.powerKw).toBeLessThan(a.wheel.powerKw);
    expect(b.rawEngine.torqueNm).toBeCloseTo(b.actual.torqueNm, 6);
  });

  it('the ramp-rate absorber holds acceleration to its limit', () => {
    const limited = runDyno(engine, s, cfg({ rampLimitRpmS: 200 }));
    for (const p of limited.points) expect(p.accelRpmS).toBeLessThanOrEqual(200 + 1e-6);
    const mid = near(limited.points, 3000);
    expect(mid.wheel.torqueNm).toBeGreaterThan(J.drum * mid.accelRpmS * RAD_S_PER_RPM + 1);
    expect(limited.durationS).toBeGreaterThan(ramp.durationS);
  });

  it('reports an incomplete run when the engine cannot accelerate the drum', () => {
    const weak = withMaps(s, { torqueLimiter: fill1D(s.maps.torqueLimiter, 10) });
    const r = runDyno(engine, weak, cfg());
    expect(r.incomplete).toBe(true);
  });
});

describe('step test', () => {
  it('measures engine torque at the crank and estimates wheel torque', () => {
    expect(step.basis).toEqual({ engine: 'measured', wheel: 'estimated' });
    for (const p of step.points) {
      expect(p.rawEngine.torqueNm).toBe(p.actual.torqueNm);
      expect(p.wheel.torqueNm).toBeLessThan(p.rawEngine.torqueNm);
      expect(p.accelRpmS).toBe(0);
      expect(p.inertiaPowerKw).toBe(0);
    }
  });

  it('holds the configured speeds', () => {
    const r = runDyno(engine, s, cfg({ testType: 'step', startRpm: 1500, endRpm: 3500, stepRpm: 500 }));
    expect(r.points.map((p) => Math.round(p.rpm))).toEqual([1500, 2000, 2500, 3000, 3500]);
  });
});

describe('correction to reference air', () => {
  const at = (ambientC: number, ambientPressureBar: number, humidityPct = 0) => ({ ambientC, ambientPressureBar, humidityPct });

  it('is exactly 1 at the reference conditions (298 K, 99 kPa dry)', () => {
    const ref = 298 - 273.15;
    expect(atmosphericFactor(at(ref, 0.99), true)).toBeCloseTo(1, 10);
    expect(atmosphericFactor(at(ref, 0.99), false)).toBeCloseTo(1, 10);
    expect(correctionFactor('iso1585', { ambient: at(ref, 0.99), turbocharged: true, fuelMg: 50, cylinders: 4, displacementL: 2, boostBar: 1.5 }).cf).toBeCloseTo(1, 10);
  });

  it('raises figures measured in hot, thin air and lowers figures from cold, dense air', () => {
    const x = { turbocharged: true, fuelMg: 50, cylinders: 4, displacementL: 2, boostBar: 1.5 };
    expect(correctionFactor('iso1585', { ...x, ambient: at(40, 0.9) }).cf).toBeGreaterThan(1);
    expect(correctionFactor('iso1585', { ...x, ambient: at(5, 1.03) }).cf).toBeLessThan(1);
    expect(correctionFactor('none', { ...x, ambient: at(40, 0.9) }).cf).toBe(1);
  });

  it('humidity lowers dry-air pressure, which raises the factor', () => {
    expect(atmosphericFactor(at(30, 1, 80), true)).toBeGreaterThan(atmosphericFactor(at(30, 1, 0), true));
  });

  it('limits the engine factor to 0.2–1.2', () => {
    expect(engineFactor(0, 1)).toBe(0.2);
    expect(engineFactor(1000, 1)).toBe(1.2);
  });

  it('keeps raw, corrected and wheel figures distinct', () => {
    const hot = runDyno(engine, s, cfg({ testType: 'step', ambient: at(38, 0.92, 40) }));
    for (const p of hot.points) {
      expect(p.correctedEngine.torqueNm).toBeCloseTo(p.rawEngine.torqueNm * p.correctionFactor, 10);
      expect(p.correctionFactor).toBeGreaterThan(1);
      expect(p.wheel.torqueNm).toBeLessThan(p.rawEngine.torqueNm);
    }
    const off = runDyno(engine, s, cfg({ testType: 'step', correction: 'none', ambient: at(38, 0.92, 40) }));
    for (const p of off.points) expect(p.correctedEngine).toEqual(p.rawEngine);
  });

  it('flags conditions outside the standard’s validity window', () => {
    const altitude = runDyno(engine, s, cfg({ testType: 'step', ambient: at(35, 0.75, 50) }));
    expect(altitude.correction.inRange).toBe(false);
    expect(step.correction.inRange).toBe(true);
  });
});

describe('measurement noise', () => {
  it('is off by default', () => {
    expect(base.noise.enabled).toBe(false);
    const n = createNoise(base.noise);
    expect(n.torque()).toBe(1);
    expect(n.speed()).toBe(0);
  });

  it('is reproducible with a fixed seed and changes with the seed', () => {
    const on = (seed: number) => runDyno(engine, s, cfg({ testType: 'step', noise: { ...base.noise, enabled: true, seed } }));
    expect(on(7).points).toEqual(on(7).points);
    expect(on(7).points.map((p) => p.rawEngine.torqueNm)).not.toEqual(on(8).points.map((p) => p.rawEngine.torqueNm));
  });

  it('affects readings only — the engine’s actual output is untouched', () => {
    for (const type of ['step', 'ramp'] as const) {
      const clean = type === 'step' ? step : ramp;
      const noisy = runDyno(engine, s, cfg({ testType: type, noise: { ...base.noise, enabled: true, seed: 3 } }));
      expect(noisy.points.map((p) => p.actual)).toEqual(clean.points.map((p) => p.actual));
      expect(noisy.points.some((p) => p.rawEngine.torqueNm !== p.actual.torqueNm)).toBe(true);
      const err = noisy.points.map((p) => Math.abs(p.rawEngine.torqueNm / p.actual.torqueNm - 1));
      expect(Math.max(...err)).toBeLessThan(0.05);
    }
  });

  it('has the configured spread', () => {
    const n = createNoise({ enabled: true, seed: 11, torquePct: 1, speedRpm: 5 });
    const xs = Array.from({ length: 5000 }, () => n.torque() - 1);
    const mean = xs.reduce((a, b) => a + b, 0) / xs.length;
    const sd = Math.sqrt(xs.reduce((a, b) => a + (b - mean) ** 2, 0) / xs.length);
    expect(Math.abs(mean)).toBeLessThan(0.001);
    expect(sd).toBeGreaterThan(0.009);
    expect(sd).toBeLessThan(0.011);
    const r = mulberry32(5);
    expect([r(), r()]).toEqual([mulberry32(5)(), (() => { const q = mulberry32(5); q(); return q(); })()]);
  });
});

describe('run summary', () => {
  const pt = (rpm: number, torqueNm: number): DynoPoint => {
    const r = { torqueNm, powerKw: (torqueNm * rpm) / 9549.3 };
    return { rpm, actual: r, rawEngine: r, correctedEngine: r, wheel: r } as DynoPoint;
  };
  const pts = [pt(1000, 150), pt(1500, 280), pt(2000, 330), pt(2500, 340), pt(3000, 310), pt(3500, 290), pt(4000, 260)];

  it('finds peaks, the 90% torque band and mean power', () => {
    const f = figuresOf(pts, (p) => p.rawEngine);
    expect(f.peakTorqueNm).toBe(340);
    expect(f.peakTorqueRpm).toBe(2500);
    expect(f.torqueBand).toEqual([2000, 3000]);
    expect(f.peakPowerRpm).toBe(4000);
    let area = 0;
    for (let i = 1; i < pts.length; i++) area += ((pts[i].rawEngine.powerKw + pts[i - 1].rawEngine.powerKw) / 2) * 500;
    expect(f.meanPowerKw).toBeCloseTo(area / 3000, 10);
  });

  it('lists which constraint shaped each part of the curve', () => {
    const segs = ramp.summary.limiterSegments;
    expect(segs.length).toBeGreaterThan(0);
    expect(segs[0].from).toBeCloseTo(ramp.points[0].rpm, 6);
    for (let i = 1; i < segs.length; i++) expect(segs[i].limiter).not.toBe(segs[i - 1].limiter);
  });
});

describe('comparing runs', () => {
  const tuned = withMaps(s, {
    injectionQuantity: scale2D(s.maps.injectionQuantity, 1.12),
    smokeLimiter: fill1D(s.maps.smokeLimiter, 1.05),
    torqueLimiter: fill1D(s.maps.torqueLimiter, 420),
  });
  const tunedRamp = runDyno(engine, tuned, cfg());
  const ids = (a: typeof ramp, b: typeof ramp, basis?: Parameters<typeof conditionDifferences>[2]) =>
    conditionDifferences(a, b, basis).map((d) => `${d.id}:${d.severity}`);

  it('finds no differences when only the calibration changed', () => {
    const c = compareRuns(ramp, tunedRamp);
    expect(c.differences).toEqual([]);
    expect(c.fair).toBe(true);
    expect(c.peakPower.deltaKw).toBeCloseTo(tunedRamp.summary.correctedEngine.peakPowerKw - ramp.summary.correctedEngine.peakPowerKw, 10);
    expect(c.peakPower.deltaKw).toBeGreaterThan(0);
    expect(c.points.length).toBeGreaterThanOrEqual(ramp.points.length - 2);
  });

  it('warns when the air differs, unless both runs are corrected by a small amount', () => {
    const warm = runDyno(engine, tuned, cfg({ ambient: { ambientC: 27, ambientPressureBar: 1.01, humidityPct: 50 } }));
    expect(ids(ramp, warm, 'rawEngine')).toContain('ambient:warning');
    expect(ids(ramp, warm, 'wheel')).toContain('ambient:warning');
    expect(ids(ramp, warm, 'correctedEngine')).toContain('ambient:info');
    const uncorrected = runDyno(engine, tuned, cfg({ correction: 'none', ambient: warm.config.ambient }));
    expect(ids(ramp, uncorrected, 'correctedEngine')).toEqual(expect.arrayContaining(['ambient:warning', 'correction:warning']));
  });

  it('does not trust a large correction: a torque-limited engine is over-corrected on a hot day', () => {
    const limited = withMaps(s, {
      injectionQuantity: scale2D(s.maps.injectionQuantity, 1.15),
      torqueLimiter: fill1D(s.maps.torqueLimiter, 300),
    });
    const cool = runDyno(engine, limited, cfg());
    const hot = runDyno(engine, limited, cfg({ ambient: { ambientC: 38, ambientPressureBar: 0.95, humidityPct: 40 } }));
    // The limiter holds real output nearly constant, but correction scales it up anyway.
    expect(Math.abs(hot.summary.rawEngine.peakTorqueNm - cool.summary.rawEngine.peakTorqueNm)).toBeLessThan(3);
    expect(hot.summary.correctedEngine.peakTorqueNm).toBeGreaterThan(cool.summary.correctedEngine.peakTorqueNm * 1.03);
    const c = compareRuns(cool, hot, 'correctedEngine');
    expect(c.differences.find((d) => d.id === 'ambient')?.severity).toBe('warning');
    expect(c.fair).toBe(false);
  });

  it('warns when test type, pedal, drum or ramp rate differ', () => {
    expect(compareRuns(ramp, step).fair).toBe(false);
    expect(ids(ramp, step)).toContain('testType:warning');
    const pedal = runDyno(engine, s, cfg({ pedalPct: 80 }));
    expect(ids(ramp, pedal)).toContain('pedal:warning');
    const drum = runDyno(engine, s, cfg({ drum: { ...base.drum, inertiaKgm2: 500 } }));
    expect(ids(ramp, drum)).toContain('drum:warning');
    const limited = runDyno(engine, s, cfg({ rampLimitRpmS: 250 }));
    expect(ids(ramp, limited)).toContain('rampLimit:warning');
  });

  it('rates drivetrain differences by whether the compared figures depend on them', () => {
    const dt = { ...base.drivetrain, loadLossPct: 12 };
    const stepB = runDyno(engine, s, cfg({ testType: 'step', drivetrain: dt }));
    expect(ids(step, stepB, 'correctedEngine')).toContain('drivetrain:info');
    expect(ids(step, stepB, 'wheel')).toContain('drivetrain:warning');
    const rampB = runDyno(engine, s, cfg({ drivetrain: dt }));
    expect(ids(ramp, rampB, 'correctedEngine')).toContain('drivetrain:warning');
  });

  it('notes noise and speed-range differences without calling the comparison unfair', () => {
    const b = runDyno(engine, s, cfg({ startRpm: 2000, noise: { ...base.noise, enabled: true } }));
    const c = compareRuns(ramp, b);
    expect(c.differences.map((d) => `${d.id}:${d.severity}`)).toEqual(expect.arrayContaining(['range:info', 'noise:info']));
    expect(c.fair).toBe(true);
    expect(c.range![0]).toBeGreaterThanOrEqual(2000);
  });

  it('warns when the engine specification changed between runs', () => {
    const p2 = { ...engine, limits: { ...engine.limits, egtLimitC: engine.limits.egtLimitC - 50 } };
    const b = runDyno(p2, s, cfg());
    expect(ids(ramp, b)).toContain('engineSpec:warning');
  });
});
