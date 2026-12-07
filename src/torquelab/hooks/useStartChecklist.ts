'use client';

import { useCallback, useEffect, useState } from 'react';
import { loadRecord, saveRecord } from '@/torquelab/lib/storage';
import { TL_BASE } from '@/torquelab/lib/navigation';
import { useTorqueLab } from './useTorqueLab';
import { useLearningProgress } from './useLearningProgress';

const KEY = 'torquelab:start:v1';

interface StartRecord {
  /** Module paths opened at least once */
  visited: string[];
  /** The user hid the checklist */
  hidden: boolean;
}

/** Steps that complete just by opening the module: there is nothing to save there. */
const VISIT_PATHS = [`${TL_BASE}/garage`, `${TL_BASE}/simulator`, `${TL_BASE}/diagnostics`];

function read(): StartRecord {
  const r = loadRecord<Partial<StartRecord>>(KEY);
  return {
    visited: Array.isArray(r?.visited) ? r.visited.filter((v): v is string => typeof v === 'string') : [],
    hidden: r?.hidden === true,
  };
}

/** Called on every TorqueLab navigation; remembers the first visit to a visit-only step. */
export function recordStartVisit(pathname: string): void {
  const path = VISIT_PATHS.find((p) => pathname === p || pathname.startsWith(`${p}/`));
  if (!path) return;
  const r = read();
  if (!r.visited.includes(path)) saveRecord(KEY, { ...r, visited: [...r.visited, path] });
}

/** Show the checklist again (Settings). */
export function showStartChecklist(): void {
  saveRecord(KEY, { ...read(), hidden: false });
}

export interface StartStep {
  id: string;
  title: string;
  detail: string;
  href: string;
  cta: string;
  done: boolean;
}

/** The Dashboard's "Start here" path through TorqueLab, ticked off from real progress. */
export function useStartChecklist() {
  const { hydrated, engine, calibrations, dynoRuns } = useTorqueLab();
  const { progress, hydrated: learningReady } = useLearningProgress();
  const [record, setRecord] = useState<StartRecord | null>(null);

  useEffect(() => setRecord(read()), []);

  const visited = (path: string) => record?.visited.includes(`${TL_BASE}/${path}`) ?? false;

  const steps: StartStep[] = [
    {
      id: 'learn',
      title: 'Learn what an ECU does',
      detail: 'A short lesson on how the engine computer decides fuel, boost and timing.',
      href: `${TL_BASE}/learning`,
      cta: 'Open lessons',
      done: Object.keys(progress).length > 0,
    },
    {
      id: 'garage',
      title: 'Meet your engine',
      detail: `See the ${engine.code}'s specification and the limits its hardware sets.`,
      href: `${TL_BASE}/garage`,
      cta: 'Open garage',
      done: visited('garage'),
    },
    {
      id: 'calibrate',
      title: 'Make your own calibration',
      detail: 'Copy the stock maps and change a few cells — the editor highlights every change.',
      href: `${TL_BASE}/calibration`,
      cta: 'Open calibration',
      done: calibrations.length > 0,
    },
    {
      id: 'simulate',
      title: 'Run the engine',
      detail: 'Start it, add load and watch torque, boost and exhaust temperature respond.',
      href: `${TL_BASE}/simulator`,
      cta: 'Open simulator',
      done: visited('simulator'),
    },
    {
      id: 'dyno',
      title: 'Measure it on the dyno',
      detail: 'Run a power test, then compare your calibration with stock.',
      href: `${TL_BASE}/dyno`,
      cta: 'Open dyno',
      done: dynoRuns.length > 0,
    },
    {
      id: 'diagnose',
      title: 'Diagnose a fault',
      detail: 'Break something on purpose and track it down from the codes and live data.',
      href: `${TL_BASE}/diagnostics`,
      cta: 'Open diagnostics',
      done: visited('diagnostics'),
    },
  ];

  const hide = useCallback(() => {
    const next = { ...read(), hidden: true };
    saveRecord(KEY, next);
    setRecord(next);
  }, []);

  return {
    ready: hydrated && learningReady && record !== null,
    hidden: record?.hidden ?? false,
    steps,
    doneCount: steps.filter((s) => s.done).length,
    hide,
  };
}
