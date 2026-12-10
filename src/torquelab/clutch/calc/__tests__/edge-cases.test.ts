import katex from 'katex';
import { describe, expect, it } from 'vitest';
import {
  ClutchInputError,
  annularArea,
  averagePressure,
  coefficientOfFriction,
  frictionForce,
  meanRadiusUniformPressure,
  meanRadiusUniformWear,
  requiredClampForce,
  requiredInterfaces,
  safetyFactor,
  slipPower,
  springForce,
  torqueCapacity,
} from '../clutch';
import { AREA_TO_M2, FORCE_TO_N, LENGTH_TO_M, PRESSURE_TO_PA, STIFFNESS_TO_N_PER_M, TORQUE_TO_NM, fromSI, toSI } from '../units';
import { DEFAULT_INPUTS, solveWorkbench, type WorkbenchInputs } from '../workbench';

describe('non-finite and negative inputs are rejected with a ClutchInputError', () => {
  const bad = [NaN, Infinity, -Infinity];
  it.each(bad)('%s', (v) => {
    expect(() => frictionForce(v, 100)).toThrow(ClutchInputError);
    expect(() => coefficientOfFriction(100, v)).toThrow(ClutchInputError);
    expect(() => springForce(v, 0.01)).toThrow(ClutchInputError);
    expect(() => annularArea(v, 0.05)).toThrow(ClutchInputError);
    expect(() => meanRadiusUniformPressure(0.1, v)).toThrow(ClutchInputError);
    expect(() => torqueCapacity(2, 0.3, v, 0.1)).toThrow(ClutchInputError);
    expect(() => slipPower(v, 10)).toThrow(ClutchInputError);
  });
  it('negative values', () => {
    expect(() => frictionForce(-0.1, 100)).toThrow(ClutchInputError);
    expect(() => annularArea(0.1, -0.01)).toThrow(ClutchInputError);
    expect(() => torqueCapacity(2, 0.3, -1, 0.1)).toThrow(ClutchInputError);
    expect(() => averagePressure(-5, 0.01)).toThrow(ClutchInputError);
  });
});

describe('zero values', () => {
  it('zero clamping force or μ gives zero torque, not an error', () => {
    expect(torqueCapacity(2, 0.3, 0, 0.1)).toBe(0);
    expect(torqueCapacity(2, 0, 4000, 0.1)).toBe(0);
    expect(averagePressure(0, 0.01)).toBe(0);
  });
  it('zero divisors are errors', () => {
    expect(() => coefficientOfFriction(100, 0)).toThrow(ClutchInputError);
    expect(() => averagePressure(100, 0)).toThrow(ClutchInputError);
    expect(() => safetyFactor(200, 0)).toThrow(ClutchInputError);
    expect(() => requiredClampForce(200, 2, 0, 0.1)).toThrow(ClutchInputError);
    expect(() => torqueCapacity(2, 0.3, 4000, 0)).toThrow(ClutchInputError);
  });
  it('zero slip speed gives zero slip power', () => {
    expect(slipPower(200, 0)).toBe(0);
  });
});

describe('Ri → Ro limit (very thin ring)', () => {
  it('uniform pressure stays accurate and between Ri and Ro', () => {
    for (const gap of [1e-3, 1e-6, 1e-9, 1e-12]) {
      const ro = 0.125;
      const ri = ro * (1 - gap);
      const rp = meanRadiusUniformPressure(ro, ri);
      const rw = meanRadiusUniformWear(ro, ri);
      expect(rp).toBeGreaterThanOrEqual(ri);
      expect(rp).toBeLessThanOrEqual(ro);
      expect(rp).toBeGreaterThanOrEqual(rw);
      // Exact difference: rp − rw = (Ro − Ri)² / (6(Ro + Ri))
      expect(rp - rw).toBeCloseTo((ro - ri) ** 2 / (6 * (ro + ri)), 15);
    }
  });
  it('area tends to zero and pressure to infinity, but stays finite for a valid ring', () => {
    const A = annularArea(0.125, 0.125 * (1 - 1e-9));
    expect(A).toBeGreaterThan(0);
    expect(Number.isFinite(averagePressure(4000, A))).toBe(true);
  });
  it('Ri = Ro is rejected', () => {
    expect(() => meanRadiusUniformPressure(0.1, 0.1)).toThrow(ClutchInputError);
  });
});

