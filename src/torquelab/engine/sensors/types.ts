/** Data shape for Sensor Lab components. Adding a component means adding data, not UI. */
export type ComponentKind = 'sensor' | 'actuator';
export type VehicleSystem = 'air' | 'fuel' | 'combustion' | 'exhaust' | 'chassis' | 'body' | 'safety';
export type Principle =
  | 'thermistor'
  | 'piezoresistive'
  | 'inductive'
  | 'hall'
  | 'hot-film'
  | 'strain-gauge'
  | 'potentiometer'
  | 'electrochemical'
  | 'piezoelectric'
  | 'solenoid'
  | 'motor';

/** The same idea in plain words and in full technical terms. */
export interface Levels {
  beginner: string;
  advanced: string;
}

export interface TypicalValue {
  label: string;
  value: string;
  /** Not yet checked against a trusted source: listed for review, never presented as confirmed */
  verify?: string;
}

/** Name of a connector pin, short enough for the drawing */
export interface PinLabel {
  /** VCC, GND, Signal, or the real name where none of those is true */
  tag: string;
  /** Second line on phones: a voltage or a detail */
  note?: string;
  /** What the pin does, for the pinout */
  about: string;
}
export interface Pin extends PinLabel {
  id: string;
  number: number;
  role: 'supply' | 'signal' | 'ground';
}

export interface VariantSpec<V extends string> {
  id: V;
  name: string;
  signalType: string;
  pins: Pin[];
  why: { part: string; title: string; text: Levels }[];
  values: TypicalValue[];
}

export interface FaultSpec<F extends string> {
  id: F;
  name: string;
  /** Shown in Beginner mode as well as Advanced */
  basic: boolean;
  /** What physically went wrong */
  what: string;
}

export interface FaultCode {
  code: string;
  title: string;
}

export interface SensorSpec<V extends string = string, F extends string = string> {
  slug: string;
  name: string;
  abbreviation: string;
  kind: ComponentKind;
  system: VehicleSystem;
  systemLabel: string;
  principles: Principle[];
  phase: 1 | 2;
  /** One sentence: what this part is for */
  job: string;
  /** Page description for search engines */
  description: string;
  compare: Levels;
  variants: Record<V, VariantSpec<V>>;
  faults: FaultSpec<F>[];
  codes: FaultCode[];
  misdiagnoses: string[];
  safety: string;
  /** Which lesson explains the ECU side, if one exists */
  lessonIds: string[];
}
