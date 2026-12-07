/**
 * Quiz scoring and lesson progress for the Learning Centre. Pure functions:
 * the hook that stores progress in the browser only calls these.
 */

export interface QuizQuestion {
  id: string;
  prompt: string;
  options: string[];
  /** Index of the correct option */
  answer: number;
  /** Why the right answer is right */
  explain: string;
}

/** Share of questions needed to pass a lesson's quiz */
export const PASS_MARK = 0.8;

export interface QuizResult {
  correct: number;
  total: number;
  /** 0–1 */
  score: number;
  passed: boolean;
  /** Per question: was the chosen option right? */
  marks: boolean[];
}

/** `answers[i]` is the option chosen for question i, or null if unanswered. */
export function scoreQuiz(questions: QuizQuestion[], answers: (number | null)[]): QuizResult {
  const marks = questions.map((q, i) => answers[i] === q.answer);
  const correct = marks.filter(Boolean).length;
  const total = questions.length;
  const score = total ? correct / total : 0;
  return { correct, total, score, passed: total > 0 && score >= PASS_MARK - 1e-9, marks };
}

export interface LessonProgress {
  /** First time the lesson was opened, ms since epoch */
  startedAt: number;
  /** Best quiz score so far, 0–1 */
  bestScore: number | null;
  attempts: number;
  /** When the quiz was first passed */
  completedAt: number | null;
}

export type LearningProgress = Record<string, LessonProgress>;

export type LessonStatus = 'notStarted' | 'inProgress' | 'completed';

export function lessonStatus(p: LearningProgress, lessonId: string): LessonStatus {
  const l = p[lessonId];
  if (!l) return 'notStarted';
  return l.completedAt !== null ? 'completed' : 'inProgress';
}

export function markStarted(p: LearningProgress, lessonId: string, now: number): LearningProgress {
  if (p[lessonId]) return p;
  return { ...p, [lessonId]: { startedAt: now, bestScore: null, attempts: 0, completedAt: null } };
}

export function recordQuiz(p: LearningProgress, lessonId: string, result: QuizResult, now: number): LearningProgress {
  const prev = markStarted(p, lessonId, now)[lessonId];
  return {
    ...p,
    [lessonId]: {
      ...prev,
      attempts: prev.attempts + 1,
      bestScore: Math.max(prev.bestScore ?? 0, result.score),
      completedAt: prev.completedAt ?? (result.passed ? now : null),
    },
  };
}

export interface ProgressSummary {
  completed: number;
  inProgress: number;
  total: number;
  /** 0–1 */
  share: number;
  /** First lesson (in order) that isn't completed, or null when all are done */
  nextId: string | null;
}

export function summarise(p: LearningProgress, lessonIds: string[]): ProgressSummary {
  const statuses = lessonIds.map((id) => lessonStatus(p, id));
  const completed = statuses.filter((s) => s === 'completed').length;
  // Resume an unfinished lesson before starting a new one.
  const resume = lessonIds.find((id) => lessonStatus(p, id) === 'inProgress');
  return {
    completed,
    inProgress: statuses.filter((s) => s === 'inProgress').length,
    total: lessonIds.length,
    share: lessonIds.length ? completed / lessonIds.length : 0,
    nextId: resume ?? lessonIds.find((id) => lessonStatus(p, id) === 'notStarted') ?? null,
  };
}

/** Keep only well-formed entries for known lessons (stored data may be stale or edited). */
export function normaliseProgress(raw: unknown, lessonIds: string[]): LearningProgress {
  if (!raw || typeof raw !== 'object') return {};
  const out: LearningProgress = {};
  const num = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);
  for (const id of lessonIds) {
    const e = (raw as Record<string, unknown>)[id] as Partial<LessonProgress> | undefined;
    if (!e || typeof e !== 'object' || !num(e.startedAt)) continue;
    out[id] = {
      startedAt: e.startedAt,
      bestScore: num(e.bestScore) ? Math.min(1, Math.max(0, e.bestScore)) : null,
      attempts: num(e.attempts) ? Math.max(0, Math.floor(e.attempts)) : 0,
      completedAt: num(e.completedAt) ? e.completedAt : null,
    };
  }
  return out;
}
