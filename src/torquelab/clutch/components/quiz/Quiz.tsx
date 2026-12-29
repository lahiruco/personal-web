"use client";

import { useId, useState } from "react";
import { Check, RotateCcw, X } from "lucide-react";
import { T, useT } from '@/i18n/client';
import { cn } from "@/torquelab/lib/cn";
import {
  markChoice,
  markNumeric,
  type ChoiceQuestion,
  type NumericMark,
  type NumericQuestion,
  type QuizCategory,
  type QuizQuestion,
} from "@/torquelab/clutch/calc/quiz";
import { num } from "@/torquelab/clutch/lib/format";
import { Formula, M } from "../Formula";

/** Per-question outcome reported to the quiz: correct on the first attempt or not. */
type Outcome = { solved: boolean; firstTry: boolean };

const btn =
  "inline-flex h-9 items-center gap-1.5 border px-3.5 text-[11px] font-semibold uppercase tracking-[0.1em] transition-colors disabled:cursor-not-allowed disabled:opacity-40";

function Verdict({ ok, children }: { ok: boolean; children: React.ReactNode }) {
  return (
    <div
      className={cn(
        "mt-3 flex gap-2.5 border-l-2 px-3.5 py-2.5 text-[13.5px] leading-relaxed",
        ok
          ? "border-cl-green bg-cl-green/[0.07]"
          : "border-cl-amber bg-cl-amber/[0.07]",
      )}
    >
      {ok ? (
        <Check
          size={16}
          aria-hidden
          className="mt-0.5 shrink-0 text-cl-green"
        />
      ) : (
        <X size={16} aria-hidden className="mt-0.5 shrink-0 text-cl-amber" />
      )}
      <div className="min-w-0 text-cl-fg">{children}</div>
    </div>
  );
}

function ChoiceCard({
  q,
  onResult,
}: {
  q: ChoiceQuestion;
  onResult: (o: Outcome) => void;
}) {
  const tr = useT();
  const name = useId();
  const [pick, setPick] = useState<string | null>(null);
  const [checked, setChecked] = useState(false);
  const [attempts, setAttempts] = useState(0);
  const [shownAnswer, setShownAnswer] = useState(false);
  const correct = checked && pick !== null && markChoice(q, pick);

  const check = () => {
    if (!pick) return;
    const ok = markChoice(q, pick);
    setChecked(true);
    setAttempts((a) => a + 1);
    onResult({ solved: ok, firstTry: ok && attempts === 0 });
  };

  return (
    <fieldset>
      <legend className="sr-only">{tr(q.prompt)}</legend>
      <div className="space-y-2">
        {q.options.map((o) => {
          const chosen = pick === o.id;
          const showRight =
            (checked && correct && o.correct) ||
            (shownAnswer && o.correct === true);
          const showWrong = checked && chosen && !o.correct;
          return (
            <label
              key={o.id}
              className={cn(
                "flex cursor-pointer items-start gap-3 border px-3 py-2.5 transition-colors",
                showRight
                  ? "border-cl-green/60 bg-cl-green/[0.06]"
                  : showWrong
                    ? "border-cl-amber/60 bg-cl-amber/[0.06]"
                    : chosen
                      ? "border-cl-accent/60 bg-cl-accent/[0.05]"
                      : "border-cl-line hover:bg-cl-raised/60",
                checked && "cursor-default",
              )}
            >
              <input
                type="radio"
                name={name}
                value={o.id}
                checked={chosen}
                disabled={checked || shownAnswer}
                onChange={() => setPick(o.id)}
                className="mt-1 accent-[rgb(var(--cl-accent))]"
              />
              <span className="min-w-0 flex-1">
                <span className="cl-num mr-2 text-[12px] font-semibold uppercase text-cl-dim">
                  {tr(o.id)}
                </span>
                {o.tex ? (
                  <span className="inline-block max-w-full overflow-x-auto overflow-y-hidden py-0.5 align-middle text-cl-fg">
                    <M>{o.tex}</M>
                  </span>
                ) : (
                  <span className="text-[14px] text-cl-fg">{tr(o.text)}</span>
                )}
                {(showRight || showWrong) && (
                  <span className="mt-1 block text-[12.5px] leading-relaxed text-cl-muted">
                    {tr(o.why)}
                  </span>
                )}
              </span>
            </label>
          );
        })}
      </div>
      <div aria-live="polite">
        {shownAnswer && !correct && (
          <p className="mt-3 text-[13.5px] leading-relaxed text-cl-muted">
            {tr(q.explanation)}
          </p>
        )}
        {checked && !shownAnswer && (
          <Verdict ok={correct}>
            {correct ? (
              <>
                <strong>{tr('Correct.')}</strong> {tr(q.explanation)}
              </>
            ) : (
              <>
                <T><strong>Not quite.</strong> Read the note under your choice,
                then try again.</T>
              </>
            )}
          </Verdict>
        )}
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        {!checked ? (
          <button
            type="button"
            onClick={check}
            disabled={!pick}
            className={cn(
              btn,
              "border-cl-accent bg-cl-accent/15 text-cl-accent hover:bg-cl-accent/25",
            )}
          >
            {tr('Check answer')}
          </button>
        ) : (
          !correct &&
          !shownAnswer && (
            <>
              <button
                type="button"
                onClick={() => {
                  setChecked(false);
                  setPick(null);
                }}
                className={cn(
                  btn,
                  "border-cl-line2 text-cl-muted hover:text-cl-fg",
                )}
              >
                <RotateCcw size={13} aria-hidden /> {tr('Try again')}
              </button>
              <button
                type="button"
                onClick={() => setShownAnswer(true)}
                className={cn(
                  btn,
                  "border-cl-line2 text-cl-muted hover:text-cl-fg",
                )}
              >
                {tr('Show answer')}
              </button>
            </>
          )
        )}
      </div>
    </fieldset>
  );
}

