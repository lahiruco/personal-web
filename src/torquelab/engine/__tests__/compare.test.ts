/**
 * Stock-versus-modified comparisons: identical conditions for both runs, and
 * explanations of why an edit did — or did not — improve performance.
 */
import { describe, expect, it } from 'vitest';
import type { MapId } from '@/torquelab/types';
import { explainComparison } from '../analysis/explain';
import { fullRange, offsetCells, scaleCells } from '../calibration/mapOps';
import { compareCalibrations, defaultTestConditions, type TestConditions } from '../simulation/compare';
import { engine, fill1D, stock, withMaps } from './helpers';
import { IMPERIAL } from '@/torquelab/lib/units';

const s = stock();
const iq = s.maps.injectionQuantity;
const fullLoadRow = { x0: 0, x1: iq.x.values.length - 1, y0: iq.values.length - 1, y1: iq.values.length - 1 };
const cond = (over: Partial<TestConditions> = {}): TestConditions => ({ ...defaultTestConditions(engine), ...over });
const compare = (maps: Parameters<typeof withMaps>[1], c = cond()) => {
  const mod = withMaps(s, maps);
  const cmp = compareCalibrations(engine, s, mod, c);
  return { cmp, findings: explainComparison(engine, s, mod, cmp) };
};
const causes = (f: ReturnType<typeof compare>['findings']) => f.map((x) => x.cause);

describe('identical test conditions', () => {
  it('runs both calibrations at the same speeds, pedal and ambient air', () => {
    const c = cond({ pedalPct: 80, environment: { ambientC: 35, ambientPressureBar: 0.95 } });
    const { cmp } = compare({ torqueLimiter: fill1D(s.maps.torqueLimiter, 300) }, c);
    expect(cmp.conditions.pedalPct).toBe(80);
    expect(cmp.conditions.environment).toEqual({ ambientC: 35, ambientPressureBar: 0.95 });
    expect(cmp.points.map((p) => p.rpm)).toEqual(c.rpms);
    for (const p of cmp.points) {
      expect(p.stock.rpm).toBeCloseTo(p.rpm, 0);
      expect(p.modified.rpm).toBeCloseTo(p.rpm, 0);
    }
    expect(Object.isFrozen(cmp.conditions)).toBe(true);
  });

  it('is deterministic, and an unedited calibration matches stock exactly', () => {
    const a = compareCalibrations(engine, s, structuredClone(s), cond());
    const b = compareCalibrations(engine, s, structuredClone(s), cond());
    expect(a.points).toEqual(b.points);
    a.points.forEach((p) => expect(p.modified).toEqual(p.stock));
    expect(explainComparison(engine, s, s, a).map((f) => f.cause)).toEqual(['identical']);
  });

  it('applies the environment to both runs alike', () => {
    const hot = compareCalibrations(engine, s, s, cond({ environment: { ambientC: 45, ambientPressureBar: 0.9 } }));
    const std = compareCalibrations(engine, s, s, cond());
    expect(hot.stock.maxEgtC).toBeGreaterThan(std.stock.maxEgtC);
    hot.points.forEach((p) => expect(p.modified.torqueNm).toBe(p.stock.torqueNm));
  });
});

