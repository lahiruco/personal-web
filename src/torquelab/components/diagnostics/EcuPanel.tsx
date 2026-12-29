'use client';

import { useT } from '@/i18n/client';
import type { OperatingMode as AppMode } from '@/torquelab/types/app';
import { operatingMode, type DiagnosticSession } from '@/torquelab/engine/diagnostics';
import { fmt } from '@/torquelab/lib/format';
import { cn } from '@/torquelab/lib/cn';
import { Panel } from '@/torquelab/components/ui';
import { useTorqueLab } from '@/torquelab/hooks/useTorqueLab';

/** Actuator commands and ECU operating information. */
export function EcuPanel({ session: s, mode, calibrationName, driverPedal }: { session: DiagnosticSession; mode: AppMode; calibrationName: string; driverPedal: number }) {
  const t = useT();
  const { u } = useTorqueLab();
  const a = s.actuators;
  const m = operatingMode(s);
  const rows: { label: string; value: string; hint: string; warn?: boolean; advanced?: boolean }[] = [
    { label: 'Operating mode', value: m === 'limp' ? 'Limp (reduced power)' : m === 'normal' ? 'Normal' : 'Off', hint: 'Limp mode is latched until the next key cycle or a code clear.', warn: m === 'limp' },
    { label: 'Calibration', value: calibrationName, hint: 'The ECU runs the engine’s active calibration.' },
    {
      label: 'Pedal: driver → ECU',
      value: `${fmt(driverPedal * 100)}% → ${fmt(a.ecuPedal * 100)}%`,
      hint: 'What you press vs. what the ECU acts on. They differ when the pedal sensor is faulty.',
      warn: Math.abs(driverPedal - a.ecuPedal) > 0.03 && s.ignitionWasOn,
    },
    {
      label: 'Limp caps',
      value: a.derate ? `${u.format('torque', a.derate.torqueCapNm)} · ${u.format('pressure', a.derate.boostCapBar, 1)}` : 'None',
      hint: 'Torque and boost limits applied in limp mode.',
      warn: !!a.derate,
    },
    ...(a.vgtCommandPct !== null
      ? [{ label: 'Turbo vane command', value: `${fmt(a.vgtCommandPct)}% closed`, hint: 'How hard the ECU is closing the turbo vanes to build boost. Near 95% with low boost = the air path can’t deliver.', warn: a.vgtCommandPct > 90 }]
      : []),
    { label: 'Rail regulator duty', value: `${fmt(a.railRegulatorPct)}%`, hint: 'Pressure regulator command. Near 100% with low rail pressure = the pump can’t keep up.', warn: a.railRegulatorPct > 97 },
    { label: 'Injection pulse', value: `${fmt(a.injectionMs, 2)} ms`, hint: 'Main injection duration. Longer for more fuel, shorter at higher rail pressure.', advanced: true },
    { label: 'Radiator fan', value: a.fan === 'forced' ? 'On (fault default)' : a.fan === 'on' ? 'On' : 'Off', hint: 'Forced on when the coolant sensor can’t be trusted.', warn: a.fan === 'forced' },
    { label: 'Boost target', value: u.format('pressure', s.checks.boostTargetBar, 2), hint: 'From the calibration’s boost map (capped in limp mode).', advanced: true },
    { label: 'Rail target', value: u.format('pressure', s.checks.railTargetBar), hint: 'From the calibration’s rail map, capped at the pump’s rating.', advanced: true },
  ];
  return (
    <Panel title="ECU & actuators" code="ECU" bodyClassName="p-0">
      <dl className="divide-y divide-tl-line text-[12px]">
        {rows
          .filter((r) => !r.advanced || mode === 'advanced')
          .map((r) => (
            <div key={r.label} className="flex items-baseline justify-between gap-3 px-4 py-1.5" title={t(r.hint)}>
              <dt className="text-tl-muted">{t(r.label)}</dt>
              <dd className={cn('tl-num truncate text-right', r.warn ? 'text-tl-amber' : 'text-tl-fg')}>{t(r.value)}</dd>
            </div>
          ))}
      </dl>
    </Panel>
  );
}
