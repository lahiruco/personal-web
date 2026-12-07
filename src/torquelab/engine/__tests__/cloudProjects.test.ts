import { describe, expect, it } from 'vitest';
import type { SupabaseClient } from '@supabase/supabase-js';
import { createProject, saveVersion } from '../projects';
import {
  cloudError,
  createCloudProjectStore,
  projectToRow,
  rowsToBundle,
  rowsToSummaries,
  versionToRow,
  type ProjectRow,
  type VersionRow,
} from '@/torquelab/lib/cloudProjectStore';
import { ProjectStoreError } from '@/torquelab/lib/projectStore';
import { engine, scale2D, stock } from './helpers';

const uuid = () => crypto.randomUUID();
const base = () => createProject({ name: 'Cloud test', engine, maps: stock().maps }, { project: uuid(), version: uuid() }, Date.UTC(2026, 11, 7));
const two = () => {
  const b = base();
  const r = saveVersion(b, { ...stock().maps, injectionQuantity: scale2D(stock().maps.injectionQuantity, 1.05) }, engine, '+5%', uuid(), Date.UTC(2026, 11, 8));
  if (!r.ok) throw new Error('save failed');
  return r.bundle;
};

/** A minimal in-memory stand-in for the parts of the Supabase client the store uses. */
function fakeDb(opts: { failInsert?: Record<string, { code: string; message: string }> } = {}) {
  const tables: Record<string, Record<string, unknown>[]> = { torquelab_projects: [], torquelab_versions: [] };
  const from = (table: string) => {
    let op: 'select' | 'insert' | 'update' | 'delete' = 'select';
    let payload: unknown = null;
    const filters: [string, unknown][] = [];
    let single = false;
    const rows = () => tables[table].filter((r) => filters.every(([k, v]) => r[k] === v));
    const exec = () => {
      if (op === 'insert') {
        const err = opts.failInsert?.[table];
        if (err) return { data: null, error: err };
        const list = (Array.isArray(payload) ? payload : [payload]) as Record<string, unknown>[];
        const clash = (r: Record<string, unknown>, t: Record<string, unknown>) => t.id === r.id || (r.number !== undefined && t.project_id === r.project_id && t.number === r.number);
        if (list.some((r) => tables[table].some((t) => clash(r, t)))) return { data: null, error: { code: '23505', message: 'duplicate' } };
        tables[table].push(...list.map((r) => ({ ...r })));
        return { data: null, error: null };
      }
      if (op === 'update') {
        const hit = rows();
        hit.forEach((r) => Object.assign(r, payload));
        return { data: hit.map((r) => ({ id: r.id })), error: null };
      }
      if (op === 'delete') {
        const hit = new Set(rows());
        tables[table] = tables[table].filter((r) => !hit.has(r));
        // on delete cascade
        if (table === 'torquelab_projects') tables.torquelab_versions = tables.torquelab_versions.filter((v) => tables.torquelab_projects.some((p) => p.id === v.project_id));
        return { data: null, error: null };
      }
      const data = rows().map((r) => structuredClone(r));
      return { data: single ? (data[0] ?? null) : data, error: null };
    };
    const b = {
      select: () => b,
      order: () => b,
      eq: (k: string, v: unknown) => (filters.push([k, v]), b),
      maybeSingle: () => ((single = true), b),
      insert: (p: unknown) => ((op = 'insert'), (payload = p), b),
      update: (p: unknown) => ((op = 'update'), (payload = p), b),
      delete: () => ((op = 'delete'), b),
      then: (res: (v: unknown) => unknown, rej?: (e: unknown) => unknown) => Promise.resolve(exec()).then(res, rej),
    };
    return b;
  };
  return { db: { from } as unknown as SupabaseClient, tables };
}

describe('cloud project rows', () => {
  it('round-trips a bundle through table rows', () => {
    const b = two();
    const back = rowsToBundle(projectToRow(b.project), b.versions.map(versionToRow).reverse());
    expect(back).toEqual(b);
  });

  it('drops rows that do not check out', () => {
    const b = base();
    const row = projectToRow(b.project);
    expect(rowsToBundle({ ...row, engine: 'nope' } as ProjectRow, b.versions.map(versionToRow))).toBeNull();
    expect(rowsToBundle(row, [{ ...versionToRow(b.versions[0]), maps: null } as unknown as VersionRow])).toBeNull();
  });

  it('summarises projects newest first with their latest version', () => {
    const a = two();
    const b = base();
    b.project.updatedAt = a.project.updatedAt + 1;
    const heads = [...a.versions, ...b.versions].map(versionToRow);
    const s = rowsToSummaries([projectToRow(a.project), projectToRow(b.project), { ...projectToRow(b.project), id: uuid(), engine: null }], heads);
    expect(s.map((x) => x.project.id)).toEqual([b.project.id, a.project.id]);
    expect(s[1]).toMatchObject({ versionCount: 2, latest: { number: 2, note: '+5%' } });
  });

  it('explains database errors in plain words', () => {
    expect(cloudError({ code: 'PGRST205', message: 'Could not find the table' }, 'x').message).toMatch(/migration/);
    expect(cloudError({ code: '23505' }, 'x').message).toMatch(/already exists/);
    expect(cloudError({ code: '42501', message: 'new row violates row-level security policy' }, 'x').message).toMatch(/sign in again/i);
    expect(cloudError({ message: 'TypeError: Failed to fetch' }, 'x').message).toMatch(/connection/);
    expect(cloudError(null, 'Fallback.')).toBeInstanceOf(ProjectStoreError);
  });
});

describe('cloud project store', () => {
  it('adds, lists, updates, versions and deletes', async () => {
    const { db, tables } = fakeDb();
    const store = createCloudProjectStore(db);
    const b = two();
    await store.addBundle(b);
    expect(await store.get(b.project.id)).toEqual(b);
    expect((await store.list())[0]).toMatchObject({ versionCount: 2 });

    await store.updateProject({ ...b.project, name: 'Renamed', updatedAt: b.project.updatedAt + 5 });
    expect((await store.get(b.project.id))?.project.name).toBe('Renamed');

    await expect(store.addVersion({ ...b.versions[1], id: uuid() }, Date.now())).rejects.toThrow(/already exists/);

    await store.deleteProject(b.project.id);
    expect(await store.get(b.project.id)).toBeNull();
    expect(tables.torquelab_projects).toHaveLength(0);
  });

  it('removes the project again when its versions fail to save', async () => {
    const { db, tables } = fakeDb({ failInsert: { torquelab_versions: { code: '23514', message: 'check violation' } } });
    const store = createCloudProjectStore(db);
    await expect(store.addBundle(base())).rejects.toThrow(/out of range/);
    expect(tables.torquelab_projects).toHaveLength(0);
  });

  it('reports a rename of a project that is gone', async () => {
    const store = createCloudProjectStore(fakeDb().db);
    await expect(store.updateProject(base().project)).rejects.toThrow(/no longer exists/);
  });
});
