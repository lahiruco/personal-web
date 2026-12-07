/**
 * Calibration map editing operations. Every operation is pure: it returns a
 * new map and never mutates its input. Values are clamped to each map's
 * permitted range and rounded to its resolution, as an ECU's data types would.
 *
 * 1D maps are treated as a grid with a single row, so every operation works
 * on both kinds.
 */
import type { CalibrationMaps, Map1D, Map2D, MapId } from '@/torquelab/types';

export type AnyMap = Map1D | Map2D;

/** Inclusive cell range. `x` indexes columns (first axis), `y` rows. */
export interface CellRange {
  x0: number;
  x1: number;
  y0: number;
  y1: number;
}

/** Storage range and resolution of each map's values. */
export interface MapValueLimits {
  min: number;
  max: number;
  decimals: number;
}

export const MAP_LIMITS: Record<MapId, MapValueLimits> = {
  injectionQuantity: { min: 0, max: 120, decimals: 1 },
  boostTarget: { min: 0, max: 4, decimals: 2 },
  injectionTiming: { min: -15, max: 45, decimals: 1 },
  railPressure: { min: 0, max: 3000, decimals: 0 },
  torqueLimiter: { min: 0, max: 2000, decimals: 0 },
  smokeLimiter: { min: 0.8, max: 3, decimals: 2 },
};

export const MAP_IDS: MapId[] = ['injectionQuantity', 'boostTarget', 'injectionTiming', 'railPressure', 'torqueLimiter', 'smokeLimiter'];

export function isMapId(id: string): id is MapId {
  return (MAP_IDS as string[]).includes(id);
}

export function limitsOf(map: AnyMap): MapValueLimits {
  return isMapId(map.id) ? MAP_LIMITS[map.id] : { min: -Infinity, max: Infinity, decimals: 3 };
}

/** Clamp to the map's range and round to its resolution. */
export function quantise(map: AnyMap, v: number): number {
  const { min, max, decimals } = limitsOf(map);
  if (!Number.isFinite(v)) return min;
  const clamped = Math.min(max, Math.max(min, v));
  return Number(clamped.toFixed(decimals));
}

// ── Grid helpers ──────────────────────────────────────────────────────────
export function gridOf(map: AnyMap): number[][] {
  return map.kind === '2d' ? map.values : [map.values];
}

export function rowAxis(map: AnyMap): number[] {
  return map.kind === '2d' ? map.y.values : [0];
}

export function withGrid<M extends AnyMap>(map: M, grid: number[][]): M {
  return (map.kind === '2d' ? { ...map, values: grid } : { ...map, values: grid[0] }) as M;
}

export function dims(map: AnyMap): { cols: number; rows: number } {
  return { cols: map.x.values.length, rows: map.kind === '2d' ? map.y.values.length : 1 };
}

export function fullRange(map: AnyMap): CellRange {
  const { cols, rows } = dims(map);
  return { x0: 0, x1: cols - 1, y0: 0, y1: rows - 1 };
}

/** Order the corners and clip the range to the map. */
export function normaliseRange(map: AnyMap, r: CellRange): CellRange {
  const { cols, rows } = dims(map);
  const cx = (v: number) => Math.min(cols - 1, Math.max(0, Math.round(v)));
  const cy = (v: number) => Math.min(rows - 1, Math.max(0, Math.round(v)));
  return {
    x0: cx(Math.min(r.x0, r.x1)),
    x1: cx(Math.max(r.x0, r.x1)),
    y0: cy(Math.min(r.y0, r.y1)),
    y1: cy(Math.max(r.y0, r.y1)),
  };
}

export function inRange(r: CellRange, col: number, row: number): boolean {
  return col >= r.x0 && col <= r.x1 && row >= r.y0 && row <= r.y1;
}

export function rangeSize(r: CellRange): number {
  return (r.x1 - r.x0 + 1) * (r.y1 - r.y0 + 1);
}

/** Apply `fn` to each cell in the range; other cells are copied unchanged. */
function mapRange<M extends AnyMap>(map: M, range: CellRange, fn: (v: number, col: number, row: number) => number): M {
  const r = normaliseRange(map, range);
  const grid = gridOf(map).map((row, j) => row.map((v, i) => (inRange(r, i, j) ? quantise(map, fn(v, i, j)) : v)));
  return withGrid(map, grid);
}

// ── Operations ────────────────────────────────────────────────────────────
/** Set every cell in the range to `value`. */
export function setCells<M extends AnyMap>(map: M, range: CellRange, value: number): M {
  return mapRange(map, range, () => value);
}

/** Add `delta` (in the map's unit) to every cell in the range. */
export function offsetCells<M extends AnyMap>(map: M, range: CellRange, delta: number): M {
  return mapRange(map, range, (v) => v + delta);
}

/** Scale every cell in the range by `pct` percent (e.g. +5 → ×1.05). */
export function scaleCells<M extends AnyMap>(map: M, range: CellRange, pct: number): M {
  return mapRange(map, range, (v) => v * (1 + pct / 100));
}

