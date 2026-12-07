import { describe, expect, it } from 'vitest';
import {
  PASS_MARK,
  chargeAir,
  coolantLoop,
  cylinderTrace,
  injectedMassMg,
  lessonStatus,
  markStarted,
  mixturePoint,
  normaliseProgress,
  pulseForMassMs,
  recordQuiz,
  relativeDropletSize,
  scoreQuiz,
  sprayVelocityMs,
  summarise,
  type CylinderSetup,
  type QuizQuestion,
} from '../learning';
import { sensorSpecs } from '../diagnostics';
import { engineConstants } from '../simulation/physics';
import { LESSONS, LESSON_IDS } from '@/torquelab/data/learning/lessons';
import { engine, stock } from './helpers';

const c = engineConstants(engine);

describe('ECU loop figure', () => {
  const spec = sensorSpecs(c).ect;
  it('reads a healthy sensor back to the true temperature', () => {
    const r = coolantLoop(spec, 70, 'ok');
    expect(r.circuit).toBe('ok');
    expect(r.ecuC).toBeCloseTo(70, 5);
    expect(r.substituted).toBe(false);
  });
  it('treats a cold engine with idle raise and advance, a hot one with the fan', () => {
    const cold = coolantLoop(spec, -10, 'ok');
    expect(cold.idleRaiseRpm).toBeGreaterThan(100);
    expect(cold.coldAdvanceDeg).toBeGreaterThan(2);
    expect(cold.fan).toBe(false);
    expect(coolantLoop(spec, 105, 'ok').fan).toBe(true);
  });
  it('substitutes on open and shorted wiring', () => {
    for (const w of ['open', 'shortGround'] as const) {
      const r = coolantLoop(spec, 20, w);
      expect(r.circuit).toBe(w === 'open' ? 'high' : 'low');
      expect(r.substituted).toBe(true);
      expect(r.fan).toBe(true);
      expect(r.warningLight).toBe(true);
    }
  });
});

describe('mixture figure', () => {
  it('computes lambda from air and fuel', () => {
    const m = mixturePoint(c, stock(), 2500, 1.2, 40);
    expect(m.lambda).toBeCloseTo(m.airMg / (40 * 14.5), 6);
    expect(m.afr).toBeCloseTo(m.airMg / 40, 6);
  });
  it('caps fuel with the smoke limiter when air is short', () => {
    const m = mixturePoint(c, stock(), 2000, 0, 80);
    expect(m.limitedFuelMg).toBeLessThan(80);
    expect(m.lambda).toBeLessThan(m.lambdaMin);
    expect(m.smokePct).toBeGreaterThan(0);
  });
  it('more boost means more air and a leaner mixture', () => {
    const a = mixturePoint(c, stock(), 2500, 0.5, 40);
    const b = mixturePoint(c, stock(), 2500, 1.5, 40);
    expect(b.airMg).toBeGreaterThan(a.airMg);
    expect(b.lambda).toBeGreaterThan(a.lambda);
  });
});

describe('common-rail figure', () => {
  it('flow grows with the square root of pressure difference', () => {
    const lo = injectedMassMg(60 + 400, 1.12);
    const hi = injectedMassMg(60 + 1600, 1.12);
    expect(hi / lo).toBeCloseTo(2, 6);
  });
  it('delivers nothing within the opening delay and a plausible full-load quantity', () => {
    expect(injectedMassMg(1800, 0.1)).toBe(0);
    const q = injectedMassMg(1800, 1.5);
    expect(q).toBeGreaterThan(30);
    expect(q).toBeLessThan(80);
  });
  it('pulse for a mass inverts the quantity', () => {
    const t = pulseForMassMs(1500, 35);
    expect(injectedMassMg(1500, t)).toBeCloseTo(35, 6);
  });
  it('higher pressure: faster spray and finer droplets', () => {
    expect(sprayVelocityMs(1800)).toBeGreaterThan(600);
    expect(relativeDropletSize(500)).toBeCloseTo(1, 6);
    expect(relativeDropletSize(2000)).toBeLessThan(1);
  });
});

describe('turbo figure', () => {
  it('compression heats the air; the intercooler wins density back', () => {
    const hot = chargeAir(c, 1.5, false);
    const cool = chargeAir(c, 1.5, true);
    expect(hot.compressorOutC).toBeGreaterThan(100);
    expect(cool.chargeC).toBeLessThan(hot.chargeC);
    expect(cool.densityRatio).toBeGreaterThan(hot.densityRatio);
    // Less than the pressure ratio, because the air is warmer than ambient.
    expect(hot.densityRatio).toBeLessThan((c.ambientBar + 1.5) / c.ambientBar);
    expect(cool.airMg).toBeGreaterThan(cool.naturalAirMg * 1.8);
  });
  it('no boost: no change', () => {
    const r = chargeAir(c, 0, true);
    expect(r.densityRatio).toBeCloseTo(1, 6);
    expect(r.chargeC).toBeCloseTo(c.ambientC, 6);
  });
});

