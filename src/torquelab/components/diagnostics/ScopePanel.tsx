'use client';

import { useState } from 'react';
import { T, useT } from '@/i18n/client';
import type { EngineConstants } from '@/torquelab/engine/simulation/physics';
import { maxAirflowGs } from '@/torquelab/engine/diagnostics';
import { SCOPE_LEN, SCOPE_SECONDS, type ScopeBuffer, type ScopeChannel } from '@/torquelab/hooks/useDiagnosticsSession';
import { fmt } from '@/torquelab/lib/format';
import { Panel } from '@/torquelab/components/ui';
import { Segmented } from '@/torquelab/components/dyno/fields';
import { useTorqueLab } from '@/torquelab/hooks/useTorqueLab';
import type { Quantity } from '@/torquelab/lib/units';

type Group = 'boost' | 'rail' | 'coolant' | 'air' | 'speed';

interface Series {
  ch: ScopeChannel;
  label: string;
  color: string;
  dash?: string;
  /** Simulator-only truth: hidden during an unsolved mystery */
  truth?: boolean;
}

const GROUPS: Record<Group, { label: string; unit: string; q?: Quantity; decimals: number; series: Series[]; range: (c: EngineConstants) => [number, number]; note: string }> = {
  boost: {
    label: 'Boost',
    unit: 'bar',
    q: 'pressure',
    decimals: 2,
    series: [
      { ch: 'boostTarget', label: 'Target', color: '#9aa5b6', dash: '5 4' },
      { ch: 'boostMeasured', label: 'Sensor', color: '#2ee6ff' },
      { ch: 'boostTrue', label: 'True', color: '#3ddc97', dash: '2 3', truth: true },
    ],
    range: (c) => [0, Math.max(1, c.turboMaxBoostBar + 0.3)],
    note: 'Underboost check: sensor well below target for several seconds.',
  },
  rail: {
    label: 'Rail',
    unit: 'bar',
    q: 'pressure',
    decimals: 0,
    series: [
      { ch: 'railTarget', label: 'Target', color: '#9aa5b6', dash: '5 4' },
      { ch: 'railMeasured', label: 'Sensor', color: '#ffb020' },
    ],
    range: (c) => [0, Math.ceil((c.maxRailBar * 1.1) / 100) * 100],
    note: 'Rail pressure check: sensor well below target.',
  },
  coolant: {
    label: 'Coolant',
    unit: '°C',
    q: 'temperature',
    decimals: 0,
    series: [
      { ch: 'coolantModel', label: 'ECU warm-up model', color: '#9aa5b6', dash: '5 4' },
      { ch: 'coolantMeasured', label: 'Sensor', color: '#ff7a45' },
      { ch: 'coolantTrue', label: 'True', color: '#3ddc97', dash: '2 3', truth: true },
    ],
    range: () => [0, 110],
    note: 'Thermostat check: after a cold start, the sensor should keep up with the model.',
  },
  air: {
    label: 'MAF',
    unit: 'g/s',
    decimals: 1,
    series: [
      { ch: 'mafExpected', label: 'Expected', color: '#9aa5b6', dash: '5 4' },
      { ch: 'mafMeasured', label: 'MAF sensor', color: '#b78cff' },
    ],
    range: (c) => [0, Math.ceil(maxAirflowGs(c) / 10) * 10],
    note: 'Plausibility check: measured air flow vs. what speed and boost predict.',
  },
  speed: {
    label: 'Speed',
    unit: 'rpm',
    decimals: 0,
    series: [{ ch: 'rpm', label: 'Engine speed', color: '#2ee6ff' }],
    range: (c) => [0, c.redlineRpm],
    note: 'Engine speed.',
  },
};

const W = 640;
const H = 180;
const PAD = { l: 44, r: 8, t: 8, b: 20 };

