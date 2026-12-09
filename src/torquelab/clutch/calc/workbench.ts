/**
 * Calculation workbench model: raw inputs as typed (strings + units) → parsed
 * SI values, field errors, engineering warnings and step-by-step solutions.
 * Pure and UI-free so it can be unit-tested; the React workbench only renders
 * what this returns.
 */
import { ClutchInputError, meanRadius, annularArea, identicalSpringsForce, torqueCapacity, type PressureTheory } from './clutch';
import {
  toSI,
  type AreaUnit,
  type ForceUnit,
  type LengthUnit,
  type PressureUnit,
  type StiffnessUnit,
  type TorqueUnit,
} from './units';
import {
  carried,
  given,
  solveArea,
  solveCoefficientOfFriction,
  solveLimitingFriction,
  solveMeanRadius,
  solvePressure,
  solveRequiredClampForce,
  solveRequiredInterfaces,
  solveRequiredMu,
  solveSafetyFactor,
  solveSlipPower,
  solveSpringForce,
  solveTorque,
  solveTotalSpringForce,
  type GivenLine,
  type Solution,
} from './steps';

export interface Measured<U extends string> {
  value: string;
  unit: U;
}

export interface WorkbenchInputs {
  // Friction test (μ from measured forces)
  testFriction: Measured<ForceUnit>;
  testNormal: Measured<ForceUnit>;
  // Springs
  springCount: string;
  stiffness: Measured<StiffnessUnit>;
  compression: Measured<LengthUnit>;
  clampSource: 'springs' | 'direct';
  clampForce: Measured<ForceUnit>;
  // Friction and construction
  mu: string;
  interfaces: string;
  // Geometry
  geometryMode: 'radius' | 'diameter';
  outer: Measured<LengthUnit>;
  inner: Measured<LengthUnit>;
  theory: PressureTheory;
  // Engine and design
  engineTorque: Measured<TorqueUnit>;
  designFactor: string;
  // Slip
  engineRpm: string;
  gearboxRpm: string;
  // Output units
  areaUnit: AreaUnit;
  pressureUnit: PressureUnit;
}

/** Educational example values — not a manufacturer specification. */
export const DEFAULT_INPUTS: WorkbenchInputs = {
  testFriction: { value: '1050', unit: 'N' },
  testNormal: { value: '3000', unit: 'N' },
  springCount: '8',
  stiffness: { value: '50', unit: 'N/mm' },
  compression: { value: '10', unit: 'mm' },
  clampSource: 'springs',
  clampForce: { value: '4000', unit: 'N' },
  mu: '0.3',
  interfaces: '2',
  geometryMode: 'diameter',
  outer: { value: '250', unit: 'mm' },
  inner: { value: '150', unit: 'mm' },
  theory: 'uniformWear',
  engineTorque: { value: '180', unit: 'N·m' },
  designFactor: '1.3',
  engineRpm: '2000',
  gearboxRpm: '1200',
  areaUnit: 'mm²',
  pressureUnit: 'N/mm²',
};

export type FieldId =
  | 'testFriction'
  | 'testNormal'
  | 'springCount'
  | 'stiffness'
  | 'compression'
  | 'clampForce'
  | 'mu'
  | 'interfaces'
  | 'outer'
  | 'inner'
  | 'engineTorque'
  | 'designFactor'
  | 'engineRpm'
  | 'gearboxRpm';

export type QuantityId =
  | 'frictionCoefficient'
  | 'springForce'
  | 'totalSpringForce'
  | 'limitingFriction'
  | 'area'
  | 'meanRadius'
  | 'torque'
  | 'pressure'
  | 'safetyFactor'
  | 'requiredClampForce'
  | 'requiredMu'
  | 'requiredInterfaces'
  | 'slipPower';

export const QUANTITY_ORDER: QuantityId[] = [
  'frictionCoefficient',
  'springForce',
  'totalSpringForce',
  'limitingFriction',
  'area',
  'meanRadius',
  'torque',
  'pressure',
  'safetyFactor',
  'requiredClampForce',
  'requiredMu',
  'requiredInterfaces',
  'slipPower',
];

