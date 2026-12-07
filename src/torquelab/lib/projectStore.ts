/**
 * Where projects live. Pages talk to a ProjectStore and never to the storage
 * behind it, so the browser store here and the cloud store added with
 * sign-in are interchangeable.
 */
import {
  readStoredBundles,
  summariseProject,
  type Project,
  type ProjectBundle,
  type ProjectSummary,
  type ProjectVersion,
} from '@/torquelab/engine/projects';

export type StoreKind = 'browser' | 'cloud';

export interface ProjectStore {
  readonly kind: StoreKind;
  /** Every project, most recently changed first */
  list(): Promise<ProjectSummary[]>;
  get(id: string): Promise<ProjectBundle | null>;
  /** Save a whole new project with its versions (create, import, upload) */
  addBundle(bundle: ProjectBundle): Promise<void>;
  /** Update a project's details; its versions are untouched */
  updateProject(project: Project): Promise<void>;
  /** Append a version. Versions are never changed once saved. */
  addVersion(version: ProjectVersion, updatedAt: number): Promise<void>;
  deleteProject(id: string): Promise<void>;
}

export class ProjectStoreError extends Error {}

/** Raw read/write of the stored list, so the store can be tested without a browser. */
export interface StorageBackend {
  read(): unknown;
  write(data: unknown): void;
}

const byRecent = (a: ProjectSummary, b: ProjectSummary) => b.project.updatedAt - a.project.updatedAt;

/** A store kept in one storage slot (browser localStorage in the app). */
export function createLocalProjectStore(backend: StorageBackend): ProjectStore {
  const load = (): ProjectBundle[] => readStoredBundles(backend.read());
  const save = (bundles: ProjectBundle[]) => {
    try {
      backend.write(bundles);
    } catch {
      throw new ProjectStoreError('This browser’s storage is full or unavailable, so the project could not be saved.');
    }
  };
  const find = (bundles: ProjectBundle[], id: string) => {
    const i = bundles.findIndex((b) => b.project.id === id);
    if (i < 0) throw new ProjectStoreError('That project no longer exists.');
    return i;
  };

  return {
    kind: 'browser',
    async list() {
      return load().map(summariseProject).sort(byRecent);
    },
    async get(id) {
      return structuredClone(load().find((b) => b.project.id === id) ?? null);
    },
    async addBundle(bundle) {
      const all = load();
      if (all.some((b) => b.project.id === bundle.project.id)) throw new ProjectStoreError('A project with this id already exists.');
      save([...all, structuredClone(bundle)]);
    },
    async updateProject(project) {
      const all = load();
      const i = find(all, project.id);
      all[i] = { ...all[i], project: structuredClone(project) };
      save(all);
    },
    async addVersion(version, updatedAt) {
      const all = load();
      const i = find(all, version.projectId);
      if (all[i].versions.some((v) => v.number === version.number || v.id === version.id)) {
        throw new ProjectStoreError(`Version ${version.number} already exists — the project may have changed elsewhere. Reload and try again.`);
      }
      all[i] = { project: { ...all[i].project, updatedAt }, versions: [...all[i].versions, structuredClone(version)] };
      save(all);
    },
    async deleteProject(id) {
      save(load().filter((b) => b.project.id !== id));
    },
  };
}

export const BROWSER_PROJECTS_KEY = 'torquelab:projects:v1';

/** The browser store used when signed out. */
export function browserProjectStore(): ProjectStore {
  return createLocalProjectStore({
    read: () => {
      try {
        const raw = window.localStorage.getItem(BROWSER_PROJECTS_KEY);
        return raw ? JSON.parse(raw) : [];
      } catch {
        return [];
      }
    },
    write: (data) => window.localStorage.setItem(BROWSER_PROJECTS_KEY, JSON.stringify(data)),
  });
}

export function newId(): string {
  return crypto.randomUUID();
}
