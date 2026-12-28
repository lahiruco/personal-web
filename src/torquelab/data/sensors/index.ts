import type { ComponentKind, FaultCode, PartId, Principle, VehicleSystem } from '@/torquelab/engine/sensors';
import { CRANKSHAFT } from './crankshaft';
import { PART_SPECS } from './parts';

/** What the Explorer and the page list need to know about a component. */
export interface SensorEntry {
  slug: string;
  name: string;
  abbreviation: string;
  kind: ComponentKind;
  system: VehicleSystem;
  principles: Principle[];
  signalType: string;
  job: string;
  description: string;
  codes: FaultCode[];
  /** Set for components on the shared bench; the crankshaft sensor has its own */
  part?: PartId;
}

const pick = (s: Omit<SensorEntry, 'part'>, part?: PartId): SensorEntry => ({
  slug: s.slug, name: s.name, abbreviation: s.abbreviation, kind: s.kind, system: s.system, principles: s.principles,
  signalType: s.signalType, job: s.job, description: s.description, codes: s.codes, part,
});

/** Components with a finished detail page. */
export const SENSOR_PAGES: readonly SensorEntry[] = [
  pick({ ...CRANKSHAFT, signalType: 'Pulses' }),
  ...Object.values(PART_SPECS).map((s) => pick(s, s.id)),
];

export const getSensor = (slug: string): SensorEntry | undefined => SENSOR_PAGES.find((s) => s.slug === slug);
