'use client';

import { Check } from 'lucide-react';
import { CRANK, coilPeakV, crankPulsesPerSecond, crankToothHz, type CrankCycle, type CrankType } from '@/torquelab/engine/sensors';
import { CRANKSHAFT, CRANK_FORMULA } from '@/torquelab/data/sensors/crankshaft';
import { S } from '@/torquelab/data/sensors/strings';
import { fmt } from '@/torquelab/lib/format';
import { cn } from '@/torquelab/lib/cn';
import { RelatedLessons } from '@/torquelab/components/learning/RelatedLessons';
import { CrankCurve } from './CrankCurve';
import { Pinout } from './Pins';
import { chip } from './controls';

export function Heading({ children }: { children: React.ReactNode }) {
  return <h2 className="font-tech text-[19px] font-semibold leading-tight text-tl-fg">{children}</h2>;
}

/** Both reading levels stay in the page's HTML; only the chosen one shows. */
function Text({ beginner, advanced, isAdvanced, className }: { beginner: string; advanced: string; isAdvanced: boolean; className?: string }) {
  return (
    <>
      <p hidden={isAdvanced} className={className}>{beginner}</p>
      <p hidden={!isAdvanced} className={className}>{advanced}</p>
    </>
  );
}

const body = 'text-[14px] leading-relaxed text-tl-muted';

interface Props {
  cycle: CrankCycle;
  advanced: boolean;
  focus: string;
  onFocus: (part: string) => void;
  /** Steps finished in "Check yourself", 0–3 */
  progress: number;
  onRestart: () => void;
}

