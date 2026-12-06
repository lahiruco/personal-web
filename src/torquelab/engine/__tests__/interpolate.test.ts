import { describe, expect, it } from 'vitest';
import type { Map1D, Map2D } from '@/torquelab/types';
import { lookup1D, lookup2D } from '../calibration/interpolate';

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
