import type { CalibrationMaps, EngineProfile } from '@/torquelab/types';

/**
 * A calibration project: one engine set-up and the saved versions of its
 * calibration. Self-contained, so it can be exported or stored in the cloud
 * and reopened anywhere.
 */
export interface Project {
  id: string;
  name: string;
  description: string;
  /** The engine the calibration was written for, as it was when the project was created */
  engine: EngineProfile;
  createdAt: number;
  updatedAt: number;
}

/** An immutable snapshot of a project's calibration — like a commit. */
export interface ProjectVersion {
  id: string;
  projectId: string;
  /** 1, 2, 3… in order of saving */
  number: number;
  note: string;
  maps: CalibrationMaps;
  /** Engine specification the maps were saved against (see `specFingerprint`) */
  specFingerprint: string;
  createdAt: number;
  /** Set when this version restores an earlier one */
  restoredFrom: number | null;
}

/** A project with all its versions, oldest first. */
export interface ProjectBundle {
  project: Project;
  versions: ProjectVersion[];
}

/** What a project list shows without loading every version's maps. */
export interface ProjectSummary {
  project: Project;
  versionCount: number;
  latest: Pick<ProjectVersion, 'id' | 'number' | 'note' | 'createdAt'> | null;
}
