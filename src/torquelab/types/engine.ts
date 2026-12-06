/**
 * Engine domain types. These describe a *virtual* engine used for education
 * and simulation — they are not a format for real ECU or vehicle data.
 */

export type FuelType = 'diesel' | 'petrol';
export type Induction = 'naturally-aspirated' | 'turbocharged';
export type TurboType = 'fixed-geometry' | 'wastegate' | 'variable-geometry';
export type InjectionSystem = 'common-rail' | 'unit-injector' | 'port' | 'direct';
export type CylinderLayout = 'inline' | 'vee';

export interface EngineGeometry {
  layout: CylinderLayout;
  cylinders: number;
  /** Bore in millimetres */
  boreMm: number;
  /** Stroke in millimetres */
  strokeMm: number;
  compressionRatio: number;
  valvesPerCylinder: number;
}

export interface EngineInduction {
  type: Induction;
  turbo: TurboType;
  /** Maximum boost pressure, gauge, in bar */
  maxBoostBar: number;
  intercooled: boolean;
}

export interface EngineFuelSystem {
  fuel: FuelType;
  injection: InjectionSystem;
  /** Maximum rail pressure in bar */
  maxRailPressureBar: number;
  /** Injector events available per cycle (pilot / main / post) */
  injectionEventsPerCycle: number;
}

export interface EngineOperatingLimits {
  idleRpm: number;
  redlineRpm: number;
  /** Maximum exhaust gas temperature before protection, °C */
  egtLimitC: number;
}

export interface EngineRatedOutput {
  /** Peak power in kW */
  powerKw: number;
  powerRpm: number;
  /** Peak torque in N·m */
  torqueNm: number;
  /** Torque plateau start / end RPM */
  torqueRpmFrom: number;
  torqueRpmTo: number;
}

/**
 * Physical limits of the engine hardware. Calibration can ask for more than
 * these, but the hardware cannot deliver it — the simulator enforces them.
 */
export interface EngineHardwareLimits {
  /** Brake torque the crank, pistons and driveline are designed to sustain, N·m */
  designTorqueNm: number;
  /** Highest boost the turbo compressor can physically produce, bar gauge */
  turboMaxBoostBar: number;
  /** Largest fuel quantity the injectors can deliver per stroke, mg */
  injectorMaxMg: number;
}

/**
 * Where a specification value comes from. Every built-in value is an
 * educational assumption; a user may mark a value as validated only by
 * citing the source they checked it against.
 */
export type SpecBasisKind = 'assumption' | 'validated';

export interface SpecBasis {
  kind: SpecBasisKind;
  /** Required for `validated`: the document or measurement it was checked against */
  source?: string;
}

export interface EngineProfile {
  id: string;
  /** Short technical designation, e.g. "TL-D20CR" */
  code: string;
  name: string;
  description: string;
  /** True for profiles shipped with TorqueLab; false for user-made variants */
  builtIn: boolean;
  /** The built-in profile this one was derived from, if any */
  baseId?: string;
  geometry: EngineGeometry;
  induction: EngineInduction;
  fuelSystem: EngineFuelSystem;
  limits: EngineOperatingLimits;
  hardware: EngineHardwareLimits;
  rated: EngineRatedOutput;
  /** Basis of individual spec values, keyed by spec field key. Missing = assumption. */
  specBasis?: Record<string, SpecBasis>;
}
