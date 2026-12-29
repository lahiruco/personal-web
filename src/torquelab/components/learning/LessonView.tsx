'use client';

import { useEffect } from 'react';
import { Link, T, useT } from '@/i18n/client';
import { ArrowLeft, ArrowRight, ChevronDown, ExternalLink, Lightbulb, Microscope, Target } from 'lucide-react';
import { lessonStatus } from '@/torquelab/engine/learning';
import { LEARNING_DISCLAIMER, LESSONS, getLesson } from '@/torquelab/data/learning/lessons';
import { TL_BASE } from '@/torquelab/lib/navigation';
import { useTorqueLab } from '@/torquelab/hooks/useTorqueLab';
import { useLearningProgress } from '@/torquelab/hooks/useLearningProgress';
import { PageHeader, Panel, Tag } from '@/torquelab/components/ui';
import { LessonFigure } from './LessonFigure';
import { Quiz } from './Quiz';
import { RichText } from './RichText';
import { STATUS_TAG } from './status';

export function LessonView({ lessonId }: { lessonId: string }) {
  const tr = useT();
  const { hydrated, mode } = useTorqueLab();
  const lp = useLearningProgress();
  const lesson = getLesson(lessonId)!;
  const { start } = lp;

  useEffect(() => {
    if (lp.hydrated) start(lesson.id);
  }, [lp.hydrated, start, lesson.id]);

  const status = lessonStatus(lp.progress, lesson.id);
  const idx = LESSONS.indexOf(lesson);
  const prev = LESSONS[idx - 1];
  const next = LESSONS[idx + 1];
  let fig = 0;

  return (
    <div className="space-y-6">
      <Link href={`${TL_BASE}/learning`} className="inline-flex items-center gap-1.5 text-[12px] text-tl-muted hover:text-tl-cyan">
        <ArrowLeft size={13} /> {tr('Learning Centre')}
      </Link>
      <PageHeader
        code={`L${String(lesson.number).padStart(2, '0')}`}
        eyebrow={`Lesson ${lesson.number} of ${LESSONS.length} · about ${lesson.minutes} min`}
        title={lesson.title}
        description={lesson.summary}
        actions={lp.hydrated && <Tag tone={STATUS_TAG[status].tone}>{tr(STATUS_TAG[status].label)}</Tag>}
      />

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_250px]">
        <article className="min-w-0 max-w-[860px] space-y-8">
          <Panel title="You will learn to" code="OBJ">
            <ul className="space-y-1.5">
              {lesson.objectives.map((o) => (
                <li key={o} className="flex gap-2 text-[13px] text-tl-muted">
                  <Target size={14} className="mt-0.5 shrink-0 text-tl-cyan" />
                  {tr(o)}
                </li>
              ))}
            </ul>
          </Panel>

          {lesson.sections.map((s, k) => (
            <section key={s.id} id={s.id} className="scroll-mt-20">
              <h2 className="font-tech text-[22px] font-bold uppercase tracking-[0.02em] text-tl-fg">
                <span className="tl-num mr-2 text-[14px] text-tl-cyan">
                  {lesson.number}.{k + 1}
                </span>
                {tr(s.heading)}
              </h2>
              <div className="mt-3 space-y-3 text-[14px] leading-relaxed text-tl-muted">
                {s.body.map((p, i) => (
                  <p key={i}>
                    <RichText text={p} />
                  </p>
                ))}
              </div>
              {s.figure && hydrated && <LessonFigure id={s.figure} number={`F${lesson.number}.${++fig}`} />}
              {s.advanced && <Deeper paragraphs={s.advanced} open={mode === 'advanced'} />}
              {s.keyPoint && (
                <div className="mt-4 flex gap-2.5 border-l-2 border-tl-cyan bg-tl-cyan/[0.05] px-3.5 py-2.5 text-[13px] text-tl-fg">
                  <Lightbulb size={15} className="mt-0.5 shrink-0 text-tl-cyan" />
                  {tr(s.keyPoint)}
                </div>
              )}
            </section>
          ))}

          <div id="quiz" className="scroll-mt-20">
            {lp.hydrated && <Quiz key={lesson.id} questions={lesson.quiz} bestScore={lp.progress[lesson.id]?.bestScore ?? null} onSubmit={(r) => lp.submitQuiz(lesson.id, r)} />}
          </div>

          <Panel title="Try it in TorqueLab" code="LAB">
            <ul className="grid gap-2 sm:grid-cols-2">
              {lesson.tryIt.map((t) => (
                <li key={t.href + t.label}>
                  <Link href={t.href} className="group block h-full border border-tl-line px-3 py-2.5 hover:border-tl-cyan/60 hover:bg-tl-hover">
                    <span className="flex items-center gap-1.5 text-[12.5px] font-semibold text-tl-fg group-hover:text-tl-cyan">
                      {tr(t.label)} <ExternalLink size={12} />
                    </span>
                    <span className="mt-0.5 block text-[12px] text-tl-muted">{tr(t.text)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </Panel>

          <nav className="grid gap-2 sm:grid-cols-2" aria-label={tr('Lessons')}>
            {prev ? <NavCard href={prev.id} dir="prev" title={prev.title} n={prev.number} /> : <span />}
            {next && <NavCard href={next.id} dir="next" title={next.title} n={next.number} />}
          </nav>
          <p className="text-[11.5px] text-tl-dim">{tr(LEARNING_DISCLAIMER)}</p>
        </article>

        <aside className="hidden xl:block">
          <div className="sticky top-20 space-y-4">
            <Panel title="In this lesson" code="TOC" bodyClassName="p-0">
              <ol className="py-1.5">
                {lesson.sections.map((s, k) => (
                  <li key={s.id}>
                    <a href={`#${s.id}`} className="flex gap-2 px-4 py-1.5 text-[12.5px] text-tl-muted hover:bg-tl-hover hover:text-tl-fg">
                      <span className="tl-num text-tl-dim">
                        {lesson.number}.{k + 1}
                      </span>
                      {tr(s.heading)}
                    </a>
                  </li>
                ))}
                <li>
                  <a href="#quiz" className="flex gap-2 px-4 py-1.5 text-[12.5px] text-tl-muted hover:bg-tl-hover hover:text-tl-fg">
                    <T><span className="tl-num text-tl-dim">QZ</span> Quiz</T>
                  </a>
                </li>
              </ol>
            </Panel>
          </div>
        </aside>
      </div>
    </div>
  );
}

function Deeper({ paragraphs, open }: { paragraphs: string[]; open: boolean }) {
  const tr = useT();
  return (
    <details open={open} className="group mt-4 border border-tl-line bg-tl-panel">
      <summary className="flex cursor-pointer list-none items-center justify-between px-3.5 py-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-tl-steel hover:text-tl-fg">
        <span className="flex items-center gap-2">
          <Microscope size={13} /> {tr('Go deeper')}
        </span>
        <ChevronDown size={14} className="transition-transform group-open:rotate-180" />
      </summary>
      <div className="space-y-2.5 border-t border-tl-line px-3.5 py-3 text-[13px] leading-relaxed text-tl-muted">
        {paragraphs.map((p, i) => (
          <p key={i}>
            <RichText text={p} />
          </p>
        ))}
      </div>
    </details>
  );
}

function NavCard({ href, dir, title, n }: { href: string; dir: 'prev' | 'next'; title: string; n: number }) {
  const tr = useT();
  return (
    <Link
      href={`${TL_BASE}/learning/${href}`}
      className={`group block border border-tl-line px-4 py-3 hover:border-tl-cyan/60 hover:bg-tl-hover ${dir === 'next' ? 'sm:col-start-2 sm:text-right' : ''}`}
    >
      <span className={`flex items-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-[0.12em] text-tl-dim ${dir === 'next' ? 'sm:justify-end' : ''}`}>
        {dir === 'prev' && <ArrowLeft size={12} />}
        <T>{dir === 'prev' ? 'Previous' : 'Next'} · Lesson {n}</T>
        {dir === 'next' && <ArrowRight size={12} />}
      </span>
      <span className="mt-0.5 block text-[13.5px] font-semibold text-tl-fg group-hover:text-tl-cyan">{tr(title)}</span>
    </Link>
  );
}
