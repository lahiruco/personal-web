'use client';

import { T, useT } from '@/i18n/client';
import type { OperatingMode as AppMode } from '@/torquelab/types/app';
import { SENSOR_IDS, sensorSpecs, type DiagnosticSession } from '@/torquelab/engine/diagnostics';
import type { EngineConstants } from '@/torquelab/engine/simulation/physics';
import { SENSOR_INFO } from '@/torquelab/data/diagnostics/explanations';
import { fmt } from '@/torquelab/lib/format';
import { cn } from '@/torquelab/lib/cn';
import { Panel, Tag } from '@/torquelab/components/ui';
import { Toggle } from '@/torquelab/components/dyno/fields';
import { useTorqueLab } from '@/torquelab/hooks/useTorqueLab';
import type { Quantity } from '@/torquelab/lib/units';
import type { SensorId } from '@/torquelab/engine/diagnostics';

/** Sensors whose readings follow the display units (the rest are %, g/s or rpm). */
const SENSOR_QUANTITY: Partial<Record<SensorId, Quantity>> = { map: 'pressure', rail: 'pressure', iat: 'temperature', ect: 'temperature', egt: 'temperature' };

/**
 * What a scan tool's live-data screen shows: each sensor as the ECU reads it,
 * with the signal voltage behind it. "True value" is a simulator-only extra.
 */
export function LiveDataPanel({
  session: s,
  c,
  mode,
  showTrue,
  onShowTrue,
  truthLocked,
}: {
  session: DiagnosticSession;
  c: EngineConstants;
  mode: AppMode;
  showTrue: boolean;
  onShowTrue: (v: boolean) => void;
  /** A mystery fault is unsolved: no peeking */
  truthLocked: boolean;
}) {
  const t = useT();
  const { u } = useTorqueLab();
  const specs = sensorSpecs(c);
  const truth = mode === 'advanced' && showTrue && !truthLocked;
  return (
    <Panel
      title="Live data"
      code="PID"
      bodyClassName="p-0"
      actions={
        mode === 'advanced' && (
          <Toggle
            label="True values"
            checked={showTrue && !truthLocked}
            disabled={truthLocked}
            onChange={onShowTrue}
            hint={truthLocked ? 'Hidden while a mystery fault is unsolved' : 'Simulator only: show what each sensor should read'}
          />
        )
      }
    >
      <div className="overflow-x-auto">
        <table className="w-full min-w-[440px] text-[12px]">
          <thead>
            <tr className="border-b border-tl-line text-left text-[10px] uppercase tracking-[0.1em] text-tl-dim">
              <th className="px-4 py-2 font-semibold">{t('Sensor')}</th>
              <th className="px-2 py-2 text-right font-semibold">{t('ECU reads')}</th>
              {truth && <th className="px-2 py-2 text-right font-semibold">{t('True')}</th>}
              <th className="px-2 py-2 text-right font-semibold">{t('Signal')}</th>
              <th className="px-4 py-2 font-semibold">{t('Circuit')}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-tl-line">
            {SENSOR_IDS.map((id) => {
              const r = s.sensors?.[id];
              const info = SENSOR_INFO[id];
              // Show boost (gauge) rather than absolute pressure — easier to read.
              const shown = (v: number) => (id === 'map' ? v - c.ambientBar : v);
              const q = SENSOR_QUANTITY[id];
              const unit = q ? `${u.label(q)}${id === 'map' ? ' boost' : ''}` : specs[id].unit;
              const dec = q ? u.decimals(q, info.decimals) : info.decimals;
              const display = (v: number) => fmt(q ? u.convert(q, shown(v)) : shown(v), dec);
              const off = truth && r && Math.abs(shown(r.value) - shown(r.trueValue)) > Math.max(0.02 * (specs[id].max - specs[id].min), 10 ** -dec);
              return (
                <tr key={id} title={t(info.explain)}>
                  <td className="px-4 py-1.5">
                    <span className="text-tl-fg">{t(info.label)}</span>
                  </td>
                  <td className="tl-num whitespace-nowrap px-2 py-1.5 text-right">
                    {r ? (
                      <>
                        <span className={cn(r.substituted ? 'text-tl-amber' : off ? 'text-tl-red' : 'text-tl-fg')}>{display(r.value)}</span>
                        <span className="ml-1 text-[10.5px] text-tl-dim">{unit}</span>
                      </>
                    ) : (
                      '—'
                    )}
                  </td>
                  {truth && (
                    <td className="tl-num whitespace-nowrap px-2 py-1.5 text-right text-tl-muted">{r ? display(r.trueValue) : '—'}</td>
                  )}
                  <td className={cn('tl-num whitespace-nowrap px-2 py-1.5 text-right', r && r.circuit !== 'ok' ? 'text-tl-red' : 'text-tl-muted')}>
                    {r ? `${fmt(r.volts, 2)} V` : '—'}
                  </td>
                  <td className="px-4 py-1.5">
                    {!r ? (
                      <span className="text-tl-dim">—</span>
                    ) : r.circuit === 'ok' ? (
                      <span className="text-tl-dim">{t('OK')}</span>
                    ) : (
                      <Tag tone="red"><T>{r.circuit === 'low' ? 'Too low' : 'Too high'} · default</T></Tag>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="border-t border-tl-line px-4 py-2 text-[11px] text-tl-dim">
        <T>Healthy sensors stay between 0.5 and 4.5 V. Outside 0.25–4.75 V the ECU knows the wiring is faulty and switches to a default value (amber).
        {truth && ' Red: the sensor disagrees with the true value.'}</T>
      </p>
    </Panel>
  );
}
