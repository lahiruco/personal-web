import { PART_MODELS, compileCrank, startState } from '@/torquelab/engine/sensors';
import type { SensorEntry } from '.';

/** A small picture of a component's signal, worked out by its own model when the site is built. */
export interface Wave {
  /** Values from 0 (bottom) to 1 (top), one full loop */
  points: number[];
  /** True when the picture shows the input being moved up and down */
  sweep: boolean;
}

const POINTS = 96;

/** Keeps the tallest value of each slice, so narrow pulses survive. */
function shrink(t: ArrayLike<number>, from: number, to: number): number[] {
  const size = (to - from) / POINTS;
  return Array.from({ length: POINTS }, (_, i) => {
    let best = t[Math.floor(from + i * size)];
    for (let k = Math.floor(from + i * size); k < Math.floor(from + (i + 1) * size); k++) if (Math.abs(t[k]) > Math.abs(best)) best = t[k];
    return best;
  });
}
const scaled = (v: number[]): number[] => {
  const lo = Math.min(...v);
  const hi = Math.max(...v);
  return v.map((x) => Math.round(((x - lo) / (hi - lo || 1)) * 1000) / 1000);
};

export function buildWave({ part }: SensorEntry): Wave {
  if (!part) {
    const { ecu } = compileCrank({ type: 'inductive', rpm: 800, gapMm: 1, key: 'running', connected: true, fault: null });
    // The part of the turn with the missing teeth in it
    const from = Math.round(ecu.length * 0.8);
    return { points: scaled(shrink(ecu, from, ecu.length)), sweep: false };
  }
  const model = PART_MODELS[part];
  const start = startState(model);
  if (model.steady) {
    const c = model.controls.find((k) => k.id === model.curve.x) ?? model.controls[0];
    const half = Array.from({ length: POINTS / 2 }, (_, i) => {
      const x = c.min + ((c.max - c.min) * i) / (POINTS / 2 - 1);
      return model.simulate({ ...start, x: { ...start.x, [c.id]: x } }).lanes[0].table[0];
    });
    return { points: scaled([...half, ...half.toReversed()]), sweep: true };
  }
  const { table } = model.simulate(start).lanes[0];
  return { points: scaled(shrink(table, 0, table.length * (model.wireTurns ?? 1))), sweep: false };
}
