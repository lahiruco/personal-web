/**
 * Projects kept in the signed-in user's account (Supabase tables
 * `torquelab_projects` and `torquelab_versions`, see
 * supabase/migrations/…_torquelab_projects.sql). Row-level security limits
 * every query to the user's own rows; the store adds no trust of its own.
 */
import type { SupabaseClient } from '@supabase/supabase-js';
import { readEngine, readStoredBundles, type Project, type ProjectBundle, type ProjectSummary, type ProjectVersion } from '@/torquelab/engine/projects';
import { ProjectStoreError, type ProjectStore } from './projectStore';

export const PROJECTS_TABLE = 'torquelab_projects';
export const VERSIONS_TABLE = 'torquelab_versions';

export interface ProjectRow {
  id: string;
  name: string;
  description: string;
  engine: unknown;
  created_at: string;
  updated_at: string;
}

export interface VersionRow {
  id: string;
  project_id: string;
  number: number;
  note: string;
  maps: unknown;
  spec_fingerprint: string;
  restored_from: number | null;
  created_at: string;
}

type VersionHead = Pick<VersionRow, 'id' | 'project_id' | 'number' | 'note' | 'created_at'>;

const PROJECT_COLUMNS = 'id,name,description,engine,created_at,updated_at';
const VERSION_COLUMNS = 'id,project_id,number,note,maps,spec_fingerprint,restored_from,created_at';
const HEAD_COLUMNS = 'id,project_id,number,note,created_at';

const iso = (ms: number) => new Date(ms).toISOString();
const ms = (t: string) => {
  const n = Date.parse(t);
  return Number.isFinite(n) ? n : 0;
};

export const projectToRow = (p: Project): ProjectRow => ({
  id: p.id,
  name: p.name,
  description: p.description,
  engine: p.engine,
  created_at: iso(p.createdAt),
  updated_at: iso(p.updatedAt),
});

export const versionToRow = (v: ProjectVersion): VersionRow => ({
  id: v.id,
  project_id: v.projectId,
  number: v.number,
  note: v.note,
  maps: v.maps,
  spec_fingerprint: v.specFingerprint,
  restored_from: v.restoredFrom,
  created_at: iso(v.createdAt),
});

/**
 * Rows back into a bundle, checked the same way as browser storage and
 * imported files: anything that doesn't check out is dropped (null).
 */
export function rowsToBundle(p: ProjectRow, versions: VersionRow[]): ProjectBundle | null {
  const raw = {
    project: { id: p.id, name: p.name, description: p.description ?? '', engine: p.engine, createdAt: ms(p.created_at), updatedAt: ms(p.updated_at) },
    versions: [...versions]
      .sort((a, b) => a.number - b.number)
      .map((v) => ({
        id: v.id,
        projectId: v.project_id,
        number: v.number,
        note: v.note ?? '',
        maps: v.maps,
        specFingerprint: v.spec_fingerprint,
        createdAt: ms(v.created_at),
        restoredFrom: v.restored_from ?? null,
      })),
  };
  return readStoredBundles([raw])[0] ?? null;
}

export function rowsToSummaries(projects: ProjectRow[], heads: VersionHead[]): ProjectSummary[] {
  const byProject = new Map<string, VersionHead[]>();
  for (const h of heads) byProject.set(h.project_id, [...(byProject.get(h.project_id) ?? []), h]);
  const out: ProjectSummary[] = [];
  for (const p of projects) {
    const vs = byProject.get(p.id) ?? [];
    const last = vs.reduce<VersionHead | null>((a, v) => (!a || v.number > a.number ? v : a), null);
    let engine: Project['engine'];
    try {
      engine = readEngine(p.engine);
    } catch {
      continue; // a row that doesn't check out is left out, as in browser storage
    }
    out.push({
      project: { id: p.id, name: p.name, description: p.description ?? '', engine, createdAt: ms(p.created_at), updatedAt: ms(p.updated_at) },
      versionCount: vs.length,
      latest: last ? { id: last.id, number: last.number, note: last.note ?? '', createdAt: ms(last.created_at) } : null,
    });
  }
  return out.sort((a, b) => b.project.updatedAt - a.project.updatedAt);
}

