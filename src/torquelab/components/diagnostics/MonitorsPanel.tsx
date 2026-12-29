'use client';

import { T, useT } from '@/i18n/client';
import type { OperatingMode as AppMode } from '@/torquelab/types/app';
import { MONITOR_IDS, THRESHOLDS, type DiagnosticSession, type MonitorId } from '@/torquelab/engine/diagnostics';
import { MONITOR_INFO, MONITOR_STATUS_LABEL } from '@/torquelab/data/diagnostics/explanations';
import { fmt } from '@/torquelab/lib/format';
import { Panel, Tag } from '@/torquelab/components/ui';
import { useTorqueLab } from '@/torquelab/hooks/useTorqueLab';
import type { Units } from '@/torquelab/lib/units';

const TONE = { notRun: 'muted', running: 'cyan', pass: 'green', fail: 'red' } as const;

/** Self-checks ("monitors") and whether each has run — the scan tool's readiness screen. */
export function MonitorsPanel({ session: s, mode }: { session: DiagnosticSession; mode: AppMode }) {
  const t = useT();
  const { u } = useTorqueLab();
  const done = MONITOR_IDS.filter((m) => s.monitors[m].status === 'pass' || s.monitors[m].status === 'fail').length;
  return (
    <Panel title="Self-checks" code="MON" bodyClassName="p-0" actions={<span className="tl-num text-[11px] text-tl-dim"><T>{done}/{MONITOR_IDS.length} complete</T></span>}>
      <ul className="divide-y divide-tl-line">
        {MONITOR_IDS.map((id) => {
          const st = s.monitors[id].status;
          const info = MONITOR_INFO[id];
          // Beginner gets the numbers too: the code explanations point to them.
          const detail = mode === 'advanced' || id === 'cylinderBalance' || id === 'thermostat' ? monitorDetail(id, s, u) : null;
          return (
            <li key={id} className="flex items-start justify-between gap-3 px-4 py-2" title={`${t(info.explain)} ${t('Runs:')} ${t(`${info.runs}.`)}`}>
              <div className="min-w-0">
                <div className="text-[12.5px] text-tl-fg">{t(info.label)}</div>
                <div className="text-[11px] text-tl-dim">{t(detail ?? info.explain)}</div>
              </div>
              <Tag tone={TONE[st]}>{t(MONITOR_STATUS_LABEL[st])}</Tag>
            </li>
          );
        })}
      </ul>
      <p className="border-t border-tl-line px-4 py-2 text-[11px] text-tl-dim">
        {t('A check only runs when its conditions are met, so “Not run” is not the same as “OK”. Clearing codes resets every check.')}
      </p>
    </Panel>
  );
}

function monitorDetail(id: MonitorId, s: DiagnosticSession, u: Units): string | null {
  const k = s.checks;
  const sn = s.sensors;
  if (!sn) return null;
  switch (id) {
    case 'boostControl':
      return `Measured ${u.value('pressure', k.boostMeasuredBar, 2)} vs target ${u.format('pressure', k.boostTargetBar, 2)} (fails below −${u.value('pressure', THRESHOLDS.underboostBar, 2)}, above +${u.value('pressure', THRESHOLDS.overboostBar, 2)})`;
    case 'railControl':
      return `Measured ${u.value('pressure', sn.rail.value)} vs target ${u.format('pressure', k.railTargetBar)}`;
    case 'mafPlausibility':
      return `Measured ${fmt(sn.maf.value, 1)} vs expected ${fmt(k.mafExpectedGs, 1)} g/s (±${THRESHOLDS.mafPlausibilityRatio * 100}%)`;
    case 'thermostat':
      return s.thermostatModelC !== null
        ? `Warm-up model ${u.format('temperature', s.thermostatModelC, 1)} vs measured ${u.format('temperature', sn.ect.value, 1)} — decides at ${u.format('temperature', THRESHOLDS.thermostatDecideC)}`
        : `Runs once after a start below ${u.format('temperature', THRESHOLDS.thermostatColdStartC)}`;
    case 'cylinderBalance':
      return `Cylinder 1 deficit ${fmt(k.cyl1BalancePct, 1)}% (limit ${THRESHOLDS.balancePct}%) — idle only`;
    default:
      return null;
  }
}
