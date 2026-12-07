/**
 * Virtual dyno types. Everything a dyno run produces is a simulated estimate.
 */
import type { Environment } from '../simulation/physics';
import type { ConstraintId, Restriction } from '../simulation/types';

/**
 * `step`: a speed-controlled absorber holds each speed until boost and
 *   temperatures settle, then torque is read at the crankshaft.
 * `ramp`: the engine accelerates a drum of known inertia through the
 *   drivetrain; power is calculated from the drum's acceleration.
 */
export type DynoTestType = 'step' | 'ramp';

/** Correction of observed power to reference air conditions. */
export type CorrectionStandard = 'none' | 'iso1585';

/** Air in the test cell. */
export interface DynoAmbient extends Environment {
  /** Relative humidity, % — only used to find dry-air pressure for correction */
  humidityPct: number;
}

/**
 * The vehicle's drivetrain between crankshaft and drum. All values are
 * educational assumptions — editable in Advanced mode.
 */
export interface DrivetrainSpec {
  /** Crankshaft, flywheel and clutch, kg·m² (at engine speed) */
  engineInertiaKgm2: number;
  /** Driven wheels, tyres, axles and differential, kg·m² (at wheel speed) */
  drivelineInertiaKgm2: number;
  /** Gear used for the test */
  gearRatio: number;
  finalDrive: number;
  /** Dynamic rolling radius of the driven tyres, m */
  tyreRadiusM: number;
  /** Speed- and load-independent drag (seals, bearings, oil churn), N·m at the crank */
  fixedLossNm: number;
  /** Drag that rises with speed, N·m at the crank per 1000 rpm */
  speedLossNmPer1000: number;
  /** Gear-mesh and tyre losses, % of torque entering the gearbox */
  loadLossPct: number;
}

/** The dyno's roller. */
export interface DrumSpec {
  /** Rotational inertia of the drum, kg·m² */
  inertiaKgm2: number;
  radiusM: number;
}

/** Optional measurement noise. Applied to the dyno's readings only — never to the engine. */
export interface NoiseConfig {
  enabled: boolean;
  /** Fixed seed: the same seed always gives the same noise */
  seed: number;
  /** Standard deviation of the torque / acceleration reading, % */
  torquePct: number;
  /** Standard deviation of the speed reading, rpm */
  speedRpm: number;
}

export interface DynoConfig {
  testType: DynoTestType;
  /** Pedal held during the measured part of the test, % */
  pedalPct: number;
  startRpm: number;
  endRpm: number;
  /** Step test: spacing of the held speeds, rpm */
  stepRpm: number;
  /** Step test: settling time at each speed, s */
  settleS: number;
  /** Ramp test: width of the speed bins samples are averaged into, rpm */
  binRpm: number;
  /**
   * Ramp test: if set, an eddy-current absorber brakes the drum so the
   * engine accelerates no faster than this, rpm/s. `null` = pure inertia.
   */
  rampLimitRpmS: number | null;
  ambient: DynoAmbient;
  correction: CorrectionStandard;
  drivetrain: DrivetrainSpec;
  drum: DrumSpec;
  noise: NoiseConfig;
}

/** How a quantity was obtained. */
export type ValueBasis = 'measured' | 'estimated';

export interface PowerReading {
  torqueNm: number;
  powerKw: number;
}

export interface DynoPoint {
  rpm: number;
  /** What the virtual engine actually produced — noise-free, never shown as a dyno reading */
  actual: PowerReading;
  /** Engine (crankshaft) power at the test-cell air, from the dyno reading */
  rawEngine: PowerReading;
  /** `rawEngine` corrected to reference air (equals raw when correction is off) */
  correctedEngine: PowerReading;
  /** Power at the driven wheels; torque is expressed at engine speed */
  wheel: PowerReading;
  /** Correction factor applied to raw engine figures */
  correctionFactor: number;
  /** Power absorbed accelerating engine and driveline rotating parts, kW (ramp only) */
  inertiaPowerKw: number;
  /** Power lost in the drivetrain, kW */
  drivetrainLossKw: number;
  /** Engine acceleration while this point was logged, rpm/s (0 for step test) */
  accelRpmS: number;
  boostBar: number;
  egtC: number;
  lambda: number;
  smokePct: number;
  fuelMg: number;
  /** Largest restriction on torque at this point, if any */
  limiter: ConstraintId | null;
  restrictions: Restriction[];
}

/** One time sample of a ramp test, for playback. */
export interface DynoTraceSample {
  t: number;
  rpm: number;
  wheelKw: number;
  boostBar: number;
}

export interface CorrectionValidity {
  /** Atmospheric factor fa stayed inside the standard's 0.93–1.07 window */
  inRange: boolean;
  minFa: number;
  maxFa: number;
}

export interface DynoSummaryFigures {
  peakTorqueNm: number;
  peakTorqueRpm: number;
  peakPowerKw: number;
  peakPowerRpm: number;
  /** Speed range where torque is at least 90% of peak, rpm */
  torqueBand: [number, number];
  /** Mean power across the tested speed range, kW */
  meanPowerKw: number;
}

export interface LimiterSegment {
  from: number;
  to: number;
  limiter: ConstraintId | null;
}

export interface DynoSummary {
  rawEngine: DynoSummaryFigures;
  correctedEngine: DynoSummaryFigures;
  wheel: DynoSummaryFigures;
  maxEgtC: number;
  maxSmokePct: number;
  /** Which constraint shaped the curve across the speed range */
  limiterSegments: LimiterSegment[];
}

export interface DynoRunResult {
  config: DynoConfig;
  /** What was on the dyno */
  engine: { id: string; code: string; turbocharged: boolean; specFingerprint: string };
  calibration: { id: string; name: string; stock: boolean };
  /** What the dyno measured directly, and what it calculated */
  basis: { engine: ValueBasis; wheel: ValueBasis };
  points: DynoPoint[];
  summary: DynoSummary;
  correction: CorrectionValidity;
  /** Ramp only: time series for playback */
  trace: DynoTraceSample[];
  /** Duration of the measured part of the test, s (simulated time) */
  durationS: number;
  /** Ramp only: the run ended before reaching `endRpm` */
  incomplete: boolean;
}
