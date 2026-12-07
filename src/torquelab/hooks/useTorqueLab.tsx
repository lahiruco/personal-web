'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { CalibrationMaps, CalibrationProjectLink, EngineProfile, OperatingMode, SavedCalibration, SavedDynoRun } from '@/torquelab/types';
import type { DynoConfig, DynoRunResult } from '@/torquelab/engine/dyno/types';
import { BUILT_IN_ENGINES, DEFAULT_ENGINE_ID, getBuiltInEngine } from '@/torquelab/data/engines';
import { clearWorkspace, loadWorkspace, saveWorkspace } from '@/torquelab/lib/storage';
import { defaultHardwareLimits } from '@/torquelab/engine/models/hardware';
import { specFingerprint } from '@/torquelab/engine/calibration/stock';
import { isUnitSystem, unitsOf, type UnitSystem, type Units } from '@/torquelab/lib/units';

interface Workspace {
  mode: OperatingMode;
  /** Display units; every calculation stays metric */
  units: UnitSystem;
  selectedEngineId: string;
  engines: EngineProfile[];
  /** User calibrations for all engines */
  calibrations: SavedCalibration[];
  /** Active calibration per engine id; missing = stock */
  activeCalibration: Record<string, string>;
  /** Dyno run history for all engines, oldest first */
  dynoRuns: SavedDynoRun[];
  /** Last dyno set-up used per engine id */
  dynoConfig: Record<string, DynoConfig>;
}

/** Runs kept per engine; the oldest non-baseline run is dropped beyond this */
export const MAX_DYNO_RUNS = 16;

interface TorqueLabContextValue extends Workspace {
  /** False until the saved workspace has been read from the browser */
  hydrated: boolean;
  engine: EngineProfile;
  setMode: (mode: OperatingMode) => void;
  setUnits: (units: UnitSystem) => void;
  /** Formatting helpers for the chosen unit system */
  u: Units;
  selectEngine: (id: string) => void;
  updateEngine: (id: string, update: (e: EngineProfile) => EngineProfile) => void;
  restoreEngine: (id: string) => void;
  duplicateEngine: (id: string) => string;
  /** Add a complete engine profile (e.g. from a project) as a user variant */
  addEngine: (engine: EngineProfile) => void;
  deleteEngine: (id: string) => void;
  isModified: (e: EngineProfile) => boolean;
  stockOf: (e: EngineProfile) => EngineProfile | undefined;
  resetWorkspace: () => void;
  // Calibrations
  /** Saved calibrations for an engine, oldest first */
  calibrationsFor: (engineId: string) => SavedCalibration[];
  /** The engine's active saved calibration, or null for stock */
  activeCalibrationFor: (engineId: string) => SavedCalibration | null;
  setActiveCalibration: (engineId: string, calibrationId: string | null) => void;
  /** Create a calibration from the given maps, make it active and return its id */
  createCalibration: (engine: EngineProfile, maps: CalibrationMaps, name?: string, project?: CalibrationProjectLink) => string;
  /** Record (or clear) which project version a calibration belongs to */
  linkCalibration: (id: string, project: CalibrationProjectLink | null) => void;
  updateCalibrationMaps: (id: string, maps: CalibrationMaps) => void;
  renameCalibration: (id: string, name: string) => void;
  deleteCalibration: (id: string) => void;
  // Dyno
  dynoRunsFor: (engineId: string) => SavedDynoRun[];
  /** Save a finished run and return its id */
  addDynoRun: (engineId: string, result: DynoRunResult, name: string) => string;
  renameDynoRun: (id: string, name: string) => void;
  deleteDynoRun: (id: string) => void;
  /** Make a run the engine's baseline, or clear the baseline with null */
  setDynoBaseline: (engineId: string, id: string | null) => void;
  setDynoConfig: (engineId: string, config: DynoConfig) => void;
}

const DEFAULT_WORKSPACE: Workspace = {
  mode: 'beginner',
  units: 'metric',
  selectedEngineId: DEFAULT_ENGINE_ID,
  engines: BUILT_IN_ENGINES.map((e) => structuredClone(e)),
  calibrations: [],
  activeCalibration: {},
  dynoRuns: [],
  dynoConfig: {},
};