/** Restore the range from a reference (normally stock) map of the same shape. */
export function resetCells<M extends AnyMap>(map: M, reference: M, range: CellRange): M {
  const ref = gridOf(reference);
  return mapRange(map, range, (v, i, j) => ref[j]?.[i] ?? v);
}

/**
 * Fill the range by bilinear interpolation between its four corner cells,
 * in axis-value space (so uneven breakpoint spacing is respected). A single
 * row or column is filled linearly between its end cells.
 */
export function fillBilinear<M extends AnyMap>(map: M, range: CellRange): M {
  const r = normaliseRange(map, range);
  const g = gridOf(map);
  const xs = map.x.values;
  const ys = rowAxis(map);
  const tx = (i: number) => (r.x1 === r.x0 ? 0 : (xs[i] - xs[r.x0]) / (xs[r.x1] - xs[r.x0]));
  const ty = (j: number) => (r.y1 === r.y0 ? 0 : (ys[j] - ys[r.y0]) / (ys[r.y1] - ys[r.y0]));
  const c00 = g[r.y0][r.x0];
  const c10 = g[r.y0][r.x1];
  const c01 = g[r.y1][r.x0];
  const c11 = g[r.y1][r.x1];
  return mapRange(map, r, (_v, i, j) => {
    const u = tx(i);
    const w = ty(j);
    return c00 * (1 - u) * (1 - w) + c10 * u * (1 - w) + c01 * (1 - u) * w + c11 * u * w;
  });
}

/**
 * Shape-preserving smoothing. Each selected cell moves `strength` (0–1) of
 * the way towards the value its neighbours predict by linear interpolation
 * along each axis (in axis-value space). Consequences:
 *  - a map that is linear along both axes (a plane or bilinear surface) is
 *    left exactly unchanged — the overall shape is preserved;
 *  - every new value lies within the range of the values around it, so
 *    smoothing never creates new peaks or dips;
 *  - map edges are smoothed only along the edge, and corners are anchored.
 * Cells outside the selection are read as context but never changed.
 */
export function smoothCells<M extends AnyMap>(map: M, range: CellRange, strength = 0.5): M {
  const k = Math.min(1, Math.max(0, strength));
  const g = gridOf(map);
  const xs = map.x.values;
  const ys = rowAxis(map);
  const { cols, rows } = dims(map);
  const predict = (a: number, b: number, va: number, vb: number, at: number) => (b === a ? va : va + ((vb - va) * (at - a)) / (b - a));
  return mapRange(map, range, (v, i, j) => {
    const preds: number[] = [];
    if (i > 0 && i < cols - 1) preds.push(predict(xs[i - 1], xs[i + 1], g[j][i - 1], g[j][i + 1], xs[i]));
    if (j > 0 && j < rows - 1) preds.push(predict(ys[j - 1], ys[j + 1], g[j - 1][i], g[j + 1][i], ys[j]));
    if (!preds.length) return v;
    const target = preds.reduce((a, b) => a + b, 0) / preds.length;
    return v + k * (target - v);
  });
}

/** Replace one map in a set of calibration maps. */
export function replaceMap(maps: CalibrationMaps, map: AnyMap): CalibrationMaps {
  if (!isMapId(map.id)) return maps;
  return { ...maps, [map.id]: map };
}

// ── Differences ───────────────────────────────────────────────────────────
export interface MapDiff {
  mapId: string;
  /** Cells whose value differs from the reference */
  changed: number;
  total: number;
  /** Largest absolute change, in the map's unit (signed) */
  maxDelta: number;
  /** Largest relative change, % (signed; null when reference is 0) */
  maxPct: number | null;
  /** Mean change over the changed cells, in the map's unit */
  meanDelta: number;
  /** changedMask[row][col] */
  changedMask: boolean[][];
}

export function diffMap(reference: AnyMap, map: AnyMap): MapDiff {
  const ref = gridOf(reference);
  const cur = gridOf(map);
  const eps = 10 ** -(limitsOf(map).decimals + 1);
  let changed = 0;
  let total = 0;
  let maxDelta = 0;
  let maxPct: number | null = null;
  let sum = 0;
  const changedMask = cur.map((row, j) =>
    row.map((v, i) => {
      total++;
      const r = ref[j]?.[i] ?? v;
      const d = v - r;
      if (Math.abs(d) <= eps) return false;
      changed++;
      sum += d;
      if (Math.abs(d) > Math.abs(maxDelta)) maxDelta = d;
      if (r !== 0) {
        const p = (d / Math.abs(r)) * 100;
        if (maxPct === null || Math.abs(p) > Math.abs(maxPct)) maxPct = p;
      }
      return true;
    }),
  );
  return { mapId: map.id, changed, total, maxDelta, maxPct, meanDelta: changed ? sum / changed : 0, changedMask };
}

export function diffCalibration(reference: CalibrationMaps, maps: CalibrationMaps): Record<MapId, MapDiff> {
  return Object.fromEntries(MAP_IDS.map((id) => [id, diffMap(reference[id], maps[id])])) as Record<MapId, MapDiff>;
}

export function changedMapIds(reference: CalibrationMaps, maps: CalibrationMaps): MapId[] {
  const d = diffCalibration(reference, maps);
  return MAP_IDS.filter((id) => d[id].changed > 0);
}
