'use client';

import { useMemo } from 'react';
import type { Calibration, EngineProfile, SavedCalibration } from '@/torquelab/types';
import { specFingerprint } from '@/torquelab/engine/calibration';
import { useTorqueLab } from './useTorqueLab';
import { useStockCalibration } from './useStockCalibration';

export interface ActiveCalibration {
  /** The engine's stock calibration, regenerated from its specification */
  stock: Calibration;
  /** The calibration the simulator and dashboard use (stock when none is saved/active) */
  active: Calibration;
  /** The active saved calibration, or null when running stock */
  saved: SavedCalibration | null;
  /** The engine specification changed after `saved` was created */
  specChanged: boolean;
}

export function useActiveCalibration(engine: EngineProfile): ActiveCalibration {
  const { activeCalibrationFor } = useTorqueLab();
  const stock = useStockCalibration(engine);
  const saved = activeCalibrationFor(engine.id);
  return useMemo(
    () => ({
      stock,
      active: saved ?? stock,
      saved,
      specChanged: !!saved && saved.specFingerprint !== specFingerprint(engine),
    }),
    [stock, saved, engine],
  );
}