export function LearnTab({ cycle, advanced, focus, onFocus, progress, onRestart }: Props) {
  const { type, rpm, gapMm } = cycle.state;
  const c = S.challenge;
  return (
    <div className="space-y-7">
      <section className="space-y-2">
        <Heading>{S.learn.compare}</Heading>
        <Text {...CRANKSHAFT.compare} isAdvanced={advanced} className={body} />
      </section>

      <section className="space-y-3">
        <Heading>{S.learn.why}</Heading>
        {(['inductive', 'hall'] as CrankType[]).map((t) => (
          <ol key={t} hidden={t !== type} className="space-y-1">
            {CRANKSHAFT.variants[t].why.map((w, i) => (
              <li key={w.part}>
                <button
                  type="button"
                  aria-pressed={focus === w.part}
                  onMouseEnter={() => onFocus(w.part)}
                  onMouseLeave={() => onFocus('')}
                  onFocus={() => onFocus(w.part)}
                  onBlur={() => onFocus('')}
                  className={cn('grid w-full grid-cols-[22px_minmax(0,1fr)] border-l-2 py-2 pl-3 text-left transition-colors duration-200', focus === w.part ? 'border-tl-cyan bg-tl-raised' : 'border-tl-line2')}
                >
                  <span className="tl-num text-[15px] font-semibold text-tl-cyan">{i + 1}</span>
                  <span>
                    <span className="block text-[14px] font-semibold text-tl-fg">{w.title}</span>
                    <span hidden={advanced} className={cn(body, 'mt-1 block')}>{w.text.beginner}</span>
                    <span hidden={!advanced} className={cn(body, 'mt-1 block')}>{w.text.advanced}</span>
                  </span>
                </button>
              </li>
            ))}
          </ol>
        ))}
      </section>

      <section className="space-y-3">
        <Heading>{S.learn.curve}</Heading>
        <CrankCurve cycle={cycle} advanced={advanced} />
      </section>

      <section className="space-y-3 border border-tl-line2 bg-tl-raised p-4">
        <Heading>{S.learn.challenge}</Heading>
        <p className="text-[14px] leading-relaxed text-tl-fg">{c.question}</p>
        <ol className="space-y-2">
          {c.steps.map((s, i) => (
            <li key={s} className={cn('flex gap-2.5 text-[13.5px] leading-snug', i < progress ? 'text-tl-fg' : 'text-tl-muted')}>
              <span className={cn('mt-px flex h-[18px] w-[18px] shrink-0 items-center justify-center border', i < progress ? 'border-tl-cyan text-tl-cyan' : 'border-tl-line2')}>
                {i < progress ? <Check size={12} aria-label="Done" /> : <span className="tl-num text-[11px]">{i + 1}</span>}
              </span>
              {s}
            </li>
          ))}
        </ol>
        <div aria-live="polite">
          {progress >= 3 && (
            <>
              <p className={cn(body, 'text-tl-fg')}>{c.answer}</p>
              <button type="button" className={chip(false, 'mt-3')} onClick={onRestart}>{c.restart}</button>
            </>
          )}
        </div>
      </section>

      <section className="space-y-4">
        <Heading>{S.learn.data}</Heading>
        <p className="border border-tl-red/40 px-3 py-2.5 text-[13.5px] leading-relaxed text-tl-red">{CRANKSHAFT.safety}</p>

        <div hidden={!advanced} className="space-y-1.5">
          <h3 className="text-[13px] font-semibold text-tl-fg">{S.learn.formula}</h3>
          <div className="tl-num space-y-1 bg-tl-bg px-3 py-2.5 text-[15px] text-tl-fg">
            <div>{CRANK_FORMULA[type]}</div>
            {type === 'inductive' && (
              <div className="text-tl-cyan">
                V peak = {fmt(CRANK.refPeakV, 1)} × {fmt(rpm)}/{CRANK.refRpm} × e^(−({fmt(gapMm, 1)} − {fmt(CRANK.refGapMm, 1)})/{CRANK.coilGapDecayMm}) = {fmt(coilPeakV(rpm, gapMm), 2)} V
              </div>
            )}
            <div className="text-tl-cyan">f = 60 × {fmt(rpm)} / 60 = {fmt(crankToothHz(rpm))} Hz between teeth</div>
            <div className="text-tl-cyan">58 × {fmt(rpm)} / 60 = {fmt(crankPulsesPerSecond(rpm))} pulses per second</div>
          </div>
        </div>

        {(['inductive', 'hall'] as CrankType[]).map((t) => {
          const v = CRANKSHAFT.variants[t];
          return (
            <div key={t} hidden={t !== type} className="space-y-4">
              <div>
                <h3 className="text-[13px] font-semibold text-tl-fg">{S.learn.pinout}</h3>
                <Pinout pins={v.pins} />
              </div>
              <div>
                <h3 className="text-[13px] font-semibold text-tl-fg">{S.learn.values}</h3>
                <dl className="mt-1 divide-y divide-tl-line">
                  {v.values.map((x) => (
                    <div key={x.label} className="grid gap-0.5 py-2 text-[13.5px] sm:grid-cols-[150px_minmax(0,1fr)] sm:gap-3">
                      <dt className="text-tl-muted">{x.label}</dt>
                      <dd className="text-tl-fg">
                        {x.value}
                        {x.verify && <span className="block text-[12px] text-tl-amber">{S.learn.unverified}</span>}
                      </dd>
                    </div>
                  ))}
                </dl>
                <p className="text-[12px] text-tl-amber">{S.typical}</p>
              </div>
            </div>
          );
        })}

        <div>
          <h3 className="text-[13px] font-semibold text-tl-fg">{S.learn.codes}</h3>
          <ul className="mt-1.5 space-y-1 text-[13.5px] text-tl-muted">
            {CRANKSHAFT.codes.map((x) => (
              <li key={x.code}><span className="tl-num mr-2 font-semibold text-tl-fg">{x.code}</span>{x.title}</li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="text-[13px] font-semibold text-tl-fg">{S.learn.mistakes}</h3>
          <ul className="mt-1.5 list-disc space-y-1.5 pl-4 text-[13.5px] leading-relaxed text-tl-muted">
            {CRANKSHAFT.misdiagnoses.map((m) => <li key={m}>{m}</li>)}
          </ul>
        </div>
      </section>

      <RelatedLessons lessonIds={CRANKSHAFT.lessonIds} />
    </div>
  );
}
