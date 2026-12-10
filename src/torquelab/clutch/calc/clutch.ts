/**
 * Friction-clutch formulas as pure functions.
 *
 * Convention: every argument and result is in base SI units — N, m, m², Pa,
 * N·m, rad/s, W. Convert with `units.ts` before calling. Functions throw a
 * `ClutchInputError` on physically meaningless input rather than returning a
 * misleading number; the workbench catches it and shows the message.
 */

export class ClutchInputError extends Error {
  constructor(
    message: string,
    /** Which input is at fault, for highlighting the field */
    readonly field?: string,
  ) {
    super(message);
    this.name = 'ClutchInputError';
  }
}

export type PressureTheory = 'uniformPressure' | 'uniformWear';

function finite(v: number, field: string) {
  if (!Number.isFinite(v)) throw new ClutchInputError(`${field} must be a number.`, field);
}
function positive(v: number, field: string) {
  finite(v, field);
  if (v <= 0) throw new ClutchInputError(`${field} must be greater than zero.`, field);
}
function nonNegative(v: number, field: string) {
  finite(v, field);
  if (v < 0) throw new ClutchInputError(`${field} cannot be negative.`, field);
}
function annulus(ro: number, ri: number) {
  positive(ro, 'Outer radius');
  nonNegative(ri, 'Inner radius');
  if (ri >= ro) throw new ClutchInputError('Inner radius must be smaller than outer radius.', 'Inner radius');
}

// ── Friction ────────────────────────────────────────────────────────────────

/** F = μ·Fn. Friction force at one interface (N). Also the limiting friction force when μ is the static coefficient. */
export function frictionForce(mu: number, normalForce: number): number {
  nonNegative(mu, 'Coefficient of friction');
  nonNegative(normalForce, 'Normal force');
  return mu * normalForce;
}

/** μ = F / Fn. */
export function coefficientOfFriction(frictionForceN: number, normalForce: number): number {
  nonNegative(frictionForceN, 'Friction force');
  positive(normalForce, 'Normal force');
  return frictionForceN / normalForce;
}

/** Total friction capacity of a clutch measured as a tangential force: n interfaces, each μ·W. */
export function totalFrictionForce(n: number, mu: number, clampForce: number): number {
  interfacesCount(n);
  return n * frictionForce(mu, clampForce);
}

// ── Springs ─────────────────────────────────────────────────────────────────

/** Fs = k·x for one linear spring (k in N/m, x in m). */
export function springForce(stiffness: number, compression: number): number {
  nonNegative(stiffness, 'Spring stiffness');
  nonNegative(compression, 'Spring compression');
  return stiffness * compression;
}

/** F_total = F1 + F2 + … + Fn for springs acting in parallel on the pressure plate. */
export function totalSpringForce(forces: readonly number[]): number {
  if (forces.length === 0) throw new ClutchInputError('Enter at least one spring force.', 'Spring forces');
  forces.forEach((f, i) => nonNegative(f, `Spring ${i + 1} force`));
  return forces.reduce((a, b) => a + b, 0);
}

/** F_total = N·k·x for N identical springs, equally compressed. */
export function identicalSpringsForce(count: number, stiffness: number, compression: number): number {
  finite(count, 'Number of springs');
  if (count < 1 || !Number.isInteger(count)) throw new ClutchInputError('Number of springs must be a whole number of at least 1.', 'Number of springs');
  return count * springForce(stiffness, compression);
}

// ── Geometry ────────────────────────────────────────────────────────────────

/** A = π(Ro² − Ri²). Area of ONE annular friction face (m²). */
export function annularArea(ro: number, ri: number): number {
  annulus(ro, ri);
  return Math.PI * (ro * ro - ri * ri);
}

/** A = (π/4)(Do² − Di²). Same area from diameters. */
export function annularAreaFromDiameters(dOuter: number, dInner: number): number {
  return annularArea(dOuter / 2, dInner / 2);
}

/**
 * Uniform pressure: Rm = (2/3)(Ro³ − Ri³)/(Ro² − Ri²).
 * Evaluated in the factored form (2/3)(Ro² + Ro·Ri + Ri²)/(Ro + Ri) — identical
 * algebra, but it avoids subtracting nearly equal numbers when Ri → Ro.
 */
export function meanRadiusUniformPressure(ro: number, ri: number): number {
  annulus(ro, ri);
  return (2 / 3) * ((ro * ro + ro * ri + ri * ri) / (ro + ri));
}

/** Uniform wear: Rm = (Ro + Ri)/2. */
export function meanRadiusUniformWear(ro: number, ri: number): number {
  annulus(ro, ri);
  return (ro + ri) / 2;
}

export function meanRadius(ro: number, ri: number, theory: PressureTheory): number {
  return theory === 'uniformPressure' ? meanRadiusUniformPressure(ro, ri) : meanRadiusUniformWear(ro, ri);
}

/** Diameter form: uniform pressure Rm = (1/3)(Do³ − Di³)/(Do² − Di²); uniform wear Rm = (Do + Di)/4. */
export function meanRadiusFromDiameters(dOuter: number, dInner: number, theory: PressureTheory): number {
  return meanRadius(dOuter / 2, dInner / 2, theory);
}

