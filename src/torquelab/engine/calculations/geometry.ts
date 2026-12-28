/**
 * Pure geometric and output relationships. No React, no side effects.
 * All functions take SI-friendly inputs documented on each parameter.
 */
import type { EngineGeometry } from '@/torquelab/types';

/** Conversion constant: P[kW] = T[N·m] · n[rpm] / 9549.3 */
const KW_PER_NM_RPM = 1 / 9549.297;

/** Swept volume of all cylinders, in cubic centimetres. */
export function displacementCc(g: Pick<EngineGeometry, 'boreMm' | 'strokeMm' | 'cylinders'>): number {
  const perCylMm3 = (Math.PI / 4) * g.boreMm ** 2 * g.strokeMm;
  return (perCylMm3 * g.cylinders) / 1000;
}

export function displacementL(g: Pick<EngineGeometry, 'boreMm' | 'strokeMm' | 'cylinders'>): number {
  return displacementCc(g) / 1000;
}

/** < 1 is "undersquare" (long stroke), > 1 is "oversquare". */
export function boreStrokeRatio(g: Pick<EngineGeometry, 'boreMm' | 'strokeMm'>): number {
  return g.boreMm / g.strokeMm;
}

/** Mean piston speed in m/s at a given crankshaft speed. */
export function meanPistonSpeed(strokeMm: number, rpm: number): number {
  return (2 * (strokeMm / 1000) * rpm) / 60;
}

export function powerKwFromTorque(torqueNm: number, rpm: number): number {
  return torqueNm * rpm * KW_PER_NM_RPM;
}

export function torqueNmFromPower(powerKw: number, rpm: number): number {
  return rpm > 0 ? powerKw / (rpm * KW_PER_NM_RPM) : 0;
}

/**
 * Brake mean effective pressure for a four-stroke engine, in bar.
 * BMEP = 4π · T / Vd
 */
export function bmepBar(torqueNm: number, displacementLitres: number): number {
  if (displacementLitres <= 0) return 0;
  return (4 * Math.PI * torqueNm) / (displacementLitres / 1000) / 1e5;
}

export function kwToHp(kw: number): number {
  return kw * 1.341022;
}

/** Connecting-rod length assumed when a profile doesn't give one, as a multiple of stroke. */
export const ROD_TO_STROKE = 1.6;

/** Piston travel down from top dead centre, mm, at a crank angle in ° after TDC. */
export function pistonTravelMm(strokeMm: number, deg: number, rodMm = strokeMm * ROD_TO_STROKE): number {
  const a = strokeMm / 2;
  const t = (deg * Math.PI) / 180;
  return rodMm + a - (a * Math.cos(t) + Math.sqrt(rodMm * rodMm - (a * Math.sin(t)) ** 2));
}

/** Gas volume of one cylinder, m³, at a crank angle in ° after TDC. */
export function cylinderVolumeM3(
  g: Pick<EngineGeometry, 'boreMm' | 'strokeMm' | 'compressionRatio'>,
  deg: number,
  rodMm = g.strokeMm * ROD_TO_STROKE,
): number {
  const areaMm2 = (Math.PI / 4) * g.boreMm ** 2;
  const clearance = (areaMm2 * g.strokeMm) / (g.compressionRatio - 1);
  return (clearance + areaMm2 * pistonTravelMm(g.strokeMm, deg, rodMm)) * 1e-9;
}
