import type { DynoRunResult } from '@/torquelab/engine/dyno/types';

/** A dyno run kept in the workspace's run history. */
export interface SavedDynoRun {
  id: string;
  name: string;
  engineId: string;
  createdAt: number;
  /** The run others are compared against (at most one per engine) */
  baseline: boolean;
  /** Result as recorded; the playback trace is not stored */
  result: DynoRunResult;
}
