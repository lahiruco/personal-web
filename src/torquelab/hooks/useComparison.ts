'use client';

import { useEffect, useState } from 'react';
import type { Calibration, EngineProfile } from '@/torquelab/types';
import {
  compareCalibrations,
  explainComparison,
  type CalibrationComparison,
  type Finding,
  type TestConditions,
} from '@/torquelab/engine';

export interface ComparisonResult {
  cmp: CalibrationComparison;
  findings: Finding[];
}

/**
 * Runs the stock-versus-modified comparison off the input path: it waits for
 * edits to pause, then runs (tens to a few hundred ms) and keeps showing the
 * previous result meanwhile.
 */
export function useComparison(engine: EngineProfile, reference: Calibration, candidate: Calibration, conditions: TestConditions, delayMs = 250, referenceLabel = 'stock') {
  const [result, setResult] = useState<ComparisonResult | null>(null);
  const [pending, setPending] = useState(true);

  useEffect(() => {
    setPending(true);
    const t = window.setTimeout(() => {
      const cmp = compareCalibrations(engine, reference, candidate, conditions);
      setResult({ cmp, findings: explainComparison(engine, reference, candidate, cmp, referenceLabel) });
      setPending(false);
    }, delayMs);
    return () => window.clearTimeout(t);
  }, [engine, reference, candidate, conditions, delayMs, referenceLabel]);

  return { result, pending };
}
