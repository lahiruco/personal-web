'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { Calibration, EngineProfile } from '@/torquelab/types';
import {
  DIAG_DT,
  NO_FAULT_SETUP,
  advanceDiagnostics,
  clearCodes as clearSessionCodes,
  createDiagnosticSession,
  setFaults as setSessionFaults,
  stepDiagnostics,
  type DiagnosticSession,
  type DriverInputs,
  type FaultSetup,
} from '@/torquelab/engine/diagnostics';

const TICK_MS = 50;
export const SPEEDS = [1, 5, 20] as const;
export type Speed = (typeof SPEEDS)[number];

// ── Scope: rolling record of what the ECU compared, in simulated time ────
export const SCOPE_SECONDS = 30;
export const SCOPE_HZ = 10;
export const SCOPE_LEN = SCOPE_SECONDS * SCOPE_HZ;

export const SCOPE_CHANNELS = [
  'rpm',
  'torque',
  'boostTarget',
  'boostMeasured',
  'boostTrue',
  'railTarget',
  'railMeasured',
  'coolantMeasured',
  'coolantTrue',
  'coolantModel',
  'mafMeasured',
  'mafExpected',
] as const;
export type ScopeChannel = (typeof SCOPE_CHANNELS)[number];

export interface ScopeBuffer {
  data: Record<ScopeChannel, Float32Array>;
  /** NaN where a channel had no value (e.g. the thermostat model when not running) */
  length: number;
}

function newScope(): ScopeBuffer {
  return { data: Object.fromEntries(SCOPE_CHANNELS.map((c) => [c, new Float32Array(SCOPE_LEN)])) as ScopeBuffer['data'], length: 0 };
}

function sample(scope: ScopeBuffer, s: DiagnosticSession) {
  const out = s.out;
  const sn = s.sensors;
  if (!out || !sn) return;
  const v: Record<ScopeChannel, number> = {
    rpm: out.rpm,
    torque: out.torqueNm,
    boostTarget: s.checks.boostTargetBar,
    boostMeasured: s.checks.boostMeasuredBar,
    boostTrue: out.boostBar,
    railTarget: s.checks.railTargetBar,
    railMeasured: sn.rail.value,
    coolantMeasured: sn.ect.value,
    coolantTrue: out.coolantC,
    coolantModel: s.thermostatModelC ?? NaN,
    mafMeasured: sn.maf.value,
    mafExpected: s.checks.mafExpectedGs,
  };
  const full = scope.length === SCOPE_LEN;
  for (const c of SCOPE_CHANNELS) {
    const arr = scope.data[c];
    if (full) arr.copyWithin(0, 1);
    arr[full ? SCOPE_LEN - 1 : scope.length] = v[c];
  }
  if (!full) scope.length++;
}

const SAMPLE_EVERY = Math.round(1 / SCOPE_HZ / DIAG_DT);

/**
 * Runs the Diagnostics page's own simulated engine + ECU. Independent of the
 * Engine Simulator page — each page has its own virtual engine.
 */
export function useDiagnosticsSession(engine: EngineProfile, calibration: Calibration) {
  const sessionRef = useRef<DiagnosticSession>(createDiagnosticSession(engine, calibration));
  const scopeRef = useRef<ScopeBuffer>(newScope());
  const stepCount = useRef(0);
  const [driver, setDriverState] = useState<DriverInputs>({ ignition: false, pedal: 0, load: 'neutral', holdRpm: 2000 });
  const driverRef = useRef(driver);
  driverRef.current = driver;
  const [speed, setSpeed] = useState<Speed>(1);
  const [paused, setPaused] = useState(false);
  const [version, setVersion] = useState(0);
  const bump = () => setVersion((v) => v + 1);

  const reset = useCallback(
    (opts: { coldStart?: boolean } = {}) => {
      const faults = sessionRef.current.faults;
      sessionRef.current = setSessionFaults(createDiagnosticSession(engine, calibration, opts), faults);
      scopeRef.current = newScope();
      setDriverState((d) => ({ ...d, ignition: false }));
      bump();
    },
    [engine, calibration],
  );

  // A different engine or calibration gets a fresh ECU (faults carry over).
  // Compare with what the session was built from, so re-running the effect
  // (React's dev double-run, or a re-created but identical calibration)
  // doesn't wipe a session that just started.
  const builtFrom = useRef<{ engine: EngineProfile; calibration: string } | null>(null);
  useEffect(() => {
    const cal = JSON.stringify(calibration.maps);
    const prev = builtFrom.current;
    builtFrom.current = { engine, calibration: cal };
    if (!prev || (prev.engine === engine && prev.calibration === cal)) return;
    reset();
  }, [reset, engine, calibration]);

  useEffect(() => {
    if (paused) return;
    const id = setInterval(() => {
      const steps = Math.round((TICK_MS / 1000) * speed / DIAG_DT);
      let s = sessionRef.current;
      for (let i = 0; i < steps; i++) {
        s = stepDiagnostics(s, driverRef.current);
        if (++stepCount.current % SAMPLE_EVERY === 0) sample(scopeRef.current, s);
      }
      sessionRef.current = s;
      bump();
    }, TICK_MS);
    return () => clearInterval(id);
  }, [paused, speed]);

  const setDriver = useCallback((patch: Partial<DriverInputs>) => setDriverState((d) => ({ ...d, ...patch })), []);

  const setFaults = useCallback((f: FaultSetup) => {
    sessionRef.current = setSessionFaults(sessionRef.current, f);
    bump();
  }, []);

  const clearCodes = useCallback(() => {
    sessionRef.current = clearSessionCodes(sessionRef.current);
    bump();
  }, []);

  /** Ignition off for a moment, then back on: a new key cycle. */
  const keyCycle = useCallback(() => {
    sessionRef.current = advanceDiagnostics(sessionRef.current, { ...driverRef.current, ignition: false, pedal: 0 }, 1.5);
    setDriverState((d) => ({ ...d, ignition: true }));
    bump();
  }, []);

  return {
    session: sessionRef.current,
    scope: scopeRef.current,
    version,
    driver,
    setDriver,
    speed,
    setSpeed,
    paused,
    setPaused,
    setFaults,
    clearCodes,
    keyCycle,
    reset,
    noFaults: () => setFaults(NO_FAULT_SETUP),
  };
}

export type DiagnosticsController = ReturnType<typeof useDiagnosticsSession>;
