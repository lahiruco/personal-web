/**
 * Project and version rules. Pure functions: callers pass in ids and the
 * current time, and store the results wherever they like (browser or cloud).
 */
import type { CalibrationMaps, EngineProfile, MapId } from '@/torquelab/types';
import { MAP_IDS, diffCalibration, type MapDiff } from '../calibration/mapOps';
import { specFingerprint } from '../calibration/stock';
import type { Project, ProjectBundle, ProjectSummary, ProjectVersion } from './types';

export const NAME_MAX = 80;
export const DESCRIPTION_MAX = 500;
export const NOTE_MAX = 280;

const clean = (s: string, max: number) => s.replace(/\s+/g, ' ').trim().slice(0, max);

export function cleanName(name: string, fallback = 'Untitled project'): string {
  return clean(name, NAME_MAX) || fallback;
}

export function cleanNote(note: string): string {
  return clean(note, NOTE_MAX);
}

export interface NewProjectInput {
  name: string;
  description?: string;
  engine: EngineProfile;
  maps: CalibrationMaps;
  note?: string;
}

/** A new project and its first version. */
export function createProject(input: NewProjectInput, ids: { project: string; version: string }, now: number): ProjectBundle {
  const project: Project = {
    id: ids.project,
    name: cleanName(input.name),
    description: (input.description ?? '').trim().slice(0, DESCRIPTION_MAX),
    engine: structuredClone(input.engine),
    createdAt: now,
    updatedAt: now,
  };
  const version: ProjectVersion = {
    id: ids.version,
    projectId: project.id,
    number: 1,
    note: cleanNote(input.note ?? '') || 'First version',
    maps: structuredClone(input.maps),
    specFingerprint: specFingerprint(input.engine),
    createdAt: now,
    restoredFrom: null,
  };
  return { project, versions: [version] };
}

export function latestVersion(versions: ProjectVersion[]): ProjectVersion | null {
  return versions.reduce<ProjectVersion | null>((a, v) => (!a || v.number > a.number ? v : a), null);
}

export function sameMaps(a: CalibrationMaps, b: CalibrationMaps): boolean {
  const axes = (m: CalibrationMaps[MapId]) => JSON.stringify([m.x.values, m.kind === '2d' ? m.y.values : null]);
  if (MAP_IDS.some((id) => axes(a[id]) !== axes(b[id]))) return false;
  const d = diffCalibration(a, b);
  return MAP_IDS.every((id) => d[id].changed === 0);
}

export type SaveResult = { ok: true; bundle: ProjectBundle; version: ProjectVersion } | { ok: false; reason: 'unchanged' };

/**
 * Save the maps as the next version. Refuses when nothing changed since the
 * latest version, so the history only holds real changes.
 */
export function saveVersion(
  bundle: ProjectBundle,
  maps: CalibrationMaps,
  engine: EngineProfile,
  note: string,
  id: string,
  now: number,
  restoredFrom: number | null = null,
): SaveResult {
  const last = latestVersion(bundle.versions);
  if (last && sameMaps(last.maps, maps)) return { ok: false, reason: 'unchanged' };
  const version: ProjectVersion = {
    id,
    projectId: bundle.project.id,
    number: (last?.number ?? 0) + 1,
    note: cleanNote(note) || (restoredFrom !== null ? `Restored version ${restoredFrom}` : `Version ${(last?.number ?? 0) + 1}`),
    maps: structuredClone(maps),
    specFingerprint: specFingerprint(engine),
    createdAt: now,
    restoredFrom,
  };
  return {
    ok: true,
    version,
    bundle: { project: { ...bundle.project, updatedAt: now }, versions: [...bundle.versions, version] },
  };
}

/** Make an earlier version the newest one again. History is never rewritten. */
export function restoreVersion(bundle: ProjectBundle, versionNumber: number, id: string, now: number): SaveResult {
  const v = bundle.versions.find((x) => x.number === versionNumber);
  if (!v) throw new Error(`Version ${versionNumber} not found`);
  return saveVersion(bundle, v.maps, bundle.project.engine, '', id, now, versionNumber);
}

export function renameProject(bundle: ProjectBundle, name: string, description: string | undefined, now: number): ProjectBundle {
  return {
    ...bundle,
    project: {
      ...bundle.project,
      name: cleanName(name, bundle.project.name),
      description: description === undefined ? bundle.project.description : description.trim().slice(0, DESCRIPTION_MAX),
      updatedAt: now,
    },
  };
}

export function summariseProject(bundle: ProjectBundle): ProjectSummary {
  const last = latestVersion(bundle.versions);
  return {
    project: bundle.project,
    versionCount: bundle.versions.length,
    latest: last && { id: last.id, number: last.number, note: last.note, createdAt: last.createdAt },
  };
}

// ── Comparing versions ────────────────────────────────────────────────────
export interface VersionComparison {
  maps: Record<MapId, MapDiff>;
  changedMaps: MapId[];
  changedCells: number;
  /** The two versions were saved against different engine specifications */
  specDiffers: boolean;
}

export function compareVersions(from: ProjectVersion, to: ProjectVersion): VersionComparison {
  const maps = diffCalibration(from.maps, to.maps);
  const changedMaps = MAP_IDS.filter((id) => maps[id].changed > 0);
  return {
    maps,
    changedMaps,
    changedCells: changedMaps.reduce((n, id) => n + maps[id].changed, 0),
    specDiffers: from.specFingerprint !== to.specFingerprint,
  };
}

// ── Opening a project in the workspace ────────────────────────────────────
export type OpenPlan =
  /** The workspace has this engine with the same specification */
  | { kind: 'existing'; engineId: string }
  /** The engine is missing or has changed: add the project's engine as a variant */
  | { kind: 'addEngine'; engine: EngineProfile };

export function planOpen(project: Project, engines: EngineProfile[], newEngineId: string): OpenPlan {
  const want = specFingerprint(project.engine);
  const same = engines.find((e) => e.id === project.engine.id && specFingerprint(e) === want) ?? engines.find((e) => specFingerprint(e) === want);
  if (same) return { kind: 'existing', engineId: same.id };
  const base = project.engine.builtIn ? project.engine.id : project.engine.baseId;
  return {
    kind: 'addEngine',
    engine: {
      ...structuredClone(project.engine),
      id: newEngineId,
      builtIn: false,
      baseId: base,
      name: project.engine.name.includes(project.name) ? project.engine.name : `${project.engine.name} · ${project.name}`.slice(0, NAME_MAX),
    },
  };
}
