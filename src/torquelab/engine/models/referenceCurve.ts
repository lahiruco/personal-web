/**
 * Nominal full-load reference curve.
 *
 * A shape model only: it interpolates between the profile's rated points to
 * give a plausible full-load torque/power curve for display. It does NOT
 * model combustion, air or fuel — that is the job of the simulation engine
 * (a later milestone), which will replace this as the source of curves.
 */
import type { EngineProfile } from '@/torquelab/types';
import { powerKwFromTorque, torqueNmFromPower } from '../calculations/geometry';

export interface CurvePoint {
  rpm: number;
  torqueNm: number;
  powerKw: number;
}

/** Fraction of peak torque available at idle under full load. */
const IDLE_TORQUE_FRACTION = 0.45;
/** Fraction of rated power remaining at the redline. */
const REDLINE_POWER_FRACTION = 0.88;

const smoothstep = (t: number) => {
  const x = Math.min(1, Math.max(0, t));
  return x * x * (3 - 2 * x);
};
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export function torqueAt(e: EngineProfile, rpm: number): number {
  const { idleRpm, redlineRpm } = e.limits;
  const { torqueNm: peak, torqueRpmFrom, torqueRpmTo, powerKw, powerRpm } = e.rated;
  // A rated-power torque higher than peak torque is inconsistent; clamp it.
  const ratedT = Math.min(peak, torqueNmFromPower(powerKw, powerRpm));

  if (rpm <= torqueRpmFrom) {
    const t = (rpm - idleRpm) / Math.max(1, torqueRpmFrom - idleRpm);
    return peak * lerp(IDLE_TORQUE_FRACTION, 1, smoothstep(t));
  }
  if (rpm <= torqueRpmTo) return peak;
  if (rpm <= powerRpm) {
    const t = (rpm - torqueRpmTo) / Math.max(1, powerRpm - torqueRpmTo);
    return lerp(peak, ratedT, smoothstep(t));
  }
  // Past rated power, power itself falls away (so the peak stays at powerRpm).
  const t = Math.min(1, (rpm - powerRpm) / Math.max(1, redlineRpm - powerRpm));
  const powerFactor = 1 - (1 - REDLINE_POWER_FRACTION) * t * t;
  return ratedT * (powerRpm / rpm) * powerFactor;
}

export function nominalFullLoadCurve(e: EngineProfile, stepRpm = 100): CurvePoint[] {
  const points: CurvePoint[] = [];
  const { idleRpm, redlineRpm } = e.limits;
  for (let rpm = idleRpm; rpm <= redlineRpm; rpm += stepRpm) {
    const torqueNm = torqueAt(e, rpm);
    points.push({ rpm, torqueNm, powerKw: powerKwFromTorque(torqueNm, rpm) });
  }
  return points;
}
