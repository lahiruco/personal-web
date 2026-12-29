'use client';

import { Link, T, useT } from '@/i18n/client';
import { ArrowRight, Check, GraduationCap } from 'lucide-react';
import { lessonStatus, summarise } from '@/torquelab/engine/learning';
import { LESSONS, LESSON_IDS, getLesson, lessonHref } from '@/torquelab/data/learning/lessons';
import { useLearningProgress } from '@/torquelab/hooks/useLearningProgress';
import { cn } from '@/torquelab/lib/cn';
import { ButtonLink, Panel, Tag } from '@/torquelab/components/ui';

/** Dashboard summary of Learning Centre progress. */
export function LearningCard() {
  const t = useT();
  const lp = useLearningProgress();
  const sum = summarise(lp.progress, LESSON_IDS);
  const next = sum.nextId ? getLesson(sum.nextId) : null;
  const started = sum.completed + sum.inProgress > 0;

  return (
    <Panel
      title="Learning Centre"
      code="EDU"
      className="flex flex-col"
      bodyClassName="flex flex-1 flex-col"
      actions={lp.hydrated && <span className="tl-num text-[11px] text-tl-dim"><T>{sum.completed}/{sum.total} complete</T></span>}
    >
      <div className="flex items-center gap-4">
        <div className="flex h-16 w-16 shrink-0 items-center justify-center border border-tl-cyan/50 bg-tl-cyan/[0.06]">
          <GraduationCap size={22} className="text-tl-cyan" />
        </div>
        <div className="min-w-0">
          <div className="font-tech text-xl font-bold uppercase tracking-[0.04em]">
            {t(!lp.hydrated ? 'Lessons' : !next ? 'All lessons complete' : started ? 'Pick up where you left off' : 'Start learning')}
          </div>
          <p className="mt-0.5 text-[13px] text-tl-muted">
            {next ? (
              <>
                <T>Next: <span className="text-tl-fg">Lesson {next.number} · {next.title}</span> ({next.minutes} min)</T>
              </>
            ) : (
              'Six lessons on ECUs, fuel injection, turbos and calibration — each with interactive figures and a quiz.'
            )}
          </p>
        </div>
      </div>
      <div className="mt-4 flex h-2 gap-1" aria-label={t(`${sum.completed} of ${sum.total} lessons complete`)}>
        {LESSONS.map((l) => {
          const st = lessonStatus(lp.progress, l.id);
          return <div key={l.id} title={t(l.title)} className={cn('flex-1', st === 'completed' ? 'bg-tl-green' : st === 'inProgress' ? 'bg-tl-amber/60' : 'bg-tl-line2')} />;
        })}
      </div>
      <ol className="mt-3 grid gap-x-4 gap-y-1 sm:grid-cols-2">
        {LESSONS.map((l) => {
          const st = lessonStatus(lp.progress, l.id);
          return (
            <li key={l.id}>
              <Link href={lessonHref(l.id)} className="flex items-center gap-2 py-0.5 text-[12px] text-tl-muted hover:text-tl-cyan">
                <span className="tl-num w-4 text-tl-dim">{l.number}</span>
                <span className="truncate">{t(l.title)}</span>
                {st === 'completed' && <Check size={12} className="shrink-0 text-tl-green" />}
              </Link>
            </li>
          );
        })}
      </ol>
      <div className="mt-auto flex flex-wrap items-center gap-2 pt-5">
        {next ? (
          <ButtonLink href={lessonHref(next.id)} variant="primary">
            {t(started ? 'Continue' : 'Start lesson 1')} <ArrowRight size={13} />
          </ButtonLink>
        ) : (
          lp.hydrated && <Tag tone="green">{t('Complete')}</Tag>
        )}
        <ButtonLink href="/torquelab/learning" variant="ghost">
          {t('All lessons')}
        </ButtonLink>
      </div>
    </Panel>
  );
}
