'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { Calibration, EngineProfile } from '@/torquelab/types';
import {
  createEngineModel,
  initialState,
  stepEngine,
  stepReference,
  type LimiterFlags,
  type LoadMode,
  type SimInputs,
  type SimOutputs,
  type SimState,
} from '@/torquelab/engine/simulation';
import { simStatusStore } from '@/torquelab/lib/simStatus';
import type { LimiterId } from '@/torquelab/data/simulator/explanations';

const DT = 0.01; // physics step, s
const MAX_FRAME_S = 0.1; // ignore longer gaps (tab hidden)
const UI_INTERVAL_S = 0.05; // 20 Hz React updates
export const TREND_SECONDS = 30;
export const TREND_HZ = 10;
export const TREND_LEN = TREND_SECONDS * TREND_HZ;

export type TrendChannel = 'rpm' | 'torque' | 'boost' | 'egt';

export interface TrendBuffers {
  data: Record<TrendChannel, Float32Array>;
  /** Number of valid samples (≤ TREND_LEN), newest last */
  length: number;
}

export interface SimEvent {
  id: number;
  time: number;
  kind: LimiterId | 'start' | 'stop';
}

const IDLE_OUT = (state: SimState, model: ReturnType<typeof createEngineModel>, input: SimInputs) =>
  stepEngine(model, state, input, 0).out;

/**
 * Runs the engine in real time. With a `reference` calibration (usually stock),
 * a second engine runs alongside at the same speed and pedal for comparison.
 */
export function useEngineSimulation(engine: EngineProfile, calibration: Calibration, reference: Calibration | null = null) {
  const modelRef = useRef(createEngineModel(engine, calibration));
  const stateRef = useRef<SimState>(initialState({ warm: true }));
  const [inputs, setInputs] = useState<SimInputs>({ ignition: false, pedal: 0, load: 'neutral', dynoRpm: 2000 });
  const inputsRef = useRef(inputs);
  inputsRef.current = inputs;

  const [out, setOut] = useState<SimOutputs>(() => IDLE_OUT(stateRef.current, modelRef.current, inputs));
  const refModelRef = useRef(reference ? createEngineModel(engine, reference) : null);
  const refStateRef = useRef<SimState>(stateRef.current);
  const [refOut, setRefOut] = useState<SimOutputs | null>(null);
  const [time, setTime] = useState(0);
  const [events, setEvents] = useState<SimEvent[]>([]);
  const trendRef = useRef<TrendBuffers>({
    data: {
      rpm: new Float32Array(TREND_LEN),
      torque: new Float32Array(TREND_LEN),
      boost: new Float32Array(TREND_LEN),
      egt: new Float32Array(TREND_LEN),
    },
    length: 0,
  });
  const [trendVersion, setTrendVersion] = useState(0);

  // Rebuild the model when the engine or calibration changes (state carries over).
  useEffect(() => {
    modelRef.current = createEngineModel(engine, calibration);
  }, [engine, calibration]);

  useEffect(() => {
    refModelRef.current = reference ? createEngineModel(engine, reference) : null;
    refStateRef.current = stateRef.current;
    if (!reference) setRefOut(null);
  }, [engine, reference]);

  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    let acc = 0;
    let uiAcc = 0;
    let trendAcc = 0;
    let latest: SimOutputs | null = null;
    let latestRef: SimOutputs | null = null;
    let prevFlags: LimiterFlags | null = null;
    let prevPhase = stateRef.current.phase;
    const lastFired: Partial<Record<SimEvent['kind'], number>> = {};
    let eventId = 0;
    const pending: SimEvent[] = [];

    const push = (kind: SimEvent['kind'], t: number) => {
      if ((lastFired[kind] ?? -Infinity) > t - 4) return; // de-bounce repeats
      lastFired[kind] = t;
      pending.push({ id: ++eventId, time: t, kind });
    };

    const frame = (now: number) => {
      const frameS = Math.min(MAX_FRAME_S, (now - last) / 1000);
      last = now;
      acc += frameS;
      while (acc >= DT) {
        if (refModelRef.current) {
          const ref = stepReference(refModelRef.current, refStateRef.current, stateRef.current, inputsRef.current, DT);
          refStateRef.current = ref.state;
          latestRef = ref.out;
        } else latestRef = null;
        const r = stepEngine(modelRef.current, stateRef.current, inputsRef.current, DT);
        stateRef.current = r.state;
        latest = r.out;
        acc -= DT;

        const t = r.state.time;
        if (prevPhase === 'off' && r.out.phase !== 'off') push('start', t);
        if (prevPhase !== 'off' && r.out.phase === 'off') push('stop', t);
        prevPhase = r.out.phase;
        if (prevFlags) {
          (Object.keys(r.out.limiters) as LimiterId[]).forEach((k) => {
            if (r.out.limiters[k] && !prevFlags![k]) push(k, t);
          });
        }
        prevFlags = r.out.limiters;

        trendAcc += DT;
        if (trendAcc >= 1 / TREND_HZ) {
          trendAcc -= 1 / TREND_HZ;
          const tr = trendRef.current;
          const vals: Record<TrendChannel, number> = {
            rpm: r.out.rpm,
            torque: r.out.torqueNm,
            boost: r.out.boostBar,
            egt: r.out.egtC,
          };
          (Object.keys(vals) as TrendChannel[]).forEach((ch) => {
            const arr = tr.data[ch];
            if (tr.length < TREND_LEN) arr[tr.length] = vals[ch];
            else {
              arr.copyWithin(0, 1);
              arr[TREND_LEN - 1] = vals[ch];
            }
          });
          if (tr.length < TREND_LEN) tr.length++;
        }
      }

      uiAcc += frameS;
      if (uiAcc >= UI_INTERVAL_S && latest) {
        uiAcc = 0;
        setOut(latest);
        setRefOut(latestRef);
        setTime(stateRef.current.time);
        setTrendVersion((v) => v + 1);
        if (pending.length) {
          const batch = pending.splice(0);
          setEvents((e) => [...batch.reverse(), ...e].slice(0, 40));
        }
        simStatusStore.set({ active: true, running: latest.phase !== 'off', rpm: latest.rpm });
      }
      raf = requestAnimationFrame(frame);
    };

    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      simStatusStore.set({ active: false, running: false, rpm: 0 });
    };
  }, []);

  const setIgnition = useCallback((ignition: boolean) => setInputs((i) => ({ ...i, ignition })), []);
  const setPedal = useCallback((pedal: number) => setInputs((i) => ({ ...i, pedal: Math.min(1, Math.max(0, pedal)) })), []);
  const setLoad = useCallback((load: LoadMode) => setInputs((i) => ({ ...i, load })), []);
  const setDynoRpm = useCallback((dynoRpm: number) => setInputs((i) => ({ ...i, dynoRpm })), []);

  const reset = useCallback((warm: boolean) => {
    stateRef.current = initialState({ warm });
    refStateRef.current = stateRef.current;
    trendRef.current.length = 0;
    setInputs((i) => ({ ...i, ignition: false, pedal: 0 }));
    setEvents([]);
  }, []);

  return { out, refOut, time, inputs, events, trend: trendRef.current, trendVersion, setIgnition, setPedal, setLoad, setDynoRpm, reset };
}
