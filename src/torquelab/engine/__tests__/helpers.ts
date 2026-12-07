import type { Calibration, EngineProfile, Map1D, Map2D } from '@/torquelab/types';
import { TD20_CR } from '@/torquelab/data/engines/td20-cr';
import { createStockCalibration } from '../calibration/stock';
import { createEngineModel, initialState, stepEngine, type EngineModel } from '../simulation/model';
import type { SimInputs, SimOutputs, SimState } from '../simulation/types';

export const engine: EngineProfile = TD20_CR;
export const stock = (): Calibration => createStockCalibration(engine);
export const model = (cal: Calibration = stock(), p: EngineProfile = engine): EngineModel => createEngineModel(p, cal);

export function scale2D(map: Map2D, k: number): Map2D {
  return { ...map, values: map.values.map((row) => row.map((v) => v * k)) };
}
export function fill1D(map: Map1D, v: number): Map1D {
  return { ...map, values: map.values.map(() => v) };
}
export function withMaps(cal: Calibration, maps: Partial<Calibration['maps']>): Calibration {
  return { ...cal, stock: false, maps: { ...cal.maps, ...maps } };
}

/** Run the engine for `seconds`; returns final state, last output and all outputs. */
export function run(m: EngineModel, input: SimInputs, seconds: number, start: SimState = initialState({ warm: true }), dt = 0.01) {
  let state = start;
  let out = null as unknown as SimOutputs;
  const history: SimOutputs[] = [];
  for (let t = 0; t < seconds - 1e-9; t += dt) {
    ({ state, out } = stepEngine(m, state, input, dt));
    history.push(out);
  }
  return { state, out, history };
}

export const idle = (m: EngineModel) => run(m, { ignition: true, pedal: 0, load: 'neutral', dynoRpm: 0 }, 4).state;

export const dyno = (rpm: number, pedal = 1): SimInputs => ({ ignition: true, pedal, load: 'dyno', dynoRpm: rpm });