interface DbError {
  code?: string;
  message?: string;
}

/** Turns a database or network error into something a person can act on. */
export function cloudError(e: DbError | null | undefined, fallback: string): ProjectStoreError {
  const code = e?.code ?? '';
  const msg = e?.message ?? '';
  if (code === '42P01' || code === 'PGRST205' || /does not exist|could not find the table/i.test(msg))
    return new ProjectStoreError('Cloud projects aren’t set up yet: the TorqueLab tables are missing from the database. Run the TorqueLab migration in Supabase, then reload.');
  if (code === '23505') return new ProjectStoreError('That already exists in your account — the project may have changed elsewhere. Reload and try again.');
  if (code === '42501' || code === 'PGRST301' || /jwt|permission denied|row-level security/i.test(msg))
    return new ProjectStoreError('Your account doesn’t allow that, or your sign-in has expired. Sign in again and retry.');
  if (code === '23514') return new ProjectStoreError('The database rejected this project because a value is out of range (for example a name that’s too long).');
  if (/failed to fetch|network/i.test(msg)) return new ProjectStoreError('Couldn’t reach your account. Check your connection and try again.');
  return new ProjectStoreError(fallback);
}

export function createCloudProjectStore(db: SupabaseClient): ProjectStore {
  const run = async <T>(p: PromiseLike<{ data: T; error: DbError | null }>, fallback: string): Promise<T> => {
    let res: { data: T; error: DbError | null };
    try {
      res = await p;
    } catch (e) {
      throw cloudError({ message: (e as Error).message }, fallback);
    }
    if (res.error) throw cloudError(res.error, fallback);
    return res.data;
  };

  return {
    kind: 'cloud',
    async list() {
      const [projects, heads] = await Promise.all([
        run(db.from(PROJECTS_TABLE).select(PROJECT_COLUMNS).order('updated_at', { ascending: false }), 'Couldn’t load your projects.'),
        run(db.from(VERSIONS_TABLE).select(HEAD_COLUMNS), 'Couldn’t load your projects.'),
      ]);
      return rowsToSummaries((projects ?? []) as unknown as ProjectRow[], (heads ?? []) as unknown as VersionHead[]);
    },
    async get(id) {
      const [project, versions] = await Promise.all([
        run(db.from(PROJECTS_TABLE).select(PROJECT_COLUMNS).eq('id', id).maybeSingle(), 'Couldn’t load the project.'),
        run(db.from(VERSIONS_TABLE).select(VERSION_COLUMNS).eq('project_id', id), 'Couldn’t load the project.'),
      ]);
      if (!project) return null;
      return rowsToBundle(project as unknown as ProjectRow, (versions ?? []) as unknown as VersionRow[]);
    },
    async addBundle(bundle) {
      await run(db.from(PROJECTS_TABLE).insert(projectToRow(bundle.project)), 'Couldn’t save the project to your account.');
      if (!bundle.versions.length) return;
      try {
        await run(db.from(VERSIONS_TABLE).insert(bundle.versions.map(versionToRow)), 'Couldn’t save the project’s versions to your account.');
      } catch (e) {
        // Don't leave a project without its versions behind.
        await db.from(PROJECTS_TABLE).delete().eq('id', bundle.project.id);
        throw e;
      }
    },
    async updateProject(project) {
      const rows = await run(
        db
          .from(PROJECTS_TABLE)
          .update({ name: project.name, description: project.description, updated_at: iso(project.updatedAt) })
          .eq('id', project.id)
          .select('id'),
        'Couldn’t save the project details.',
      );
      if (!rows?.length) throw new ProjectStoreError('That project no longer exists in your account.');
    },
    async addVersion(version, updatedAt) {
      await run(db.from(VERSIONS_TABLE).insert(versionToRow(version)), 'Couldn’t save the version to your account.');
      // The version is safe; the timestamp only orders the list, so a failure here is not worth reporting.
      await db.from(PROJECTS_TABLE).update({ updated_at: iso(updatedAt) }).eq('id', version.projectId);
    },
    async deleteProject(id) {
      await run(db.from(PROJECTS_TABLE).delete().eq('id', id), 'Couldn’t delete the project.');
    },
  };
}
