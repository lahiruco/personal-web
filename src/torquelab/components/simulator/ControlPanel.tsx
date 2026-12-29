'use client';

import { Power, RotateCcw, Snowflake } from 'lucide-react';
import { T, useT } from '@/i18n/client';
import type { LoadMode, SimInputs, EnginePhase } from '@/torquelab/engine/simulation';
import type { EngineProfile } from '@/torquelab/types';
import { fmt } from '@/torquelab/lib/format';
import { cn } from '@/torquelab/lib/cn';
import { Button, Panel, Tag } from '@/torquelab/components/ui';

const LOADS: { id: LoadMode; label: string; hint: string }[] = [
  { id: 'neutral', label: 'Neutral', hint: 'Free revving, no load' },
  { id: 'road', label: 'Road', hint: 'Vehicle in gear on a flat road' },
  { id: 'heavy', label: 'Heavy', hint: 'Towing or climbing a steep hill' },
  { id: 'dyno', label: 'Dyno', hint: 'Dyno holds a fixed engine speed' },
];

const PHASE: Record<EnginePhase, { label: string; cls: string }> = {
  off: { label: 'Engine off', cls: 'bg-tl-dim' },
  cranking: { label: 'Cranking', cls: 'bg-tl-amber tl-pulse' },
  running: { label: 'Running', cls: 'bg-tl-green' },
};

interface ControlPanelProps {
  engine: EngineProfile;
  inputs: SimInputs;
  phase: EnginePhase;
  advanced: boolean;
  calibrationName: string;
  /** Stock first (id null), then saved calibrations */
  calibrations: { id: string | null; name: string }[];
  activeCalibrationId: string | null;
  onCalibration: (id: string | null) => void;
  onIgnition: (on: boolean) => void;
  onPedal: (p: number) => void;
  onLoad: (l: LoadMode) => void;
  onDynoRpm: (r: number) => void;
  onReset: (warm: boolean) => void;
}

