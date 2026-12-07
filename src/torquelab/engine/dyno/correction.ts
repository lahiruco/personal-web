/**
 * Correction of observed engine power to reference air conditions, after the
 * compression-ignition method of ISO 1585 / SAE J1349 (reference: 25 °C,
 * 99 kPa dry air). Simplified for teaching: humidity only enters through the
 * dry-air pressure, and the engine factor is evaluated at each test point.
 *
 *   fa = (99 / pd)^0.7 · (T / 298)^1.5   turbocharged
 *   fa = (99 / pd)     · (T / 298)^0.7   naturally aspirated
 *   fm = 0.036 · qc − 1.14, limited to 0.2…1.2
 *   qc = fuel (mg per litre per cycle) ÷ boost pressure ratio
 *   CF = fa ^ fm
 */
import type { CorrectionStandard, DynoAmbient } from './types';

export const REFERENCE_DRY_KPA = 99;
export const REFERENCE_TEMP_K = 298;
/** fa must stay inside this window for the standard to apply */
export const FA_VALID: [number, number] = [0.93, 1.07];

/** Saturation vapour pressure of water (Magnus formula), kPa. */
export function saturationKpa(tempC: number): number {
  return 0.61094 * Math.exp((17.625 * tempC) / (tempC + 243.04));
}

/** Pressure of the dry air in the test cell, kPa. */
export function dryPressureKpa(a: DynoAmbient): number {
  const vapour = (Math.min(100, Math.max(0, a.humidityPct)) / 100) * saturationKpa(a.ambientC);
  return a.ambientPressureBar * 100 - vapour;
}

/** Atmospheric factor fa. Above 1 = worse air than reference. */
export function atmosphericFactor(a: DynoAmbient, turbocharged: boolean): number {
  const pd = dryPressureKpa(a);
  const t = (a.ambientC + 273.15) / REFERENCE_TEMP_K;
  return turbocharged ? (REFERENCE_DRY_KPA / pd) ** 0.7 * t ** 1.5 : (REFERENCE_DRY_KPA / pd) * t ** 0.7;
}

/** Engine factor fm from fuel per litre per cycle and the boost pressure ratio. */
export function engineFactor(fuelMgPerLitreCycle: number, pressureRatio: number): number {
  const qc = fuelMgPerLitreCycle / Math.max(1, pressureRatio);
  return Math.min(1.2, Math.max(0.2, 0.036 * qc - 1.14));
}

export interface CorrectionInput {
  ambient: DynoAmbient;
  turbocharged: boolean;
  /** Fuel per stroke per cylinder, mg */
  fuelMg: number;
  cylinders: number;
  displacementL: number;
  boostBar: number;
}

export function correctionFactor(std: CorrectionStandard, x: CorrectionInput): { cf: number; fa: number; fm: number } {
  if (std === 'none') return { cf: 1, fa: 1, fm: 1 };
  const fa = atmosphericFactor(x.ambient, x.turbocharged);
  const q = (x.fuelMg * x.cylinders) / Math.max(0.1, x.displacementL);
  const r = (x.ambient.ambientPressureBar + Math.max(0, x.boostBar)) / x.ambient.ambientPressureBar;
  const fm = engineFactor(q, r);
  return { cf: fa ** fm, fa, fm };
}
