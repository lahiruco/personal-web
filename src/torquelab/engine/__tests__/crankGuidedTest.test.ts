import { describe, expect, it } from 'vitest';
import { compileCrank, readMeter, type CrankFault, type CrankType } from '@/torquelab/engine/sensors';
import { CRANKSHAFT, TEST_STEPS } from '@/torquelab/data/sensors/crankshaft';

/** Titles of the guided steps whose reading is outside the healthy range. */
function badSteps(type: CrankType, fault: CrankFault | null): string[] {
  return TEST_STEPS[type].flatMap((s) => {
    if (!s.setup || !s.good) return [];
    const { key, connected, mode, red, black } = s.setup;
    const r = readMeter(compileCrank({ type, rpm: 800, gapMm: 1, key, connected, fault }), mode, red, black, 20);
    const ok = r.value !== null && r.note !== 'no-path' && r.value >= s.good[0] && r.value <= s.good[1];
    return ok ? [] : [s.title];
  });
}

describe('guided crank sensor test', () => {
  it.each(['inductive', 'hall'] as const)('passes every step on a healthy %s sensor', (type) => {
    expect(badSteps(type, null)).toEqual([]);
  });

  const wiring = CRANKSHAFT.faults.map((f) => f.id).filter((f) => f !== 'broken-tooth');
  it.each(wiring)('finds %s on every sensor that can have it', (fault) => {
    if (fault !== 'open-supply') expect(badSteps('inductive', fault)).not.toEqual([]);
    expect(badSteps('hall', fault)).not.toEqual([]);
  });
});
