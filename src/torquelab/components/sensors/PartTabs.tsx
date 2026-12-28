'use client';

import Link from 'next/link';
import { ArrowRight, Check, CheckCircle2, TriangleAlert } from 'lucide-react';
import {
  range,
  type KeyState,
  type PartCycle,
  type PartFaultId,
  type PartMeterMode,
  type PartModel,
  type PartNode,
  type PartReading,
  type PartState,
} from '@/torquelab/engine/sensors';
import { namedPins, type PartSpec, type PartTestSetup } from '@/torquelab/data/sensors/partSpec';
import { S } from '@/torquelab/data/sensors/strings';
import { Segmented } from '@/torquelab/components/dyno/fields';
import { RelatedLessons } from '@/torquelab/components/learning/RelatedLessons';
import { fmt } from '@/torquelab/lib/format';
import { cn } from '@/torquelab/lib/cn';
import { Heading } from './LearnTab';
import { PartCurve } from './PartCurve';
import { PinPicker, Pinout, probeText } from './Pins';
import { chip } from './controls';

const body = 'text-[14px] leading-relaxed text-tl-muted';
const sub = 'text-[13px] font-semibold text-tl-fg';

interface Shared {
  model: PartModel;
  spec: PartSpec;
  cycle: PartCycle;
  advanced: boolean;
}

