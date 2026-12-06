import { describe, expect, it } from 'vitest';
import type { Map1D, Map2D } from '@/torquelab/types';
import {
  diffMap,
  fillBilinear,
  fullRange,
  normaliseRange,
  offsetCells,
  quantise,
  resetCells,
  scaleCells,
  setCells,
  smoothCells,
} from '../calibration/mapOps';
import { lookup2D } from '../calibration/interpolate';
import { stock } from './helpers';

/** A boost-target-shaped map (unit: bar) with uneven axes. */
function grid(fn: (x: number, y: number) => number, xs = [800, 1000, 1500, 2500, 4000], ys = [0, 5, 20, 50]): Map2D {
  return {
    kind: '2d',
    id: 'boostTarget',
    label: 'test',
    unit: 'bar',
    description: '',
    x: { label: 'x', unit: '', values: xs },
    y: { label: 'y', unit: '', values: ys },
    values: ys.map((y) => xs.map((x) => quantiseLike(fn(x, y)))),
  };
}
const quantiseLike = (v: number) => Number(v.toFixed(2));
const curve: Map1D = {
  kind: '1d',
  id: 'torqueLimiter',
  label: 't',
  unit: 'N·m',
  description: '',
  x: { label: 'x', unit: '', values: [1000, 2000, 3000, 4000] },
  values: [200, 340, 330, 260],
};

describe('map operations', () => {
  it('edit only the selected range and never mutate the input', () => {
    const m = grid(() => 1);
    const snapshot = JSON.stringify(m);
    const r = { x0: 1, x1: 2, y0: 1, y1: 2 };
    const out = offsetCells(m, r, 0.25);
    expect(JSON.stringify(m)).toBe(snapshot);
    out.values.forEach((row, j) =>
      row.forEach((v, i) => expect(v).toBe(i >= 1 && i <= 2 && j >= 1 && j <= 2 ? 1.25 : 1)),
    );
  });

  it('scale by percent, set, and clamp/round to the map’s storage limits', () => {
    const m = grid(() => 1.2);
    expect(scaleCells(m, fullRange(m), 10).values[0][0]).toBe(1.32);
    expect(setCells(m, fullRange(m), 1.23456).values[2][3]).toBe(1.23);
    // boostTarget is stored 0–4 bar
    expect(setCells(m, fullRange(m), 9).values[0][0]).toBe(4);
    expect(offsetCells(m, fullRange(m), -5).values[0][0]).toBe(0);
    expect(quantise(m, Number.NaN)).toBe(0);
  });

  it('normalise ranges given in any corner order and clip them to the map', () => {
    const m = grid(() => 0);
    expect(normaliseRange(m, { x0: 9, x1: 2, y0: 3, y1: -4 })).toEqual({ x0: 2, x1: 4, y0: 0, y1: 3 });
  });

  it('reset a range back to the reference map', () => {
    const ref = grid((x, y) => x / 4000 + y / 50);
    const edited = setCells(ref, fullRange(ref), 0);
    const back = resetCells(edited, ref, { x0: 0, x1: 1, y0: 0, y1: 3 });
    expect(back.values.map((r) => r.slice(0, 2))).toEqual(ref.values.map((r) => r.slice(0, 2)));
    expect(back.values[0][4]).toBe(0);
  });

  it('work on 1D curves as a single-row grid', () => {
    expect(offsetCells(curve, { x0: 1, x1: 2, y0: 0, y1: 0 }, 10).values).toEqual([200, 350, 340, 260]);
    expect(fillBilinear(curve, { x0: 0, x1: 3, y0: 0, y1: 0 }).values).toEqual([200, 220, 240, 260]);
  });
});

