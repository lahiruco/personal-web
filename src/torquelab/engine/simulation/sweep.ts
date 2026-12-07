/**
 * Steady-state full-load sweep: holds the engine at each speed on a virtual
 * dyno with the pedal fully pressed, lets boost and temperatures settle, and
 * records the result. Uses the same time-stepped model as the live simulator.
 */
import { initialState, stepEngine, type EngineModel } from './model';
import type { SimInputs, SimOutputs, SimState } from './types';

export interface SweepPoint {
  rpm: number;
  torqueNm: number;
  powerKw: number;
  boostBar: number;
  egtC: number;
  lambda: number;
  smokePct: number;
  bsfc: number | null;
  limiters: SimOutputs['limiters'];
}

const DT = 0.02;

function runFor(model: EngineModel, s: SimState, input: SimInputs, seconds: number) {
  let state = s;
  let out: SimOutputs | null = null;
  for (let t = 0; t < seconds; t += DT) ({ state, out } = stepEngine(model, state, input, DT));
  return { state, out: out as SimOutputs };
}

export function fullLoadSweep(model: EngineModel, rpms: number[], pedal = 1): SweepPoint[] {
  // Start and warm up at idle.
  let state = runFor(model, initialState({ warm: true }), { ignition: true, pedal: 0, load: 'neutral', dynoRpm: 0 }, 3).state;
  const points: SweepPoint[] = [];
  for (const rpm of [...rpms].sort((a, b) => a - b)) {
    const input: SimInputs = { ignition: true, pedal, load: 'dyno', dynoRpm: rpm };
    ({ state } = runFor(model, state, input, 6));
    const { out } = runFor(model, state, input, DT);
    points.push({
      rpm: out.rpm,
      torqueNm: out.torqueNm,
      powerKw: out.powerKw,
      boostBar: out.boostBar,
      egtC: out.egtC,
      lambda: out.lambda,
      smokePct: out.smokePct,
      bsfc: out.bsfc,
      limiters: out.limiters,
    });
  }
  return points;
}
