/** Shape of the written content for one component. The numbers come from its model; the words live here. */
import type {
  ComponentKind,
  FaultCode,
  KeyState,
  Levels,
  PartCycle,
  PartFaultId,
  PartId,
  PartMeterMode,
  PartModel,
  PartNode,
  Pin,
  PinLabel,
  Principle,
  TypicalValue,
  VehicleSystem,
} from '@/torquelab/engine/sensors';

export interface PartTestSetup {
  key: KeyState;
  connected: boolean;
  mode: PartMeterMode;
  red: PartNode;
  black: PartNode;
  /** Control positions this test needs */
  x?: Record<string, number>;
}
export interface PartTestStep {
  title: string;
  how: string;
  expect: string;
  /** null when there is nothing to measure at this step */
  setup: PartTestSetup | null;
  /** Healthy range in V, A, Hz or Ω */
  good?: [number, number];
}

export interface PartSpec {
  id: PartId;
  slug: string;
  name: string;
  abbreviation: string;
  kind: ComponentKind;
  system: VehicleSystem;
  principles: Principle[];
  phase: 1 | 2;
  signalType: string;
  job: string;
  description: string;
  compare: Levels;
  /** Names of pins 1, 2, 3 … */
  pins: PinLabel[];
  /** Leader-line labels: highlighted part, position in the drawing, text, and side (−1 above or left, 1 below or right) */
  labels: { part: string; s: number; n: number; text: string; side: -1 | 1 }[];
  /** Where the component's own fault sits in the drawing */
  faultAt: [number, number];
  why: { part: 'p1' | 'p2' | 'p3'; title: string; text: Levels }[];
  controls: Record<string, { label: string; short?: string; unit: string }>;
  readouts: Record<string, { label: string; unit: string }>;
  lanes: Record<string, string>;
  /** What the ECU box shows; `tile: false` when a readout already shows the same number */
  ecu: { label: string; unit: string; decimals: number; tile?: false };
  /** Text for every conclusion the model can reach */
  status: Record<string, { short: string; ecu: string; driver: string; action: string }>;
  faults: Record<PartFaultId, { name: string; what: string; reason: string }>;
  curve: { title: string; x: string; y: string };
  formula: (c: PartCycle) => string[];
  values: TypicalValue[];
  codes: FaultCode[];
  misdiagnoses: string[];
  safety: string;
  /** The ignition must be off before this part is unplugged */
  keyOffToUnplug?: boolean;
  /** Unit the current clamp shows */
  clamp?: 'A' | 'mA';
  steps: PartTestStep[];
  challenge: { question: string; steps: string[]; answer: string };
  lessonIds: string[];
  /** What the Diagnostics module can show about this part */
  diagnostics?: string;
}

/** Pins with their names from the spec and their electrical role from the model */
export const namedPins = (model: PartModel, spec: PartSpec): Pin[] => model.pins.map((p, i) => ({ ...spec.pins[i], id: String(p.number), number: p.number, role: p.role }));
