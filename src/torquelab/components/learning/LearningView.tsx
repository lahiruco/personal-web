'use client';

import { useState } from 'react';
import { Link, T, useT } from '@/i18n/client';
import { ArrowRight, Clock, RotateCcw } from 'lucide-react';
import { lessonStatus, summarise } from '@/torquelab/engine/learning';
import { LEARNING_DISCLAIMER, LESSONS, LESSON_IDS, getLesson } from '@/torquelab/data/learning/lessons';
import { TL_BASE } from '@/torquelab/lib/navigation';
import { useLearningProgress } from '@/torquelab/hooks/useLearningProgress';
import { cn } from '@/torquelab/lib/cn';
import { Button, ButtonLink, PageHeader, Panel, Tag } from '@/torquelab/components/ui';
import { STATUS_TAG } from './status';
import { CLUTCH_LESSON_HREF } from '@/torquelab/clutch/route';

export function LearningView() {
  const t = useT();
  const lp = useLearningProgress();
  const sum = summarise(lp.progress, LESSON_IDS);
  const next = sum.nextId ? getLesson(sum.nextId) : null;
  const [confirmReset, setConfirmReset] = useState(false);

  return (
    <div className="space-y-6">
      <PageHeader
        code="07"
        eyebrow="Learning Centre"
        title="Learning Centre"
        description="Six short lessons on how a modern diesel and its ECU work. Each has interactive figures running on your virtual engine, and a quiz to check your understanding."
      />

      <Panel title="Your progress" code="PRG">
        <div className="flex flex-col gap-4 md:flex-row md:items-center">
          <div className="min-w-0 flex-1">
            <div className="flex items-baseline justify-between gap-3">
              <span className="text-[13px] text-tl-muted">
                <T><span className="tl-num text-[22px] font-semibold text-tl-fg">{lp.hydrated ? sum.completed : '–'}</span> / {sum.total} lessons completed</T>
              </span>
              {sum.inProgress > 0 && <span className="text-[12px] text-tl-amber"><T>{sum.inProgress} in progress</T></span>}
            </div>
            <div className="mt-2 flex h-2 gap-1" aria-hidden>
              {LESSONS.map((l) => {
                const st = lessonStatus(lp.progress, l.id);
                return <div key={l.id} className={cn('flex-1', st === 'completed' ? 'bg-tl-green' : st === 'inProgress' ? 'bg-tl-amber/60' : 'bg-tl-line2')} />;
              })}
            </div>
          </div>
          <div className="flex shrink-0 flex-wrap items-center gap-2">
            {lp.hydrated &&
              (next ? (
                <ButtonLink href={`${TL_BASE}/learning/${next.id}`} variant="primary" className="!h-auto min-h-9 !shrink !whitespace-normal py-2 text-left">
                  {t(sum.completed + sum.inProgress === 0 ? 'Start' : 'Continue')}: {t(next.title)} <ArrowRight size={13} />
                </ButtonLink>
              ) : (
                <Tag tone="green">{t('All lessons complete')}</Tag>
              ))}
            {sum.completed + sum.inProgress > 0 &&
              (confirmReset ? (
                <span className="flex items-center gap-1">
                  <Button
                    variant="danger"
                    className="h-9"
                    onClick={() => {
                      lp.reset();
                      setConfirmReset(false);
                    }}
                  >
                    {t('Reset all progress')}
                  </Button>
                  <Button variant="ghost" className="h-9" onClick={() => setConfirmReset(false)}>
                    {t('Cancel')}
                  </Button>
                </span>
              ) : (
                <Button variant="ghost" className="h-9" onClick={() => setConfirmReset(true)} title={t('Clear lesson progress and quiz scores in this browser')}>
                  <RotateCcw size={13} /> {t('Reset')}
                </Button>
              ))}
          </div>
        </div>
      </Panel>

      <ol className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3">
        {LESSONS.map((l) => {
          const st = lessonStatus(lp.progress, l.id);
          const best = lp.progress[l.id]?.bestScore;
          return (
            <li key={l.id}>
              <Link
                href={`${TL_BASE}/learning/${l.id}`}
                className="group flex h-full flex-col border border-tl-line bg-tl-panel p-4 transition-colors hover:border-tl-cyan/60 hover:bg-tl-hover"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="tl-num text-[12px] font-semibold tracking-[0.14em] text-tl-cyan">L{String(l.number).padStart(2, '0')}</span>
                  {lp.hydrated && <Tag tone={STATUS_TAG[st].tone}>{t(STATUS_TAG[st].label)}</Tag>}
                </div>
                <h2 className="mt-2 font-tech text-[20px] font-bold uppercase leading-tight tracking-[0.02em] text-tl-fg group-hover:text-tl-cyan">{t(l.title)}</h2>
                <p className="mt-1.5 flex-1 text-[12.5px] leading-relaxed text-tl-muted">{t(l.summary)}</p>
                <div className="mt-3 flex items-center gap-4 border-t border-tl-line pt-2.5 text-[11.5px] text-tl-dim">
                  <span className="flex items-center gap-1.5">
                    <Clock size={12} /> {l.minutes} min
                  </span>
                  <span><T>{l.sections.length} sections</T></span>
                  <span><T>{l.quiz.length}-question quiz</T></span>
                  {best != null && <span className="tl-num ml-auto text-tl-muted"><T>Best {Math.round(best * 100)}%</T></span>}
                </div>
              </Link>
            </li>
          );
        })}
      </ol>

      <section aria-labelledby="drivetrain-h" className="space-y-3">
        <h2 id="drivetrain-h" className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-tl-dim">
          <T><span className="tl-num text-tl-cyan">DRV</span>
          <span className="h-px w-6 bg-tl-line2" aria-hidden />
          Drivetrain</T>
        </h2>
        <Link
          href={CLUTCH_LESSON_HREF}
          className="group flex flex-col gap-3 border border-tl-line bg-tl-panel p-4 transition-colors hover:border-tl-cyan/60 hover:bg-tl-hover md:flex-row md:items-center md:justify-between"
        >
          <div className="min-w-0">
            <span className="tl-num text-[12px] font-semibold tracking-[0.14em] text-tl-cyan">{t('DRV-01')}</span>
            <h3 className="mt-1 font-tech text-[20px] font-bold uppercase leading-tight tracking-[0.02em] text-tl-fg group-hover:text-tl-cyan">{t('Clutch theory & calculations')}</h3>
            <p className="mt-1.5 max-w-3xl text-[12.5px] leading-relaxed text-tl-muted">
              {t('Friction, spring force, friction area, mean radius, torque capacity, surface pressure and safety factor — with every formula explained, its units and its assumptions.')}
            </p>
          </div>
          <span className="flex shrink-0 items-center gap-1.5 text-[12px] font-semibold uppercase tracking-[0.1em] text-tl-cyan">
            {t('Open lesson')} <ArrowRight size={13} />
          </span>
        </Link>
      </section>

      <p className="text-[11.5px] text-tl-dim">{t(LEARNING_DISCLAIMER)} {t('Progress is saved in this browser.')}</p>
    </div>
  );
}
