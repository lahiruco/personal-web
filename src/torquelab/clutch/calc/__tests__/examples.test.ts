import katex from 'katex';
import { describe, expect, it } from 'vitest';
import { WORKED_EXAMPLES } from '../../content/examples';

const byId = (id: string) => {
  const ex = WORKED_EXAMPLES.find((e) => e.id === id);
  if (!ex) throw new Error(id);
  return ex.parts.map((p) => p.solution.answer.value);
};

/** Values worked by hand (calculator), independent of the code under test. */
describe('worked examples match hand calculations', () => {
  it('1: μ = 450 / 1500 = 0.3', () => {
    expect(byId('ex-friction-test')[0]).toBeCloseTo(0.3, 12);
  });
  it('2: 40 N/mm × 12 mm = 480 N; × 9 = 4320 N; 0.32 × 4320 = 1382.4 N', () => {
    const [fs, w, f] = byId('ex-coil-springs');
    expect(fs).toBeCloseTo(480, 9);
    expect(w).toBeCloseTo(4320, 9);
    expect(f).toBeCloseTo(1382.4, 9);
  });
  it('3: Rm 115 mm, A 0.036128 m², T 402.5 N·m, p 0.1384 N/mm², SF 1.61', () => {
    const [rm, a, t, p, sf] = byId('ex-single-plate');
    expect(rm).toBeCloseTo(0.115, 12);
    expect(a).toBeCloseTo((Math.PI / 4) * (0.28 ** 2 - 0.18 ** 2), 12); // 0.0361283
    expect(a).toBeCloseTo(0.0361283, 6);
    expect(t).toBeCloseTo(402.5, 9);
    expect(p / 1e6).toBeCloseTo(0.138396, 5);
    expect(sf).toBeCloseTo(1.61, 9);
  });
  it('4: uniform pressure Rm = 2/3 × 1 216 000 / 8000 = 101.33 mm', () => {
    expect(byId('ex-uniform-pressure')[0] * 1000).toBeCloseTo(101.3333, 3);
  });
  it('5: W = 390 / (2 × 0.3 × 0.11) = 5909.1 N', () => {
    expect(byId('ex-required-clamp')[0]).toBeCloseTo(5909.09, 2);
  });
  it('6: μ = 330 / (2 × 4500 × 0.105) = 0.3492', () => {
    expect(byId('ex-required-mu')[0]).toBeCloseTo(0.349206, 5);
  });
  it('7: n = 120 / 9 = 13.33 → 14 interfaces', () => {
    expect(byId('ex-multi-plate')[0]).toBe(14);
  });
  it('8: Δω = 104.72 rad/s, P = 20.94 kW', () => {
    expect(byId('ex-slip-power')[0]).toBeCloseTo(20943.95, 1);
  });
});

describe('worked examples render', () => {
  it('every TeX string renders with KaTeX', () => {
    for (const ex of WORKED_EXAMPLES) {
      for (const { solution: s } of ex.parts) {
        for (const tex of [...s.given.map((g) => g.tex), s.required.sym, s.formula, s.substitution, ...s.steps, s.answer.tex]) {
          expect(() => katex.renderToString(tex, { throwOnError: true, strict: 'ignore' }), `${ex.id}: ${tex}`).not.toThrow();
        }
      }
    }
  });
  it('ids are unique', () => {
    expect(new Set(WORKED_EXAMPLES.map((e) => e.id)).size).toBe(WORKED_EXAMPLES.length);
  });
});
