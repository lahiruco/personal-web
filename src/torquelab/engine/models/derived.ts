import type { EngineProfile } from '@/torquelab/types';
import {
  bmepBar,
  boreStrokeRatio,
  displacementCc,
  kwToHp,
  meanPistonSpeed,
  torqueNmFromPower,
} from '../calculations/geometry';

/** Quantities derived from an engine profile's specification. */
export interface DerivedEngineFigures {
  displacementCc: number;
  displacementL: number;
  boreStrokeRatio: number;
  meanPistonSpeedAtRedline: number;
  specificPowerKwPerL: number;
  specificTorqueNmPerL: number;
  bmepAtPeakTorqueBar: number;
  powerHp: number;
  /** Torque implied by rated power at its RPM */
  torqueAtRatedPowerNm: number;
}

export function deriveEngineFigures(e: EngineProfile): DerivedEngineFigures {
  const cc = displacementCc(e.geometry);
  const litres = cc / 1000;
  return {
    displacementCc: cc,
    displacementL: litres,
    boreStrokeRatio: boreStrokeRatio(e.geometry),
    meanPistonSpeedAtRedline: meanPistonSpeed(e.geometry.strokeMm, e.limits.redlineRpm),
    specificPowerKwPerL: litres > 0 ? e.rated.powerKw / litres : 0,
    specificTorqueNmPerL: litres > 0 ? e.rated.torqueNm / litres : 0,
    bmepAtPeakTorqueBar: bmepBar(e.rated.torqueNm, litres),
    powerHp: kwToHp(e.rated.powerKw),
    torqueAtRatedPowerNm: torqueNmFromPower(e.rated.powerKw, e.rated.powerRpm),
  };
}
