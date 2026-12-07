/**
 * Project files: a JSON export of one or more projects with their versions.
 * Imported files are untrusted, so every field is checked and maps are
 * clamped to the values the virtual ECU can store.
 */
import type { CalibrationMaps, EngineProfile, Map1D, Map2D, MapId } from '@/torquelab/types';
import { MAP_IDS, MAP_LIMITS } from '../calibration/mapOps';
import { specFingerprint } from '../calibration/stock';
import { defaultHardwareLimits } from '../models/hardware';
import { DESCRIPTION_MAX, NOTE_MAX, cleanName, cleanNote } from './projects';
import type { ProjectBundle, ProjectVersion } from './types';

export const PROJECT_FILE_FORMAT = 'torquelab-projects';
export const PROJECT_FILE_VERSION = 1;
/** Refuse files bigger than this, in characters */
export const PROJECT_FILE_MAX = 5_000_000;

export interface ProjectFile {
  format: typeof PROJECT_FILE_FORMAT;
  version: typeof PROJECT_FILE_VERSION;
  exportedAt: string;
  /** Reminder carried in every file */
  notice: string;
  projects: ProjectBundle[];
}

export const PROJECT_FILE_NOTICE =
  'TorqueLab educational project. Maps belong to a virtual engine and are simulated — not a format for, or data from, any real ECU.';

export function exportProjects(bundles: ProjectBundle[], now: number): ProjectFile {
  return {
    format: PROJECT_FILE_FORMAT,
    version: PROJECT_FILE_VERSION,
    exportedAt: new Date(now).toISOString(),
    notice: PROJECT_FILE_NOTICE,
    projects: structuredClone(bundles),
  };
}

export function projectFileName(bundles: ProjectBundle[], now: number): string {
  const day = new Date(now).toISOString().slice(0, 10);
  const base =
    bundles.length === 1
      ? bundles[0].project.name
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-|-$/g, '') || 'project'
      : `${bundles.length}-projects`;
  return `torquelab-${base}-${day}.json`;
}

// ── Import ────────────────────────────────────────────────────────────────
export type ImportResult = { ok: true; bundles: ProjectBundle[]; warnings: string[] } | { ok: false; error: string };

class Invalid extends Error {}

const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);
const num = (v: unknown, what: string): number => {
  if (typeof v !== 'number' || !Number.isFinite(v)) throw new Invalid(`${what} is not a number`);
  return v;
};
const pos = (v: unknown, what: string): number => {
  const n = num(v, what);
  if (n <= 0) throw new Invalid(`${what} must be positive`);
  return n;
};
const str = (v: unknown, what: string, max = 200): string => {
  if (typeof v !== 'string') throw new Invalid(`${what} is missing`);
  return v.slice(0, max);
};
const oneOf = <T extends string>(v: unknown, opts: readonly T[], what: string): T => {
  if (!opts.includes(v as T)) throw new Invalid(`${what} is not recognised`);
  return v as T;
};

function axis(v: unknown, what: string): number[] {
  if (!isObj(v) || !Array.isArray(v.values) || v.values.length < 1 || v.values.length > 64) throw new Invalid(`${what} axis is invalid`);
  const values = v.values.map((x, i) => num(x, `${what} axis value ${i + 1}`));
  for (let i = 1; i < values.length; i++) if (values[i] <= values[i - 1]) throw new Invalid(`${what} axis must increase`);
  return values;
}

function readMap(id: MapId, v: unknown, clamped: Set<MapId>): Map1D | Map2D {
  if (!isObj(v)) throw new Invalid(`Map ${id} is missing`);
  const lim = MAP_LIMITS[id];
  const fit = (x: unknown, where: string) => {
    const n = num(x, `${id} ${where}`);
    const c = Math.min(lim.max, Math.max(lim.min, n));
    if (c !== n) clamped.add(id);
    return c;
  };
  const xs = axis(v.x, id);
  const meta = {
    id,
    label: str(v.label, `${id} label`, 80),
    unit: str(v.unit, `${id} unit`, 20),
    description: typeof v.description === 'string' ? v.description.slice(0, 400) : '',
  };
  const xAxis = { label: str((v.x as Record<string, unknown>).label, `${id} axis label`, 60), unit: str((v.x as Record<string, unknown>).unit, `${id} axis unit`, 20), values: xs };
  const is2d = id !== 'torqueLimiter' && id !== 'smokeLimiter';
  if (!is2d) {
    if (v.kind !== '1d' || !Array.isArray(v.values) || v.values.length !== xs.length) throw new Invalid(`Map ${id} has the wrong shape`);
    return { kind: '1d', ...meta, x: xAxis, values: v.values.map((x, i) => fit(x, `point ${i + 1}`)) };
  }
  const ys = axis(v.y, `${id} row`);
  if (v.kind !== '2d' || !Array.isArray(v.values) || v.values.length !== ys.length) throw new Invalid(`Map ${id} has the wrong shape`);
  const values = v.values.map((row, j) => {
    if (!Array.isArray(row) || row.length !== xs.length) throw new Invalid(`Map ${id} row ${j + 1} has the wrong length`);
    return row.map((x, i) => fit(x, `cell ${i + 1},${j + 1}`));
  });
  const y = v.y as Record<string, unknown>;
  return { kind: '2d', ...meta, x: xAxis, y: { label: str(y.label, `${id} row label`, 60), unit: str(y.unit, `${id} row unit`, 20), values: ys }, values };
}

