'use client';

import { useState } from 'react';
import { ArrowDown, ArrowRight } from 'lucide-react';
import { useT } from '@/i18n/client';
import type { EngineProfile } from '@/torquelab/types';
import { CIRCUIT_HIGH_V, CIRCUIT_LOW_V, sensorSpecs } from '@/torquelab/engine/diagnostics';
import { engineConstants } from '@/torquelab/engine/simulation';
import { ECT_SUBSTITUTE_C, FAN_ON_C, coolantLoop, type WiringState } from '@/torquelab/engine/learning';
import { fmt } from '@/torquelab/lib/format';
import { cn } from '@/torquelab/lib/cn';
import { Tag } from '@/torquelab/components/ui';
import { Segmented } from '@/torquelab/components/dyno/fields';
import { Slider } from './common';

const CIRCUIT_LABEL = { ok: 'In range', high: 'Too high — circuit fault', low: 'Too low — circuit fault' } as const;

export function EcuLoopFigure({ engine }: { engine: EngineProfile }) {
  const t = useT();
  const spec = sensorSpecs(engineConstants(engine)).ect;
  const [tempC, setTempC] = useState(20);
  const [wiring, setWiring] = useState<WiringState>('ok');
  const r = coolantLoop(spec, tempC, wiring);

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Slider label="Real coolant temperature" value={tempC} min={-30} max={120} step={1} unit="°C" onChange={setTempC} />
        <Segmented
          label="Sensor wiring"
          value={wiring}
          onChange={setWiring}
          options={[
            { value: 'ok', label: 'OK' },
            { value: 'open', label: 'Open circuit' },
            { value: 'shortGround', label: 'Short to ground' },
          ]}
        />
      </div>

      <div className="grid items-stretch gap-2 lg:grid-cols-[1fr_auto_1fr_auto_1fr]">
        <Stage title="1 · Read" sub="Sensor → voltage">
          <div className="tl-num text-[22px] font-semibold text-tl-fg">
            {fmt(r.volts, 2)} <span className="text-[12px] text-tl-muted">V</span>
          </div>
          <VoltBar volts={r.volts} />
          <p className="mt-1.5 text-[11px] text-tl-dim">{t('NTC sensor: colder → higher voltage.')}</p>
        </Stage>
        <Arrow />
        <Stage title="2 · Decide" sub="Check, convert, look up">
          <div className="flex flex-wrap items-center gap-2">
            <Tag tone={r.circuit === 'ok' ? 'green' : 'red'}>{t(CIRCUIT_LABEL[r.circuit])}</Tag>
          </div>
          <div className="mt-2 text-[12px] text-tl-muted">{t('ECU uses')}</div>
          <div className={cn('tl-num text-[22px] font-semibold', r.substituted ? 'text-tl-amber' : 'text-tl-fg')}>
            {fmt(r.ecuC, 0)} <span className="text-[12px] text-tl-muted">°C</span>
          </div>
          <p className="text-[11px] text-tl-dim">{t(r.substituted ? `Substitute value (${ECT_SUBSTITUTE_C} °C) — the reading can’t be trusted.` : 'Converted with the sensor’s transfer function.')}</p>
        </Stage>
        <Arrow />
        <Stage title="3 · Act" sub="Actuators and outputs">
          <ul className="space-y-1.5 text-[12.5px]">
            <Out label="Cooling fan" on={r.fan} value={r.fan ? 'ON' : 'off'} note={r.substituted ? 'safety' : `at ${FAN_ON_C} °C`} />
            <Out label="Idle speed raise" on={r.idleRaiseRpm > 0} value={`+${r.idleRaiseRpm} rpm`} />
            <Out label="Extra injection advance" on={r.coldAdvanceDeg > 0.05} value={`+${fmt(r.coldAdvanceDeg, 1)}°`} />
            <Out label="Warning light" on={r.warningLight} value={r.warningLight ? 'ON' : 'off'} warn />
          </ul>
        </Stage>
      </div>
    </div>
  );
}

function Stage({ title, sub, children }: { title: string; sub: string; children: React.ReactNode }) {
  const t = useT();
  return (
    <div className="min-w-0 border border-tl-line bg-tl-bg/40 p-3">
      <div className="text-[11px] font-semibold uppercase tracking-[0.12em] text-tl-cyan">{t(title)}</div>
      <div className="mb-2 text-[11px] text-tl-dim">{t(sub)}</div>
      {children}
    </div>
  );
}

function Arrow() {
  return (
    <div className="flex items-center justify-center text-tl-dim" aria-hidden>
      <ArrowRight size={16} className="hidden lg:block" />
      <ArrowDown size={16} className="lg:hidden" />
    </div>
  );
}

function Out({ label, on, value, note, warn }: { label: string; on: boolean; value: string; note?: string; warn?: boolean }) {
  const t = useT();
  return (
    <li className="flex items-baseline justify-between gap-2">
      <span className="text-tl-muted">
        {t(label)}
        {note && <span className="ml-1 text-[10.5px] text-tl-dim">({t(note)})</span>}
      </span>
      <span className={cn('tl-num font-semibold', on ? (warn ? 'text-tl-amber' : 'text-tl-cyan') : 'text-tl-dim')}>{t(value)}</span>
    </li>
  );
}

/** 0–5 V bar with the fault zones at both ends. */
function VoltBar({ volts }: { volts: number }) {
  const t = useT();
  const pct = (v: number) => `${(v / 5) * 100}%`;
  return (
    <div className="mt-2">
      <div className="relative h-3 border border-tl-line2 bg-tl-bg">
        <div className="absolute inset-y-0 left-0 bg-tl-red/25" style={{ width: pct(CIRCUIT_LOW_V) }} />
        <div className="absolute inset-y-0 right-0 bg-tl-red/25" style={{ width: pct(5 - CIRCUIT_HIGH_V) }} />
        <div className="absolute -top-1 bottom-[-4px] w-0.5 bg-tl-cyan" style={{ left: `calc(${pct(volts)} - 1px)` }} />
      </div>
      <div className="mt-0.5 flex justify-between text-[10px] text-tl-dim">
        <span>0 V</span>
        <span>{t('valid range')}</span>
        <span>5 V</span>
      </div>
    </div>
  );
}