/** Make sure every built-in engine exists and the selection is valid. */
function normalise(ws: Partial<Workspace> | null): Workspace {
  if (!ws) return DEFAULT_WORKSPACE;
  // Profiles saved before hardware limits existed get them from their stock
  // engine, or derived defaults for variants of unknown origin.
  const engines = (Array.isArray(ws.engines) ? ws.engines : []).map((e) =>
    e.hardware
      ? e
      : { ...e, hardware: structuredClone(getBuiltInEngine(e.builtIn ? e.id : (e.baseId ?? ''))?.hardware ?? defaultHardwareLimits(e)) },
  );
  for (const b of BUILT_IN_ENGINES) {
    if (!engines.some((e) => e.id === b.id)) engines.unshift(structuredClone(b));
  }
  const selectedEngineId = engines.some((e) => e.id === ws.selectedEngineId)
    ? (ws.selectedEngineId as string)
    : DEFAULT_ENGINE_ID;
  const mode: OperatingMode = ws.mode === 'advanced' ? 'advanced' : 'beginner';
  const units: UnitSystem = isUnitSystem(ws.units) ? ws.units : 'metric';
  const engineIds = new Set(engines.map((e) => e.id));
  const calibrations = (Array.isArray(ws.calibrations) ? ws.calibrations : []).filter(
    (c) => c && engineIds.has(c.engineId) && c.maps && typeof c.id === 'string',
  );
  const calIds = new Set(calibrations.map((c) => c.id));
  const activeCalibration = Object.fromEntries(
    Object.entries(ws.activeCalibration ?? {}).filter(([eid, cid]) => engineIds.has(eid) && calIds.has(cid)),
  );
  const dynoRuns = (Array.isArray(ws.dynoRuns) ? ws.dynoRuns : []).filter(
    (r) => r && typeof r.id === 'string' && engineIds.has(r.engineId) && Array.isArray(r.result?.points) && r.result.config,
  );
  const dynoConfig = Object.fromEntries(
    Object.entries(ws.dynoConfig ?? {}).filter(([eid, c]) => engineIds.has(eid) && c && typeof c === 'object'),
  );
  return { mode, units, selectedEngineId, engines, calibrations, activeCalibration, dynoRuns, dynoConfig };
}

/** Keeps at most MAX_DYNO_RUNS per engine, dropping the oldest non-baseline runs. */
function capRuns(runs: SavedDynoRun[], engineId: string): SavedDynoRun[] {
  const mine = runs.filter((r) => r.engineId === engineId);
  let excess = mine.length - MAX_DYNO_RUNS;
  if (excess <= 0) return runs;
  const drop = new Set<string>();
  for (const r of mine) {
    if (excess <= 0) break;
    if (!r.baseline) {
      drop.add(r.id);
      excess--;
    }
  }
  return runs.filter((r) => !drop.has(r.id));
}

const specOf = (e: EngineProfile) =>
  JSON.stringify([e.geometry, e.induction, e.fuelSystem, e.limits, e.hardware, e.rated]);

const TorqueLabContext = createContext<TorqueLabContextValue | null>(null);

