'use client';

import { useState } from 'react';
import { Check, RotateCcw, X } from 'lucide-react';
import { PASS_MARK, scoreQuiz, type QuizQuestion, type QuizResult } from '@/torquelab/engine/learning';
import { cn } from '@/torquelab/lib/cn';
import { Button, Panel, Tag } from '@/torquelab/components/ui';

export function Quiz({ questions, bestScore, onSubmit }: { questions: QuizQuestion[]; bestScore: number | null; onSubmit: (r: QuizResult) => void }) {
  const [answers, setAnswers] = useState<(number | null)[]>(() => questions.map(() => null));
  const [result, setResult] = useState<QuizResult | null>(null);
  const answered = answers.filter((a) => a !== null).length;

  const submit = () => {
    const r = scoreQuiz(questions, answers);
    setResult(r);
    onSubmit(r);
  };
  const retry = () => {
    setAnswers(questions.map(() => null));
    setResult(null);
  };

  return (
    <Panel
      title="Check your understanding"
      code="QZ"
      actions={bestScore !== null && <span className="tl-num text-[11px] text-tl-dim">Best {Math.round(bestScore * 100)}%</span>}
    >
      <p className="mb-4 text-[12.5px] text-tl-muted">
        {questions.length} questions. Get {Math.ceil(PASS_MARK * questions.length)} right to complete the lesson.
      </p>
      <ol className="space-y-5">
        {questions.map((q, i) => {
          const mark = result?.marks[i];
          return (
            <li key={q.id}>
              <fieldset disabled={!!result}>
                <legend className="text-[13.5px] font-semibold text-tl-fg">
                  <span className="tl-num mr-2 text-tl-cyan">{i + 1}.</span>
                  {q.prompt}
                </legend>
                <div className="mt-2 grid gap-1.5">
                  {q.options.map((o, k) => {
                    const chosen = answers[i] === k;
                    const correct = result && k === q.answer;
                    const wrong = result && chosen && k !== q.answer;
                    return (
                      <label
                        key={k}
                        className={cn(
                          'flex cursor-pointer items-start gap-2.5 border px-3 py-2 text-[12.5px] transition-colors',
                          !result && (chosen ? 'border-tl-cyan bg-tl-cyan/10 text-tl-fg' : 'border-tl-line text-tl-muted hover:border-tl-line2 hover:text-tl-fg'),
                          correct && 'border-tl-green/60 bg-tl-green/10 text-tl-fg',
                          wrong && 'border-tl-red/60 bg-tl-red/10 text-tl-fg',
                          result && !correct && !wrong && 'border-tl-line text-tl-dim',
                          result && 'cursor-default',
                        )}
                      >
                        <input
                          type="radio"
                          name={q.id}
                          checked={chosen}
                          onChange={() => setAnswers((a) => a.map((v, j) => (j === i ? k : v)))}
                          className="mt-0.5 accent-[#2ee6ff]"
                        />
                        <span className="flex-1">{o}</span>
                        {correct && <Check size={14} className="mt-0.5 shrink-0 text-tl-green" />}
                        {wrong && <X size={14} className="mt-0.5 shrink-0 text-tl-red" />}
                      </label>
                    );
                  })}
                </div>
                {result && (
                  <p className={cn('mt-1.5 text-[12px]', mark ? 'text-tl-green' : 'text-tl-amber')}>
                    {mark ? 'Correct. ' : answers[i] === null ? 'Not answered. ' : 'Not quite. '}
                    <span className="text-tl-muted">{q.explain}</span>
                  </p>
                )}
              </fieldset>
            </li>
          );
        })}
      </ol>

      <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-tl-line pt-4">
        {result ? (
          <>
            <Tag tone={result.passed ? 'green' : 'amber'}>
              {result.correct}/{result.total} — {result.passed ? 'lesson complete' : 'not yet'}
            </Tag>
            <span className="text-[12px] text-tl-muted">{result.passed ? 'Well done.' : 'Re-read the sections above and try again.'}</span>
            <Button variant="ghost" className="ml-auto h-8" onClick={retry}>
              <RotateCcw size={13} /> Try again
            </Button>
          </>
        ) : (
          <>
            <span className="tl-num text-[12px] text-tl-dim">
              {answered}/{questions.length} answered
            </span>
            <Button variant="primary" className="ml-auto h-8" disabled={answered === 0} onClick={submit}>
              Check answers
            </Button>
          </>
        )}
      </div>
    </Panel>
  );
}
