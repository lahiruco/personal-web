/**
 * The calculation code writes sentences from its results: findings, checks,
 * dyno comparisons, clutch solutions. This runs it over many inputs and reads
 * what it writes the way a Sinhala page does.
 */
import { describe, expect, it } from 'vitest';
import type { Calibration, EngineProfile } from '@/torquelab/types';
import { solveWorkbench, DEFAULT_INPUTS, type WorkbenchInputs } from '@/torquelab/clutch/calc/workbench';
import { engine, stock, withMaps } from '@/torquelab/engine/__tests__/helpers';
import { explainComparison } from '@/torquelab/engine/analysis/explain';
import { checkCalibration } from '@/torquelab/engine/calibration/checks';
import { MAP_IDS, fullRange, offsetCells, scaleCells } from '@/torquelab/engine/calibration/mapOps';
import { checkEngineSpec } from '@/torquelab/engine/constraints/specChecks';
import { compareRuns, defaultDynoConfig, runDyno } from '@/torquelab/engine/dyno';
import { compareCalibrations, defaultTestConditions } from '@/torquelab/engine/simulation/compare';
import { IMPERIAL } from '@/torquelab/lib/units';
import { SI_CLUTCH, SI_COMMON, SI_PAGES } from '../si';
import { makeTranslate, type Pairs } from '../translate';

/** Sentences of five words or more that are still wholly in English. */
function leftInEnglish(written: unknown, lists: readonly Pairs[]): string[] {
  const words: Pairs = Object.assign({}, SI_COMMON, ...lists);
  const t = makeTranslate(words);
  const same = makeTranslate(Object.fromEntries(Object.entries(words).filter(([en, si]) => en === si).map(([en]) => [en, 'සමානයි'])));
  const texts = new Set<string>();
  JSON.stringify(written, (_, v) => (typeof v === 'string' && !v.includes('\\') && texts.add(v), v));
  const english = (s: string) => !/[\u0D80-\u0DFF]/.test(s) && (s.match(/[A-Za-z]{2,}/g) ?? []).length > 4 && same(s) === s;
  return [...texts].flatMap((x) => t(x).split(/(?<=[.!?]) (?![a-z])/)).filter(english);
}

const scaled = (id: (typeof MAP_IDS)[number], pct: number): Calibration => {
  const s = stock();
  return withMaps(s, { [id]: scaleCells(s.maps[id], fullRange(s.maps[id]), pct) });
};
const whole = (id: (typeof MAP_IDS)[number]) => fullRange(stock().maps[id]);
const EDITS: { edit: string; cals: () => Calibration[] }[] = [
  { edit: 'lower', cals: () => MAP_IDS.flatMap((id) => [scaled(id, -40), scaled(id, -12)]) },
  { edit: 'higher', cals: () => MAP_IDS.flatMap((id) => [scaled(id, 10), scaled(id, 60)]) },
  {
    edit: 'combined and shifted',
    cals: () => {
      const m = stock().maps;
      return [
        withMaps(stock(), { injectionQuantity: scaleCells(m.injectionQuantity, whole('injectionQuantity'), 30), boostTarget: scaleCells(m.boostTarget, whole('boostTarget'), 25), smokeLimiter: scaleCells(m.smokeLimiter, whole('smokeLimiter'), -10), torqueLimiter: scaleCells(m.torqueLimiter, whole('torqueLimiter'), 40) }),
        ...[9, -9].map((deg) => withMaps(stock(), { injectionTiming: offsetCells(m.injectionTiming, whole('injectionTiming'), deg) })),
      ];
    },
  },
];

describe('sentences written by the calculations', () => {
  it.each(EDITS)('calibration findings and checks are in Sinhala: $edit', ({ cals }) => {
    const s = stock();
    const edits = cals();
    const findings = edits.flatMap((cal) => {
      const cmp = compareCalibrations(engine, s, cal, defaultTestConditions(engine));
      return [explainComparison(engine, s, cal, cmp), explainComparison(engine, s, cal, cmp, 'version 1', IMPERIAL)];
    });
    expect(leftInEnglish([findings, edits.map((cal) => checkCalibration(engine, cal))], SI_PAGES.calibration)).toEqual([]);
    expect(leftInEnglish(findings, SI_PAGES['projects/[projectId]'])).toEqual([]);
  });

  it('engine specification checks are in Sinhala', () => {
    const numbers = (['geometry', 'rated', 'limits', 'induction', 'fuelSystem'] as const).flatMap((part) => Object.entries(engine[part]).flatMap(([k, v]) => (typeof v === 'number' ? [0.3, 0.7, 1.3, 1.8, 4].map((f): EngineProfile => ({ ...engine, [part]: { ...engine[part], [k]: v * f } })) : [])));
    const written = numbers.map(checkEngineSpec);
    expect(leftInEnglish(written, SI_PAGES.garage)).toEqual([]);
    expect(leftInEnglish(written, SI_PAGES[''])).toEqual([]);
  });

  it('dyno comparisons are in Sinhala', () => {
    const base = defaultDynoConfig(engine);
    const a = runDyno(engine, stock(), { ...base, testType: 'step' });
    const others = [
      runDyno(engine, stock(), { ...base, testType: 'ramp' }),
      runDyno(engine, scaled('injectionQuantity', 10), { ...base, testType: 'step', correction: 'none', ambient: { ...base.ambient, ambientC: 40, humidityPct: 90 }, drum: { ...base.drum, inertiaKgm2: base.drum.inertiaKgm2 * 2 }, noise: { ...base.noise, enabled: true } }),
      runDyno(engine, stock(), { ...base, testType: 'step', ambient: { ...base.ambient, ambientPressureBar: 0.8 }, drivetrain: { ...base.drivetrain, drivelineInertiaKgm2: 12 }, startRpm: 1500, endRpm: 3500, stepRpm: 500 }),
    ];
    const written = others.flatMap((b) => [compareRuns(a, b).differences, compareRuns(b, a, 'wheel').differences]);
    expect(written.flat().length).toBeGreaterThan(0);
    expect(leftInEnglish(written, SI_PAGES.dyno)).toEqual([]);
  });

  it('clutch solutions, warnings and errors are in Sinhala', () => {
    const inputs: WorkbenchInputs[] = [
      DEFAULT_INPUTS,
      ...Object.entries(DEFAULT_INPUTS).flatMap(([k, v]) => (typeof v === 'object' ? ['', 'x', '-1', '0', '0.01', '7', '100000'].map((value) => ({ ...DEFAULT_INPUTS, [k]: { ...v, value } })) : Number(v) ? ['', 'x', '1,5', '-1', '0', '0.05', '1.5', '7', '100000'].map((x) => ({ ...DEFAULT_INPUTS, [k]: x })) : [])),
      { ...DEFAULT_INPUTS, clampSource: 'direct', theory: 'uniformPressure', geometryMode: 'radius' },
    ];
    expect(leftInEnglish(inputs.map(solveWorkbench), [SI_CLUTCH])).toEqual([]);
  });
});
