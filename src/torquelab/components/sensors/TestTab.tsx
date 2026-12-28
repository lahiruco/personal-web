'use client';

import { CheckCircle2, TriangleAlert } from 'lucide-react';
import type { CrankCycle, KeyState, MeterMode, MeterReading, NodeId } from '@/torquelab/engine/sensors';
import { CRANKSHAFT, TEST_STEPS, type TestSetup } from '@/torquelab/data/sensors/crankshaft';
import { S } from '@/torquelab/data/sensors/strings';
import { Segmented } from '@/torquelab/components/dyno/fields';
import { fmt } from '@/torquelab/lib/format';
import { cn } from '@/torquelab/lib/cn';
import { Heading } from './LearnTab';
import { PinPicker, probeText } from './Pins';
import { chip } from './controls';

const UNIT: Record<MeterMode, string> = { dcv: 'V DC', acv: 'V AC', hz: 'Hz', ohm: 'Ω' };
const DECIMALS: Record<MeterMode, number> = { dcv: 2, acv: 2, hz: 0, ohm: 1 };

interface Props {
  cycle: CrankCycle;
  mode: MeterMode;
  onMode: (m: MeterMode) => void;
  probes: { red: NodeId; black: NodeId };
  onProbe: (which: 'red' | 'black', node: NodeId) => void;
  onKey: (k: KeyState) => void;
  onConnected: (c: boolean) => void;
  onSetup: (s: TestSetup) => void;
  reading: MeterReading;
}

export function TestTab({ cycle, mode, onMode, probes, onProbe, onKey, onConnected, onSetup, reading }: Props) {
  const { type, key, connected } = cycle.state;
  const { pins } = CRANKSHAFT.variants[type];
  const matches = (s: TestSetup) => s.key === key && s.connected === connected && s.mode === mode && s.red === probes.red && s.black === probes.black;

  return (
    <div className="space-y-6">
      <section className="space-y-3">
        <div className="border border-tl-line2 bg-tl-bg p-4" aria-live="polite">
          <div className="flex items-baseline justify-between gap-3">
            <span className="tl-num text-[44px] font-semibold leading-none text-tl-fg">{reading.value === null ? S.test.ol : fmt(reading.value, DECIMALS[mode])}</span>
            <span className="tl-num text-[18px] text-tl-muted">{UNIT[mode]}</span>
          </div>
          <p className="mt-2 min-h-[2.5em] text-[13px] leading-snug text-tl-muted">
            {reading.note ? S.meterNote[reading.note] : probeText(pins, probes.red, probes.black, connected)}
          </p>
        </div>
        <Segmented label={S.test.meter} value={mode} options={(['dcv', 'acv', 'hz', 'ohm'] as const).map((m) => ({ value: m, label: S.meterMode[m] }))} onChange={onMode} />
        <Segmented label={S.test.key} value={key} options={(['off', 'on', 'running'] as const).map((k) => ({ value: k, label: S.key[k] }))} onChange={onKey} />
        <Segmented
          label={S.test.connector}
          value={connected ? 'in' : 'out'}
          options={[{ value: 'in', label: S.test.plugged }, { value: 'out', label: S.test.unplugged }]}
          onChange={(v) => onConnected(v === 'in')}
        />
        <p className="text-[12.5px] text-tl-muted">{S.test.hint}</p>
        {(['red', 'black'] as const).map((w) => (
          <PinPicker key={w} label={S.test[w]} pins={pins} connected={connected} chassis="chassis" value={probes[w]} onChange={(n: NodeId) => onProbe(w, n)} />
        ))}
      </section>

      <section className="space-y-3">
        <Heading>{S.test.steps}</Heading>
        {(['inductive', 'hall'] as const).map((t) => (
          <ol key={t} hidden={t !== type} className="space-y-4">
            {TEST_STEPS[t].map((s, i) => {
              const now = t === type && !!s.setup && matches(s.setup);
              const inRange = now && !!s.good && reading.value !== null && reading.value >= s.good[0] && reading.value <= s.good[1];
              // An open return wire shows 0 V for the wrong reason, so a reading with no path never passes.
              const good = inRange && reading.note !== 'no-path';
              return (
                <li key={s.title} className={cn('grid grid-cols-[22px_minmax(0,1fr)] border-l-2 pl-3', now ? 'border-tl-cyan' : 'border-tl-line2')}>
                  <span className="tl-num text-[15px] font-semibold text-tl-cyan">{i + 1}</span>
                  <div>
                    <h3 className="text-[14px] font-semibold text-tl-fg">{s.title}</h3>
                    <p className="mt-1 text-[13.5px] leading-relaxed text-tl-muted">{s.how}</p>
                    <p className="mt-1 text-[13.5px] leading-relaxed text-tl-fg">{S.test.expect}: {s.expect}</p>
                    {s.setup && !now && <button type="button" className={chip(false, 'mt-2')} onClick={() => onSetup(s.setup!)}>{S.test.setup}</button>}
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
        ))}
      </section>
    </div>
  );
}
