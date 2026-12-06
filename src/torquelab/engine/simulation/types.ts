export type LoadMode = 'neutral' | 'road' | 'heavy' | 'dyno';

export type EnginePhase = 'off' | 'cranking' | 'running';

export interface SimInputs {
  ignition: boolean;
  /** Accelerator pedal, 0–1 */
  pedal: number;
  load: LoadMode;
  /** Speed the dyno holds the engine at in `dyno` mode, rpm */
  dynoRpm: number;
}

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
  airMassMg: number;
}

/** Outputs of one simulation step. All values are simulated estimates. */
export interface SimOutputs {
  phase: EnginePhase;
  rpm: number;
  torqueNm: number;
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
  stress: StressIndicators;
  op: OperatingPoint;
}