describe('why a change did or did not help', () => {
  it('more fuel alone: the torque limiter and smoke limiter block most of it', () => {
    const { cmp, findings } = compare({ injectionQuantity: scaleCells(iq, fullLoadRow, 15) });
    const gain = (cmp.modified.peakTorqueNm - cmp.stock.peakTorqueNm) / cmp.stock.peakTorqueNm;
    expect(gain).toBeLessThan(0.05); // asked for +15 % fuel
    expect(causes(findings)).toContain('torque');
    const blocked = findings.find((f) => f.tone === 'blocked' && f.cause === 'torque')!;
    expect(blocked.detail).toMatch(/torque limiter/i);
    expect(blocked.rpmFrom).toBeDefined();
  });

  it('more fuel past the smoke limit adds no torque where air is the limit', () => {
    const { cmp, findings } = compare({
      injectionQuantity: scaleCells(iq, fullLoadRow, 30),
      torqueLimiter: fill1D(s.maps.torqueLimiter, 380),
    });
    const lowSpeed = cmp.points.filter((p) => p.rpm <= 1250);
    for (const p of lowSpeed) {
      const askedPct = (p.modified.demandFuelMg - p.stock.demandFuelMg) / p.stock.demandFuelMg;
      const gotPct = (p.modified.torqueNm - p.stock.torqueNm) / p.stock.torqueNm;
      expect(askedPct).toBeGreaterThan(0.25);
      expect(gotPct).toBeLessThan(askedPct / 2);
      expect(p.modified.limiters.smoke).toBe(true);
    }
    expect(findings.some((f) => f.cause === 'smoke' && (f.rpmFrom ?? 0) <= 1250)).toBe(true);
  });

  it('raising only the torque limiter changes nothing — and says it was not limiting', () => {
    const { cmp, findings } = compare({ torqueLimiter: scaleCells(s.maps.torqueLimiter, fullRange(s.maps.torqueLimiter), 20) });
    cmp.points.forEach((p) => expect(p.modified.torqueNm).toBeCloseTo(p.stock.torqueNm, 1));
    expect(causes(findings)).toContain('not-limiting');
  });

  it('edits outside the operating region are reported as unused, then used at another pedal', () => {
    const partLoad = { injectionQuantity: scaleCells(iq, { x0: 0, x1: iq.x.values.length - 1, y0: 3, y1: 5 }, 20) };
    expect(causes(compare(partLoad).findings)).toEqual(['unused']);
    const at40 = compare(partLoad, cond({ pedalPct: 40 }));
    expect(causes(at40.findings)).not.toContain('unused');
    expect(at40.cmp.modified.peakTorqueNm).toBeGreaterThan(at40.cmp.stock.peakTorqueNm);
  });

  it('advancing timing well past the optimum loses torque and raises mechanical stress', () => {
    const { cmp, findings } = compare({ injectionTiming: offsetCells(s.maps.injectionTiming, fullRange(s.maps.injectionTiming), 8) });
    expect(cmp.modified.peakTorqueNm).toBeLessThan(cmp.stock.peakTorqueNm);
    expect(findings.find((f) => f.tone === 'loss')?.cause).toBe('timing');
    expect(findings.some((f) => f.id === 'risk-mechanical')).toBe(true);
  });

  it('retarding timing heats the exhaust until EGT protection takes torque away', () => {
    const { findings } = compare({ injectionTiming: offsetCells(s.maps.injectionTiming, fullRange(s.maps.injectionTiming), -8) });
    const loss = findings.find((f) => f.tone === 'loss')!;
    expect(loss.cause).toBe('egtProtection');
    expect(loss.detail).toMatch(/timing/);
  });

  it('a boost target above what the turbo can make is reported as unreachable', () => {
    const highRpm = (id: MapId) => ({ x0: s.maps[id].x.values.findIndex((r) => r >= 4000), x1: s.maps[id].x.values.length - 1, y0: 0, y1: 11 });
    const { cmp, findings } = compare({ boostTarget: offsetCells(s.maps.boostTarget, highRpm('boostTarget'), 1.5) });
    const top = cmp.points.filter((p) => p.rpm >= 4000);
    top.forEach((p) => expect(p.modified.boostBar).toBeLessThanOrEqual(engine.hardware.turboMaxBoostBar + 1e-9));
    expect(top.some((p) => p.modified.restrictions.some((r) => r.id === 'turboCapacity'))).toBe(true);
    expect(findings.length).toBeGreaterThan(0);
  });

  it('more fuel with room to burn it gives a real gain, with its costs listed', () => {
    const { cmp, findings } = compare({
      injectionQuantity: scaleCells(iq, fullLoadRow, 10),
      torqueLimiter: fill1D(s.maps.torqueLimiter, 385),
    });
    expect(cmp.modified.peakPowerKw).toBeGreaterThan(cmp.stock.peakPowerKw * 1.05);
    const gain = findings.find((f) => f.tone === 'gain')!;
    expect(gain.detail).toMatch(/exhaust temperature/);
    expect(cmp.modified.maxEgtC).toBeGreaterThan(cmp.stock.maxEgtC);
  });

  it('writes its findings in the chosen display units', () => {
    const mod = withMaps(s, { injectionQuantity: scaleCells(iq, fullLoadRow, 30), torqueLimiter: scaleCells(s.maps.torqueLimiter, fullRange(s.maps.torqueLimiter), 30) });
    const cmp = compareCalibrations(engine, s, mod, cond());
    const metric = explainComparison(engine, s, mod, cmp).map((f) => `${f.title} ${f.detail}`).join(' ');
    const imperial = explainComparison(engine, s, mod, cmp, 'stock', IMPERIAL).map((f) => `${f.title} ${f.detail}`).join(' ');
    expect(metric).toMatch(/N·m|°C|bar/);
    expect(imperial).not.toMatch(/N·m|°C|\bbar\b/);
    expect(imperial).toMatch(/lb·ft|°F|psi/);
    // The module-level unit state is restored afterwards.
    expect(explainComparison(engine, s, mod, cmp).map((f) => `${f.title} ${f.detail}`).join(' ')).toBe(metric);
  });
});
