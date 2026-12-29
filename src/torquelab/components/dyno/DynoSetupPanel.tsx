'use client';

import { Play, RotateCcw, Square } from 'lucide-react';
import { T, useT } from '@/i18n/client';
import type { EngineProfile, OperatingMode } from '@/torquelab/types';
import { DYNO_LIMITS, defaultDynoConfig, reflectedInertia, roadSpeedKmh, type DynoConfig } from '@/torquelab/engine/dyno';
import {
  AMBIENT_PRESETS,
  CORRECTION_INFO,
  DRIVETRAIN_FIELDS,
  DRUM_FIELDS,
  presetLabel,
  TEST_TYPE_INFO,
} from '@/torquelab/data/dyno/explanations';
import { fmt } from '@/torquelab/lib/format';
import { useTorqueLab } from '@/torquelab/hooks/useTorqueLab';
import { cn } from '@/torquelab/lib/cn';
import { Button, Panel, Tag } from '@/torquelab/components/ui';
import { NumberField, Segmented, Toggle } from './fields';

export interface CalibrationOption {
  id: string;
  name: string;
  stock: boolean;
}

function Section({ title, children, className }: { title: string; children: React.ReactNode; className?: string }) {
  const tr = useT();
  return (
    <fieldset className={cn('min-w-0 border-t border-tl-line pt-3', className)}>
      <legend className="pr-2 text-[10.5px] font-semibold uppercase tracking-[0.14em] text-tl-steel">{tr(title)}</legend>
      {children}
    </fieldset>
  );
}