function NumericCard({
  q,
  onResult,
}: {
  q: NumericQuestion;
  onResult: (o: Outcome) => void;
}) {
  const tr = useT();
  const id = useId();
  const [raw, setRaw] = useState("");
  const [mark, setMark] = useState<NumericMark | null>(null);
  const [attempts, setAttempts] = useState(0);
  const [reveal, setReveal] = useState(false);
  const solved = mark?.status === "correct";

  const check = () => {
    const m = markNumeric(raw, q);
    setMark(m);
    if (m.status === "invalid") return;
    const ok = m.status === "correct";
    setAttempts((a) => a + 1);
    onResult({ solved: ok, firstTry: ok && attempts === 0 });
    if (ok) setReveal(true);
  };

  return (
    <div>
      <label htmlFor={id} className="text-[12px] text-cl-muted">
        <T>Your answer{q.unit && ` (in ${q.unit})`}</T>
      </label>
      <div className="mt-1 flex flex-wrap items-center gap-2">
        <div className="flex h-10 items-stretch border border-cl-line2 bg-cl-bg focus-within:border-cl-accent">
          <input
            id={id}
            inputMode="decimal"
            autoComplete="off"
            value={raw}
            disabled={solved}
            onChange={(e) => {
              setRaw(e.target.value);
              if (mark?.status === "invalid") setMark(null);
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter") check();
            }}
            aria-invalid={mark?.status === "invalid" || undefined}
            className="cl-num w-36 bg-transparent px-3 text-[15px] text-cl-fg outline-none disabled:opacity-70"
          />
          {q.unit && (
            <span className="flex items-center border-l border-cl-line px-2.5 text-[12px] text-cl-muted">
              {tr(q.unit)}
            </span>
          )}
        </div>
        {!solved && (
          <button
            type="button"
            onClick={check}
            disabled={raw.trim() === ""}
            className={cn(
              btn,
              "h-10 border-cl-accent bg-cl-accent/15 text-cl-accent hover:bg-cl-accent/25",
            )}
          >
            {tr('Check answer')}
          </button>
        )}
        {!solved && attempts > 0 && !reveal && (
          <button
            type="button"
            onClick={() => setReveal(true)}
            className={cn(
              btn,
              "h-10 border-cl-line2 text-cl-muted hover:text-cl-fg",
            )}
          >
            {tr('Show solution')}
          </button>
        )}
      </div>
      <div aria-live="polite">
        {mark?.status === "invalid" && (
          <p className="mt-2 text-[12.5px] text-cl-red">{tr(mark.message)}</p>
        )}
        {mark?.status === "correct" && (
          <Verdict ok>
            <strong>{tr('Correct')}</strong> — {tr(num(q.answer, q.decimals).replace(/(\.\d*?)0+$/, '$1').replace(/\.$/, ''))}
            {tr(q.unit && ` ${q.unit}`)}.
          </Verdict>
        )}
        {mark?.status === "close" && (
          <Verdict ok={false}>
            <T><strong>Close, but outside the tolerance.</strong> Your method is
            probably right — keep more significant figures in the intermediate
            steps and round only the final answer.</T>
          </Verdict>
        )}
        {mark?.status === "wrong" && (
          <Verdict ok={false}>
            <strong>{tr('Not quite.')}</strong>{" "}
            {tr(mark.trap ??
              "Check the formula, the value of each symbol and the units, then try again.")}
          </Verdict>
        )}
      </div>
      {reveal && (
        <div className="mt-3 border border-cl-line bg-cl-bg/40 px-4 py-3">
          <p className="text-[10.5px] font-semibold uppercase tracking-[0.12em] text-cl-dim">
            {tr('Solution')}
          </p>
          <div className="mt-1 space-y-0.5">
            {q.working.map((t) => (
              <Formula key={t} tex={t} />
            ))}
          </div>
          <p className="mt-1.5 text-[13px] leading-relaxed text-cl-muted">
            {tr(q.explanation)}
          </p>
        </div>
      )}
    </div>
  );
}

