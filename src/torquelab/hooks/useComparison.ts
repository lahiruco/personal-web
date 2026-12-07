'use client';

import { useEffect, useMemo, useState } from 'react';
import type { Calibration, EngineProfile } from '@/torquelab/types';
import {
  compareCalibrations,
  explainComparison,
  type CalibrationComparison,
  type Finding,
  type TestConditions,
} from '@/torquelab/engine';
import { useTorqueLab } from './useTorqueLab';

export interface ComparisonResult {
  cmp: CalibrationComparison;
  findings: Finding[];
}

/**
 * Runs the stock-versus-modified comparison off the input path: it waits for
 * edits to pause, then runs (tens to a few hundred ms) and keeps showing the
 * previous result meanwhile. The written findings follow the display units
 * without re-running the comparison.
 */
export function useComparison(engine: EngineProfile, reference: Calibration, candidate: Calibration, conditions: TestConditions, delayMs = 250, referenceLabel = 'stock') {
  const { u } = useTorqueLab();
  const [run, setRun] = useState<{ cmp: CalibrationComparison; engine: EngineProfile; reference: Calibration; candidate: Calibration } | null>(null);
  const [pending, setPending] = useState(true);

  useEffect(() => {
    setPending(true);
    const t = window.setTimeout(() => {
      setRun({ cmp: compareCalibrations(engine, reference, candidate, conditions), engine, reference, candidate });
      setPending(false);
    }, delayMs);
    return () => window.clearTimeout(t);
  }, [engine, reference, candidate, conditions, delayMs]);

  const result = useMemo<ComparisonResult | null>(
    () => (run ? { cmp: run.cmp, findings: explainComparison(run.engine, run.reference, run.candidate, run.cmp, referenceLabel, u) } : null),
    [run, referenceLabel, u],
  );

  return { result, pending };
}