export function PartLearn({ model, spec, cycle, advanced, base, focus, onFocus, progress, onRestart }: Shared & { base: PartState; focus: string; onFocus: (p: string) => void; progress: number; onRestart: () => void }) {
  const c = spec.challenge;
  return (
    <div className="space-y-7">
      <section className="space-y-2">
        <Heading>{S.learn.compare}</Heading>
        <p hidden={advanced} className={body}>{spec.compare.beginner}</p>
        <p hidden={!advanced} className={body}>{spec.compare.advanced}</p>
      </section>

      <section className="space-y-3">
        <Heading>{S.learn.why}</Heading>
        <ol className="space-y-1">
          {spec.why.map((w, i) => (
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
      </section>

      <section className="space-y-3">
        <Heading>{spec.curve.title}</Heading>
        <PartCurve model={model} spec={spec} cycle={cycle} base={base} />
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
          {progress >= c.steps.length && (
            <>
              <p className={cn(body, 'text-tl-fg')}>{c.answer}</p>
              <button type="button" className={chip(false, 'mt-3')} onClick={onRestart}>{S.challenge.restart}</button>
            </>
          )}
        </div>
      </section>

      <section className="space-y-4">
        <Heading>{S.learn.data}</Heading>
        <p className="border border-tl-red/40 px-3 py-2.5 text-[13.5px] leading-relaxed text-tl-red">{spec.safety}</p>
        <div hidden={!advanced} className="space-y-1.5">
          <h3 className={sub}>{S.learn.formula}</h3>
          <div className="tl-num space-y-1 bg-tl-bg px-3 py-2.5 text-[15px] text-tl-cyan [overflow-wrap:anywhere]">
            {spec.formula(cycle).map((f, i) => <div key={i} className={i === 0 ? 'text-tl-fg' : undefined}>{f}</div>)}
          </div>
        </div>
        <div>
          <h3 className={sub}>{S.learn.pinout}</h3>
          <Pinout pins={namedPins(model, spec)} />
        </div>
        <div>
          <h3 className={sub}>{S.learn.values}</h3>
          <dl className="mt-1 divide-y divide-tl-line">
            {spec.values.map((v) => (
              <div key={v.label} className="grid gap-0.5 py-2 text-[13.5px] sm:grid-cols-[140px_minmax(0,1fr)] sm:gap-3">
                <dt className="text-tl-muted">{v.label}</dt>
                <dd className="text-tl-fg">
                  {v.value}
                  {v.verify && <span className="block text-[12px] text-tl-amber">{S.learn.unverified}</span>}
                </dd>
              </div>
            ))}
          </dl>
          <p className="text-[12px] text-tl-amber">{S.typical}</p>
        </div>
        <div>
          <h3 className={sub}>{S.learn.codes}</h3>
          <ul className="mt-1.5 space-y-1 text-[13.5px] text-tl-muted">
            {spec.codes.map((x) => <li key={x.code}><span className="tl-num mr-2 font-semibold text-tl-fg">{x.code}</span>{x.title}</li>)}
          </ul>
        </div>
        <div>
          <h3 className={sub}>{S.learn.mistakes}</h3>
          <ul className="mt-1.5 list-disc space-y-1.5 pl-4 text-[13.5px] leading-relaxed text-tl-muted">
            {spec.misdiagnoses.map((m) => <li key={m}>{m}</li>)}
          </ul>
        </div>
      </section>

      {spec.diagnostics && (
        <Link href="/torquelab/diagnostics" className="group flex items-start gap-3 border border-tl-line2 px-3 py-3 transition-colors hover:border-tl-cyan/60 hover:bg-tl-hover">
          <ArrowRight size={15} className="mt-0.5 shrink-0 text-tl-cyan" aria-hidden />
          <span>
            <span className="block text-[13.5px] font-semibold text-tl-fg group-hover:text-tl-cyan">{S.learn.diagnostics}</span>
            <span className="mt-0.5 block text-[13px] leading-snug text-tl-muted">{spec.diagnostics}</span>
          </span>
        </Link>
      )}
      <RelatedLessons lessonIds={spec.lessonIds} />
    </div>
  );
}

const UNIT: Record<PartMeterMode, string> = { dcv: 'V DC', acv: 'V AC', hz: 'Hz', ohm: 'Ω', amp: 'A' };

interface TestProps extends Shared {
  mode: PartMeterMode;
  onMode: (m: PartMeterMode) => void;
  probes: { red: PartNode; black: PartNode };
  onProbe: (which: 'red' | 'black', node: PartNode) => void;
  onKey: (k: KeyState) => void;
  onConnected: (c: boolean) => void;
  onSetup: (s: PartTestSetup) => void;
  reading: PartReading;
}

export function PartTest({ model, spec, cycle, mode, onMode, probes, onProbe, onKey, onConnected, onSetup, reading }: TestProps) {
  const { key, connected, x } = cycle.state;
  const pins = namedPins(model, spec);
  const matches = (s: PartTestSetup) =>
    s.key === key && s.connected === connected && s.mode === mode && s.red === probes.red && (s.mode === 'amp' || s.black === probes.black) && Object.entries(s.x ?? {}).every(([k, v]) => x[k] === v);
  const milli = mode === 'amp' && spec.clamp === 'mA';
  const shown = reading.value === null ? null : milli ? reading.value * 1000 : reading.value;
  const big = shown !== null && mode === 'ohm' && shown >= 10000;
  const decimals = mode === 'hz' ? 0 : mode === 'ohm' ? (shown !== null && shown < 100 ? 1 : 0) : milli ? 1 : 2;

  return (
    <div className="space-y-6">
      <section className="space-y-3">
        <div className="border border-tl-line2 bg-tl-bg p-4" aria-live="polite">
          <div className="flex items-baseline justify-between gap-3">
            <span className="tl-num text-[44px] font-semibold leading-none text-tl-fg">{shown === null ? S.test.ol : fmt(big ? shown / 1000 : shown, big ? 1 : decimals)}</span>
            <span className="tl-num text-[18px] text-tl-muted">{milli ? 'mA' : big ? 'kΩ' : UNIT[mode]}</span>
          </div>
          <p className="mt-2 min-h-[2.5em] text-[13px] leading-snug text-tl-muted">
            {mode === 'amp' ? S.test.clampHint : reading.note ? S.meterNote[reading.note] : probeText(pins, probes.red, probes.black, connected)}
          </p>
        </div>
        <Segmented label={S.test.meter} value={mode} options={(['dcv', 'acv', 'hz', 'ohm', 'amp'] as const).map((m) => ({ value: m, label: S.meterMode[m] }))} onChange={onMode} />
        <Segmented label={S.test.key} value={key} options={(['off', 'on', 'running'] as const).map((k) => ({ value: k, label: S.key[k] }))} onChange={onKey} />
        <Segmented label={S.test.connector} value={connected ? 'in' : 'out'} options={[{ value: 'in', label: S.test.plugged }, { value: 'out', label: S.test.unplugged }]} onChange={(v) => onConnected(v === 'in')} />
        {spec.keyOffToUnplug && <p className="text-[12.5px] leading-snug text-tl-red">{S.test.keepPlugged}</p>}
        <p className="text-[12.5px] text-tl-muted">{S.test.hint}</p>
        {(['red', 'black'] as const).map((w) => (
          <PinPicker key={w} label={S.test[w]} pins={pins} connected={connected} chassis="0" value={probes[w]} onChange={(n: PartNode) => onProbe(w, n)} />
        ))}
      </section>

      <section className="space-y-3">
        <Heading>{S.test.steps}</Heading>
        <ol className="space-y-4">
          {spec.steps.map((s, i) => {
            const now = !!s.setup && matches(s.setup);
            const good = now && !!s.good && reading.value !== null && reading.note !== 'no-path' && reading.value >= s.good[0] && reading.value <= s.good[1];
            return (
              <li key={s.title} className={cn('grid grid-cols-[22px_minmax(0,1fr)] border-l-2 pl-3', now ? 'border-tl-cyan' : 'border-tl-line2')}>
                <span className="tl-num text-[15px] font-semibold text-tl-cyan">{i + 1}</span>
                <div>
                  <h3 className="text-[14px] font-semibold text-tl-fg">{s.title}</h3>
                  <p className="mt-1 text-[13.5px] leading-relaxed text-tl-muted">{s.how}</p>
                  <p className="mt-1 text-[13.5px] leading-relaxed text-tl-fg">{S.test.expect}: {s.expect}</p>
                  {s.setup && !now && <button type="button" className={chip(false, 'mt-2')} onClick={() => s.setup && onSetup(s.setup)}>{S.test.setup}</button>}
                  {now && (
                    <p className={cn('mt-2 flex items-center gap-1.5 text-[13.5px] font-semibold', good ? 'text-tl-cyan' : 'text-tl-red')}>
                      {good ? <CheckCircle2 size={15} aria-hidden /> : <TriangleAlert size={15} aria-hidden />}
                      {good ? S.test.good : S.test.bad}
                    </p>
                  )}
                </div>
              </li>
            );
          })}
        </ol>
      </section>
    </div>
  );
}

const ALL: PartFaultId[] = ['open', 'part', 'short-ground', 'short-supply', 'resistance'];
/** Beginner mode offers the broken wire and the component's own fault. */
export const faultsFor = (advanced: boolean): PartFaultId[] => (advanced ? ALL : ALL.slice(0, 2));

export function PartBreak({ spec, cycle, advanced, onFault }: Shared & { onFault: (f: PartFaultId | null) => void }) {
  const { fault } = cycle.state;
  const list = faultsFor(advanced);
  const st = spec.status[cycle.status];
  const lane = cycle.lanes[0];
  const v = range(lane.table);
  const d = lane.unit === 'V' && v.max < 10 ? 2 : 1;
  const signal = v.max - v.min < 0.05 ? `steady at ${fmt(v.max, d)} ${lane.unit}` : `moves between ${fmt(v.min, d)} and ${fmt(v.max, d)} ${lane.unit}`;
  const code = spec.codes.find((c) => c.code === cycle.code);
  return (
    <div className="space-y-6">
      <section className="space-y-3">
        <p className="text-[14px] leading-relaxed text-tl-muted">{S.break.intro}</p>
        <div role="radiogroup" aria-label="Fault" className="divide-y divide-tl-line border border-tl-line2">
          {[null, ...ALL].map((id) => {
            const f = id ? spec.faults[id] : null;
            const on = fault === id;
            return (
              <button
                key={id ?? 'none'}
                type="button"
                role="radio"
                aria-checked={on}
                hidden={id !== null && !list.includes(id)}
                onClick={() => onFault(id)}
                className={cn('w-full px-3 py-2.5 text-left transition-colors duration-200 max-sm:min-h-[44px]', on ? (id ? 'bg-tl-red/10' : 'bg-tl-raised') : 'hover:bg-tl-hover')}
              >
                <span className={cn('flex items-center gap-2 text-[14px] font-semibold', on && id ? 'text-tl-red' : 'text-tl-fg')}>
                  <span className={cn('h-2.5 w-2.5 shrink-0 rounded-full border', on ? (id ? 'border-tl-red bg-tl-red' : 'border-tl-cyan bg-tl-cyan') : 'border-tl-dim')} aria-hidden />
                  {f?.name ?? S.break.none}
                </span>
                {f && <span className="mt-0.5 block pl-[18px] text-[13px] leading-snug text-tl-muted">{f.what}</span>}
              </button>
            );
          })}
        </div>
        {!advanced && <p className="text-[12.5px] text-tl-muted">{S.break.more}</p>}
      </section>

      <section className="space-y-3" aria-live="polite">
        <Heading>{S.break.now}</Heading>
        <p className="text-[14px] leading-relaxed text-tl-fg">
          {spec.lanes[lane.id]}: {signal}. {fault && <span className="text-tl-muted">{spec.faults[fault].reason}</span>}
        </p>
        <Heading>{S.break.believes}</Heading>
        <p className="text-[14px] leading-relaxed text-tl-muted">{st.ecu}</p>
        <Heading>{S.break.driver}</Heading>
        <p className="text-[14px] leading-relaxed text-tl-muted">{st.driver}</p>
        <Heading>{S.break.code}</Heading>
        <p className="text-[14px] text-tl-muted">{code ? <><span className="tl-num mr-2 text-[17px] font-semibold text-tl-red">{code.code}</span>{code.title}</> : S.break.noCode}</p>
      </section>

      {/* Every explanation stays in the page for search engines and no-script readers. */}
      <div hidden>
        {ALL.map((f) => <p key={f}>{spec.faults[f].name}. {spec.faults[f].reason}</p>)}
        {Object.entries(spec.status).map(([k, s]) => <p key={k}>{s.short}. {s.ecu} {s.driver}</p>)}
      </div>
    </div>
  );
}
