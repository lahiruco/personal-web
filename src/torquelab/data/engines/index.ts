import type { EngineProfile } from '@/torquelab/types';
import { TD20_CR } from './td20-cr';

export const BUILT_IN_ENGINES: readonly EngineProfile[] = [TD20_CR];

export const DEFAULT_ENGINE_ID = TD20_CR.id;

export function getBuiltInEngine(id: string): EngineProfile | undefined {
  return BUILT_IN_ENGINES.find((e) => e.id === id);
}