export function readMaps(v: unknown, clamped: Set<MapId> = new Set()): CalibrationMaps {
  if (!isObj(v)) throw new Invalid('Calibration maps are missing');
  return Object.fromEntries(MAP_IDS.map((id) => [id, readMap(id, v[id], clamped)])) as unknown as CalibrationMaps;
}

export function readEngine(v: unknown): EngineProfile {
  if (!isObj(v)) throw new Invalid('Engine is missing');
  const g = isObj(v.geometry) ? v.geometry : {};
  const ind = isObj(v.induction) ? v.induction : {};
  const fs = isObj(v.fuelSystem) ? v.fuelSystem : {};
  const lim = isObj(v.limits) ? v.limits : {};
  const r = isObj(v.rated) ? v.rated : {};
  const base: Omit<EngineProfile, 'hardware'> = {
    id: str(v.id, 'Engine id', 80),
    code: str(v.code, 'Engine code', 40),
    name: str(v.name, 'Engine name', 120),
    description: typeof v.description === 'string' ? v.description.slice(0, 600) : '',
    builtIn: v.builtIn === true,
    baseId: typeof v.baseId === 'string' ? v.baseId.slice(0, 80) : undefined,
    geometry: {
      layout: oneOf(g.layout, ['inline', 'vee'] as const, 'Cylinder layout'),
      cylinders: Math.round(pos(g.cylinders, 'Cylinders')),
      boreMm: pos(g.boreMm, 'Bore'),
      strokeMm: pos(g.strokeMm, 'Stroke'),
      compressionRatio: pos(g.compressionRatio, 'Compression ratio'),
      valvesPerCylinder: Math.round(pos(g.valvesPerCylinder, 'Valves per cylinder')),
    },
    induction: {
      type: oneOf(ind.type, ['naturally-aspirated', 'turbocharged'] as const, 'Induction'),
      turbo: oneOf(ind.turbo, ['fixed-geometry', 'wastegate', 'variable-geometry'] as const, 'Turbo type'),
      maxBoostBar: num(ind.maxBoostBar, 'Max boost'),
      intercooled: ind.intercooled === true,
    },
    fuelSystem: {
      fuel: oneOf(fs.fuel, ['diesel', 'petrol'] as const, 'Fuel'),
      injection: oneOf(fs.injection, ['common-rail', 'unit-injector', 'port', 'direct'] as const, 'Injection system'),
      maxRailPressureBar: pos(fs.maxRailPressureBar, 'Max rail pressure'),
      injectionEventsPerCycle: Math.round(pos(fs.injectionEventsPerCycle, 'Injection events')),
    },
    limits: { idleRpm: pos(lim.idleRpm, 'Idle speed'), redlineRpm: pos(lim.redlineRpm, 'Redline'), egtLimitC: pos(lim.egtLimitC, 'EGT limit') },
    rated: {
      powerKw: pos(r.powerKw, 'Rated power'),
      powerRpm: pos(r.powerRpm, 'Power speed'),
      torqueNm: pos(r.torqueNm, 'Rated torque'),
      torqueRpmFrom: pos(r.torqueRpmFrom, 'Torque band start'),
      torqueRpmTo: pos(r.torqueRpmTo, 'Torque band end'),
    },
  };
  if (base.limits.redlineRpm <= base.limits.idleRpm) throw new Invalid('Redline must be above idle speed');
  const h = isObj(v.hardware) ? v.hardware : null;
  const hardware = h
    ? { designTorqueNm: pos(h.designTorqueNm, 'Design torque'), turboMaxBoostBar: num(h.turboMaxBoostBar, 'Turbo max boost'), injectorMaxMg: pos(h.injectorMaxMg, 'Injector capacity') }
    : defaultHardwareLimits(base);
  return { ...base, hardware };
}