describe('bilinear fill', () => {
  it('keeps the four corners and interpolates in axis-value space', () => {
    const m = grid((x, y) => 1 + (x * y) / 80000 + 0.3 * Math.sin(x)); // bumpy surface
    const r = { x0: 0, x1: 4, y0: 0, y1: 3 };
    const out = fillBilinear(m, r);
    expect(out.values[0][0]).toBe(m.values[0][0]);
    expect(out.values[0][4]).toBe(m.values[0][4]);
    expect(out.values[3][0]).toBe(m.values[3][0]);
    expect(out.values[3][4]).toBe(m.values[3][4]);
    // interior cell (x=1500, y=20) equals the bilinear blend of the corners on the uneven axes
    const u = (1500 - 800) / (4000 - 800);
    const w = (20 - 0) / (50 - 0);
    const c = m.values;
    const expected = c[0][0] * (1 - u) * (1 - w) + c[0][4] * u * (1 - w) + c[3][0] * (1 - u) * w + c[3][4] * u * w;
    expect(out.values[2][2]).toBeCloseTo(expected, 2);
  });

  it('matches the ECU lookup between the corners', () => {
    const corners = grid((x, y) => 0.5 + x / 4000 + y / 100 + (x * y) / 400000);
    const filled = fillBilinear(corners, fullRange(corners));
    const coarse: Map2D = {
      ...corners,
      x: { ...corners.x, values: [800, 4000] },
      y: { ...corners.y, values: [0, 50] },
      values: [
        [corners.values[0][0], corners.values[0][4]],
        [corners.values[3][0], corners.values[3][4]],
      ],
    };
    filled.values.forEach((row, j) =>
      // equal to the lookup within the map's 0.01 bar storage resolution
      row.forEach((v, i) => expect(Math.abs(v - lookup2D(coarse, corners.x.values[i], corners.y.values[j]))).toBeLessThanOrEqual(0.0051)),
    );
  });

  it('fills a single row linearly between its end cells', () => {
    const m = grid(() => 0);
    const edited = setCells(setCells(m, { x0: 0, x1: 0, y0: 1, y1: 1 }, 1), { x0: 4, x1: 4, y0: 1, y1: 1 }, 2.6);
    const out = fillBilinear(edited, { x0: 0, x1: 4, y0: 1, y1: 1 });
    expect(out.values[1]).toEqual([1, 1.1, 1.35, 1.85, 2.6]);
    expect(out.values[0]).toEqual(m.values[0]);
  });
});

describe('shape-preserving smoothing', () => {
  it('leaves a surface that is linear along each axis exactly unchanged', () => {
    // uneven axes; values exactly representable at the map's 0.01 resolution
    const m = grid((x, y) => 0.2 + x / 4000 + y / 50 + (x * y) / 200000, [800, 1200, 2000, 2800, 4000]);
    const out = smoothCells(m, fullRange(m), 1);
    expect(out.values).toEqual(m.values);
  });

  it('reduces a spike without creating new peaks or dips', () => {
    const flat = grid(() => 1);
    const spiky = setCells(flat, { x0: 2, x1: 2, y0: 1, y1: 1 }, 2);
    const out = smoothCells(spiky, fullRange(spiky), 0.5);
    expect(out.values[1][2]).toBeLessThan(2);
    expect(out.values[1][2]).toBeGreaterThan(1);
    const all = out.values.flat();
    expect(Math.min(...all)).toBeGreaterThanOrEqual(1);
    expect(Math.max(...all)).toBeLessThanOrEqual(2);
  });

  it('only changes the selected cells, anchors map corners and respects strength', () => {
    const noisy = grid((x, y) => 1 + ((x + y) % 3) * 0.1);
    const r = { x0: 1, x1: 2, y0: 1, y1: 2 };
    const out = smoothCells(noisy, r, 0.5);
    out.values.forEach((row, j) =>
      row.forEach((v, i) => {
        if (!(i >= 1 && i <= 2 && j >= 1 && j <= 2)) expect(v).toBe(noisy.values[j][i]);
      }),
    );
    const whole = smoothCells(noisy, fullRange(noisy), 1);
    expect(whole.values[0][0]).toBe(noisy.values[0][0]);
    expect(whole.values[3][4]).toBe(noisy.values[3][4]);
    expect(smoothCells(noisy, fullRange(noisy), 0)).toEqual(noisy);
  });

  it('keeps a real stock map’s overall shape', () => {
    const iq = stock().maps.injectionQuantity;
    const out = smoothCells(iq, fullRange(iq), 0.5);
    const top = (m: Map2D) => m.values[m.values.length - 1];
    const peakCol = (row: number[]) => row.indexOf(Math.max(...row));
    // full-load row still peaks in the same place and stays within 3 mg of stock
    expect(Math.abs(peakCol(top(out)) - peakCol(top(iq)))).toBeLessThanOrEqual(1);
    top(out).forEach((v, i) => expect(Math.abs(v - top(iq)[i])).toBeLessThan(3));
    // fuel still rises with pedal everywhere
    for (let j = 1; j < out.values.length; j++) out.values[j].forEach((v, i) => expect(v).toBeGreaterThanOrEqual(out.values[j - 1][i]));
  });
});

describe('map differences', () => {
  it('count changed cells and the largest change', () => {
    const ref = grid(() => 1);
    const edited = offsetCells(setCells(ref, { x0: 0, x1: 0, y0: 0, y1: 0 }, 1.5), { x0: 4, x1: 4, y0: 3, y1: 3 }, -0.2);
    const d = diffMap(ref, edited);
    expect(d.changed).toBe(2);
    expect(d.total).toBe(20);
    expect(d.maxDelta).toBeCloseTo(0.5);
    expect(d.maxPct).toBeCloseTo(50);
    expect(d.changedMask[0][0]).toBe(true);
    expect(d.changedMask[1][1]).toBe(false);
  });
});
