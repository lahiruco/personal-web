'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { CalibrationMaps } from '@/torquelab/types';

const LIMIT = 100;

/**
 * Undo/redo for calibration edits within an editing session. `key` identifies
 * the calibration being edited; switching calibration clears the history.
 */
export function useMapHistory(key: string) {
  const past = useRef<CalibrationMaps[]>([]);
  const future = useRef<CalibrationMaps[]>([]);
  const [, force] = useState(0);

  useEffect(() => {
    past.current = [];
    future.current = [];
    force((v) => v + 1);
  }, [key]);

  /** Record the maps as they were before an edit. */
  const record = useCallback((before: CalibrationMaps) => {
    past.current = [...past.current.slice(-(LIMIT - 1)), before];
    future.current = [];
    force((v) => v + 1);
  }, []);

  /** Returns the maps to restore, or null. `current` goes onto the redo stack. */
  const undo = useCallback((current: CalibrationMaps) => {
    const prev = past.current[past.current.length - 1];
    if (!prev) return null;
    past.current = past.current.slice(0, -1);
    future.current = [...future.current, current];
    force((v) => v + 1);
    return prev;
  }, []);

  const redo = useCallback((current: CalibrationMaps) => {
    const next = future.current[future.current.length - 1];
    if (!next) return null;
    future.current = future.current.slice(0, -1);
    past.current = [...past.current, current];
    force((v) => v + 1);
    return next;
  }, []);

  return { record, undo, redo, canUndo: past.current.length > 0, canRedo: future.current.length > 0 };
}
