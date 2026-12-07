'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import type { CalibrationProjectLink } from '@/torquelab/types';
import { planOpen, type ProjectBundle, type ProjectSummary, type ProjectVersion } from '@/torquelab/engine/projects';
import { browserProjectStore, newId, type ProjectStore } from '@/torquelab/lib/projectStore';
import { createCloudProjectStore } from '@/torquelab/lib/cloudProjectStore';
import { useTorqueLab } from './useTorqueLab';
import { useAccount } from './useAccount';

/**
 * The store projects are read from and written to: the user's account when
 * signed in, this browser otherwise. Null until it's known which.
 */
export function useProjectStore(): ProjectStore | null {
  const { hydrated } = useTorqueLab();
  const { status, client, user } = useAccount();
  const userId = user?.id;
  return useMemo(() => {
    if (!hydrated || status === 'loading') return null;
    if (status === 'signedIn' && client && userId) return createCloudProjectStore(client);
    return browserProjectStore();
  }, [hydrated, status, client, userId]);
}

const message = (e: unknown) => (e instanceof Error ? e.message : 'Something went wrong.');

export function useProjectList(store: ProjectStore | null) {
  const [list, setList] = useState<ProjectSummary[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const refresh = useCallback(async () => {
    if (!store) return;
    try {
      setList(await store.list());
      setError(null);
    } catch (e) {
      setError(message(e));
    }
  }, [store]);
  useEffect(() => void refresh(), [refresh]);
  return { list, error, refresh };
}

export function useProjectBundle(store: ProjectStore | null, id: string) {
  const [bundle, setBundle] = useState<ProjectBundle | null | undefined>(undefined);
  const [error, setError] = useState<string | null>(null);
  const refresh = useCallback(async () => {
    if (!store) return;
    try {
      setBundle(await store.get(id));
      setError(null);
    } catch (e) {
      setError(message(e));
    }
  }, [store, id]);
  useEffect(() => void refresh(), [refresh]);
  /** undefined while loading, null when the project doesn't exist */
  return { bundle, setBundle, error, refresh };
}

export const linkOf = (b: ProjectBundle, v: ProjectVersion): CalibrationProjectLink => ({ projectId: b.project.id, projectName: b.project.name, version: v.number });

/** Keeps workspace calibrations' project links in step when a project is renamed or deleted. */
export function useProjectLinks() {
  const tl = useTorqueLab();
  return useMemo(() => {
    const linked = (projectId: string) => tl.calibrations.filter((c) => c.project?.projectId === projectId);
    return {
      unlink: (projectId: string) => linked(projectId).forEach((c) => tl.linkCalibration(c.id, null)),
      rename: (projectId: string, projectName: string) =>
        linked(projectId).forEach((c) => c.project && tl.linkCalibration(c.id, { ...c.project, projectName })),
    };
  }, [tl]);
}

/**
 * Put a project version into the workspace and open it in the Calibration
 * editor: finds (or adds) the matching engine, then reuses or creates a
 * calibration linked to the version and makes it active.
 */
export function useOpenVersion() {
  const tl = useTorqueLab();
  const router = useRouter();
  return useCallback(
    (bundle: ProjectBundle, version: ProjectVersion) => {
      const plan = planOpen(bundle.project, tl.engines, `project-${newId().slice(0, 8)}`);
      let engine = bundle.project.engine;
      if (plan.kind === 'addEngine') {
        tl.addEngine(plan.engine);
        engine = plan.engine;
      } else {
        engine = tl.engines.find((e) => e.id === plan.engineId) ?? engine;
      }
      tl.selectEngine(engine.id);
      const existing = tl.calibrations.find(
        (c) =>
          c.engineId === engine.id &&
          c.project?.projectId === bundle.project.id &&
          c.project.version === version.number &&
          JSON.stringify(c.maps) === JSON.stringify(version.maps),
      );
      if (existing) tl.setActiveCalibration(engine.id, existing.id);
      else tl.createCalibration(engine, version.maps, `${bundle.project.name} · v${version.number}`.slice(0, 60), linkOf(bundle, version));
      router.push('/torquelab/calibration');
      return plan.kind;
    },
    [tl, router],
  );
}

export function formatWhen(ts: number): string {
  return new Date(ts).toLocaleString(undefined, { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}

/** Save a JSON value as a file download in the browser. */
export function downloadJson(data: unknown, fileName: string) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
