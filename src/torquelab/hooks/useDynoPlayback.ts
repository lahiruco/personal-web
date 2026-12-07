'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { DynoRunResult } from '@/torquelab/engine/dyno';

/** Wall-clock length of the replay, s. Ramps play in roughly real time. */
export function playbackSeconds(r: DynoRunResult): number {
  if (r.config.testType === 'ramp') return Math.min(14, Math.max(3, r.durationS));
  return Math.min(10, Math.max(3, r.points.length * 0.45));
}

export interface LiveRun {
  result: DynoRunResult;
  name: string;
  /** 0…1 */
  progress: number;
}

export interface LiveView {
  /** Points revealed so far */
  visible: number;
  rpm: number | null;
  wheelKw: number | null;
  boostBar: number | null;
  /** Simulated time elapsed, s */
  simS: number;
}

/** Where the replay is: which points are revealed and what the instruments read. */
export function liveView(l: LiveRun): LiveView {
  const r = l.result;
  if (r.config.testType === 'ramp' && r.trace.length) {
    const t = l.progress * r.durationS;
    const i = Math.min(r.trace.length - 1, Math.max(0, Math.round(t / Math.max(1e-6, r.trace[1]?.t ?? 0.1))));
    const s = r.trace[i];
    return { visible: r.points.filter((p) => p.rpm <= s.rpm).length, rpm: s.rpm, wheelKw: s.wheelKw, boostBar: s.boostBar, simS: t };
  }
  const visible = Math.min(r.points.length, Math.floor(l.progress * r.points.length + 1e-9));
  const p = r.points[Math.max(0, visible - 1)];
  return { visible, rpm: visible ? p.rpm : null, wheelKw: visible ? p.wheel.powerKw : null, boostBar: visible ? p.boostBar : null, simS: l.progress * r.durationS };
}

/**
 * Replays a computed run over time so the curve draws in as the test runs.
 * The run itself is already complete and deterministic; stopping discards
 * it, skipping finishes it at once.
 */
export function useDynoPlayback(onFinish: (r: LiveRun) => void) {
  const [live, setLive] = useState<LiveRun | null>(null);
  const raf = useRef<number | null>(null);
  const finish = useRef(onFinish);
  finish.current = onFinish;
  const current = useRef<LiveRun | null>(null);

  const cancel = () => {
    if (raf.current !== null) cancelAnimationFrame(raf.current);
    raf.current = null;
  };

  const complete = useCallback(() => {
    cancel();
    const l = current.current;
    current.current = null;
    setLive(null);
    if (l) finish.current({ ...l, progress: 1 });
  }, []);

  const start = useCallback(
    (result: DynoRunResult, name: string) => {
      cancel();
      const dur = playbackSeconds(result) * 1000;
      const t0 = performance.now();
      current.current = { result, name, progress: 0 };
      setLive(current.current);
      const tick = (now: number) => {
        const progress = Math.min(1, (now - t0) / dur);
        if (!current.current) return;
        current.current = { ...current.current, progress };
        setLive(current.current);
        if (progress >= 1) complete();
        else raf.current = requestAnimationFrame(tick);
      };
      raf.current = requestAnimationFrame(tick);
    },
    [complete],
  );

  const stop = useCallback(() => {
    cancel();
    current.current = null;
    setLive(null);
  }, []);

  useEffect(() => cancel, []);
  return { live, start, stop, skip: complete };
}