export const FIELD_LABEL: Record<FieldId, string> = {
  testFriction: 'Measured friction force',
  testNormal: 'Normal force in the test',
  springCount: 'Number of springs',
  stiffness: 'Spring stiffness',
  compression: 'Spring compression',
  clampForce: 'Clamping force',
  mu: 'Coefficient of friction',
  interfaces: 'Friction interfaces',
  outer: 'Outer size',
  inner: 'Inner size',
  engineTorque: 'Engine torque',
  designFactor: 'Design safety factor',
  engineRpm: 'Engine speed',
  gearboxRpm: 'Gearbox input speed',
};

export interface Warning {
  /** Field or result the warning is about */
  target: FieldId | QuantityId;
  message: string;
}

export interface WorkbenchResult {
  /** SI values of every input that parsed and passed its rules */
  values: Partial<Record<FieldId, number>>;
  fieldErrors: Partial<Record<FieldId, string>>;
  warnings: Warning[];
  solutions: Partial<Record<QuantityId, Solution>>;
  /** Why a result could not be calculated */
  blocked: Partial<Record<QuantityId, string>>;
}

/**
 * Switches between radius and diameter entry, converting the typed sizes so
 * the clutch stays the same (250 mm diameter → 125 mm radius). Values that do
 * not parse are left as typed.
 */
export function switchGeometryMode(i: WorkbenchInputs, mode: WorkbenchInputs['geometryMode']): WorkbenchInputs {
  if (mode === i.geometryMode) return i;
  const factor = mode === 'radius' ? 0.5 : 2;
  const conv = (m: Measured<LengthUnit>): Measured<LengthUnit> => {
    const r = parseNumber(m.value);
    return r.ok ? { ...m, value: String(Number((r.value * factor).toPrecision(10))) } : m;
  };
  return { ...i, geometryMode: mode, outer: conv(i.outer), inner: conv(i.inner) };
}

// ── Parsing ─────────────────────────────────────────────────────────────────

interface Rule {
  min?: number;
  /** Strictly greater than min */
  exclusive?: boolean;
  integer?: boolean;
  max?: number;
}

/** Parses a typed number. Accepts spaces as thousands separators and e-notation; rejects commas to avoid 0,3 vs 0.3 confusion. */
export function parseNumber(raw: string, rule: Rule = {}): { ok: true; value: number } | { ok: false; message: string } {
  const s = raw.trim().replace(/[\s ]/g, '');
  if (s === '') return { ok: false, message: 'Enter a value.' };
  if (s.includes(',')) return { ok: false, message: 'Use a full stop for decimals (0.3), and no commas.' };
  if (!/^[+-]?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?$/i.test(s)) return { ok: false, message: 'Enter a number, e.g. 250 or 0.3.' };
  const v = Number(s);
  if (!Number.isFinite(v)) return { ok: false, message: 'Enter a finite number.' };
  if (rule.integer && !Number.isInteger(v)) return { ok: false, message: 'Must be a whole number.' };
  if (rule.min !== undefined) {
    if (rule.exclusive ? v <= rule.min : v < rule.min) {
      return { ok: false, message: rule.min === 0 ? (rule.exclusive ? 'Must be greater than zero.' : 'Cannot be negative.') : `Must be at least ${rule.min}.` };
    }
  }
  if (rule.max !== undefined && v > rule.max) return { ok: false, message: `Must be at most ${rule.max}.` };
  return { ok: true, value: v };
}

const POSITIVE: Rule = { min: 0, exclusive: true };
const NON_NEGATIVE: Rule = { min: 0 };

// ── Solver ──────────────────────────────────────────────────────────────────

