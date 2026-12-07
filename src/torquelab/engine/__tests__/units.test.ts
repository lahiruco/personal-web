import { describe, expect, it } from 'vitest';
import { convert, fmtDelta, fmtQuantity, IMPERIAL, isUnitSystem, METRIC, unitLabel } from '@/torquelab/lib/units';

describe('display units', () => {
  it('leaves metric values alone', () => {
    expect(convert('power', 110, 'metric')).toBe(110);
    expect(METRIC.format('torque', 340)).toBe('340 N·m');
    expect(METRIC.format('pressure', 1.234, 2)).toBe('1.23 bar');
  });

  it('converts to imperial', () => {
    expect(IMPERIAL.format('power', 110)).toBe('148 hp');
    expect(IMPERIAL.format('torque', 340)).toBe('251 lb·ft');
    expect(IMPERIAL.format('temperature', 100)).toBe('212 °F');
    expect(IMPERIAL.format('speed', 100)).toBe('62 mph');
    expect(IMPERIAL.format('flow', 100)).toBe('220 lb/h');
  });

  it('shows pressure in psi with one decimal fewer', () => {
    expect(fmtQuantity('pressure', 1.5, 'imperial', 2)).toBe('21.8 psi');
    expect(fmtQuantity('pressure', 1.5, 'imperial', 1)).toBe('22 psi');
  });

  it('converts temperature differences without the offset', () => {
    expect(fmtDelta('temperature', 20, 'imperial')).toBe('+36 °F');
    expect(fmtDelta('temperature', -5, 'metric')).toBe('−5 °C');
    expect(fmtDelta('torque', 0.2, 'metric')).toBe('0 N·m');
    expect(fmtDelta('power', 3.3, 'imperial', 1)).toBe('+4.4 hp');
  });

  it('labels units and recognises systems', () => {
    expect(unitLabel('pressure', 'imperial')).toBe('psi');
    expect(isUnitSystem('imperial')).toBe(true);
    expect(isUnitSystem('si')).toBe(false);
  });
});
