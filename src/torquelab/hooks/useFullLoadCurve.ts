'use client';

import { useMemo } from 'react';
import type { Calibration, EngineProfile } from '@/torquelab/types';
import { createEngineModel, fullLoadSweep, rpmAxis, type CurvePoint } from '@/torquelab/engine';

/** Simulated steady-state full-load curve for an engine + calibration. */
export function useFullLoadCurve(engine: EngineProfile, calibration: Calibration): CurvePoint[] {
  return useMemo(() => {
    const rpms = rpmAxis(engine).filter((r) => r <= engine.limits.redlineRpm);
    if (rpms.at(-1) !== engine.limits.redlineRpm) rpms.push(engine.limits.redlineRpm);
    return fullLoadSweep(createEngineModel(engine, calibration), rpms).map((p) => ({
      rpm: p.rpm,
      torqueNm: Math.max(0, p.torqueNm),
      powerKw: Math.max(0, p.powerKw),
    }));
  }, [engine, calibration]);
}