const CATEGORIES: QuizCategory[] = [
  "Concepts",
  "Formula identification",
  "Radius vs diameter",
  "Calculation",
  "Torque problems",
];

export function Quiz({ questions }: { questions: QuizQuestion[] }) {
  const tr = useT();
  const [results, setResults] = useState<Record<string, Outcome>>({});
  const [round, setRound] = useState(0);
  const [filter, setFilter] = useState<QuizCategory | "All">("All");

  const record = (id: string) => (o: Outcome) =>
    setResults((r) => {
      const prev = r[id];
      // The first attempt decides "first try"; later attempts can only mark it solved.
      return {
        ...r,
        [id]: prev
          ? { solved: prev.solved || o.solved, firstTry: prev.firstTry }
          : o,
      };
    });

  const shown =
    filter === "All"
      ? questions
      : questions.filter((q) => q.category === filter);
  const solved = Object.values(results).filter((r) => r.solved).length;
  const firstTry = Object.values(results).filter((r) => r.firstTry).length;
  const attempted = Object.keys(results).length;

  return (
    <div>
      <div className="z-10 mb-4 md:sticky md:top-14 md:-mx-1 flex flex-wrap items-center gap-x-5 gap-y-2 border border-cl-line bg-cl-panel/95 px-4 py-3 backdrop-blur">
        <p className="text-[13px] text-cl-muted" aria-live="polite">
          <T><span className="cl-num text-[17px] font-semibold text-cl-fg">
            {solved}
          </span>{" "}
          / {questions.length} solved
          <span className="mx-2 text-cl-line2">·</span>
          <span className="cl-num text-cl-fg">{firstTry}</span> correct first
          time
          <span className="mx-2 text-cl-line2">·</span>
          {attempted} attempted</T>
        </p>
        <button
          type="button"
          onClick={() => {
            setResults({});
            setRound((r) => r + 1);
          }}
          className={cn(
            btn,
            "ml-auto h-8 border-cl-line2 text-cl-muted hover:border-cl-accent hover:text-cl-accent",
          )}
        >
          <RotateCcw size={13} aria-hidden /> {tr('Start again')}
        </button>
      </div>

      <div
        className="mb-4 flex flex-wrap gap-1.5"
        role="group"
        aria-label={tr('Filter questions by topic')}
      >
        {(["All", ...CATEGORIES] as const).map((c) => (
          <button
            key={c}
            type="button"
            aria-pressed={filter === c}
            onClick={() => setFilter(c)}
            className={cn(
              "border px-2.5 py-1 text-[12px] transition-colors",
              filter === c
                ? "border-cl-accent bg-cl-accent/15 text-cl-accent"
                : "border-cl-line2 text-cl-muted hover:bg-cl-raised hover:text-cl-fg",
            )}
          >
            {tr(c)}
            <span className="cl-num ml-1.5 text-cl-dim">
              {c === "All"
                ? questions.length
                : questions.filter((q) => q.category === c).length}
            </span>
          </button>
        ))}
      </div>

      <ol className="space-y-4">
        {questions.map((q, i) => {
          const n = i + 1;
          const r = results[q.id];
          return (
            <li
              key={`${q.id}-${round}`}
              hidden={!shown.includes(q)}
              className="border border-cl-line bg-cl-panel p-4"
              aria-labelledby={`${q.id}-p`}
            >
              <p className="flex flex-wrap items-center gap-x-3 text-[10.5px] font-semibold uppercase tracking-[0.12em] text-cl-dim">
                <span className="cl-num text-cl-accent"><T>Question {n}</T></span>
                <span>{tr(q.category)}</span>
                {r?.solved && (
                  <span className="inline-flex items-center gap-1 text-cl-green">
                    <Check size={12} aria-hidden />{" "}
                    {tr(r.firstTry ? "First time" : "Solved")}
                  </span>
                )}
              </p>
              <p
                id={`${q.id}-p`}
                className="mb-3 mt-1.5 max-w-[75ch] text-[14.5px] leading-relaxed text-cl-fg"
              >
                {tr(q.prompt)}
              </p>
              {q.kind === "choice" ? (
                <ChoiceCard q={q} onResult={record(q.id)} />
              ) : (
                <NumericCard q={q} onResult={record(q.id)} />
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
