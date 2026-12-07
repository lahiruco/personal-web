import { describe, expect, it } from 'vitest';
import {
  PROJECT_FILE_FORMAT,
  compareVersions,
  createProject,
  exportProjects,
  latestVersion,
  parseProjectFile,
  planOpen,
  projectFileName,
  readStoredBundles,
  rekeyImported,
  renameProject,
  restoreVersion,
  saveVersion,
  summariseProject,
  type ProjectBundle,
} from '../projects';
import { specFingerprint } from '../calibration/stock';
import { createLocalProjectStore, ProjectStoreError } from '@/torquelab/lib/projectStore';
import { engine, scale2D, stock } from './helpers';

let n = 0;
const id = () => `id-${++n}`;
const base = () => createProject({ name: '  Stage 1   map ', engine, maps: stock().maps }, { project: id(), version: id() }, 1000);
const bumped = (k = 1.1) => ({ ...stock().maps, injectionQuantity: scale2D(stock().maps.injectionQuantity, k) });

describe('projects and versions', () => {
  it('creates a project with a first version', () => {
    const b = base();
    expect(b.project.name).toBe('Stage 1 map');
    expect(b.versions).toHaveLength(1);
    expect(b.versions[0]).toMatchObject({ number: 1, note: 'First version', restoredFrom: null, projectId: b.project.id });
    expect(b.versions[0].specFingerprint).toBe(specFingerprint(engine));
    // A copy, not a reference to the caller's engine.
    expect(b.project.engine).not.toBe(engine);
  });

  it('saves numbered versions and refuses an unchanged one', () => {
    const b = base();
    expect(saveVersion(b, stock().maps, engine, 'same', id(), 2000)).toEqual({ ok: false, reason: 'unchanged' });
    const r = saveVersion(b, bumped(), engine, '  More fuel  ', id(), 2000);
    if (!r.ok) throw new Error('expected save');
    expect(r.version).toMatchObject({ number: 2, note: 'More fuel' });
    expect(r.bundle.project.updatedAt).toBe(2000);
    expect(latestVersion(r.bundle.versions)?.number).toBe(2);
    // The original bundle is not modified.
    expect(b.versions).toHaveLength(1);
  });

  it('restores an old version as a new one without rewriting history', () => {
    let b = base();
    const r = saveVersion(b, bumped(), engine, 'v2', id(), 2000);
    if (!r.ok) throw new Error();
    b = r.bundle;
    const back = restoreVersion(b, 1, id(), 3000);
    if (!back.ok) throw new Error();
    expect(back.version).toMatchObject({ number: 3, restoredFrom: 1, note: 'Restored version 1' });
    expect(back.bundle.versions.map((v) => v.number)).toEqual([1, 2, 3]);
    expect(compareVersions(back.bundle.versions[0], back.version).changedCells).toBe(0);
    // Restoring the latest is a no-op.
    expect(restoreVersion(back.bundle, 3, id(), 4000).ok).toBe(false);
  });

  it('compares two versions map by map', () => {
    const b = base();
    const r = saveVersion(b, bumped(), engine, '', id(), 2000);
    if (!r.ok) throw new Error();
    const c = compareVersions(b.versions[0], r.version);
    expect(c.changedMaps).toEqual(['injectionQuantity']);
    expect(c.changedCells).toBeGreaterThan(10);
    expect(c.specDiffers).toBe(false);
  });

  it('renames and summarises', () => {
    const b = renameProject(base(), '', 'A note', 5000);
    expect(b.project.name).toBe('Stage 1 map');
    expect(b.project.description).toBe('A note');
    expect(summariseProject(b)).toMatchObject({ versionCount: 1, latest: { number: 1 } });
  });

  it('opens on a matching engine, or adds the project engine as a variant', () => {
    const b = base();
    expect(planOpen(b.project, [engine], 'new')).toEqual({ kind: 'existing', engineId: engine.id });
    const changed = { ...engine, limits: { ...engine.limits, redlineRpm: 4800 } };
    const plan = planOpen(b.project, [changed], 'new');
    expect(plan.kind).toBe('addEngine');
    if (plan.kind === 'addEngine') {
      expect(plan.engine).toMatchObject({ id: 'new', builtIn: false, baseId: engine.id });
      expect(specFingerprint(plan.engine)).toBe(specFingerprint(engine));
    }
  });
});

