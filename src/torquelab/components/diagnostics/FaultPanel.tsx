'use client';

import { useState } from 'react';
import { Check, ChevronDown, Eye, HelpCircle, Shuffle, Wrench, X } from 'lucide-react';
import { T, useT } from '@/i18n/client';
import type { OperatingMode as AppMode } from '@/torquelab/types/app';
import type { ComponentFaults } from '@/torquelab/engine/simulation/types';
import { SENSOR_IDS, type FaultSetup, type SensorFault, type SensorFaultKind, type SensorId } from '@/torquelab/engine/diagnostics';
import {
  COMPONENT_FAULT_INFO,
  NOISE_DEFAULT,
  OFFSET_DEFAULT,
  SCENARIOS,
  SENSOR_FAULT_INFO,
  SENSOR_INFO,
  type Scenario,
} from '@/torquelab/data/diagnostics/explanations';
import { cn } from '@/torquelab/lib/cn';
import { Button, Panel, Tag } from '@/torquelab/components/ui';
import { NumberField, Toggle } from '@/torquelab/components/dyno/fields';

export interface MysteryState {
  id: string;
  guess: string | null;
  /** Result of the last check */
  verdict: 'right' | 'wrong' | null;
  revealed: boolean;
}

export function FaultPanel({
  mode,
  faults,
  activeScenario,
  mystery,
  onScenario,
  onCustom,
  onClear,
  onMystery,
  onGuess,
  onReveal,
}: {
  mode: AppMode;
  faults: FaultSetup;
  activeScenario: string | null;
  mystery: MysteryState | null;
  onScenario: (s: Scenario) => void;
  onCustom: (f: FaultSetup) => void;
  onClear: () => void;
  onMystery: () => void;
  onGuess: (id: string) => void;
  onReveal: () => void;
}) {
  const t = useT();
  const hidden = mystery !== null && !mystery.revealed;
  const [editorOpen, setEditorOpen] = useState(false);
  const anyFault = Object.values(faults.components).some((v) => v > 0) || Object.keys(faults.sensors).length > 0;

  return (
    <Panel
      title="Fault workshop"
      code="FLT"
      actions={
        anyFault && (
          <Button variant="ghost" className="h-7 px-2" onClick={onClear} title={t('Remove every fault (stored codes stay until cleared)')}>
            <X size={13} /> {t('Fix all')}
          </Button>
        )
      }
    >
      <div className="space-y-4">
        {mystery ? (
          <MysteryBox mystery={mystery} onGuess={onGuess} onReveal={onReveal} onNew={onMystery} />
        ) : (
          <Button variant="secondary" className="w-full" onClick={onMystery} title={t('A random fault you have to diagnose from the evidence')}>
            <Shuffle size={13} /> {t('Mystery fault')}
          </Button>
        )}

        <div>
          <div className="text-[10.5px] font-semibold uppercase tracking-[0.1em] text-tl-dim">{t('Scenarios')}</div>
          <ul className="mt-1.5 divide-y divide-tl-line border border-tl-line">
            {SCENARIOS.map((s) => {
              const on = !hidden && activeScenario === s.id;
              return (
                <li key={s.id}>
                  <button
                    type="button"
                    onClick={() => onScenario(s)}
                    aria-pressed={on}
                    className={cn('block w-full px-3 py-2 text-left hover:bg-tl-hover', on && 'bg-tl-cyan/10')}
                  >
                    <span className={cn('block text-[12.5px] font-semibold', on ? 'text-tl-cyan' : 'text-tl-fg')}>{t(s.label)}</span>
                    <span className="block text-[11.5px] text-tl-muted">{t(on ? s.howToSee : s.story)}</span>
                    {on && mode === 'advanced' && <span className="mt-0.5 block text-[11px] text-tl-dim"><T>Fault: {s.cause}</T></span>}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        {mode === 'advanced' && !hidden && (
          <div className="border-t border-tl-line pt-3">
            <button
              type="button"
              aria-expanded={editorOpen}
              onClick={() => setEditorOpen(!editorOpen)}
              className="flex w-full items-center justify-between text-[10.5px] font-semibold uppercase tracking-[0.1em] text-tl-steel hover:text-tl-fg"
            >
              <span className="flex items-center gap-2">
                <Wrench size={12} /> {t('Build your own fault')}
              </span>
              <ChevronDown size={14} className={cn('transition-transform', editorOpen && 'rotate-180')} />
            </button>
            {editorOpen && <FaultEditor faults={faults} onChange={onCustom} />}
          </div>
        )}
        {mode === 'beginner' && <p className="text-[11.5px] text-tl-dim">{t('Switch to Advanced to build your own faults: severities, wiring faults and sensor errors.')}</p>}
      </div>
    </Panel>
  );
}

function MysteryBox({ mystery, onGuess, onReveal, onNew }: { mystery: MysteryState; onGuess: (id: string) => void; onReveal: () => void; onNew: () => void }) {
  const t = useT();
  const [pick, setPick] = useState('');
  const answer = SCENARIOS.find((s) => s.id === mystery.id)!;
  return (
    <div className="border border-tl-amber/40 bg-tl-amber/[0.05] p-3">
      <div className="flex items-center gap-2 text-[12.5px] font-semibold text-tl-amber">
        <HelpCircle size={14} /> {t(mystery.verdict === 'right' ? 'Mystery solved' : mystery.revealed ? 'Mystery revealed' : 'Mystery fault active')}
      </div>
      {mystery.revealed ? (
        <p className="mt-1.5 text-[12px] text-tl-fg">
          <T>It was: <b>{answer.cause}</b>. {answer.story}</T>
        </p>
      ) : (
        <>
          <p className="mt-1 text-[11.5px] text-tl-muted">{t('Drive in different ways, read the codes, freeze frames and live data, then name the fault.')}</p>
          <div className="mt-2 flex gap-2">
            <select
              value={pick}
              onChange={(e) => setPick(e.target.value)}
              className="h-8 min-w-0 flex-1 border border-tl-line2 bg-tl-bg px-2 text-[12px] text-tl-fg outline-none focus:border-tl-cyan"
              aria-label={t('Your diagnosis')}
            >
              <option value="">{t('Your diagnosis…')}</option>
              {SCENARIOS.map((s) => (
                <option key={s.id} value={s.id}>
                  {t(s.cause)}
                </option>
              ))}
            </select>
            <Button variant="primary" className="h-8 px-2.5" disabled={!pick} onClick={() => onGuess(pick)}>
              <Check size={13} /> {t('Check')}
            </Button>
          </div>
          {mystery.verdict === 'wrong' && <p className="mt-1.5 text-[11.5px] text-tl-red">{t('Not quite — look for evidence that separates a sensor fault from a real one.')}</p>}
        </>
      )}
      {mystery.verdict === 'right' && <p className="mt-1.5 text-[11.5px] text-tl-green">{t('Correct diagnosis!')}</p>}
      <div className="mt-2 flex gap-2">
        {!mystery.revealed && (
          <Button variant="ghost" className="h-7 px-2" onClick={onReveal}>
            <Eye size={13} /> {t('Reveal')}
          </Button>
        )}
        <Button variant="ghost" className="h-7 px-2" onClick={onNew}>
          <Shuffle size={13} /> {t('Another')}
        </Button>
      </div>
    </div>
  );
}

const KINDS: (SensorFaultKind | 'none')[] = ['none', 'open', 'shortGround', 'shortSupply', 'stuck', 'offset', 'noisy'];

function FaultEditor({ faults, onChange }: { faults: FaultSetup; onChange: (f: FaultSetup) => void }) {
  const t = useT();
  const setComponent = (k: keyof ComponentFaults, v: number) => onChange({ ...faults, components: { ...faults.components, [k]: v } });
  const setSensor = (id: SensorId, f: SensorFault | null) => {
    const sensors = { ...faults.sensors };
    if (f) sensors[id] = f;
    else delete sensors[id];
    onChange({ ...faults, sensors });
  };

  return (
    <div className="mt-3 space-y-4">
      <div className="text-[10.5px] font-semibold uppercase tracking-[0.1em] text-tl-dim">{t('Engine faults')}</div>
      <ul className="space-y-2.5">
        {(Object.keys(COMPONENT_FAULT_INFO) as (keyof ComponentFaults)[]).map((k) => {
          const info = COMPONENT_FAULT_INFO[k];
          const v = faults.components[k];
          return (
            <li key={k}>
              <div className="flex items-center justify-between gap-2">
                <Toggle label={info.label} checked={v > 0} hint={info.explain} onChange={(on) => setComponent(k, on ? info.typical : 0)} />
                {v > 0 && <span className="tl-num text-[11px] text-tl-dim">{Math.round(v * 100)}%</span>}
              </div>
              {v > 0 && (
                <input
                  type="range"
                  min={10}
                  max={100}
                  step={5}
                  value={Math.round(v * 100)}
                  onChange={(e) => setComponent(k, Number(e.target.value) / 100)}
                  className="mt-1 w-full accent-[#2ee6ff]"
                  aria-label={t(`${info.label} severity`)}
                />
              )}
            </li>
          );
        })}
      </ul>

      <div className="text-[10.5px] font-semibold uppercase tracking-[0.1em] text-tl-dim">{t('Sensor & wiring faults')}</div>
      <ul className="space-y-2">
        {SENSOR_IDS.map((id) => {
          const f = faults.sensors[id];
          const info = SENSOR_INFO[id];
          return (
            <li key={id} className="grid grid-cols-[minmax(0,1fr)_132px] items-center gap-2">
              <span className="truncate text-[12px] text-tl-fg" title={t(info.explain)}>
                {t(info.label)}
              </span>
              <select
                value={f?.kind ?? 'none'}
                onChange={(e) => {
                  const kind = e.target.value as SensorFaultKind | 'none';
                  if (kind === 'none') return setSensor(id, null);
                  setSensor(id, { kind, amount: kind === 'offset' ? OFFSET_DEFAULT[id].amount : kind === 'noisy' ? NOISE_DEFAULT.amount : undefined });
                }}
                className={cn('h-7 border bg-tl-bg px-1.5 text-[11.5px] outline-none focus:border-tl-cyan', f ? 'border-tl-amber/60 text-tl-amber' : 'border-tl-line2 text-tl-muted')}
                aria-label={t(`${info.label} fault`)}
                title={t(f ? SENSOR_FAULT_INFO[f.kind].explain : 'Working normally')}
              >
                {KINDS.map((k) => (
                  <option key={k} value={k}>
                    {t(k === 'none' ? 'OK' : SENSOR_FAULT_INFO[k].label)}
                  </option>
                ))}
              </select>
              {f && (f.kind === 'offset' || f.kind === 'noisy') && (
                <div className="col-span-2">
                  <NumberField
                    label={f.kind === 'offset' ? 'Reads off by' : 'Noise (1σ, % of range)'}
                    unit={f.kind === 'offset' ? sensorUnit(id) : '%'}
                    value={f.amount ?? 0}
                    limits={f.kind === 'offset' ? OFFSET_DEFAULT[id].limits : NOISE_DEFAULT.limits}
                    step={f.kind === 'offset' ? OFFSET_DEFAULT[id].step : 0.5}
                    decimals={f.kind === 'offset' && id === 'map' ? 2 : 1}
                    onCommit={(amount) => setSensor(id, { ...f, amount })}
                  />
                </div>
              )}
            </li>
          );
        })}
      </ul>
      <p className="text-[11px] text-tl-dim">
        <Tag tone="muted">{t('Tip')}</Tag> {t('A sensor fault changes only what the ECU sees. An engine fault changes the engine itself.')}
      </p>
    </div>
  );
}

const UNITS: Record<SensorId, string> = { pedal: '%', map: 'bar', maf: 'g/s', iat: '°C', ect: '°C', rail: 'bar', egt: '°C' };
const sensorUnit = (id: SensorId) => UNITS[id];
