import { describe, expect, it } from 'vitest';
import { checkCalibration } from '../calibration/checks';
import { fullRange, offsetCells, setCells } from '../calibration/mapOps';
import { engine, fill1D, stock, withMaps } from './helpers';

const s = stock();
const ids = (cal: typeof s) => checkCalibration(engine, cal).map((c) => c.id);

describe('calibration checks', () => {
  it('stock calibration raises no warnings', () => {
    expect(checkCalibration(engine, s).filter((c) => c.severity !== 'info')).toEqual([]);
  });

  it('flag fuel that falls as the pedal rises, with the offending cells', () => {
    const cal = withMaps(s, { injectionQuantity: setCells(s.maps.injectionQuantity, { x0: 5, x1: 5, y0: 9, y1: 9 }, 0) });
    const c = checkCalibration(engine, cal).find((x) => x.id === 'iq-not-monotonic')!;
    expect(c.cells).toContainEqual([5, 9]); // row 9 now asks for less than row 8
  });

  it('flag requests beyond hardware and limits beyond design', () => {
    const cal = withMaps(s, {
      injectionQuantity: offsetCells(s.maps.injectionQuantity, fullRange(s.maps.injectionQuantity), 30),
      boostTarget: offsetCells(s.maps.boostTarget, fullRange(s.maps.boostTarget), 1),
      railPressure: offsetCells(s.maps.railPressure, fullRange(s.maps.railPressure), 500),
      torqueLimiter: fill1D(s.maps.torqueLimiter, 450),
      smokeLimiter: fill1D(s.maps.smokeLimiter, 1.0),
    });
    expect(ids(cal)).toEqual(
      expect.arrayContaining(['iq-above-injector', 'boost-above-hardware', 'boost-above-spec', 'rail-above-hardware', 'torque-above-design', 'smoke-very-rich']),
    );
  });

  it('flag timing far from the optimum in either direction', () => {
    const adv = withMaps(s, { injectionTiming: offsetCells(s.maps.injectionTiming, fullRange(s.maps.injectionTiming), 9) });
    const ret = withMaps(s, { injectionTiming: offsetCells(s.maps.injectionTiming, fullRange(s.maps.injectionTiming), -7) });
    expect(ids(adv)).toContain('timing-over-advanced');
    expect(ids(ret)).toContain('timing-over-retarded');
  });
});
