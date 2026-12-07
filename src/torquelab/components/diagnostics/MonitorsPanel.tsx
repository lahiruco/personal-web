'use client';

import type { OperatingMode as AppMode } from '@/torquelab/types/app';
import { MONITOR_IDS, THRESHOLDS, type DiagnosticSession, type MonitorId } from '@/torquelab/engine/diagnostics';
import { MONITOR_INFO, MONITOR_STATUS_LABEL } from '@/torquelab/data/diagnostics/explanations';
import { fmt } from '@/torquelab/lib/format';
import { Panel, Tag } from '@/torquelab/components/ui';

const TONE = { notRun: 'muted', running: 'cyan', pass: 'green', fail: 'red' } as const;

/** Self-checks ("monitors") and whether each has run — the scan tool's readiness screen. */
export function MonitorsPanel({ session: s, mode }: { session: DiagnosticSession; mode: AppMode }) {
  const done = MONITOR_IDS.filter((m) => s.monitors[m].status === 'pass' || s.monitors[m].status === 'fail').length;
  return (
    <Panel title="Self-checks" code="MON" bodyClassName="p-0" actions={<span className="tl-num text-[11px] text-tl-dim">{done}/{MONITOR_IDS.length} complete</span>}>
      <ul className="divide-y divide-tl-line">
        {MONITOR_IDS.map((id) => {
          const st = s.monitors[id].status;
          const info = MONITOR_INFO[id];
          // Beginner gets the numbers too: the code explanations point to them.
          const detail = mode === 'advanced' || id === 'cylinderBalance' || id === 'thermostat' ? monitorDetail(id, s) : null;
          return (
            <li key={id} className="flex items-start justify-between gap-3 px-4 py-2" title={`${info.explain} Runs: ${info.runs}.`}>
              <div className="min-w-0">
                <div className="text-[12.5px] text-tl-fg">{info.label}</div>
                <div className="text-[11px] text-tl-dim">{detail ?? info.explain}</div>
              </div>
              <Tag tone={TONE[st]}>{MONITOR_STATUS_LABEL[st]}</Tag>
            </li>
          );
        })}
      </ul>
      <p className="border-t border-tl-line px-4 py-2 text-[11px] text-tl-dim">
        A check only runs when its conditions are met, so “Not run” is not the same as “OK”. Clearing codes resets every check.
      </p>
    </Panel>
  );
}

function monitorDetail(id: MonitorId, s: DiagnosticSession): string | null {
  const k = s.checks;
  const sn = s.sensors;
  if (!sn) return null;
  switch (id) {
    case 'boostControl':
      return `Measured ${fmt(k.boostMeasuredBar, 2)} vs target ${fmt(k.boostTargetBar, 2)} bar (fails below −${THRESHOLDS.underboostBar}, above +${THRESHOLDS.overboostBar})`;
    case 'railControl':
      return `Measured ${fmt(sn.rail.value)} vs target ${fmt(k.railTargetBar)} bar`;
    case 'mafPlausibility':
      return `Measured ${fmt(sn.maf.value, 1)} vs expected ${fmt(k.mafExpectedGs, 1)} g/s (±${THRESHOLDS.mafPlausibilityRatio * 100}%)`;
    case 'thermostat':
      return s.thermostatModelC !== null
        ? `Warm-up model ${fmt(s.thermostatModelC, 1)} °C vs measured ${fmt(sn.ect.value, 1)} °C — decides at ${THRESHOLDS.thermostatDecideC} °C`
        : `Runs once after a start below ${THRESHOLDS.thermostatColdStartC} °C`;
    case 'cylinderBalance':
      return `Cylinder 1 deficit ${fmt(k.cyl1BalancePct, 1)}% (limit ${THRESHOLDS.balancePct}%) — idle only`;
    default:
      return null;
  }
}