// ── Torque ──────────────────────────────────────────────────────────────────

function interfacesCount(n: number) {
  finite(n, 'Number of friction interfaces');
  if (n < 1 || !Number.isInteger(n)) throw new ClutchInputError('Number of friction interfaces must be a whole number of at least 1.', 'Number of friction interfaces');
}

/** T = n·μ·W·Rm. Torque capacity (N·m) with W in N and Rm in m. */
export function torqueCapacity(n: number, mu: number, clampForce: number, rm: number): number {
  interfacesCount(n);
  nonNegative(mu, 'Coefficient of friction');
  nonNegative(clampForce, 'Clamping force');
  positive(rm, 'Mean radius');
  return n * mu * clampForce * rm;
}

/** W = T / (n·μ·Rm). Clamping force needed to transmit torque T. */
export function requiredClampForce(torque: number, n: number, mu: number, rm: number): number {
  nonNegative(torque, 'Torque');
  interfacesCount(n);
  positive(mu, 'Coefficient of friction');
  positive(rm, 'Mean radius');
  return torque / (n * mu * rm);
}

/** μ = T / (n·W·Rm). */
export function requiredFrictionCoefficient(torque: number, n: number, clampForce: number, rm: number): number {
  nonNegative(torque, 'Torque');
  interfacesCount(n);
  positive(clampForce, 'Clamping force');
  positive(rm, 'Mean radius');
  return torque / (n * clampForce * rm);
}

/**
 * n = T / (μ·W·Rm). `exact` is the raw quotient; `practical` rounds UP to the
 * next whole interface (rounding down would leave the clutch short of torque).
 */
export function requiredInterfaces(torque: number, mu: number, clampForce: number, rm: number): { exact: number; practical: number } {
  positive(torque, 'Torque');
  positive(mu, 'Coefficient of friction');
  positive(clampForce, 'Clamping force');
  positive(rm, 'Mean radius');
  const exact = torque / (mu * clampForce * rm);
  // Guard against 2.0000000001 from floating point turning into 3
  const practical = Math.max(1, Math.ceil(exact - 1e-9));
  return { exact, practical };
}

/** SF = T_capacity / T_engine. */
export function safetyFactor(capacity: number, engineTorque: number): number {
  nonNegative(capacity, 'Clutch torque capacity');
  positive(engineTorque, 'Engine torque');
  return capacity / engineTorque;
}

export type SlipState = 'holds' | 'limit' | 'slips';

/** Compares applied torque with capacity. Within ±0.5 % counts as "at the limit". */
export function slipCondition(engineTorque: number, capacity: number): SlipState {
  nonNegative(engineTorque, 'Engine torque');
  nonNegative(capacity, 'Clutch torque capacity');
  const tol = 0.005 * Math.max(capacity, 1e-12);
  if (Math.abs(engineTorque - capacity) <= tol) return 'limit';
  return engineTorque < capacity ? 'holds' : 'slips';
}

// ── Pressure ────────────────────────────────────────────────────────────────

/** p = W / A for ONE annular face (Pa). */
export function averagePressure(clampForce: number, area: number): number {
  nonNegative(clampForce, 'Clamping force');
  positive(area, 'Friction area');
  return clampForce / area;
}

/**
 * Uniform wear: p·r = C, so p(r) = W / (2π r (Ro − Ri)). Local pressure at
 * radius r (Pa); highest at the inner radius.
 */
export function uniformWearPressureAt(r: number, clampForce: number, ro: number, ri: number): number {
  annulus(ro, ri);
  nonNegative(clampForce, 'Clamping force');
  if (r < ri || r > ro || r <= 0) throw new ClutchInputError('Radius must lie on the friction face, between Ri and Ro.', 'Radius');
  return clampForce / (2 * Math.PI * r * (ro - ri));
}

/** Peak pressure under uniform wear, at r = Ri. Undefined for Ri = 0 (a full disc). */
export function uniformWearMaxPressure(clampForce: number, ro: number, ri: number): number {
  positive(ri, 'Inner radius');
  return uniformWearPressureAt(ri, clampForce, ro, ri);
}

// ── Slip heat (rate only, not a thermal model) ──────────────────────────────

/** P = T·Δω. Power turned into heat at the friction faces while slipping (W). */
export function slipPower(torque: number, slipSpeedRadPerSec: number): number {
  nonNegative(torque, 'Torque');
  nonNegative(slipSpeedRadPerSec, 'Slip speed');
  return torque * slipSpeedRadPerSec;
}

/**
 * Heat for an engagement where the slip speed falls linearly from Δω to 0 at
 * constant torque T over time t: E = T·Δω·t / 2 (J). A teaching estimate only.
 */
export function slipEnergyLinear(torque: number, initialSlipRadPerSec: number, durationS: number): number {
  nonNegative(durationS, 'Slip duration');
  return (slipPower(torque, initialSlipRadPerSec) * durationS) / 2;
}
