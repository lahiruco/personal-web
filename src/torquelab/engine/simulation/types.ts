/**
 * `dyno` holds the engine at `dynoRpm` (a speed-controlled absorber).
 * `external` leaves engine speed to the caller, which integrates it against
 * its own inertia and load — used by the inertia dyno, where engine,
 * drivetrain and drum accelerate together.
 */
export type LoadMode = 'neutral' | 'road' | 'heavy' | 'dyno' | 'external';

export type EnginePhase = 'off' | 'cranking' | 'running';

export interface SimInputs {
  ignition: boolean;
  /** Accelerator pedal, 0–1 */
  pedal: number;
  load: LoadMode;
  /** Speed the dyno holds the engine at in `dyno` mode, rpm */
  dynoRpm: number;
  /** Resisting torque at the crankshaft in `external` mode, N·m (reported only) */
  externalLoadNm?: number;
  /** ECU limp-mode caps (diagnostics). `null`/absent = normal operation. */
  derate?: EcuDerate | null;
}

/** Torque and boost caps the ECU applies in limp (reduced-power) mode. */
export interface EcuDerate {
  torqueCapNm: number;
  boostCapBar: number;
}

/**
 * Simulated mechanical faults, each a severity from 0 (healthy) to 1 (severe).
 * These change the physics; sensor faults (in diagnostics) only change what
 * the ECU sees.
 */
export interface ComponentFaults {
  /** Charge-air leak after the compressor: less boost for the same exhaust energy */
  boostLeak: number;
  /** Variable-geometry vanes stuck open: weak boost at low speed */
  vgtStuckOpen: number;
  /** Weak rail pressure regulator / pump: lower maximum rail pressure */
  railRegulatorWeak: number;
  /** Partly blocked injector on cylinder 1: that cylinder delivers less fuel */
  injectorBlocked: number;
  /** Thermostat stuck open: coolant is cooled even before it reaches temperature */
  thermostatStuckOpen: number;
}

export const NO_FAULTS: ComponentFaults = {
  boostLeak: 0,
  vgtStuckOpen: 0,
  railRegulatorWeak: 0,
  injectorBlocked: 0,
  thermostatStuckOpen: 0,
};

/** Everything the simulation carries from one step to the next. */
export interface SimState {
  time: number;
  phase: EnginePhase;
  rpm: number;
  boostBar: number;
  railBar: number;
  egtC: number;
  coolantC: number;
  /** Idle governor integral term, mg/stroke */
  idleIntegralMg: number;
}

export interface LimiterFlags {
  /** Hardware: fuel request above what the injectors can deliver */
  injector: boolean;
  smoke: boolean;
  torque: boolean;
  egtProtection: boolean;
  revLimiter: boolean;
  overboost: boolean;
}

export interface StressIndicators {
  /** 1.0 = at design limit */
  mechanical: number;
  thermal: number;
  turbo: number;
  smoke: number;
}

/**
 * Everything that can stop the engine making the torque the calibration asks
 * for. Fuel-path limiters remove fuel; the others reduce air or efficiency.
 */
export type ConstraintId =
  | 'revLimiter'
  | 'injector'
  | 'smoke'
  | 'torque'
  | 'egtProtection'
  | 'turboCapacity'
  | 'turboLag'
  | 'railCapacity'
  | 'timing'
  | 'limpMode';

/** `ecu` = calibration-controlled limiter, `hardware` = physical part limit, `physics` = combustion / air physics */
export type ConstraintKind = 'ecu' | 'hardware' | 'physics';

export interface Restriction {
  id: ConstraintId;
  kind: ConstraintKind;
  /** Brake torque this constraint is costing right now, N·m (≥ 0). 0 for indirect effects. */
  torqueCutNm: number;
  /** Fuel removed, mg/stroke (fuel-path limiters only) */
  fuelCutMg: number;
  /** What was asked for and what was allowed or delivered, in `unit` */
  requested: number;
  allowed: number;
  unit: string;
}

/** Map lookups and intermediate values at the current operating point. */
export interface OperatingPoint {
  pedalFuelMg: number;
  idleFuelMg: number;
  smokeLimitFuelMg: number;
  lambdaMin: number;
  torqueLimitNm: number;
  boostTargetBar: number;
  boostCapacityBar: number;
  timingDeg: number;
  timingOptimalDeg: number;
  railTargetBar: number;
  /** Rail pressure the map asked for, before the hardware cap */
  railRequestBar: number;
  airMassMg: number;
  /** Fuel the driver demand / idle governor asked for, before any limiter */
  demandFuelMg: number;
}

/** Outputs of one simulation step. All values are simulated estimates. */
export interface SimOutputs {
  phase: EnginePhase;
  rpm: number;
  torqueNm: number;
  /** Torque from combustion alone, before friction is taken off, N·m */
  indicatedTorqueNm: number;
  powerKw: number;
  boostBar: number;
  railBar: number;
  fuelMg: number;
  fuelLph: number;
  /** Brake-specific fuel consumption, g/kWh (null when producing little power) */
  bsfc: number | null;
  egtC: number;
  coolantC: number;
  lambda: number;
  afr: number;
  smokePct: number;
  loadTorqueNm: number;
  limiters: LimiterFlags;
  /** Active constraints, largest torque cost first */
  restrictions: Restriction[];
  /** Torque the calibration asked for at this instant, before any limiter, N·m */
  demandTorqueNm: number;
  stress: StressIndicators;
  op: OperatingPoint;
}
