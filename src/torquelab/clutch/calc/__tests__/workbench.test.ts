import katex from 'katex';
import { describe, expect, it } from 'vitest';
import { DEFAULT_INPUTS, QUANTITY_ORDER, parseNumber, solveWorkbench, switchGeometryMode, type WorkbenchInputs } from '../workbench';
import { given } from '../steps';

const solve = (patch: Partial<WorkbenchInputs> = {}) => solveWorkbench({ ...DEFAULT_INPUTS, ...patch });
const val = (r: ReturnType<typeof solve>, id: (typeof QUANTITY_ORDER)[number]) => r.solutions[id]!.answer.value;

describe('parseNumber', () => {
  it('accepts plain, decimal, signed, spaced and e-notation numbers', () => {
    expect(parseNumber('250')).toEqual({ ok: true, value: 250 });
    expect(parseNumber(' 0.3 ')).toEqual({ ok: true, value: 0.3 });
    expect(parseNumber('.5')).toEqual({ ok: true, value: 0.5 });
    expect(parseNumber('31 416')).toEqual({ ok: true, value: 31416 });
    expect(parseNumber('2.5e3')).toEqual({ ok: true, value: 2500 });
  });
  it('rejects blanks, commas, text and rule violations with a reason', () => {
    expect(parseNumber('')).toMatchObject({ ok: false, message: 'Enter a value.' });
    expect(parseNumber('0,3')).toMatchObject({ ok: false });
    expect(parseNumber('12abc')).toMatchObject({ ok: false });
    expect(parseNumber('1.5', { integer: true })).toMatchObject({ ok: false, message: 'Must be a whole number.' });
    expect(parseNumber('0', { min: 0, exclusive: true })).toMatchObject({ ok: false, message: 'Must be greater than zero.' });
    expect(parseNumber('-1', { min: 0 })).toMatchObject({ ok: false, message: 'Cannot be negative.' });
  });
});

describe('default (educational example) clutch', () => {
  const r = solve();
  it('has no errors and solves every quantity', () => {
    expect(r.fieldErrors).toEqual({});
    expect(r.blocked).toEqual({});
    for (const id of QUANTITY_ORDER) expect(r.solutions[id], id).toBeDefined();
  });
  it('matches hand calculations', () => {
    expect(val(r, 'frictionCoefficient')).toBeCloseTo(0.35, 12);
    expect(val(r, 'springForce')).toBeCloseTo(500, 9); // 50 N/mm × 10 mm
    expect(val(r, 'totalSpringForce')).toBeCloseTo(4000, 9); // 8 springs
    expect(val(r, 'limitingFriction')).toBeCloseTo(1200, 9); // 0.3 × 4000
    expect(val(r, 'area')).toBeCloseTo(Math.PI * 0.01, 12); // π/4 (0.25² − 0.15²)
    expect(val(r, 'meanRadius')).toBeCloseTo(0.1, 12); // (250 + 150)/4 mm
    expect(val(r, 'torque')).toBeCloseTo(240, 9); // 2 × 0.3 × 4000 × 0.1
    expect(val(r, 'pressure')).toBeCloseTo(127323.95, 1);
    expect(val(r, 'safetyFactor')).toBeCloseTo(240 / 180, 12);
    expect(val(r, 'requiredClampForce')).toBeCloseTo(3900, 8); // 1.3 × 180 / (2 × 0.3 × 0.1)
    expect(val(r, 'requiredMu')).toBeCloseTo(0.2925, 12); // 234 / (2 × 4000 × 0.1)
    expect(val(r, 'requiredInterfaces')).toBe(2); // 1.95 → 2
    expect(val(r, 'slipPower')).toBeCloseTo(240 * ((2 * Math.PI * 800) / 60), 6);
  });
  it('every solution renders in KaTeX without errors', () => {
    for (const id of QUANTITY_ORDER) {
      const s = r.solutions[id]!;
      const tex = [s.formula, s.substitution, ...s.steps, s.answer.tex, s.required.sym, ...s.given.map((g) => g.tex), ...s.given.map((g) => g.sym)];
      for (const t of tex) expect(() => katex.renderToString(t, { throwOnError: true }), `${id}: ${t}`).not.toThrow();
    }
  });
});

describe('unit and mode consistency', () => {
  const base = solve();
  it('radius mode with halved values equals diameter mode', () => {
    const r = solve({ geometryMode: 'radius', outer: { value: '125', unit: 'mm' }, inner: { value: '75', unit: 'mm' } });
    expect(val(r, 'torque')).toBeCloseTo(val(base, 'torque'), 9);
    expect(val(r, 'area')).toBeCloseTo(val(base, 'area'), 12);
  });
  it('metres, centimetres and millimetres agree', () => {
    const m = solve({ outer: { value: '0.25', unit: 'm' }, inner: { value: '0.15', unit: 'm' } });
    const cm = solve({ outer: { value: '25', unit: 'cm' }, inner: { value: '15', unit: 'cm' } });
    expect(val(m, 'torque')).toBeCloseTo(val(base, 'torque'), 9);
    expect(val(cm, 'pressure')).toBeCloseTo(val(base, 'pressure'), 6);
  });
  it('N/m stiffness with m compression equals N/mm with mm', () => {
    const r = solve({ stiffness: { value: '50000', unit: 'N/m' }, compression: { value: '0.01', unit: 'm' } });
    expect(val(r, 'totalSpringForce')).toBeCloseTo(4000, 9);
  });
  it('direct clamping force in kN equals the spring total', () => {
    const r = solve({ clampSource: 'direct', clampForce: { value: '4', unit: 'kN' } });
    expect(val(r, 'torque')).toBeCloseTo(240, 9);
  });
  it('kN·m engine torque converts', () => {
    const r = solve({ engineTorque: { value: '0.18', unit: 'kN·m' } });
    expect(val(r, 'safetyFactor')).toBeCloseTo(240 / 180, 12);
  });
  it('uniform pressure gives the larger torque', () => {
    const r = solve({ theory: 'uniformPressure' });
    expect(val(r, 'meanRadius')).toBeCloseTo(0.1020833, 6);
    expect(val(r, 'torque')).toBeGreaterThan(val(base, 'torque'));
  });
  it('output unit choice changes display only', () => {
    const r = solve({ pressureUnit: 'Pa', areaUnit: 'm²' });
    expect(val(r, 'pressure')).toBe(val(base, 'pressure'));
    expect(r.solutions.pressure!.answer.tex).not.toEqual(base.solutions.pressure!.answer.tex);
  });
});

