/**
 * Steady-state sweep: holds the engine at each speed on a virtual dyno with a
 * fixed pedal position, lets boost and temperatures settle, and records the
 * result. Uses the same time-stepped model as the live simulator, so the
 * result is deterministic for a given engine, calibration and environment.
 */
import { initialState, stepEngine, type EngineModel } from './model';
import type { OperatingPoint, Restriction, SimInputs, SimOutputs, SimState, StressIndicators } from './types';

export interface SweepPoint {
  rpm: number;
  torqueNm: number;
  powerKw: number;
  boostBar: number;
  egtC: number;
  lambda: number;
  smokePct: number;
  bsfc: number | null;
  /** Fuel actually injected, mg/stroke */
  fuelMg: number;
  /** Fuel the calibration asked for before limiters, mg/stroke */
  demandFuelMg: number;
  /** Torque the calibration asked for before limiters, N·m */
  demandTorqueNm: number;
  limiters: SimOutputs['limiters'];
  restrictions: Restriction[];
  stress: StressIndicators;
  op: OperatingPoint;
}

const DT = 0.02;
/** Settling time at each sweep speed, s */
export const SWEEP_SETTLE_S = 6;
/** Warm-up idle before the sweep, s */
export const SWEEP_WARMUP_S = 3;

function runFor(model: EngineModel, s: SimState, input: SimInputs, seconds: number) {
  let state = s;
  let out: SimOutputs | null = null;
  for (let t = 0; t < seconds; t += DT) ({ state, out } = stepEngine(model, state, input, DT));
  return { state, out: out as SimOutputs };
}

export function toSweepPoint(out: SimOutputs): SweepPoint {
  return {
    rpm: out.rpm,
    torqueNm: out.torqueNm,
    powerKw: out.powerKw,
    boostBar: out.boostBar,
    egtC: out.egtC,
    lambda: out.lambda,
    smokePct: out.smokePct,
    bsfc: out.bsfc,
    fuelMg: out.fuelMg,
    demandFuelMg: out.op.demandFuelMg,
    demandTorqueNm: out.demandTorqueNm,
    limiters: out.limiters,
    restrictions: out.restrictions,
    stress: out.stress,
    op: out.op,
  };
}

/** Sweep engine speeds at a fixed pedal position (1 = full load). */
export function fullLoadSweep(model: EngineModel, rpms: number[], pedal = 1, settleS = SWEEP_SETTLE_S): SweepPoint[] {
  // Start and warm up at idle.
  const start = initialState({ warm: true, ambientC: model.c.ambientC });
  let state = runFor(model, start, { ignition: true, pedal: 0, load: 'neutral', dynoRpm: 0 }, SWEEP_WARMUP_S).state;
  const points: SweepPoint[] = [];
  for (const rpm of [...rpms].sort((a, b) => a - b)) {
    const input: SimInputs = { ignition: true, pedal, load: 'dyno', dynoRpm: rpm };
    ({ state } = runFor(model, state, input, settleS));
    const { out } = runFor(model, state, input, DT);
    points.push(toSweepPoint(out));
  }
  return points;
}
