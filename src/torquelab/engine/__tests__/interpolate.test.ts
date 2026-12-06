import { describe, expect, it } from 'vitest';
import type { Map1D, Map2D } from '@/torquelab/types';
import { lookup1D, lookup2D, lookupCells2D } from '../calibration/interpolate';
import { stock } from './helpers';

const axis = (values: number[]) => ({ label: '', unit: '', values });
const m1: Map1D = { kind: '1d', id: 't', label: '', unit: '', description: '', x: axis([0, 10, 20]), values: [0, 100, 50] };
const m2: Map2D = {
  kind: '2d', id: 't', label: '', unit: '', description: '',
  x: axis([0, 10]), y: axis([0, 100]),
  values: [
    [0, 10],
    [100, 110],
  ],
};

describe('map interpolation', () => {
  it('interpolates 1D curves linearly and clamps at the ends', () => {
    expect(lookup1D(m1, 5)).toBe(50);
    expect(lookup1D(m1, 15)).toBe(75);
    expect(lookup1D(m1, -5)).toBe(0);
    expect(lookup1D(m1, 99)).toBe(50);
  });

  it('interpolates 2D maps bilinearly and clamps at the edges', () => {
    expect(lookup2D(m2, 0, 0)).toBe(0);
    expect(lookup2D(m2, 10, 100)).toBe(110);
    expect(lookup2D(m2, 5, 50)).toBe(55);
    expect(lookup2D(m2, 50, 500)).toBe(110);
  });
});

describe('lookup cell weights', () => {
  it('cover the cells a 2D lookup reads, sum to 1 and reproduce the lookup', () => {
    const m = stock().maps.boostTarget;
    for (const [x, y] of [
      [1830, 37.5],
      [800, 0],
      [9000, 200],
      [2000, 20],
    ]) {
      const cells = lookupCells2D(m, x, y);
      expect(cells.reduce((a, c) => a + c.weight, 0)).toBeCloseTo(1, 9);
      const v = cells.reduce((a, c) => a + c.weight * m.values[c.row][c.col], 0);
      expect(v).toBeCloseTo(lookup2D(m, x, y), 9);
    }
    // exactly on a breakpoint: one cell
    expect(lookupCells2D(m, 2000, 20)).toHaveLength(1);
  });
});
