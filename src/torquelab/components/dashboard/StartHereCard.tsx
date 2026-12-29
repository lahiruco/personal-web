'use client';

import { Link, T, useT } from '@/i18n/client';
import { ArrowRight, Check, X } from 'lucide-react';
import { useStartChecklist } from '@/torquelab/hooks/useStartChecklist';
import { cn } from '@/torquelab/lib/cn';
import { Panel } from '@/torquelab/components/ui';

/** Dashboard: a first-visit path through the modules, ticked off as the user goes. */
export function StartHereCard() {
  const t = useT();
  const { ready, hidden, steps, doneCount, hide } = useStartChecklist();
  if (!ready || hidden) return null;

  const total = steps.length;
  const next = steps.find((s) => !s.done);
  const complete = !next;

  return (
    <Panel
      title="Start here"
      code="GO"
      actions={
        <div className="flex items-center gap-3">
          <span className="tl-num text-[11px] text-tl-dim" aria-hidden>
            {doneCount}/{total}
          </span>
          <button
            type="button"
            onClick={hide}
            className="flex items-center gap-1 text-[11px] font-semibold uppercase tracking-[0.1em] text-tl-dim hover:text-tl-fg"
            title={t('Hide this checklist. Settings can show it again.')}
          >
            <X size={12} /> {t('Hide')}
          </button>
        </div>
      }
    >
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <p className="text-[13px] text-tl-muted">
          {t(complete
            ? 'You’ve been through every part of TorqueLab. Hide this checklist whenever you like.'
            : 'Six steps through TorqueLab, from how an ECU works to finding a fault. Each one ticks itself off as you go.')}
        </p>
        <span className="sr-only">
          <T>{doneCount} of {total} steps done</T>
        </span>
      </div>
      <div className="mt-3 h-1 bg-tl-line" aria-hidden>
        <div className="h-full bg-tl-cyan transition-[width] duration-500" style={{ width: `${(doneCount / total) * 100}%` }} />
      </div>

      <ol className="mt-4 grid gap-px bg-tl-line sm:grid-cols-2 xl:grid-cols-3">
        {steps.map((s, i) => {
          const isNext = s === next;
          return (
            <li key={s.id} className="bg-tl-panel">
              <Link
                href={s.href}
                className={cn(
                  'group flex h-full gap-3 p-4 transition-colors hover:bg-tl-raised',
                  isNext && 'bg-tl-cyan/[0.05]',
                )}
              >
                <span
                  className={cn(
                    'tl-num flex h-6 w-6 shrink-0 items-center justify-center border text-[11px] font-semibold',
                    s.done ? 'border-tl-green/50 bg-tl-green/10 text-tl-green' : isNext ? 'border-tl-cyan text-tl-cyan' : 'border-tl-line2 text-tl-dim',
                  )}
                  aria-hidden
                >
                  {s.done ? <Check size={13} /> : i + 1}
                </span>
                <span className="min-w-0 flex-1">
                  <span className={cn('block text-[13.5px] font-semibold', s.done ? 'text-tl-muted' : 'text-tl-fg')}>
                    {t(s.title)}
                    <span className="sr-only">{t(s.done ? ' (done)' : isNext ? ' (next)' : '')}</span>
                  </span>
                  <span className="mt-1 block text-[12px] leading-relaxed text-tl-muted">{t(s.detail)}</span>
                  <span
                    className={cn(
                      'mt-2 inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-[0.1em]',
                      isNext ? 'text-tl-cyan' : 'text-tl-dim group-hover:text-tl-steel',
                    )}
                  >
                    {t(s.done ? 'Open again' : s.cta)} <ArrowRight size={12} className="transition-transform group-hover:translate-x-0.5" />
                  </span>
                </span>
              </Link>
            </li>
          );
        })}
      </ol>
    </Panel>
  );
}
