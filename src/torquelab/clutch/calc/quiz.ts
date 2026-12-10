/** Quiz question types and marking. Pure functions, unit-tested. */
import { parseNumber } from './workbench';

export type QuizCategory = 'Concepts' | 'Formula identification' | 'Radius vs diameter' | 'Calculation' | 'Torque problems';

export interface ChoiceOption {
  id: string;
  /** Plain text; or TeX in `tex` */
  text?: string;
  tex?: string;
  correct?: true;
  /** Why this option is right or wrong — shown after answering */
  why: string;
}

export interface ChoiceQuestion {
  kind: 'choice';
  id: string;
  category: QuizCategory;
  prompt: string;
  promptTex?: string;
  options: ChoiceOption[];
  explanation: string;
}

export interface Trap {
  /** The value a specific mistake produces */
  value: number;
  why: string;
}

export interface NumericQuestion {
  kind: 'numeric';
  id: string;
  category: QuizCategory;
  prompt: string;
  /** Unit the answer must be given in */
  unit: string;
  answer: number;
  /** Relative tolerance for a correct answer (default 1 %) */
  tolerance?: number;
  /** Whole-number answers must match exactly */
  integer?: boolean;
  decimals: number;
  traps: Trap[];
  /** Worked solution lines, TeX */
  working: string[];
  explanation: string;
}

export type QuizQuestion = ChoiceQuestion | NumericQuestion;

export const DEFAULT_TOLERANCE = 0.01;
/** Within this relative error the answer is "close": probably rounding too early. */
export const CLOSE_TOLERANCE = 0.05;

const relErr = (v: number, target: number) => (target === 0 ? Math.abs(v) : Math.abs(v - target) / Math.abs(target));

export type NumericMark =
  | { status: 'invalid'; message: string }
  | { status: 'correct' }
  | { status: 'close' }
  | { status: 'wrong'; trap?: string };

export function markNumeric(raw: string, q: NumericQuestion): NumericMark {
  const parsed = parseNumber(raw);
  if (!parsed.ok) return { status: 'invalid', message: parsed.message };
  const v = parsed.value;
  if (q.integer) {
    if (v === q.answer) return { status: 'correct' };
  } else {
    const tol = q.tolerance ?? DEFAULT_TOLERANCE;
    if (relErr(v, q.answer) <= tol) return { status: 'correct' };
  }
  // Recognised mistakes are checked before "close", so a known slip is explained.
  const trap = q.traps.find((t) => (q.integer ? v === t.value : relErr(v, t.value) <= (q.tolerance ?? DEFAULT_TOLERANCE)));
  if (trap) return { status: 'wrong', trap: trap.why };
  if (!q.integer && relErr(v, q.answer) <= CLOSE_TOLERANCE) return { status: 'close' };
  return { status: 'wrong' };
}

export function markChoice(q: ChoiceQuestion, optionId: string): boolean {
  return q.options.find((o) => o.id === optionId)?.correct === true;
}
