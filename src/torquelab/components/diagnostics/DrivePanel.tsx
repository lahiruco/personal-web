'use client';

import { Key, Pause, Play, Power, RotateCcw, Snowflake } from 'lucide-react';
import { T, useT } from '@/i18n/client';
import type { EngineProfile } from '@/torquelab/types';
import type { OperatingMode as AppMode } from '@/torquelab/types/app';
import { DRIVE_PRESETS, type DrivePreset } from '@/torquelab/data/diagnostics/explanations';
import { SPEEDS, type DiagnosticsController } from '@/torquelab/hooks/useDiagnosticsSession';
import { fmt } from '@/torquelab/lib/format';
import { Button, Panel } from '@/torquelab/components/ui';
import { NumberField, Segmented } from '@/torquelab/components/dyno/fields';

export function DrivePanel({
  engine,
  mode,
  ctl,
  preset,
  onPreset,
}: {
  engine: EngineProfile;
  mode: AppMode;
  ctl: DiagnosticsController;
  preset: DrivePreset;
  onPreset: (p: DrivePreset) => void;
}) {
  const t = useT();
  const { driver } = ctl;
  const on = driver.ignition;
  return (
    <Panel title="Test drive" code="DRV">
      <div className="space-y-4">
        <div className="flex flex-wrap gap-2">
          <Button variant={on ? 'secondary' : 'primary'} onClick={() => ctl.setDriver({ ignition: !on })}>
            <Power size={13} /> {t(on ? 'Switch off' : 'Ignition on')}
          </Button>
          <Button variant="ghost" disabled={!on} onClick={ctl.keyCycle} title={t('Switch off and on again. Starts a new key cycle — limp mode resets and self-checks run again.')}>
            <Key size={13} /> {t('Key cycle')}
          </Button>
        </div>

        <div>
          <Segmented
            label="Driving"
            value={preset}
            options={(Object.keys(DRIVE_PRESETS) as DrivePreset[]).map((k) => ({ value: k, label: DRIVE_PRESETS[k].label, title: DRIVE_PRESETS[k].explain }))}
            onChange={onPreset}
          />
          <p className="mt-1.5 text-[11.5px] text-tl-dim">{t(DRIVE_PRESETS[preset].explain)}</p>
        </div>

        {preset === 'climb' && (
          <NumberField
            label="Hold engine speed at"
            unit="rpm"
            value={driver.holdRpm ?? 2000}
            limits={[engine.limits.idleRpm + 400, engine.limits.redlineRpm - 400]}
            step={100}
            decimals={0}
            onCommit={(v) => ctl.setDriver({ holdRpm: v })}
          />
        )}

        {mode === 'advanced' && (
          <label className="block">
            <span className="flex justify-between text-[10.5px] font-semibold uppercase tracking-[0.1em] text-tl-dim">
              <T>Pedal <span className="tl-num text-tl-fg">{fmt(driver.pedal * 100)}%</span></T>
            </span>
            <input
              type="range"
              min={0}
              max={100}
              value={Math.round(driver.pedal * 100)}
              onChange={(e) => ctl.setDriver({ pedal: Number(e.target.value) / 100 })}
              className="mt-1.5 w-full accent-[#2ee6ff]"
              aria-label={t('Accelerator pedal')}
            />
          </label>
        )}

        <div className="flex flex-wrap items-end gap-3">
          <Segmented label="Time" value={ctl.speed} options={SPEEDS.map((s) => ({ value: s, label: `×${s}` }))} onChange={ctl.setSpeed} />
          <Button variant="ghost" className="h-8 px-2.5" onClick={() => ctl.setPaused(!ctl.paused)} title={t(ctl.paused ? 'Resume' : 'Pause the simulation')}>
            {ctl.paused ? <Play size={13} /> : <Pause size={13} />} {t(ctl.paused ? 'Resume' : 'Pause')}
          </Button>
        </div>

        <div className="flex flex-wrap gap-2 border-t border-tl-line pt-3">
          <Button variant="ghost" className="h-8 px-2.5" onClick={() => ctl.reset()} title={t('New engine and ECU, warm. Faults stay; stored codes are gone.')}>
            <RotateCcw size={13} /> {t('Restart warm')}
          </Button>
          <Button variant="ghost" className="h-8 px-2.5" onClick={() => ctl.reset({ coldStart: true })} title={t('New engine and ECU at air temperature — lets the thermostat check run.')}>
            <Snowflake size={13} /> {t('Restart cold')}
          </Button>
        </div>
      </div>
    </Panel>
  );
}
