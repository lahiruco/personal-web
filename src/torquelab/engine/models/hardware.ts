/**
 * Hardware limits of a virtual engine. Built-in engines carry their own
 * values; profiles saved before hardware limits existed get defaults derived
 * from the rest of the specification (an educational assumption, not data).
 */
import type { EngineHardwareLimits, EngineProfile } from '@/torquelab/types';
import { displacementCc } from '../calculations/geometry';

const roundTo = (v: number, step: number) => Number((Math.round(v / step) * step).toFixed(4));

export function defaultHardwareLimits(p: Omit<EngineProfile, 'hardware'>): EngineHardwareLimits {
  const ccPerCyl = displacementCc(p.geometry) / Math.max(1, p.geometry.cylinders);
  return {
    designTorqueNm: roundTo(p.rated.torqueNm * 1.15, 5),
    turboMaxBoostBar: p.induction.type === 'turbocharged' ? roundTo(p.induction.maxBoostBar * 1.33, 0.05) : 0,
    injectorMaxMg: roundTo(0.15 * ccPerCyl, 1),
  };
}

/** The profile's hardware limits, falling back to defaults for older profiles. */
export function hardwareOf(p: EngineProfile): EngineHardwareLimits {
  return p.hardware ?? defaultHardwareLimits(p);
}
