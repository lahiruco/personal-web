/**
 * Simulated on-board diagnostics.
 *
 * Everything here is a teaching model of how an engine ECU watches its
 * sensors and systems. Codes use the generic SAE J2012 / OBD-II numbering
 * but the detection logic, thresholds and timings are simplified and
 * illustrative. No real vehicle, scan tool or OBD/J2534 interface is involved.
 */
import type { EngineModel } from '../simulation/model';
import type { ComponentFaults, EcuDerate, LoadMode, SimOutputs, SimState } from '../simulation/types';

// ── Sensors ───────────────────────────────────────────────────────────────
/** Sensors the ECU reads through a 0–5 V analogue input. */
export type SensorId = 'pedal' | 'map' | 'maf' | 'iat' | 'ect' | 'rail' | 'egt';

/**
 * - `open`: wire broken. Linear sensors are pulled down (≈0 V);
 *   temperature sensors (NTC thermistors) are pulled up (≈5 V).
 * - `shortGround` / `shortSupply`: signal shorted to 0 V / the 5 V reference.
 * - `stuck`: frozen at the reading it had when the fault was introduced.
 * - `offset`: reads `amount` (in the sensor's units) away from the truth.
 * - `noisy`: random error of `amount` % of the sensor's span (1σ).
 */
export type SensorFaultKind = 'open' | 'shortGround' | 'shortSupply' | 'stuck' | 'offset' | 'noisy';

export interface SensorFault {
  kind: SensorFaultKind;
  /** Offset in sensor units, or noise in % of span; ignored for other kinds */
  amount?: number;
}

export type SensorFaults = Partial<Record<SensorId, SensorFault>>;

/** Everything wrong with the simulated vehicle. */
export interface FaultSetup {
  components: ComponentFaults;
  sensors: SensorFaults;
}

export type CircuitState = 'ok' | 'low' | 'high';

export interface SensorReading {
  id: SensorId;
  /** Physical value the sensor is exposed to */
  trueValue: number;
  /** Signal voltage at the ECU pin */
  volts: number;
  /** What the voltage translates to through the sensor's transfer function */
  rawValue: number;
  /** What the ECU actually uses: `rawValue`, or a substitute if the circuit is out of range */
  value: number;
  circuit: CircuitState;
  substituted: boolean;
}

export type SensorReadings = Record<SensorId, SensorReading>;

// ── Monitors and codes ────────────────────────────────────────────────────
export type MonitorId =
  | 'pedalCircuit'
  | 'mapCircuit'
  | 'mafCircuit'
  | 'mafPlausibility'
  | 'iatCircuit'
  | 'ectCircuit'
  | 'railCircuit'
  | 'egtCircuit'
  | 'boostControl'
  | 'railControl'
  | 'thermostat'
  | 'cylinderBalance';

/** `notRun`: enable conditions not yet met since codes were cleared. */
export type MonitorStatus = 'notRun' | 'running' | 'pass' | 'fail';

/** What the ECU does when a code is confirmed. */
export type DtcReaction = 'mil' | 'limp' | 'pedalLimp' | 'fanOn';

export type DtcSystem = 'sensor' | 'air' | 'fuel' | 'cooling' | 'combustion';

export interface DtcDef {
  code: string;
  title: string;
  monitor: MonitorId;
  system: DtcSystem;
  reactions: DtcReaction[];
  /** Seconds of failing before the code is stored as pending */
  pendingS: number;
  /** Seconds of failing before the code is confirmed and the MIL lights */
  confirmS: number;
}

/**
 * - `pending`: detected, not yet confirmed. No warning light.
 * - `confirmed`: fault matured. MIL on, freeze frame stored.
 * - `history`: was confirmed, has since passed its self-check; MIL off, record kept until cleared.
 */
export type DtcStatus = 'pending' | 'confirmed' | 'history';

export interface FreezeFrame {
  timeS: number;
  rpm: number;
  /** Calculated load: commanded fuel as % of injector capacity */
  loadPct: number;
  pedalPct: number;
  coolantC: number;
  boostBar: number;
  railBar: number;
  iatC: number;
  egtC: number;
  mode: OperatingMode;
}

export interface DtcRecord {
  code: string;
  status: DtcStatus;
  /** Currently failing (as opposed to stored from earlier) */
  active: boolean;
  firstSeenS: number;
  lastSeenS: number;
  /** Times the code has gone from not-failing to failing */
  occurrences: number;
  freezeFrame: FreezeFrame | null;
}

export interface MonitorState {
  status: MonitorStatus;
  /** Seconds the monitor has continuously passed */
  passS: number;
  /** Seconds failing, per code (decays while passing) */
  failS: Record<string, number>;
  /** Codes that failed during this key cycle (limp latches on these) */
  failedThisCycle: string[];
}

export type OperatingMode = 'off' | 'normal' | 'limp';

// ── ECU outputs (actuators) ───────────────────────────────────────────────
export interface ActuatorState {
  /** Vane closing command, % (VGT engines) */
  vgtCommandPct: number | null;
  /** Rail pressure regulator duty, % */
  railRegulatorPct: number;
  /** Main injection pulse width, ms */
  injectionMs: number;
  fan: 'off' | 'on' | 'forced';
  mil: boolean;
  /** Pedal the ECU acts on, 0–1 (after any pedal fault reaction) */
  ecuPedal: number;
  derate: EcuDerate | null;
}

export interface DriverInputs {
  ignition: boolean;
  pedal: number;
  /** `dyno` = hold the engine at `holdRpm` (a steady climb or tow — a typical road test) */
  load: Exclude<LoadMode, 'external'>;
  holdRpm?: number;
}

export interface SessionOptions {
  /** Start with the engine at ambient temperature (lets the thermostat check run) */
  coldStart?: boolean;
  seed?: number;
}

/** Snapshot of everything the diagnostics page shows. Immutable; `stepDiagnostics` returns a new one. */
export interface DiagnosticSession {
  /** Engine model with the current component faults applied */
  model: EngineModel;
  time: number;
  sim: SimState;
  faults: FaultSetup;
  /** PRNG state (sensor noise) */
  rng: number;
  /** Voltage each stuck sensor is frozen at */
  stuckVolts: Partial<Record<SensorId, number>>;
  monitors: Record<MonitorId, MonitorState>;
  codes: DtcRecord[];
  limp: boolean;
  ignitionWasOn: boolean;
  /** ECU's own warm-up model for the thermostat check; null when not running */
  thermostatModelC: number | null;
  /** Thermostat check finished this key cycle */
  thermostatDone: boolean;
  out: SimOutputs | null;
  sensors: SensorReadings | null;
  actuators: ActuatorState;
  /** What the ECU's checks compared against on the last step */
  checks: EcuChecks;
}

/** Targets and estimates behind the self-checks, for display. */
export interface EcuChecks {
  boostTargetBar: number;
  /** Measured boost (MAP − barometric), bar */
  boostMeasuredBar: number;
  railTargetBar: number;
  /** Airflow expected from speed and measured boost, g/s */
  mafExpectedGs: number;
  /** Cylinder 1 deficit from crank-speed analysis at idle, % */
  cyl1BalancePct: number;
}