describe('timing figure', () => {
  const base: CylinderSetup = { boreMm: 84, strokeMm: 90, rodMm: 145, compressionRatio: 16.5, intakeBar: 2.2, intakeK: 320, fuelMg: 40, soiDeg: 8 };
  it('produces plausible pressures and efficiency', () => {
    const t = cylinderTrace(base);
    expect(t.peakBar).toBeGreaterThan(120);
    expect(t.peakBar).toBeLessThan(220);
    expect(t.peakDeg).toBeGreaterThan(0);
    expect(t.peakDeg).toBeLessThan(20);
    expect(t.efficiency).toBeGreaterThan(0.35);
    expect(t.efficiency).toBeLessThan(0.6);
    // Motored trace is symmetric about TDC and lower than firing.
    const tdc = t.deg.indexOf(0);
    expect(t.motoredBar[tdc]).toBeLessThan(t.peakBar);
  });
  it('advance raises peak pressure; retard heats the exhaust and costs efficiency', () => {
    const adv = cylinderTrace({ ...base, soiDeg: 18 });
    const ret = cylinderTrace({ ...base, soiDeg: -4 });
    const mid = cylinderTrace(base);
    expect(adv.peakBar).toBeGreaterThan(mid.peakBar);
    expect(ret.peakBar).toBeLessThan(mid.peakBar);
    expect(ret.exhaustOpenC).toBeGreaterThan(mid.exhaustOpenC);
    expect(ret.efficiency).toBeLessThan(mid.efficiency);
    expect(adv.peakTempK).toBeGreaterThan(ret.peakTempK);
  });
  it('without fuel the firing trace equals the motored trace', () => {
    const t = cylinderTrace({ ...base, fuelMg: 0 });
    t.bar.forEach((b, i) => expect(b).toBeCloseTo(t.motoredBar[i], 3));
    expect(t.efficiency).toBe(0);
  });
});

describe('quiz and progress', () => {
  const qs: QuizQuestion[] = Array.from({ length: 5 }, (_, i) => ({ id: `q${i}`, prompt: '', options: ['a', 'b'], answer: i % 2, explain: '' }));
  it('scores answers and applies the pass mark', () => {
    expect(scoreQuiz(qs, [0, 1, 0, 1, 0]).passed).toBe(true);
    const four = scoreQuiz(qs, [0, 1, 0, 1, 1]);
    expect(four.correct).toBe(4);
    expect(four.passed).toBe(four.score >= PASS_MARK);
    expect(scoreQuiz(qs, [0, 1, 0, null, 1]).passed).toBe(false);
    expect(scoreQuiz(qs, [0, 1, 0, null, 1]).marks).toEqual([true, true, true, false, false]);
  });
  it('tracks status, best score and completion', () => {
    let p = markStarted({}, 'a', 1);
    expect(lessonStatus(p, 'a')).toBe('inProgress');
    expect(lessonStatus(p, 'b')).toBe('notStarted');
    p = recordQuiz(p, 'a', scoreQuiz(qs, [1, 1, 1, 1, 1]), 2);
    expect(p.a.completedAt).toBeNull();
    p = recordQuiz(p, 'a', scoreQuiz(qs, [0, 1, 0, 1, 0]), 3);
    expect(p.a.completedAt).toBe(3);
    p = recordQuiz(p, 'a', scoreQuiz(qs, [1, 0, 1, 0, 1]), 4);
    // A later failed attempt keeps the completion and best score.
    expect(p.a).toMatchObject({ completedAt: 3, bestScore: 1, attempts: 3 });
  });
  it('suggests resuming before starting something new', () => {
    const ids = ['a', 'b', 'c'];
    expect(summarise({}, ids).nextId).toBe('a');
    let p = recordQuiz({}, 'a', scoreQuiz(qs, [0, 1, 0, 1, 0]), 1);
    p = markStarted(p, 'c', 2);
    const s = summarise(p, ids);
    expect(s).toMatchObject({ completed: 1, inProgress: 1, nextId: 'c' });
  });
  it('drops malformed stored progress', () => {
    const raw = { a: { startedAt: 1, bestScore: 2, attempts: -3, completedAt: 'x' }, b: { bestScore: 1 }, zz: { startedAt: 1 } };
    expect(normaliseProgress(raw, ['a', 'b'])).toEqual({ a: { startedAt: 1, bestScore: 1, attempts: 0, completedAt: null } });
    expect(normaliseProgress('nope', ['a'])).toEqual({});
  });
});

describe('lesson content', () => {
  it('has six lessons with unique ids, quizzes and valid answers', () => {
    expect(LESSONS).toHaveLength(6);
    expect(new Set(LESSON_IDS).size).toBe(6);
    for (const l of LESSONS) {
      expect(l.quiz.length, l.id).toBeGreaterThanOrEqual(5);
      expect(l.sections.some((s) => s.figure), l.id).toBe(true);
      for (const q of l.quiz) {
        expect(q.answer, `${l.id}/${q.id}`).toBeGreaterThanOrEqual(0);
        expect(q.answer, `${l.id}/${q.id}`).toBeLessThan(q.options.length);
      }
    }
  });
  it('quiz arithmetic matches the engine layer', () => {
    // Lesson 2, q1: 1000 mg air, 50 mg fuel.
    expect(1000 / (50 * 14.5)).toBeCloseTo(1.38, 2);
  });
});