describe('project files', () => {
  const twoVersions = (): ProjectBundle => {
    const r = saveVersion(base(), bumped(), engine, 'v2', id(), 2000);
    if (!r.ok) throw new Error();
    return r.bundle;
  };

  it('round-trips through export and import', () => {
    const b = twoVersions();
    const text = JSON.stringify(exportProjects([b], 9000));
    const r = parseProjectFile(text);
    if (!r.ok) throw new Error(r.error);
    expect(r.warnings).toEqual([]);
    expect(r.bundles[0]).toEqual(b);
    expect(projectFileName([b], 0)).toBe('torquelab-stage-1-map-1970-01-01.json');
  });

  it('rejects files that are not projects', () => {
    expect(parseProjectFile('nope')).toMatchObject({ ok: false, error: 'The file is not valid JSON.' });
    expect(parseProjectFile('{"format":"other"}').ok).toBe(false);
    expect(parseProjectFile(JSON.stringify({ format: PROJECT_FILE_FORMAT, version: 99, projects: [] })).ok).toBe(false);
  });

  it('rejects broken maps and engines with a clear message', () => {
    const file = exportProjects([twoVersions()], 0);
    const bad = structuredClone(file);
    (bad.projects[0].versions[1].maps.injectionQuantity.values as unknown[]).pop();
    expect(parseProjectFile(JSON.stringify(bad))).toEqual({ ok: false, error: 'Map injectionQuantity has the wrong shape' });
    const noBore = structuredClone(file);
    (noBore.projects[0].project.engine.geometry as unknown as Record<string, unknown>).boreMm = 'big';
    expect(parseProjectFile(JSON.stringify(noBore))).toEqual({ ok: false, error: 'Bore is not a number' });
    const dup = structuredClone(file);
    dup.projects[0].versions[1].number = 1;
    expect(parseProjectFile(JSON.stringify(dup)).ok).toBe(false);
  });

  it('clamps out-of-range values and warns', () => {
    const file = exportProjects([twoVersions()], 0);
    file.projects[0].versions[1].maps.railPressure.values[0][0] = 99999;
    const r = parseProjectFile(JSON.stringify(file));
    if (!r.ok) throw new Error(r.error);
    expect(r.bundles[0].versions[1].maps.railPressure.values[0][0]).toBe(3000);
    expect(r.warnings[0]).toContain('railPressure');
  });

  it('gives imports fresh ids and avoids name clashes', () => {
    const b = twoVersions();
    let k = 0;
    const [out] = rekeyImported([b], ['stage 1 map'], () => `new-${++k}`, 7);
    expect(out.project.id).toBe('new-1');
    expect(out.project.name).toBe('Stage 1 map (imported)');
    expect(out.versions.every((v) => v.projectId === 'new-1' && v.id.startsWith('new-'))).toBe(true);
  });

  it('skips corrupt stored entries', () => {
    const good = base();
    expect(readStoredBundles([good, { project: {} }, 'x'])).toEqual([good]);
    expect(readStoredBundles(null)).toEqual([]);
  });
});

describe('browser project store', () => {
  const memory = () => {
    let data: unknown = [];
    return { read: () => structuredClone(data), write: (d: unknown) => (data = structuredClone(d)) };
  };

  it('adds, lists, versions, renames and deletes', async () => {
    const store = createLocalProjectStore(memory());
    const a = base();
    const b = createProject({ name: 'Other', engine, maps: stock().maps }, { project: id(), version: id() }, 5000);
    await store.addBundle(a);
    await store.addBundle(b);
    expect((await store.list()).map((s) => s.project.name)).toEqual(['Other', 'Stage 1 map']);

    const r = saveVersion(a, bumped(), engine, 'v2', id(), 9000);
    if (!r.ok) throw new Error();
    await store.addVersion(r.version, 9000);
    const list = await store.list();
    expect(list[0]).toMatchObject({ versionCount: 2, latest: { number: 2, note: 'v2' } });
    await expect(store.addVersion(r.version, 9001)).rejects.toBeInstanceOf(ProjectStoreError);

    await store.updateProject({ ...a.project, name: 'Renamed' });
    expect((await store.get(a.project.id))?.project.name).toBe('Renamed');
    await store.deleteProject(a.project.id);
    expect(await store.get(a.project.id)).toBeNull();
    expect(await store.list()).toHaveLength(1);
  });

  it('reports a full browser storage as a store error', async () => {
    const store = createLocalProjectStore({
      read: () => [],
      write: () => {
        throw new Error('QuotaExceededError');
      },
    });
    await expect(store.addBundle(base())).rejects.toThrow(/storage is full/);
  });
});