export function DynoSetupPanel({
  engine,
  mode,
  config,
  onChange,
  calibrations,
  calibrationId,
  onCalibration,
  running,
  onRun,
  onStop,
}: {
  engine: EngineProfile;
  mode: OperatingMode;
  config: DynoConfig;
  onChange: (c: DynoConfig) => void;
  calibrations: CalibrationOption[];
  calibrationId: string;
  onCalibration: (id: string) => void;
  running: boolean;
  onRun: () => void;
  onStop: () => void;
}) {
  const tr = useT();
  const { u } = useTorqueLab();
  const adv = mode === 'advanced';
  const set = (patch: Partial<DynoConfig>) => onChange({ ...config, ...patch });
  const preset = AMBIENT_PRESETS.find(
    (p) =>
      p.ambient.ambientC === config.ambient.ambientC &&
      p.ambient.ambientPressureBar === config.ambient.ambientPressureBar &&
      p.ambient.humidityPct === config.ambient.humidityPct,
  );
  const J = reflectedInertia(config.drivetrain, config.drum);
  const info = TEST_TYPE_INFO[config.testType];
  const L = DYNO_LIMITS;
  const lo = engine.limits.idleRpm + 100;
  const hi = engine.limits.redlineRpm;

  return (
    <Panel
      title="Test set-up"
      code="SET"
      actions={
        adv ? (
          <button
            type="button"
            disabled={running}
            onClick={() => onChange(defaultDynoConfig(engine))}
            className="flex items-center gap-1 text-[11px] font-semibold uppercase tracking-[0.1em] text-tl-dim hover:text-tl-fg disabled:opacity-40"
            title={tr('Restore the default test set-up')}
          >
            <RotateCcw size={12} /> {tr('Defaults')}
          </button>
        ) : null
      }
      bodyClassName="space-y-4"
    >
      <label className="block">
        <span className="text-[10.5px] font-semibold uppercase tracking-[0.1em] text-tl-dim">{tr('Calibration on test')}</span>
        <select
          value={calibrationId}
          disabled={running}
          onChange={(e) => onCalibration(e.target.value)}
          className="mt-1 h-9 w-full border border-tl-line2 bg-tl-bg px-2 text-[13px] text-tl-fg outline-none focus:border-tl-cyan disabled:opacity-50"
        >
          {calibrations.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
              {tr(c.stock ? ' (stock)' : '')}
            </option>
          ))}
        </select>
      </label>

      <div>
        <Segmented
          label="Test type"
          value={config.testType}
          disabled={running}
          onChange={(testType) => set({ testType })}
          options={(['ramp', 'step'] as const).map((t) => ({ value: t, label: TEST_TYPE_INFO[t].label, title: TEST_TYPE_INFO[t].short }))}
        />
        <p className="mt-2 text-[12px] leading-relaxed text-tl-muted">{tr(adv ? info.advanced : info.beginner)}</p>
      </div>

      <label className="block">
        <span className="text-[10.5px] font-semibold uppercase tracking-[0.1em] text-tl-dim">{tr('Test-cell air')}</span>
        <select
          value={preset?.id ?? 'custom'}
          disabled={running}
          onChange={(e) => {
            const p = AMBIENT_PRESETS.find((x) => x.id === e.target.value);
            if (p) set({ ambient: { ...p.ambient } });
          }}
          className="mt-1 h-9 w-full border border-tl-line2 bg-tl-bg px-2 text-[13px] text-tl-fg outline-none focus:border-tl-cyan disabled:opacity-50"
        >
          {AMBIENT_PRESETS.map((p) => (
            <option key={p.id} value={p.id}>
              {tr(presetLabel(p, u))}
            </option>
          ))}
          {!preset && <option value="custom">{tr('Custom')}</option>}
        </select>
      </label>

      {adv && (
        <>
          <div className="grid grid-cols-3 gap-2">
            <NumberField label="Air temp" unit="°C" value={config.ambient.ambientC} limits={L.ambientC} step={1} decimals={0} disabled={running} onCommit={(v) => set({ ambient: { ...config.ambient, ambientC: v } })} />
            <NumberField label="Pressure" unit="bar" value={config.ambient.ambientPressureBar} limits={L.ambientPressureBar} step={0.005} decimals={3} disabled={running} onCommit={(v) => set({ ambient: { ...config.ambient, ambientPressureBar: v } })} />
            <NumberField label="Humidity" unit="%" value={config.ambient.humidityPct} limits={L.humidityPct} step={5} decimals={0} disabled={running} onCommit={(v) => set({ ambient: { ...config.ambient, humidityPct: v } })} />
          </div>

          <Section title="Test">
            <div className="grid grid-cols-3 gap-2">
              <NumberField label="Pedal" unit="%" value={config.pedalPct} limits={L.pedalPct} step={5} decimals={0} disabled={running} onCommit={(pedalPct) => set({ pedalPct })} />
              <NumberField label="From" unit="rpm" value={config.startRpm} limits={[lo, hi - 500]} step={50} decimals={0} disabled={running} onCommit={(startRpm) => set({ startRpm })} />
              <NumberField label="To" unit="rpm" value={config.endRpm} limits={[lo + 500, hi]} step={50} decimals={0} disabled={running} onCommit={(endRpm) => set({ endRpm })} />
            </div>
            <div className="mt-2 grid grid-cols-2 gap-2">
              {config.testType === 'step' ? (
                <>
                  <NumberField label="Step" unit="rpm" value={config.stepRpm} limits={L.stepRpm} step={50} decimals={0} disabled={running} onCommit={(stepRpm) => set({ stepRpm })} />
                  <NumberField label="Settle" unit="s" value={config.settleS} limits={L.settleS} step={1} decimals={0} disabled={running} hint="Time held at each speed before measuring." onCommit={(settleS) => set({ settleS })} />
                </>
              ) : (
                <>
                  <NumberField label="Averaging bin" unit="rpm" value={config.binRpm} limits={L.binRpm} step={25} decimals={0} disabled={running} onCommit={(binRpm) => set({ binRpm })} />
                  <div className="min-w-0">
                    <Toggle
                      label="Limit ramp rate"
                      checked={config.rampLimitRpmS !== null}
                      disabled={running}
                      hint="An eddy-current absorber brakes the drum so the engine accelerates no faster than the set rate."
                      onChange={(on) => set({ rampLimitRpmS: on ? 250 : null })}
                    />
                    {config.rampLimitRpmS !== null && (
                      <div className="mt-1.5">
                        <NumberField label="Max rate" unit="rpm/s" value={config.rampLimitRpmS} limits={L.rampLimitRpmS} step={25} decimals={0} disabled={running} onCommit={(rampLimitRpmS) => set({ rampLimitRpmS })} />
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>
            <div className="mt-3">
              <Segmented
                label="Correction"
                value={config.correction}
                disabled={running}
                onChange={(correction) => set({ correction })}
                options={(['iso1585', 'none'] as const).map((c) => ({ value: c, label: c === 'none' ? 'None' : 'ISO 1585', title: CORRECTION_INFO[c].explain }))}
              />
            </div>
          </Section>

          <Section title="Drivetrain">
            <div className="grid grid-cols-2 gap-2">
              {DRIVETRAIN_FIELDS.map((f) => (
                <NumberField
                  key={f.key}
                  label={f.label}
                  unit={f.unit}
                  value={config.drivetrain[f.key]}
                  limits={f.limits}
                  step={f.step}
                  decimals={f.decimals}
                  hint={f.hint}
                  disabled={running}
                  onCommit={(v) => set({ drivetrain: { ...config.drivetrain, [f.key]: v } })}
                />
              ))}
            </div>
          </Section>

          <Section title="Drum">
            <div className="grid grid-cols-2 gap-2">
              {DRUM_FIELDS.map((f) => (
                <NumberField
                  key={f.key}
                  label={f.label}
                  unit={f.unit}
                  value={config.drum[f.key]}
                  limits={f.limits}
                  step={f.step}
                  decimals={f.decimals}
                  hint={f.hint}
                  disabled={running}
                  onCommit={(v) => set({ drum: { ...config.drum, [f.key]: v } })}
                />
              ))}
            </div>
            <p className="tl-num mt-2 text-[11px] leading-relaxed text-tl-dim">
              <T>At the crank: engine {fmt(J.engine, 2)} + driveline {fmt(J.driveline, 2)} + drum {fmt(J.drum, 2)} = {fmt(J.total, 2)} kg·m². Road speed at
              {' '}{fmt(config.endRpm)} rpm ≈ {u.format('speed', roadSpeedKmh(config.drivetrain, config.endRpm))}.</T>
            </p>
          </Section>

          <Section title="Measurement noise">
            <Toggle
              label="Add sensor noise to readings"
              checked={config.noise.enabled}
              disabled={running}
              hint="Simulated load-cell and speed-pickup error. The engine itself is never affected."
              onChange={(enabled) => set({ noise: { ...config.noise, enabled } })}
            />
            {config.noise.enabled && (
              <div className="mt-2 grid grid-cols-3 gap-2">
                <NumberField label="Torque σ" unit="%" value={config.noise.torquePct} limits={L.noiseTorquePct} step={0.1} decimals={1} disabled={running} onCommit={(torquePct) => set({ noise: { ...config.noise, torquePct } })} />
                <NumberField label="Speed σ" unit="rpm" value={config.noise.speedRpm} limits={L.noiseSpeedRpm} step={1} decimals={0} disabled={running} onCommit={(speedRpm) => set({ noise: { ...config.noise, speedRpm } })} />
                <NumberField label="Seed" value={config.noise.seed} limits={[0, 999999]} step={1} decimals={0} disabled={running} hint="The same seed always gives the same noise." onCommit={(seed) => set({ noise: { ...config.noise, seed } })} />
              </div>
            )}
          </Section>
        </>
      )}

      {!adv && (
        <p className="text-[11.5px] leading-relaxed text-tl-dim">
          <T>Full throttle, {fmt(config.startRpm)}–{fmt(config.endRpm)} rpm, standard drivetrain and drum. Switch to Advanced to change the test,
          drivetrain, drum and measurement noise.</T>
        </p>
      )}

      <div className="flex items-center gap-2 border-t border-tl-line pt-4">
        {running ? (
          <Button variant="danger" className="flex-1" onClick={onStop}>
            <Square size={13} /> {tr('Stop run')}
          </Button>
        ) : (
          <Button variant="primary" className="flex-1" onClick={onRun}>
            <Play size={13} /> <T>Start {config.testType === 'ramp' ? 'ramp' : 'step'} test</T>
          </Button>
        )}
        {config.noise.enabled && <Tag tone="amber">{tr('Noise on')}</Tag>}
      </div>
    </Panel>
  );
}