describe('validation and blocking', () => {
  it('inner ≥ outer is a field error that blocks geometry results only', () => {
    const r = solve({ inner: { value: '260', unit: 'mm' } });
    expect(r.fieldErrors.inner).toMatch(/smaller than the outer diameter/);
    expect(r.blocked.area).toBeDefined();
    expect(r.blocked.torque).toBeDefined();
    expect(r.solutions.springForce).toBeDefined();
    expect(r.solutions.frictionCoefficient).toBeDefined();
  });
  it('a bad spring count blocks the spring-derived chain but not direct-force mode', () => {
    const r = solve({ springCount: '7.5' });
    expect(r.fieldErrors.springCount).toBe('Must be a whole number.');
    expect(r.blocked.torque).toMatch(/number of springs/);
    expect(r.solutions.springForce).toBeDefined();
    const d = solve({ springCount: '7.5', clampSource: 'direct' });
    expect(d.solutions.torque).toBeDefined();
  });
  it('rejects zero interfaces and zero normal force', () => {
    const r = solve({ interfaces: '0', testNormal: { value: '0', unit: 'N' } });
    expect(r.fieldErrors.interfaces).toBeDefined();
    expect(r.fieldErrors.testNormal).toBe('Must be greater than zero.');
    expect(r.blocked.frictionCoefficient).toBeDefined();
  });
  it('accepts Ri = 0 (full disc) but skips the uniform-wear peak pressure', () => {
    const r = solve({ inner: { value: '0', unit: 'mm' } });
    expect(r.solutions.pressure).toBeDefined();
    expect(r.solutions.pressure!.interpretation).not.toMatch(/peaks at the inner edge/);
  });
});

describe('warnings', () => {
  const targets = (r: ReturnType<typeof solve>) => r.warnings.map((w) => w.target);
  it('flags unrealistic μ, metre/millimetre slips and low design factor', () => {
    expect(targets(solve({ mu: '0.95' }))).toContain('mu');
    expect(targets(solve({ outer: { value: '250', unit: 'm' }, inner: { value: '150', unit: 'm' } }))).toContain('outer');
    expect(targets(solve({ designFactor: '0.9' }))).toContain('designFactor');
  });
  it('flags a clutch that slips at full torque', () => {
    const r = solve({ engineTorque: { value: '300', unit: 'N·m' } });
    expect(targets(r)).toContain('safetyFactor');
    expect(r.solutions.safetyFactor!.interpretation).toMatch(/slip/);
  });
  it('flags an odd number of interfaces', () => {
    expect(targets(solve({ interfaces: '3' }))).toContain('interfaces');
  });
  it('a sensible default raises no warnings', () => {
    expect(solve().warnings).toEqual([]);
  });
});

describe('given lines', () => {
  it('show the SI conversion only when units differ', () => {
    expect(given('D_o', 'Outer diameter', 250, 'mm', 0.25, 'm').tex).toBe('D_o = 250\\ \\text{mm} = 0.25\\ \\text{m}');
    expect(given('W', 'Clamping force', 4000, 'N', 4000, 'N').tex).toBe('W = 4000\\ \\text{N}');
  });
});

describe('required interfaces practical design', () => {
  it('rounds 4.17 up to 5, then to an even 6 for a stack with both ends driving', () => {
    const r = solve({ engineTorque: { value: '500', unit: 'N·m' }, designFactor: '1', clampSource: 'direct', clampForce: { value: '4000', unit: 'N' } });
    expect(val(r, 'requiredInterfaces')).toBe(5);
    expect(r.solutions.requiredInterfaces!.interpretation).toMatch(/6 interfaces = 3 discs/);
  });
});

describe('switching geometry mode', () => {
  it('converts the typed sizes so the clutch is unchanged', () => {
    const r = switchGeometryMode(DEFAULT_INPUTS, 'radius');
    expect(r.outer.value).toBe('125');
    expect(r.inner.value).toBe('75');
    expect(val(solveWorkbench(r), 'torque')).toBeCloseTo(240, 9);
    expect(switchGeometryMode(r, 'diameter').outer.value).toBe('250');
  });
  it('leaves unparseable values alone and is a no-op for the same mode', () => {
    const bad = { ...DEFAULT_INPUTS, inner: { value: 'abc', unit: 'mm' as const } };
    expect(switchGeometryMode(bad, 'radius').inner.value).toBe('abc');
    expect(switchGeometryMode(DEFAULT_INPUTS, 'diameter')).toBe(DEFAULT_INPUTS);
  });
});
