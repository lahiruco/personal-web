import type { ComponentKind, Principle, VehicleSystem } from '@/torquelab/engine/sensors';
import type { SensorEntry } from '.';
import { SYSTEM_LABEL } from './labels';

export interface SensorFilter {
  system: VehicleSystem | null;
  kind: ComponentKind | null;
  principle: Principle | null;
  query: string;
}
export const NO_FILTER: SensorFilter = { system: null, kind: null, principle: null, query: '' };

const plain = (s: string) => s.toLowerCase().replace(/₂/g, '2');

/** Every word must appear in the name, abbreviation, system or a fault code. */
export function matchesFilter(e: SensorEntry, f: SensorFilter): boolean {
  if (f.system && e.system !== f.system) return false;
  if (f.kind && e.kind !== f.kind) return false;
  if (f.principle && !e.principles.includes(f.principle)) return false;
  const text = plain([e.name, e.abbreviation, SYSTEM_LABEL[e.system], ...e.codes.map((c) => c.code)].join(' '));
  return plain(f.query).split(/\s+/).every((word) => text.includes(word));
}

/** The fault code the visitor is looking for, if the search is one. */
export const matchedCode = (e: SensorEntry, query: string) => {
  const q = plain(query).trim();
  return /^[pcbu]\d/.test(q) ? e.codes.find((c) => plain(c.code).startsWith(q)) : undefined;
};
