/**
 * Dyno pieces the UI relies on: restoring a saved set-up and exporting a run.
 */
import { describe, expect, it } from 'vitest';
import { DYNO_LIMITS, defaultDynoConfig, resolveDynoConfig, runDyno } from '../dyno';
import { csvFileName, dynoRunCsv } from '@/torquelab/lib/dynoCsv';
import { engine, stock } from './helpers';

describe('saved dyno set-up', () => {
  it('falls back to defaults when nothing is saved', () => {
    expect(resolveDynoConfig(engine, undefined)).toEqual(defaultDynoConfig(engine));
  });

  it('fills fields missing from an older saved set-up and clamps bad values', () => {
    const c = resolveDynoConfig(engine, {
      testType: 'step',
      pedalPct: 400,
      drivetrain: { loadLossPct: 12 } as never,
      noise: { enabled: true } as never,
    });
    expect(c.testType).toBe('step');
    expect(c.pedalPct).toBe(DYNO_LIMITS.pedalPct[1]);
    expect(c.drivetrain.loadLossPct).toBe(12);
    expect(c.drivetrain.finalDrive).toBe(defaultDynoConfig(engine).drivetrain.finalDrive);
    expect(c.noise).toEqual({ ...defaultDynoConfig(engine).noise, enabled: true });
    expect(c.startRpm).toBeLessThan(c.endRpm);
  });
});

describe('CSV export', () => {
  const r = runDyno(engine, stock(), { ...defaultDynoConfig(engine), testType: 'step', stepRpm: 500 });
  const csv = dynoRunCsv('Run 1, "stock"', r);
  const lines = csv.trim().split('\n');

  it('labels the data as a simulated estimate and records the conditions', () => {
    expect(csv).toContain('Simulated estimate');
    expect(lines[0]).toBe('TorqueLab virtual dyno run,"Run 1, ""stock"""');
    expect(csv).toContain('Engine figures,measured');
    expect(csv).toContain('Wheel figures,estimated');
  });

  it('writes one row per point with raw, corrected and wheel figures', () => {
    const head = lines.findIndex((l) => l.startsWith('rpm,'));
    const header = lines[head].split(',');
    expect(header).toEqual(expect.arrayContaining(['raw_engine_power_kw', 'corrected_engine_power_kw', 'wheel_power_kw']));
    const rows = lines.slice(head + 1);
    expect(rows).toHaveLength(r.points.length);
    const first = rows[0].split(',');
    expect(Number(first[header.indexOf('wheel_power_kw')])).toBeCloseTo(r.points[0].wheel.powerKw, 2);
  });

  it('makes a safe file name', () => {
    expect(csvFileName('Run 3 · map 2 / hot day')).toBe('torquelab-dyno-run-3-map-2-hot-day.csv');
  });
});