export function TorqueLabProvider({ children }: { children: React.ReactNode }) {
  const [ws, setWs] = useState<Workspace>(DEFAULT_WORKSPACE);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setWs(normalise(loadWorkspace<Workspace>()));
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (hydrated) saveWorkspace(ws);
  }, [ws, hydrated]);

  const stockOf = useCallback(
    (e: EngineProfile) => getBuiltInEngine(e.builtIn ? e.id : (e.baseId ?? '')),
    [],
  );

  const setMode = useCallback((mode: OperatingMode) => setWs((s) => ({ ...s, mode })), []);
  const setUnits = useCallback((units: UnitSystem) => setWs((s) => ({ ...s, units })), []);
  const selectEngine = useCallback(
    (id: string) => setWs((s) => ({ ...s, selectedEngineId: id })),
    [],
  );
  const updateEngine = useCallback(
    (id: string, update: (e: EngineProfile) => EngineProfile) =>
      setWs((s) => ({ ...s, engines: s.engines.map((e) => (e.id === id ? update(e) : e)) })),
    [],
  );

  const restoreEngine = useCallback(
    (id: string) =>
      setWs((s) => ({
        ...s,
        engines: s.engines.map((e) => {
          if (e.id !== id) return e;
          const stock = stockOf(e);
          if (!stock) return e;
          // Keep the variant's identity; restore only its specification.
          return { ...structuredClone(stock), id: e.id, code: e.code, name: e.name, builtIn: e.builtIn, baseId: e.baseId };
        }),
      })),
    [stockOf],
  );

  const duplicateEngine = useCallback((id: string) => {
    const newId = `custom-${Date.now().toString(36)}`;
    setWs((s) => {
      const src = s.engines.find((e) => e.id === id);
      if (!src) return s;
      const variants = s.engines.filter((e) => !e.builtIn).length + 1;
      const copy: EngineProfile = {
        ...structuredClone(src),
        id: newId,
        code: `${src.code.replace(/-V\d+$/, '')}-V${variants}`,
        name: `${src.name} · Variant ${variants}`,
        builtIn: false,
        baseId: src.builtIn ? src.id : src.baseId,
      };
      return { ...s, engines: [...s.engines, copy], selectedEngineId: newId };
    });
    return newId;
  }, []);

  const addEngine = useCallback(
    (engine: EngineProfile) =>
      setWs((s) => (s.engines.some((e) => e.id === engine.id) ? s : { ...s, engines: [...s.engines, { ...structuredClone(engine), builtIn: false }] })),
    [],
  );

  const deleteEngine = useCallback(
    (id: string) =>
      setWs((s) => {
        const target = s.engines.find((e) => e.id === id);
        if (!target || target.builtIn) return s;
        const engines = s.engines.filter((e) => e.id !== id);
        const selectedEngineId = s.selectedEngineId === id ? DEFAULT_ENGINE_ID : s.selectedEngineId;
        const { [id]: _removed, ...activeCalibration } = s.activeCalibration;
        const calibrations = s.calibrations.filter((c) => c.engineId !== id);
        const dynoRuns = s.dynoRuns.filter((r) => r.engineId !== id);
        const { [id]: _cfg, ...dynoConfig } = s.dynoConfig;
        return { ...s, engines, selectedEngineId, calibrations, activeCalibration, dynoRuns, dynoConfig };
      }),
    [],
  );

  const isModified = useCallback(
    (e: EngineProfile) => {
      const stock = stockOf(e);
      return stock ? specOf(stock) !== specOf(e) : false;
    },
    [stockOf],
  );

  const resetWorkspace = useCallback(() => {
    clearWorkspace();
    setWs(normalise(null));
  }, []);

  // ── Calibrations ──────────────────────────────────────────────────────
  const calibrationsFor = useCallback((engineId: string) => ws.calibrations.filter((c) => c.engineId === engineId), [ws.calibrations]);
  const activeCalibrationFor = useCallback(
    (engineId: string) => ws.calibrations.find((c) => c.id === ws.activeCalibration[engineId]) ?? null,
    [ws.calibrations, ws.activeCalibration],
  );
  const setActiveCalibration = useCallback(
    (engineId: string, calibrationId: string | null) =>
      setWs((s) => {
        const { [engineId]: _prev, ...rest } = s.activeCalibration;
        return { ...s, activeCalibration: calibrationId ? { ...rest, [engineId]: calibrationId } : rest };
      }),
    [],
  );
  const createCalibration = useCallback((engine: EngineProfile, maps: CalibrationMaps, name?: string, project?: CalibrationProjectLink) => {
    const id = `cal-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
    setWs((s) => {
      const n = s.calibrations.filter((c) => c.engineId === engine.id).length + 1;
      const now = Date.now();
      const cal: SavedCalibration = {
        id,
        name: name ?? `${engine.code} map ${n}`,
        engineId: engine.id,
        stock: false,
        maps: structuredClone(maps),
        createdAt: now,
        updatedAt: now,
        specFingerprint: specFingerprint(engine),
        ...(project ? { project: { ...project } } : {}),
      };
      return { ...s, calibrations: [...s.calibrations, cal], activeCalibration: { ...s.activeCalibration, [engine.id]: id } };
    });
    return id;
  }, []);
  const linkCalibration = useCallback(
    (id: string, project: CalibrationProjectLink | null) =>
      setWs((s) => ({
        ...s,
        calibrations: s.calibrations.map((c) => {
          if (c.id !== id) return c;
          const { project: _old, ...rest } = c;
          return project ? { ...rest, project: { ...project } } : rest;
        }),
      })),
    [],
  );
  const updateCalibrationMaps = useCallback(
    (id: string, maps: CalibrationMaps) =>
      setWs((s) => ({ ...s, calibrations: s.calibrations.map((c) => (c.id === id ? { ...c, maps, updatedAt: Date.now() } : c)) })),
    [],
  );
  const renameCalibration = useCallback(
    (id: string, name: string) =>
      setWs((s) => ({
        ...s,
        calibrations: s.calibrations.map((c) => (c.id === id && name.trim() ? { ...c, name: name.trim().slice(0, 60), updatedAt: Date.now() } : c)),
      })),
    [],
  );
  const deleteCalibration = useCallback(
    (id: string) =>
      setWs((s) => ({
        ...s,
        calibrations: s.calibrations.filter((c) => c.id !== id),
        activeCalibration: Object.fromEntries(Object.entries(s.activeCalibration).filter(([, cid]) => cid !== id)),
      })),
    [],
  );

  // ── Dyno ──────────────────────────────────────────────────────────────
  const dynoRunsFor = useCallback((engineId: string) => ws.dynoRuns.filter((r) => r.engineId === engineId), [ws.dynoRuns]);
  const addDynoRun = useCallback((engineId: string, result: DynoRunResult, name: string) => {
    const id = `run-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
    setWs((s) => {
      const run: SavedDynoRun = { id, name: name.trim().slice(0, 80) || 'Dyno run', engineId, createdAt: Date.now(), baseline: false, result: { ...result, trace: [] } };
      return { ...s, dynoRuns: capRuns([...s.dynoRuns, run], engineId) };
    });
    return id;
  }, []);
  const renameDynoRun = useCallback(
    (id: string, name: string) =>
      setWs((s) => ({ ...s, dynoRuns: s.dynoRuns.map((r) => (r.id === id && name.trim() ? { ...r, name: name.trim().slice(0, 80) } : r)) })),
    [],
  );
  const deleteDynoRun = useCallback((id: string) => setWs((s) => ({ ...s, dynoRuns: s.dynoRuns.filter((r) => r.id !== id) })), []);
  const setDynoBaseline = useCallback(
    (engineId: string, id: string | null) =>
      setWs((s) => ({ ...s, dynoRuns: s.dynoRuns.map((r) => (r.engineId === engineId ? { ...r, baseline: r.id === id } : r)) })),
    [],
  );
  const setDynoConfig = useCallback(
    (engineId: string, config: DynoConfig) => setWs((s) => ({ ...s, dynoConfig: { ...s.dynoConfig, [engineId]: config } })),
    [],
  );

  const engine = ws.engines.find((e) => e.id === ws.selectedEngineId) ?? ws.engines[0];

  const value = useMemo<TorqueLabContextValue>(
    () => ({
      ...ws,
      hydrated,
      engine,
      setMode,
      setUnits,
      u: unitsOf(ws.units),
      selectEngine,
      updateEngine,
      restoreEngine,
      duplicateEngine,
      addEngine,
      deleteEngine,
      isModified,
      stockOf,
      resetWorkspace,
      calibrationsFor,
      activeCalibrationFor,
      setActiveCalibration,
      createCalibration,
      linkCalibration,
      updateCalibrationMaps,
      renameCalibration,
      deleteCalibration,
      dynoRunsFor,
      addDynoRun,
      renameDynoRun,
      deleteDynoRun,
      setDynoBaseline,
      setDynoConfig,
    }),
    [
      ws, hydrated, engine, setMode, setUnits, selectEngine, updateEngine, restoreEngine, duplicateEngine, addEngine, deleteEngine, isModified, stockOf, resetWorkspace,
      calibrationsFor, activeCalibrationFor, setActiveCalibration, createCalibration, linkCalibration, updateCalibrationMaps, renameCalibration, deleteCalibration,
      dynoRunsFor, addDynoRun, renameDynoRun, deleteDynoRun, setDynoBaseline, setDynoConfig,
    ],
  );

  return <TorqueLabContext.Provider value={value}>{children}</TorqueLabContext.Provider>;
}

export function useTorqueLab(): TorqueLabContextValue {
  const ctx = useContext(TorqueLabContext);
  if (!ctx) throw new Error('useTorqueLab must be used inside <TorqueLabProvider>');
  return ctx;
}