export function ScopePanel({ scope, c, showTruth }: { scope: ScopeBuffer; version: number; c: EngineConstants; showTruth: boolean }) {
  const tr = useT();
  const [group, setGroup] = useState<Group>('boost');
  const { u } = useTorqueLab();
  const base = GROUPS[group];
  // Plotted in the display unit.
  const show = (v: number) => (base.q ? u.convert(base.q, v) : v);
  const g = { ...base, unit: base.q ? u.label(base.q) : base.unit, decimals: base.q ? u.decimals(base.q, base.decimals) : base.decimals };
  const [lo, hi] = base.range(c).map(show) as [number, number];
  const series = g.series.filter((s) => !s.truth || showTruth);
  const n = scope.length;
  const pw = W - PAD.l - PAD.r;
  const ph = H - PAD.t - PAD.b;
  const x = (i: number) => PAD.l + ((SCOPE_LEN - n + i) / (SCOPE_LEN - 1)) * pw;
  const y = (v: number) => PAD.t + ph - ((Math.min(hi, Math.max(lo, v)) - lo) / (hi - lo)) * ph;

  const path = (ch: ScopeChannel) => {
    const d = scope.data[ch];
    let p = '';
    let pen = false;
    for (let i = 0; i < n; i++) {
      const v = d[i];
      if (Number.isNaN(v)) {
        pen = false;
        continue;
      }
      p += `${pen ? 'L' : 'M'}${x(i).toFixed(1)},${y(show(v)).toFixed(1)}`;
      pen = true;
    }
    return p;
  };
  const ticks = [lo, (lo + hi) / 2, hi];

  return (
    <Panel title="Scope" code="SCP">
      <div className="space-y-2">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <Segmented label="Channel" value={group} options={(Object.keys(GROUPS) as Group[]).map((k) => ({ value: k, label: GROUPS[k].label }))} onChange={setGroup} />
          <div className="flex flex-wrap gap-3 text-[11px]">
            {series.map((s) => {
              const last = n ? scope.data[s.ch][n - 1] : NaN;
              return (
                <span key={s.ch} className="flex items-center gap-1.5 text-tl-muted">
                  <svg width="16" height="6" aria-hidden>
                    <line x1="0" y1="3" x2="16" y2="3" stroke={s.color} strokeWidth="2" strokeDasharray={s.dash} />
                  </svg>
                  {tr(s.label)}
                  <span className="tl-num text-tl-fg">{Number.isNaN(last) ? '—' : fmt(show(last), g.decimals)}</span>
                </span>
              );
            })}
          </div>
        </div>
        <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label={tr(`${g.label} over the last ${SCOPE_SECONDS} simulated seconds`)}>
          {ticks.map((t) => (
            <g key={t}>
              <line x1={PAD.l} x2={W - PAD.r} y1={y(t)} y2={y(t)} stroke="#222831" />
              <text x={PAD.l - 6} y={y(t) + 3} textAnchor="end" fontSize="10" fill="#808997">
                {fmt(t, g.decimals > 1 ? 1 : 0)}
              </text>
            </g>
          ))}
          {[0, 10, 20, 30].map((s) => {
            const xx = PAD.l + (s / SCOPE_SECONDS) * pw;
            return (
              <text key={s} x={Math.min(xx, W - PAD.r - 12)} y={H - 5} textAnchor="middle" fontSize="10" fill="#808997">
                {tr(s === SCOPE_SECONDS ? 'now' : `−${SCOPE_SECONDS - s}s`)}
              </text>
            );
          })}
          <text x={4} y={PAD.t + 9} fontSize="10" fill="#808997">
            {g.unit}
          </text>
          {series.map((s) => (
            <path key={s.ch} d={path(s.ch)} fill="none" stroke={s.color} strokeWidth="1.6" strokeDasharray={s.dash} />
          ))}
        </svg>
        <p className="text-[11px] text-tl-dim">{tr(g.note)} {tr('Time axis is simulated time.')}</p>
      </div>
    </Panel>
  );
}
