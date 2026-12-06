/**
 * Drivetrain and drum mechanics, all reflected to the crankshaft.
 *
 * Engine speed ω_e, wheel speed ω_w = ω_e / N (N = gear × final drive),
 * drum speed ω_d = ω_w · r_tyre / r_drum. An inertia J at speed ω_x appears
 * at the crankshaft as J · (ω_x / ω_e)².
 *
 * Torque path at the crankshaft (α = engine angular acceleration):
 *   T_in  = T_engine − J_engine·α                    (into the gearbox)
 *   loss  = fixed + speed·rpm/1000 + p·T_in          (drag + gear-mesh/tyre)
 *   T_out = T_in − loss − J_driveline'·α             (into the drum)
 *   T_out = J_drum'·α + T_absorber'                   (drum accelerates, absorber brakes)
 */
import type { DrivetrainSpec, DrumSpec } from './types';

export const RAD_S_PER_RPM = (2 * Math.PI) / 60;

export function overallRatio(d: DrivetrainSpec): number {
  return d.gearRatio * d.finalDrive;
}

/** Drum speed per unit engine speed. */
export function drumSpeedRatio(d: DrivetrainSpec, drum: DrumSpec): number {
  return d.tyreRadiusM / (drum.radiusM * overallRatio(d));
}

export interface ReflectedInertia {
  engine: number;
  driveline: number;
  drum: number;
  /** Rotating parts of the vehicle only (engine + driveline) */
  vehicle: number;
  total: number;
}

/** Inertias as seen at the crankshaft, kg·m². */
export function reflectedInertia(d: DrivetrainSpec, drum: DrumSpec): ReflectedInertia {
  const n = overallRatio(d);
  const engine = d.engineInertiaKgm2;
  const driveline = d.drivelineInertiaKgm2 / (n * n);
  const drumR = drum.inertiaKgm2 * drumSpeedRatio(d, drum) ** 2;
  return { engine, driveline, drum: drumR, vehicle: engine + driveline, total: engine + driveline + drumR };
}

const loadFraction = (d: DrivetrainSpec) => Math.min(0.9, Math.max(0, d.loadLossPct / 100));
const dragNm = (d: DrivetrainSpec, rpm: number) => d.fixedLossNm + (d.speedLossNmPer1000 * Math.max(0, rpm)) / 1000;

/** Drivetrain loss torque at the crankshaft for a given torque entering the gearbox, N·m. */
export function drivetrainLossNm(d: DrivetrainSpec, rpm: number, torqueInNm: number): number {
  return dragNm(d, rpm) + loadFraction(d) * Math.max(0, torqueInNm);
}

/** Steady state (no acceleration): torque reaching the wheels, at engine speed. */
export function wheelTorqueSteady(d: DrivetrainSpec, rpm: number, engineTorqueNm: number) {
  const lossNm = drivetrainLossNm(d, rpm, engineTorqueNm);
  return { wheelTorqueNm: engineTorqueNm - lossNm, lossNm };
}

export interface CoupledStep {
  /** Engine angular acceleration, rad/s² */
  alpha: number;
  /** Absorber braking torque, reflected to the crankshaft, N·m */
  absorberNm: number;
  /** Torque delivered into the drum (at engine speed) = J_drum'·α + absorber, N·m */
  drumTorqueNm: number;
  lossNm: number;
  torqueInNm: number;
}

/**
 * Solves the coupled engine–drivetrain–drum system for one instant: given
 * the engine's brake torque, how fast does everything accelerate?
 * With `maxAlpha` set, the absorber brakes just enough to cap acceleration.
 */
export function coupledAcceleration(
  d: DrivetrainSpec,
  drum: DrumSpec,
  rpm: number,
  engineTorqueNm: number,
  maxAlpha: number | null = null,
): CoupledStep {
  const J = reflectedInertia(d, drum);
  const drag = dragNm(d, rpm);
  const solve = (p: number, absorber: number) =>
    ((1 - p) * engineTorqueNm - drag - absorber) / ((1 - p) * J.engine + J.driveline + J.drum);

  let p = loadFraction(d);
  let alpha = solve(p, 0);
  // Gear-mesh loss only applies while the engine is driving the drivetrain.
  if (engineTorqueNm - J.engine * alpha < 0) {
    p = 0;
    alpha = solve(0, 0);
  }
  let absorberNm = 0;
  if (maxAlpha !== null && alpha > maxAlpha) {
    alpha = maxAlpha;
    absorberNm = (1 - p) * engineTorqueNm - drag - ((1 - p) * J.engine + J.driveline + J.drum) * alpha;
  }
  const torqueInNm = engineTorqueNm - J.engine * alpha;
  const lossNm = drag + p * Math.max(0, torqueInNm);
  return { alpha, absorberNm, drumTorqueNm: J.drum * alpha + absorberNm, lossNm, torqueInNm };
}

/**
 * The dyno's back-calculation: from the torque it measured going into the
 * drum, add back what the rotating parts and drivetrain absorbed to estimate
 * engine torque. Exact inverse of `coupledAcceleration` when the spec matches.
 */
export function engineTorqueFromDrum(d: DrivetrainSpec, drum: DrumSpec, rpm: number, drumTorqueNm: number, alpha: number) {
  const J = reflectedInertia(d, drum);
  const drag = dragNm(d, rpm);
  const p = loadFraction(d);
  let torqueInNm = (drumTorqueNm + J.driveline * alpha + drag) / (1 - p);
  if (torqueInNm < 0) torqueInNm = drumTorqueNm + J.driveline * alpha + drag;
  const lossNm = drag + p * Math.max(0, torqueInNm);
  const inertiaNm = (J.engine + J.driveline) * alpha;
  return { engineTorqueNm: torqueInNm + J.engine * alpha, lossNm, inertiaNm };
}

/** Road speed the drum simulates, km/h. */
export function roadSpeedKmh(d: DrivetrainSpec, rpm: number): number {
  return ((rpm * RAD_S_PER_RPM) / overallRatio(d)) * d.tyreRadiusM * 3.6;
}
