'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { EngineProfile, OperatingMode } from '@/torquelab/types';
import { BUILT_IN_ENGINES, DEFAULT_ENGINE_ID, getBuiltInEngine } from '@/torquelab/data/engines';
import { clearWorkspace, loadWorkspace, saveWorkspace } from '@/torquelab/lib/storage';

interface Workspace {
  mode: OperatingMode;
  selectedEngineId: string;
  engines: EngineProfile[];
}

interface TorqueLabContextValue extends Workspace {
  /** False until the saved workspace has been read from the browser */
  hydrated: boolean;
  engine: EngineProfile;
  setMode: (mode: OperatingMode) => void;
  selectEngine: (id: string) => void;
  updateEngine: (id: string, update: (e: EngineProfile) => EngineProfile) => void;
  restoreEngine: (id: string) => void;
  duplicateEngine: (id: string) => string;
  deleteEngine: (id: string) => void;
  isModified: (e: EngineProfile) => boolean;
  stockOf: (e: EngineProfile) => EngineProfile | undefined;
  resetWorkspace: () => void;
}

const DEFAULT_WORKSPACE: Workspace = {
  mode: 'beginner',
  selectedEngineId: DEFAULT_ENGINE_ID,
  engines: BUILT_IN_ENGINES.map((e) => structuredClone(e)),
};

/** Make sure every built-in engine exists and the selection is valid. */
function normalise(ws: Partial<Workspace> | null): Workspace {
  if (!ws) return DEFAULT_WORKSPACE;
  const engines = Array.isArray(ws.engines) ? [...ws.engines] : [];
  for (const b of BUILT_IN_ENGINES) {
    if (!engines.some((e) => e.id === b.id)) engines.unshift(structuredClone(b));
  }
  const selectedEngineId = engines.some((e) => e.id === ws.selectedEngineId)
    ? (ws.selectedEngineId as string)
    : DEFAULT_ENGINE_ID;
  const mode: OperatingMode = ws.mode === 'advanced' ? 'advanced' : 'beginner';
  return { mode, selectedEngineId, engines };
}

const specOf = (e: EngineProfile) =>
  JSON.stringify([e.geometry, e.induction, e.fuelSystem, e.limits, e.rated]);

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

  const deleteEngine = useCallback(
    (id: string) =>
      setWs((s) => {
        const target = s.engines.find((e) => e.id === id);
        if (!target || target.builtIn) return s;
        const engines = s.engines.filter((e) => e.id !== id);
        const selectedEngineId = s.selectedEngineId === id ? DEFAULT_ENGINE_ID : s.selectedEngineId;
        return { ...s, engines, selectedEngineId };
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

  const engine = ws.engines.find((e) => e.id === ws.selectedEngineId) ?? ws.engines[0];

  const value = useMemo<TorqueLabContextValue>(
    () => ({
      ...ws,
      hydrated,
      engine,
      setMode,
      selectEngine,
      updateEngine,
      restoreEngine,
      duplicateEngine,
      deleteEngine,
      isModified,
      stockOf,
      resetWorkspace,
    }),
    [ws, hydrated, engine, setMode, selectEngine, updateEngine, restoreEngine, duplicateEngine, deleteEngine, isModified, stockOf, resetWorkspace],
  );

  return <TorqueLabContext.Provider value={value}>{children}</TorqueLabContext.Provider>;
}

export function useTorqueLab(): TorqueLabContextValue {
  const ctx = useContext(TorqueLabContext);
  if (!ctx) throw new Error('useTorqueLab must be used inside <TorqueLabProvider>');
  return ctx;
}
