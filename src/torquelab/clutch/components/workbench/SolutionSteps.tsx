import type { Translate } from '@/i18n/translate';
import type { Solution } from '@/torquelab/clutch/calc/steps';
import { Formula, M } from '../Formula';

function Step({ n, title, children }: { n: number; title: string; children: React.ReactNode }) {
  return (
    <li className="grid grid-cols-[24px_minmax(0,1fr)] gap-x-3 border-t border-cl-line py-3 first:border-t-0">
      <span className="cl-num flex h-6 w-6 items-center justify-center border border-cl-line2 text-[12px] font-semibold text-cl-accent" aria-hidden>
        {n}
      </span>
      <div className="min-w-0">
        <p className="text-[10.5px] font-semibold uppercase tracking-[0.12em] text-cl-dim">{title}</p>
        <div className="mt-1.5 min-w-0 text-[13.5px] text-cl-fg">{children}</div>
      </div>
    </li>
  );
}

/** A solution in the fixed teaching order: given → required → formula → substitute → calculate → answer → interpretation. Used by server and client components, which each pass their own `t`. */
export function SolutionSteps({ s, t }: { s: Solution; t: Translate }) {
  return (
    <ol className="px-4" aria-label={t(`Step-by-step solution: ${s.title}`)}>
      <Step n={1} title={t('Given data')}>
        <ul className="space-y-1.5">
          {s.given.map((g) => (
            <li key={g.tex} className="flex min-w-0 flex-wrap items-baseline gap-x-2">
              <span className="overflow-x-auto overflow-y-hidden py-0.5">
                <M>{g.tex}</M>
              </span>
              <span className="text-[12px] text-cl-dim">{t(g.label)}</span>
            </li>
          ))}
        </ul>
      </Step>
      <Step n={2} title={t('Required')}>
        <M>{s.required.sym}</M> <span className="text-cl-muted">— {t(s.required.label)}</span>
        {s.required.unit && <span className="text-cl-dim"> {t(`(in ${s.required.unit})`)}</span>}
      </Step>
      <Step n={3} title={t('Formula')}>
        <Formula tex={s.formula} />
      </Step>
      <Step n={4} title={t('Substitute the values (SI units)')}>
        <Formula tex={s.substitution} />
      </Step>
      <Step n={5} title={t('Calculation')}>
        <div className="space-y-1">
          {s.steps.map((step) => (
            <Formula key={step} tex={step} />
          ))}
        </div>
      </Step>
      <Step n={6} title={t('Final answer')}>
        <div className="inline-block border border-cl-accent/50 bg-cl-accent/[0.07] px-3 py-1.5">
          <Formula tex={s.answer.tex} />
        </div>
        {s.answer.alt && <p className="mt-1.5 text-[12px] text-cl-dim">= {s.answer.alt.map((a) => t(a)).join(' · ')}</p>}
      </Step>
      <Step n={7} title={t('Engineering interpretation')}>
        <p className="leading-relaxed text-cl-muted">{t(s.interpretation)}</p>
      </Step>
    </ol>
  );
}
