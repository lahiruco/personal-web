import type { Map1D, Map2D } from '@/torquelab/types';

/** Locate `v` on a breakpoint axis: lower index and fractional position (clamped). */
function locate(axis: number[], v: number): [number, number] {
  const n = axis.length;
  if (n < 2 || v <= axis[0]) return [0, 0];
  if (v >= axis[n - 1]) return [Math.max(0, n - 2), 1];
  let i = 0;
  while (i < n - 2 && v > axis[i + 1]) i++;
  return [i, (v - axis[i]) / (axis[i + 1] - axis[i])];
}

/** Linear interpolation on a 1D curve, clamped at the ends (as ECUs do). */
export function lookup1D(map: Map1D, x: number): number {
  const xs = map.x.values;
  if (xs.length === 1) return map.values[0];
  const [i, t] = locate(xs, x);
  return map.values[i] + (map.values[i + 1] - map.values[i]) * t;
}

/** Bilinear interpolation on a 2D map, clamped at the edges. */
export function lookup2D(map: Map2D, x: number, y: number): number {
  const [i, tx] = locate(map.x.values, x);
  const [j, ty] = locate(map.y.values, y);
  const row0 = map.values[j];
  const row1 = map.values[Math.min(j + 1, map.values.length - 1)];
  const i1 = Math.min(i + 1, row0.length - 1);
  const a = row0[i] + (row0[i1] - row0[i]) * tx;
  const b = row1[i] + (row1[i1] - row1[i]) * tx;
  return a + (b - a) * ty;
}