function readBundle(v: unknown, n: number, warnings: string[]): ProjectBundle {
  if (!isObj(v) || !isObj(v.project) || !Array.isArray(v.versions)) throw new Invalid(`Project ${n} is incomplete`);
  const p = v.project;
  const engine = readEngine(p.engine);
  const name = cleanName(typeof p.name === 'string' ? p.name : '', `Imported project ${n}`);
  const projectId = str(p.id, `Project ${n} id`, 80);
  const createdAt = typeof p.createdAt === 'number' ? p.createdAt : 0;
  const clamped = new Set<MapId>();
  const versions: ProjectVersion[] = v.versions.map((x, i) => {
    if (!isObj(x)) throw new Invalid(`${name}: version ${i + 1} is invalid`);
    return {
      id: str(x.id, `${name}: version ${i + 1} id`, 80),
      projectId,
      number: Math.round(pos(x.number, `${name}: version number`)),
      note: cleanNote(typeof x.note === 'string' ? x.note : '').slice(0, NOTE_MAX),
      maps: readMaps(x.maps, clamped),
      specFingerprint: typeof x.specFingerprint === 'string' ? x.specFingerprint : specFingerprint(engine),
      createdAt: typeof x.createdAt === 'number' ? x.createdAt : createdAt,
      restoredFrom: typeof x.restoredFrom === 'number' ? x.restoredFrom : null,
    };
  });
  if (versions.length === 0) throw new Invalid(`${name} has no versions`);
  if (new Set(versions.map((x) => x.number)).size !== versions.length) throw new Invalid(`${name} has duplicate version numbers`);
  versions.sort((a, b) => a.number - b.number);
  if (clamped.size) warnings.push(`${name}: some values were outside the virtual ECU’s range and were clamped (${[...clamped].join(', ')}).`);
  return {
    project: {
      id: projectId,
      name,
      description: typeof p.description === 'string' ? p.description.trim().slice(0, DESCRIPTION_MAX) : '',
      engine,
      createdAt,
      updatedAt: typeof p.updatedAt === 'number' ? p.updatedAt : createdAt,
    },
    versions,
  };
}

/** Parse and check a project file. Never throws. */
export function parseProjectFile(text: string): ImportResult {
  if (text.length > PROJECT_FILE_MAX) return { ok: false, error: 'The file is too large to be a TorqueLab project.' };
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    return { ok: false, error: 'The file is not valid JSON.' };
  }
  if (!isObj(data) || data.format !== PROJECT_FILE_FORMAT) return { ok: false, error: 'This is not a TorqueLab project file.' };
  if (data.version !== PROJECT_FILE_VERSION) return { ok: false, error: `Unsupported project file version (${String(data.version)}).` };
  if (!Array.isArray(data.projects) || data.projects.length === 0) return { ok: false, error: 'The file contains no projects.' };
  const warnings: string[] = [];
  try {
    return { ok: true, bundles: data.projects.map((b, i) => readBundle(b, i + 1, warnings)), warnings };
  } catch (e) {
    if (e instanceof Invalid) return { ok: false, error: e.message };
    throw e;
  }
}

/**
 * Give imported projects fresh ids so they never overwrite an existing
 * project, and mark names that are already taken.
 */
export function rekeyImported(bundles: ProjectBundle[], takenNames: string[], newId: () => string, now: number): ProjectBundle[] {
  const names = new Set(takenNames.map((n) => n.toLowerCase()));
  return bundles.map((b) => {
    const projectId = newId();
    let name = b.project.name;
    if (names.has(name.toLowerCase())) name = cleanName(`${name} (imported)`);
    names.add(name.toLowerCase());
    return {
      project: { ...b.project, id: projectId, name, updatedAt: now },
      versions: b.versions.map((v) => ({ ...v, id: newId(), projectId })),
    };
  });
}

/** Read projects kept in storage, skipping any entry that no longer checks out. */
export function readStoredBundles(raw: unknown): ProjectBundle[] {
  if (!Array.isArray(raw)) return [];
  const out: ProjectBundle[] = [];
  raw.forEach((b, i) => {
    try {
      out.push(readBundle(b, i + 1, []));
    } catch (e) {
      if (!(e instanceof Invalid)) throw e;
    }
  });
  return out;
}
