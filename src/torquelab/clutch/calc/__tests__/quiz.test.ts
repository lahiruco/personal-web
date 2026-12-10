import katex from 'katex';
import { describe, expect, it } from 'vitest';
import { QUIZ } from '../../content/quiz';
import { CLOSE_TOLERANCE, DEFAULT_TOLERANCE, markChoice, markNumeric, type NumericQuestion } from '../quiz';

const numeric = (id: string) => {
  const q = QUIZ.find((x) => x.id === id);
  if (!q || q.kind !== 'numeric') throw new Error(id);
  return q;
};

describe('quiz bank integrity', () => {
  it('ids are unique', () => {
    expect(new Set(QUIZ.map((q) => q.id)).size).toBe(QUIZ.length);
  });
  it('every choice question has exactly one correct option and an explanation for each option', () => {
    for (const q of QUIZ) {
      if (q.kind !== 'choice') continue;
      expect(q.options.filter((o) => o.correct).length, q.id).toBe(1);
      for (const o of q.options) expect(o.why.length, `${q.id}/${o.id}`).toBeGreaterThan(10);
    }
  });
  it('covers every required category', () => {
    const cats = new Set(QUIZ.map((q) => q.category));
    for (const c of ['Concepts', 'Formula identification', 'Radius vs diameter', 'Calculation', 'Torque problems']) expect(cats.has(c as never), c).toBe(true);
  });
  it('no trap value is accepted as correct or is ambiguous with the answer', () => {
    for (const q of QUIZ) {
      if (q.kind !== 'numeric') continue;
      for (const t of q.traps) {
        if (q.integer) expect(t.value, q.id).not.toBe(q.answer);
        else expect(Math.abs(t.value - q.answer) / q.answer, `${q.id} trap ${t.value}`).toBeGreaterThan(CLOSE_TOLERANCE);
      }
    }
  });
  it('all TeX renders', () => {
    for (const q of QUIZ) {
      const texts = q.kind === 'choice' ? q.options.flatMap((o) => (o.tex ? [o.tex] : [])) : q.working;
      for (const t of texts) expect(() => katex.renderToString(t, { throwOnError: true, strict: 'ignore' }), `${q.id}: ${t}`).not.toThrow();
    }
  });
});

describe('numeric answers match hand calculations', () => {
  it.each([
    ['q-rd-rm', 125], // (300 + 200) / 4
    ['q-springs', 3240], // 8 × 45 × 9
    ['q-pressure', 0.132629], // 3000 / (π(110² − 70²)) = 3000 / 22619.47
    ['q-sf', 1.2], // 330 / 275
    ['q-slip', 15.70796], // 150 × 2π × 1000 / 60 / 1000
    ['q-torque', 240], // 2 × 0.3 × 4000 × 0.1
    ['q-multi', 144], // 8 × 0.12 × 2000 × 0.075
    ['q-required-n', 10], // ceil(150 / 15.12 = 9.92)
  ])('%s = %d', (id, v) => {
    expect(numeric(id).answer).toBeCloseTo(v, 4);
  });
});

describe('markNumeric', () => {
  const q = numeric('q-torque');
  it('accepts the answer within tolerance, with grouping spaces and e-notation', () => {
    expect(markNumeric('240', q).status).toBe('correct');
    expect(markNumeric(' 241 ', q).status).toBe('correct');
    expect(markNumeric(String(240 * (1 + DEFAULT_TOLERANCE * 0.9)), q).status).toBe('correct');
    expect(markNumeric('2.4e2', q).status).toBe('correct');
  });
  it('flags "close" answers (early rounding) separately', () => {
    expect(markNumeric('246', q).status).toBe('close');
  });
  it('recognises specific mistakes', () => {
    const r = markNumeric('120', q);
    expect(r.status).toBe('wrong');
    expect(r.status === 'wrong' && r.trap).toMatch(/n = 2/);
    expect(markNumeric('480', q)).toMatchObject({ status: 'wrong', trap: expect.stringMatching(/mean diameter/) });
    expect(markNumeric('240000', q)).toMatchObject({ status: 'wrong', trap: expect.stringMatching(/metres/) });
  });
  it('plain wrong and invalid input', () => {
    expect(markNumeric('300', q)).toEqual({ status: 'wrong' });
    expect(markNumeric('', q).status).toBe('invalid');
    expect(markNumeric('2,40', q).status).toBe('invalid');
    expect(markNumeric('abc', q).status).toBe('invalid');
  });
  it('integer questions need the exact whole number', () => {
    const n = numeric('q-required-n');
    expect(markNumeric('10', n).status).toBe('correct');
    expect(markNumeric('9.92', n)).toEqual({ status: 'wrong' });
    expect(markNumeric('9', n)).toMatchObject({ status: 'wrong', trap: expect.stringMatching(/rounded UP/) });
    expect(markNumeric('5', n)).toMatchObject({ status: 'wrong', trap: expect.stringMatching(/discs/) });
  });
  it('a zero answer uses absolute error', () => {
    const z: NumericQuestion = { ...q, answer: 0, traps: [] };
    expect(markNumeric('0.005', z).status).toBe('correct');
  });
});

describe('markChoice', () => {
  it('marks the single correct option', () => {
    const q = QUIZ.find((x) => x.id === 'q-n-multi');
    if (!q || q.kind !== 'choice') throw new Error();
    expect(markChoice(q, 'c')).toBe(true);
    expect(markChoice(q, 'd')).toBe(false);
    expect(markChoice(q, 'zz')).toBe(false);
  });
});