export function solveWorkbench(i: WorkbenchInputs): WorkbenchResult {
  const values: Partial<Record<FieldId, number>> = {};
  /** As typed (before SI conversion), for the "given" lines */
  const raw: Partial<Record<FieldId, number>> = {};
  const fieldErrors: Partial<Record<FieldId, string>> = {};
  const warnings: Warning[] = [];
  const solutions: Partial<Record<QuantityId, Solution>> = {};
  const blocked: Partial<Record<QuantityId, string>> = {};

  const read = (id: FieldId, text: string, rule: Rule, toSi: (v: number) => number = (v) => v) => {
    const r = parseNumber(text, rule);
    if (!r.ok) {
      fieldErrors[id] = r.message;
      return;
    }
    raw[id] = r.value;
    values[id] = toSi(r.value);
  };

  read('testFriction', i.testFriction.value, NON_NEGATIVE, (v) => toSI.force(v, i.testFriction.unit));
  read('testNormal', i.testNormal.value, POSITIVE, (v) => toSI.force(v, i.testNormal.unit));
  read('springCount', i.springCount, { min: 1, integer: true, max: 60 });
  read('stiffness', i.stiffness.value, POSITIVE, (v) => toSI.stiffness(v, i.stiffness.unit));
  read('compression', i.compression.value, POSITIVE, (v) => toSI.length(v, i.compression.unit));
  read('clampForce', i.clampForce.value, POSITIVE, (v) => toSI.force(v, i.clampForce.unit));
  read('mu', i.mu, { min: 0, exclusive: true, max: 2 });
  read('interfaces', i.interfaces, { min: 1, integer: true, max: 40 });
  const half = i.geometryMode === 'diameter' ? 0.5 : 1;
  read('outer', i.outer.value, POSITIVE, (v) => toSI.length(v, i.outer.unit) * half);
  read('inner', i.inner.value, NON_NEGATIVE, (v) => toSI.length(v, i.inner.unit) * half);
  read('engineTorque', i.engineTorque.value, POSITIVE, (v) => toSI.torque(v, i.engineTorque.unit));
  read('designFactor', i.designFactor, POSITIVE);
  read('engineRpm', i.engineRpm, NON_NEGATIVE);
  read('gearboxRpm', i.gearboxRpm, NON_NEGATIVE);

  // Cross-field rules
  const ro = values.outer;
  const ri = values.inner;
  if (ro !== undefined && ri !== undefined && ri >= ro) {
    fieldErrors.inner = `The inner ${i.geometryMode} must be smaller than the outer ${i.geometryMode}.`;
    delete values.inner;
  }

  // Engineering warnings (input is valid but unusual)
  const mu = values.mu;
  if (mu !== undefined && mu > 0.8) warnings.push({ target: 'mu', message: 'μ above 0.8 is far above any clutch facing (dry ≈ 0.25–0.45, wet ≈ 0.06–0.15).' });
  else if (mu !== undefined && mu < 0.05) warnings.push({ target: 'mu', message: 'μ below 0.05 is lower than even a wet clutch.' });
  const roM = values.outer;
  if (roM !== undefined) {
    const dMm = roM * 2000;
    if (dMm > 2000) warnings.push({ target: 'outer', message: `That is a ${sig3(dMm / 1000)} m diameter disc. Check the unit — did you mean mm?` });
    else if (dMm < 100 || dMm > 450) warnings.push({ target: 'outer', message: `A ${sig3(dMm)} mm outer diameter is outside the usual automotive range (about 180–430 mm).` });
  }
  if (roM !== undefined && values.inner !== undefined && values.inner > 0) {
    const ratio = values.inner / roM;
    if (ratio < 0.45 || ratio > 0.85) warnings.push({ target: 'inner', message: `Ri/Ro = ${sig3(ratio)}. Typical facings have Ri/Ro of about 0.55–0.75.` });
  }
  if (i.geometryMode === 'radius' && raw.outer !== undefined && i.outer.unit === 'mm' && raw.outer >= 300) {
    warnings.push({ target: 'outer', message: 'Radius mode is selected: is this value a diameter? A 300 mm radius is a 600 mm disc.' });
  }
  if (values.compression !== undefined && values.compression > 0.1) warnings.push({ target: 'compression', message: 'More than 100 mm of compression is unusual for a clutch spring — check mm vs m.' });
  if (values.designFactor !== undefined && values.designFactor < 1) warnings.push({ target: 'designFactor', message: 'A design factor below 1 sizes the clutch to slip below maximum engine torque.' });
  if (values.interfaces !== undefined && values.interfaces % 2 === 1) warnings.push({ target: 'interfaces', message: 'An odd n means one end of the stack is a driven disc with only one face rubbing — check the construction.' });

  // Dependency helpers
  const wDeps: FieldId[] = i.clampSource === 'springs' ? ['springCount', 'stiffness', 'compression'] : ['clampForce'];
  const geo: FieldId[] = ['outer', 'inner'];
  const missing = (ids: FieldId[]) => ids.filter((id) => values[id] === undefined);
  const run = (id: QuantityId, deps: FieldId[], fn: () => Solution) => {
    const m = missing(deps);
    if (m.length) {
      blocked[id] = `Needs a valid ${m.map((f) => FIELD_LABEL[f].toLowerCase()).join(', ')}.`;
      return;
    }
    try {
      solutions[id] = fn();
    } catch (e) {
      if (e instanceof ClutchInputError) blocked[id] = e.message;
      else throw e;
    }
  };

  // Given-line helpers
  const G = {
    F: () => given('F', 'Measured friction force', raw.testFriction!, i.testFriction.unit, values.testFriction!, 'N'),
    Fn: () => given('F_n', 'Normal force', raw.testNormal!, i.testNormal.unit, values.testNormal!, 'N'),
    N: () => given('N', 'Number of springs', raw.springCount!, '', values.springCount!, ''),
    k: () => given('k', 'Spring stiffness', raw.stiffness!, i.stiffness.unit, values.stiffness!, 'N/m'),
    x: () => given('x', 'Spring compression', raw.compression!, i.compression.unit, values.compression!, 'm'),
    mu: () => given('\\mu', 'Coefficient of friction', raw.mu!, '', values.mu!, ''),
    n: () => given('n', 'Effective friction interfaces', raw.interfaces!, '', values.interfaces!, ''),
    geo: (): GivenLine[] =>
      i.geometryMode === 'radius'
        ? [given('R_o', 'Outer radius', raw.outer!, i.outer.unit, values.outer!, 'm'), given('R_i', 'Inner radius', raw.inner!, i.inner.unit, values.inner!, 'm')]
        : [given('D_o', 'Outer diameter', raw.outer!, i.outer.unit, values.outer! * 2, 'm'), given('D_i', 'Inner diameter', raw.inner!, i.inner.unit, values.inner! * 2, 'm')],
    Teng: () => given('T_{\\text{engine}}', 'Maximum engine torque', raw.engineTorque!, i.engineTorque.unit, values.engineTorque!, 'N·m'),
  };

  // Clamping force W (from springs or entered)
  const W = (): number => (i.clampSource === 'springs' ? identicalSpringsForce(values.springCount!, values.stiffness!, values.compression!) : values.clampForce!);
  const GW = (): GivenLine =>
    i.clampSource === 'springs' ? carried('W', 'Clamping force = total spring force', W(), 'N') : given('W', 'Axial clamping force', raw.clampForce!, i.clampForce.unit, values.clampForce!, 'N');
  const Rm = () => meanRadius(values.outer!, values.inner!, i.theory);
  const GRm = () => carried('R_m', `Mean radius, ${i.theory === 'uniformPressure' ? 'uniform pressure' : 'uniform wear'}`, Rm(), 'm');
  const Tcap = () => torqueCapacity(values.interfaces!, values.mu!, W(), Rm());
  const Treq = () => values.designFactor! * values.engineTorque!;
  const GTreq = (): GivenLine => ({
    sym: 'T',
    label: 'Torque to transmit = design factor × engine torque',
    tex: `T = ${texNumSimple(values.designFactor!)} \\times ${texNumSimple(values.engineTorque!)} = ${texNumSimple(Treq())}\\ \\text{N}\\cdot\\text{m}`,
  });

  run('frictionCoefficient', ['testFriction', 'testNormal'], () => solveCoefficientOfFriction([G.F(), G.Fn()], values.testFriction!, values.testNormal!));
  run('springForce', ['stiffness', 'compression'], () => solveSpringForce([G.k(), G.x()], values.stiffness!, values.compression!));
  run('totalSpringForce', ['springCount', 'stiffness', 'compression'], () =>
    solveTotalSpringForce([G.N(), carried('F_s', 'Force of one spring', values.stiffness! * values.compression!, 'N')], values.springCount!, values.stiffness!, values.compression!),
  );
  run('limitingFriction', ['mu', 'interfaces', ...wDeps], () => solveLimitingFriction([G.mu(), GW(), G.n()], values.mu!, W(), values.interfaces!));
  run('area', geo, () => solveArea(G.geo(), values.outer!, values.inner!, i.geometryMode, i.areaUnit));
  run('meanRadius', geo, () => solveMeanRadius(G.geo(), values.outer!, values.inner!, i.theory, i.geometryMode));
  run('torque', ['interfaces', 'mu', ...wDeps, ...geo], () => solveTorque([G.n(), G.mu(), GW(), GRm()], values.interfaces!, values.mu!, W(), Rm()));
  run('pressure', [...wDeps, ...geo], () =>
    solvePressure([GW(), carried('A_f', 'Area of one face', annularArea(values.outer!, values.inner!), 'm²')], W(), annularArea(values.outer!, values.inner!), i.pressureUnit, i.theory, values.outer!, values.inner!),
  );
  run('safetyFactor', ['interfaces', 'mu', ...wDeps, ...geo, 'engineTorque'], () =>
    solveSafetyFactor([carried('T_{\\text{capacity}}', 'Clutch torque capacity', Tcap(), 'N·m'), G.Teng()], Tcap(), values.engineTorque!),
  );
  run('requiredClampForce', ['engineTorque', 'designFactor', 'interfaces', 'mu', ...geo], () =>
    solveRequiredClampForce(
      [G.Teng(), GTreq(), G.n(), G.mu(), GRm()],
      Treq(),
      values.interfaces!,
      values.mu!,
      Rm(),
      i.clampSource === 'springs' && values.springCount !== undefined && values.stiffness !== undefined ? { N: values.springCount, k: values.stiffness } : undefined,
    ),
  );
  run('requiredMu', ['engineTorque', 'designFactor', 'interfaces', ...wDeps, ...geo], () => solveRequiredMu([G.Teng(), GTreq(), G.n(), GW(), GRm()], Treq(), values.interfaces!, W(), Rm()));
  run('requiredInterfaces', ['engineTorque', 'designFactor', 'mu', ...wDeps, ...geo], () => solveRequiredInterfaces([G.Teng(), GTreq(), G.mu(), GW(), GRm()], Treq(), values.mu!, W(), Rm()));
  run('slipPower', ['engineRpm', 'gearboxRpm', 'interfaces', 'mu', ...wDeps, ...geo], () =>
    solveSlipPower(
      [
        carried('T', 'Torque transmitted while slipping ≈ capacity', Tcap(), 'N·m'),
        given('N_e', 'Engine speed', raw.engineRpm!, 'rev/min', values.engineRpm!, 'rev/min'),
        given('N_g', 'Gearbox input speed', raw.gearboxRpm!, 'rev/min', values.gearboxRpm!, 'rev/min'),
      ],
      Tcap(),
      values.engineRpm!,
      values.gearboxRpm!,
    ),
  );

  // Result-level warnings
  const p = solutions.pressure?.answer.value;
  if (p !== undefined && p > 0.3e6) warnings.push({ target: 'pressure', message: 'Average pressure above 0.3 N/mm² is high for organic dry facings.' });
  const sf = solutions.safetyFactor?.answer.value;
  if (sf !== undefined && sf < 1) warnings.push({ target: 'safetyFactor', message: 'Capacity is below engine torque: this clutch slips at full torque.' });

  return { values, fieldErrors, warnings, solutions, blocked };
}

function sig3(v: number) {
  return Number(v.toPrecision(3)).toString();
}

function texNumSimple(v: number) {
  return Number(v.toPrecision(6)).toString();
}