describe('very large and very small magnitudes', () => {
  it('huge values stay finite and proportional', () => {
    const T = torqueCapacity(1000, 0.5, 1e9, 10);
    expect(T).toBeCloseTo(5e12, 0);
    expect(requiredClampForce(T, 1000, 0.5, 10)).toBeCloseTo(1e9, 0);
  });
  it('tiny values stay finite and proportional', () => {
    const rm = meanRadiusUniformWear(2e-6, 1e-6);
    expect(rm).toBeCloseTo(1.5e-6, 18);
    expect(torqueCapacity(2, 0.3, 1e-3, rm)).toBeCloseTo(9e-10, 20);
  });
  it('required interfaces handles exact integers without rounding up by floating error', () => {
    // 240 / (0.3 × 4000 × 0.1) = 2 exactly in maths, 1.9999999999999998 or 2.0000000000000004 in floats
    expect(requiredInterfaces(240, 0.3, 4000, 0.1).practical).toBe(2);
    expect(requiredInterfaces(0.3 * 3, 0.3, 1, 1).practical).toBe(3);
  });
});

describe('unit round-trips', () => {
  const groups = [
    ['length', LENGTH_TO_M],
    ['area', AREA_TO_M2],
    ['force', FORCE_TO_N],
    ['pressure', PRESSURE_TO_PA],
    ['stiffness', STIFFNESS_TO_N_PER_M],
    ['torque', TORQUE_TO_NM],
  ] as const;
  it.each(groups)('%s: to SI and back is the identity', (kind, map) => {
    for (const unit of Object.keys(map)) {
      for (const v of [0, 1e-9, 0.3, 250, 123456.789, 1e12]) {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const si = (toSI as any)[kind](v, unit);
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        expect((fromSI as any)[kind](si, unit)).toBeCloseTo(v, Math.max(0, 9 - Math.ceil(Math.log10(Math.abs(v) + 1))));
      }
    }
  });
});

describe('workbench randomised sweep', () => {
  // Deterministic pseudo-random generator so failures are reproducible
  let seed = 12345;
  const rnd = () => ((seed = (seed * 1103515245 + 12345) % 2 ** 31) / 2 ** 31);
  const pick = <T,>(a: readonly T[]) => a[Math.floor(rnd() * a.length)];
  const numStr = () =>
    pick(['0', '-1', '', 'abc', '1,5', '1e-9', '1e9', String(+(rnd() * 500).toFixed(3)), String(+(rnd() * 2).toFixed(4)), String(Math.ceil(rnd() * 12))]);

  it('never produces NaN or Infinity in values or solution text, and every solution renders', () => {
    let solved = 0;
    for (let i = 0; i < 400; i++) {
      const inp: WorkbenchInputs = {
        ...DEFAULT_INPUTS,
        testFriction: { ...DEFAULT_INPUTS.testFriction, value: numStr() },
        testNormal: { ...DEFAULT_INPUTS.testNormal, value: numStr() },
        springCount: numStr(),
        stiffness: { ...DEFAULT_INPUTS.stiffness, value: numStr() },
        compression: { ...DEFAULT_INPUTS.compression, value: numStr() },
        clampSource: pick(['springs', 'direct'] as const),
        clampForce: { ...DEFAULT_INPUTS.clampForce, value: numStr() },
        mu: numStr(),
        interfaces: numStr(),
        geometryMode: pick(['radius', 'diameter'] as const),
        outer: { value: numStr(), unit: pick(['mm', 'm', 'cm'] as const) },
        inner: { value: numStr(), unit: pick(['mm', 'm', 'cm'] as const) },
        theory: pick(['uniformWear', 'uniformPressure'] as const),
        engineTorque: { ...DEFAULT_INPUTS.engineTorque, value: numStr() },
        designFactor: numStr(),
        engineRpm: numStr(),
        gearboxRpm: numStr(),
      };
      const r = solveWorkbench(inp);
      for (const v of Object.values(r.values)) expect(Number.isFinite(v), JSON.stringify(inp)).toBe(true);
      for (const s of Object.values(r.solutions)) {
        if (!s) continue;
        solved++;
        const all = [s.formula, s.substitution, ...s.steps, s.answer.tex, s.interpretation, ...s.given.map((g) => g.tex)].join(' ');
        expect(all, JSON.stringify(inp)).not.toMatch(/NaN|Infinity|undefined/);
        expect(Number.isFinite(s.answer.value)).toBe(true);
        for (const t of [s.formula, s.substitution, ...s.steps, s.answer.tex]) katex.renderToString(t, { throwOnError: true, strict: 'ignore' });
      }
    }
    // The sweep must actually exercise the solvers, not only the validation
    expect(solved).toBeGreaterThan(300);
  });
});
