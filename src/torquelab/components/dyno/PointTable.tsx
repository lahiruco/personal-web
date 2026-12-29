'use client';

import { useT } from '@/i18n/client';
import type { DynoRunResult } from '@/torquelab/engine/dyno';
import { CONSTRAINT_INFO } from '@/torquelab/data/simulator/explanations';
import { fmt } from '@/torquelab/lib/format';
import { Panel } from '@/torquelab/components/ui';
import { useTorqueLab } from '@/torquelab/hooks/useTorqueLab';

/** Advanced mode: every logged point of the focused run. */
export function PointTable({ run }: { run: DynoRunResult }) {
  const t = useT();
  const { u } = useTorqueLab();
  const kw = u.label('power');
  const ramp = run.config.testType === 'ramp';
  const cols: [string, string][] = [
    ['rpm', ''],
    ['Raw', kw],
    ['Corr.', kw],
    ['Wheel', kw],
    ['Raw', u.label('torque')],
    ['CF', ''],
    ['Loss', kw],
    ...(ramp ? ([['Inertia', kw], ['Accel', 'rpm/s']] as [string, string][]) : []),
    ['Boost', u.label('pressure')],
    ['EGT', u.label('temperature')],
    ['λ', ''],
    ['Smoke', '%'],
    ['Limiter', ''],
  ];
  return (
    <Panel title="Logged points" code="PTS" bodyClassName="p-0">
      <div className="max-h-[360px] overflow-auto">
        <table className="w-full min-w-[760px] text-[12px]">
          <thead className="sticky top-0 bg-tl-panel">
            <tr className="text-left text-[10.5px] uppercase tracking-[0.08em] text-tl-dim">
              {cols.map(([h, u], i) => (
                <th key={i} className="border-b border-tl-line px-3 py-2 font-semibold">
                  {t(h)}
                  {u && <span className="ml-1 normal-case tracking-normal text-tl-dim/80">{t(u)}</span>}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="tl-num">
            {run.points.map((p, i) => (
              <tr key={i} className="border-b border-tl-line/60 text-tl-fg hover:bg-tl-hover">
                <td className="px-3 py-1">{fmt(p.rpm)}</td>
                <td className="px-3 py-1">{u.value('power', p.rawEngine.powerKw, 1)}</td>
                <td className="px-3 py-1">{u.value('power', p.correctedEngine.powerKw, 1)}</td>
                <td className="px-3 py-1">{u.value('power', p.wheel.powerKw, 1)}</td>
                <td className="px-3 py-1">{u.value('torque', p.rawEngine.torqueNm)}</td>
                <td className="px-3 py-1">{fmt(p.correctionFactor, 3)}</td>
                <td className="px-3 py-1">{u.value('power', p.drivetrainLossKw, 1)}</td>
                {ramp && <td className="px-3 py-1">{u.value('power', p.inertiaPowerKw, 1)}</td>}
                {ramp && <td className="px-3 py-1">{fmt(p.accelRpmS)}</td>}
                <td className="px-3 py-1">{u.value('pressure', p.boostBar, 2)}</td>
                <td className="px-3 py-1">{u.value('temperature', p.egtC)}</td>
                <td className="px-3 py-1">{Number.isFinite(p.lambda) ? fmt(p.lambda, 2) : '—'}</td>
                <td className="px-3 py-1">{fmt(p.smokePct)}</td>
                <td className="px-3 py-1 font-sans text-tl-muted">{t(p.limiter ? CONSTRAINT_INFO[p.limiter].label : '—')}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Panel>
  );
}
