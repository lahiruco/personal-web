'use client';

import { useMemo } from 'react';
import type { Calibration, EngineProfile } from '@/torquelab/types';
import { createStockCalibration } from '@/torquelab/engine/calibration';

/** The selected engine's stock calibration (regenerated when the engine changes). */
export function useStockCalibration(engine: EngineProfile): Calibration {
  return useMemo(() => createStockCalibration(engine), [engine]);
}
