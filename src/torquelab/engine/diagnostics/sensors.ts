/**
 * Simulated analogue sensors: physical value → signal voltage → what the ECU
 * reads. Healthy sensors stay inside 0.5–4.5 V; a voltage outside
 * 0.25–4.75 V can only come from a wiring fault, which is how the ECU spots
 * open and short circuits without knowing the true value.
 */
import { airMassMg, type EngineConstants } from '../simulation/physics';
import type { CircuitState, SensorFault, SensorId, SensorReading } from './types';

export interface SensorSpec {
  id: SensorId;
  unit: string;
  min: number;
  max: number;
  /** NTC thermistor: voltage falls as temperature rises; an open circuit reads cold */
  ntc: boolean;
}

export const SENSOR_IDS: SensorId[] = ['pedal', 'map', 'maf', 'iat', 'ect', 'rail', 'egt'];

/** Healthy signals saturate here, inside the circuit-fault thresholds. */
export const SIGNAL_RANGE = [0.4, 4.6] as const;
/** Voltages beyond these are treated as a circuit fault. */
export const CIRCUIT_LOW_V = 0.25;
export const CIRCUIT_HIGH_V = 4.75;

/** Highest airflow the engine can draw, g/s — sets the MAF sensor's span. */
export function maxAirflowGs(c: EngineConstants): number {
  return (airMassMg(c.redlineRpm, c.turboMaxBoostBar, c) * c.cylinders * c.redlineRpm) / 120 / 1000;
}

export function sensorSpecs(c: EngineConstants): Record<SensorId, SensorSpec> {
  return {
    pedal: { id: 'pedal', unit: '%', min: 0, max: 100, ntc: false },
    // Absolute pressure; boost = reading − barometric pressure.
    map: { id: 'map', unit: 'bar abs', min: 0.2, max: Math.max(2.5, c.ambientBar + c.turboMaxBoostBar + 0.6), ntc: false },
    maf: { id: 'maf', unit: 'g/s', min: 0, max: Math.ceil(maxAirflowGs(c) * 1.2), ntc: false },
    iat: { id: 'iat', unit: '°C', min: -40, max: 130, ntc: true },
    ect: { id: 'ect', unit: '°C', min: -40, max: 140, ntc: true },
    rail: { id: 'rail', unit: 'bar', min: 0, max: Math.ceil((c.maxRailBar * 1.25) / 100) * 100, ntc: false },
    egt: { id: 'egt', unit: '°C', min: 0, max: 1100, ntc: false },
  };
}

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

/** Healthy sensor: physical value → volts. */
export function toVolts(spec: SensorSpec, value: number): number {
  const frac = (value - spec.min) / (spec.max - spec.min);
  const v = spec.ntc ? 4.5 - 4 * frac : 0.5 + 4 * frac;
  return clamp(v, SIGNAL_RANGE[0], SIGNAL_RANGE[1]);
}

/** ECU side: volts → physical value (the sensor's transfer function, inverted). */
export function fromVolts(spec: SensorSpec, volts: number): number {
  const frac = spec.ntc ? (4.5 - volts) / 4 : (volts - 0.5) / 4;
  return spec.min + frac * (spec.max - spec.min);
}

export function circuitState(volts: number): CircuitState {
  if (volts < CIRCUIT_LOW_V) return 'low';
  if (volts > CIRCUIT_HIGH_V) return 'high';
  return 'ok';
}

/**
 * Signal voltage with a fault applied. `gauss` supplies a standard-normal
 * sample (only used by `noisy`); `stuckVolts` is the frozen voltage of a
 * stuck sensor.
 */
export function faultyVolts(spec: SensorSpec, trueValue: number, fault: SensorFault | undefined, gauss: () => number, stuckVolts?: number): number {
  if (!fault) return toVolts(spec, trueValue);
  const span = spec.max - spec.min;
  switch (fault.kind) {
    case 'open':
      // Linear sensors are pulled down to 0 V; NTC inputs are pulled up to the reference.
      return spec.ntc ? 4.98 : 0.02;
    case 'shortGround':
      return 0;
    case 'shortSupply':
      return 5;
    case 'stuck':
      return stuckVolts ?? toVolts(spec, trueValue);
    case 'offset':
      return toVolts(spec, trueValue + (fault.amount ?? 0));
    case 'noisy':
      return toVolts(spec, trueValue + (gauss() * (fault.amount ?? 3) * span) / 100);
  }
}

/** Build one reading. `substitute` is the value the ECU falls back on when the circuit is out of range. */
export function makeReading(spec: SensorSpec, trueValue: number, volts: number, substitute: number): SensorReading {
  const circuit = circuitState(volts);
  const rawValue = fromVolts(spec, volts);
  return { id: spec.id, trueValue, volts, rawValue, value: circuit === 'ok' ? rawValue : substitute, circuit, substituted: circuit !== 'ok' };
}

// ── Seeded noise (pure: the generator state lives in the session) ─────────
/** One mulberry32 step: returns a uniform in [0, 1) and the next state. */
export function nextUniform(state: number): [number, number] {
  const a = (state + 0x6d2b79f5) >>> 0;
  let t = a;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return [((t ^ (t >>> 14)) >>> 0) / 4294967296, a];
}

/** Standard-normal sampler over a mutable copy of the PRNG state. */
export function gaussianSource(seed: number): { gauss: () => number; state: () => number } {
  let s = seed >>> 0;
  return {
    gauss: () => {
      let u: number;
      let v: number;
      [u, s] = nextUniform(s);
      [v, s] = nextUniform(s);
      return Math.sqrt(-2 * Math.log(Math.max(1e-12, u))) * Math.cos(2 * Math.PI * v);
    },
    state: () => s,
  };
}