export function ControlPanel(p: ControlPanelProps) {
  const t = useT();
  const on = p.inputs.ignition;
  const pct = Math.round(p.inputs.pedal * 100);
  return (
    <Panel title="Controls" code="CTL" corners>
      <div className="flex items-center gap-4">
        <button
          type="button"
          onClick={() => p.onIgnition(!on)}
          aria-pressed={on}
          className={cn(
            'flex h-20 w-20 shrink-0 flex-col items-center justify-center gap-1 rounded-full border-2 text-[10px] font-bold uppercase tracking-[0.16em] transition-colors',
            on ? 'border-tl-red/70 bg-tl-red/10 text-tl-red hover:bg-tl-red/20' : 'border-tl-cyan bg-tl-cyan/10 text-tl-cyan hover:bg-tl-cyan/20',
          )}
        >
          <Power size={20} />
          {t(on ? 'Stop' : 'Start')}
        </button>
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-sm font-medium text-tl-fg">
            <span className={cn('h-2 w-2 rounded-full', PHASE[p.phase].cls)} aria-hidden />
            {t(PHASE[p.phase].label)}
          </div>
          {p.calibrations.length > 1 ? (
            <select
              value={p.activeCalibrationId ?? ''}
              onChange={(e) => p.onCalibration(e.target.value || null)}
              aria-label={t('Calibration')}
              className="mt-1.5 h-8 max-w-[190px] border border-tl-line2 bg-tl-bg px-1.5 text-xs text-tl-fg outline-none"
            >
              {p.calibrations.map((c) => (
                <option key={c.id ?? 'stock'} value={c.id ?? ''}>
                  {c.name}
                </option>
              ))}
            </select>
          ) : (
            <div className="tl-num mt-1 text-xs text-tl-muted">{t(p.calibrationName)}</div>
          )}
          <Tag tone={p.activeCalibrationId ? 'cyan' : 'muted'} className="mt-2">
            {t(p.activeCalibrationId ? 'Modified calibration' : 'Stock calibration')}
          </Tag>
        </div>
      </div>

      {/* Pedal */}
      <div className="mt-6">
        <div className="flex items-baseline justify-between">
          <label htmlFor="tl-pedal" className="text-[11px] font-semibold uppercase tracking-[0.12em] text-tl-steel">
            {t('Accelerator pedal')}
          </label>
          <span className="tl-num text-2xl font-semibold text-tl-cyan">
            {pct}
            <span className="ml-0.5 text-sm text-tl-muted">%</span>
          </span>
        </div>
        <input
          id="tl-pedal"
          type="range"
          min={0}
          max={100}
          step={1}
          value={pct}
          onChange={(e) => p.onPedal(Number(e.target.value) / 100)}
          className="mt-2 h-2 w-full cursor-pointer accent-[#2ee6ff]"
        />
        <div className="mt-2 grid grid-cols-5 gap-1">
          {[0, 25, 50, 75, 100].map((v) => (
            <button
              key={v}
              type="button"
              onClick={() => p.onPedal(v / 100)}
              className={cn(
                'tl-num h-7 border text-xs transition-colors',
                pct === v ? 'border-tl-cyan/60 text-tl-cyan' : 'border-tl-line text-tl-muted hover:border-tl-line2 hover:text-tl-fg',
              )}
            >
              {v}
            </button>
          ))}
        </div>
      </div>

      {/* Load */}
      <div className="mt-6">
        <div className="text-[11px] font-semibold uppercase tracking-[0.12em] text-tl-steel">{t('Load')}</div>
        <div role="radiogroup" aria-label={t('Load')} className="mt-2 grid grid-cols-4 gap-1">
          {LOADS.map((l) => (
            <button
              key={l.id}
              type="button"
              role="radio"
              aria-checked={p.inputs.load === l.id}
              title={t(l.hint)}
              onClick={() => p.onLoad(l.id)}
              className={cn(
                'h-8 border text-[11px] font-semibold uppercase tracking-[0.08em] transition-colors',
                p.inputs.load === l.id ? 'border-tl-cyan/60 bg-tl-cyan/[0.08] text-tl-cyan' : 'border-tl-line text-tl-muted hover:text-tl-fg',
              )}
            >
              {t(l.label)}
            </button>
          ))}
        </div>
        <p className="mt-2 text-xs text-tl-dim">{t(LOADS.find((l) => l.id === p.inputs.load)?.hint)}</p>
        {p.inputs.load === 'dyno' && (
          <div className="mt-3">
            <div className="flex items-baseline justify-between">
              <label htmlFor="tl-dyno" className="text-[11px] font-semibold uppercase tracking-[0.12em] text-tl-steel">
                {t('Dyno speed')}
              </label>
              <span className="tl-num text-lg font-semibold text-tl-fg">{fmt(p.inputs.dynoRpm)} <span className="text-xs text-tl-muted">rpm</span></span>
            </div>
            <input
              id="tl-dyno"
              type="range"
              min={p.engine.limits.idleRpm}
              max={p.engine.limits.redlineRpm}
              step={50}
              value={p.inputs.dynoRpm}
              onChange={(e) => p.onDynoRpm(Number(e.target.value))}
              className="mt-2 h-2 w-full cursor-pointer accent-[#2ee6ff]"
            />
          </div>
        )}
      </div>

      <div className="mt-6 flex flex-wrap gap-2 border-t border-tl-line pt-4">
        <Button variant="ghost" className="-ml-3" onClick={() => p.onReset(true)}>
          <RotateCcw size={13} /> {t('Reset')}
        </Button>
        {p.advanced && (
          <Button variant="ghost" onClick={() => p.onReset(false)} title={t('Reset with coolant at ambient temperature')}>
            <Snowflake size={13} /> {t('Cold start')}
          </Button>
        )}
      </div>
      <p className="mt-2 text-[11px] leading-relaxed text-tl-dim">
        <T>Keys: <kbd className="tl-num text-tl-muted">I</kbd> ignition · <kbd className="tl-num text-tl-muted">↑ ↓</kbd> pedal ±10% ·{' '}
        <kbd className="tl-num text-tl-muted">0</kbd> release · <kbd className="tl-num text-tl-muted">F</kbd> full</T>
      </p>
    </Panel>
  );
}
