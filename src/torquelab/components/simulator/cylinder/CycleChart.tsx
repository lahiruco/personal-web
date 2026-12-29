import { memo } from 'react';
import { useT } from '@/i18n/client';
import type { CylinderCycle } from '@/torquelab/engine/simulation';
import { sampleCycle } from '@/torquelab/engine/simulation';
import { useElementWidth } from '@/torquelab/hooks/useElementWidth';
import { PEAK_PRESSURE_GUIDE_BAR } from '@/torquelab/data/simulator/cylinder';
import type { Units } from '@/torquelab/lib/units';
import { fmt } from '@/torquelab/lib/format';

export type ChartKind = 'pressure' | 'pv';

const C = { now: '#2ee6ff', stock: '#e4e8ee', motored: '#808997', inject: '#ffb020', burn: '#ff7a45', grid: '#222831', text: '#8b94a3', limit: '#ff4d4f' };
const X_MIN = -90;
const X_MAX = 120;
const PRESSURE_H = 270;
const HEAT_H = 70;
const PAD = { l: 44, r: 12, t: 18, b: 32 };

interface Props {
  kind: ChartKind;
  cycle: CylinderCycle;
  stock: CylinderCycle | null;
  /** Engine is turning; hides the curves when it is not */
  live: boolean;
  /** Add the heat-release lane under the pressure curve */
  heat: boolean;
  u: Units;
}

function scales(p: Props, width: number) {
  const plotW = Math.max(60, width - PAD.l - PAD.r);
  const top = Math.max(p.cycle.peakBar, p.stock?.peakBar ?? 0);
  const yMax = Math.max(200, Math.ceil((top + 10) / 50) * 50);
  const vMax = p.cycle.volumeCc[0] * 1.03;
  const x = p.kind === 'pressure' ? (d: number) => PAD.l + ((d - X_MIN) / (X_MAX - X_MIN)) * plotW : (v: number) => PAD.l + (v / vMax) * plotW;
  const y = (bar: number) => PAD.t + PRESSURE_H * (1 - bar / yMax);
  const heatTop = PAD.t + PRESSURE_H + 16;
  const heatMax = Math.max(60, Math.ceil(Math.max(...p.cycle.heatRate, ...(p.stock?.heatRate ?? [0])) / 20) * 20);
  const yHeat = (j: number) => heatTop + HEAT_H * (1 - j / heatMax);
  const hasHeat = p.kind === 'pressure' && p.heat;
  const bottom = hasHeat ? heatTop + HEAT_H : PAD.t + PRESSURE_H;
  return { plotW, yMax, vMax, x, y, yHeat, heatTop, heatMax, hasHeat, bottom, height: bottom + PAD.b };
}

const path = (pts: [number, number][]) => pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`).join('');

const Base = memo(function Base(p: Props & { width: number }) {
  const tr = useT();
  const s = scales(p, p.width);
  const { cycle, stock, u } = p;
  const pressure = p.kind === 'pressure';
  const shown = cycle.deg.map((d, i) => [d, i] as const).filter(([d]) => !pressure || (d >= X_MIN && d <= X_MAX));
  const line = (cy: CylinderCycle, ys: number[], map: (v: number) => number) =>
    path(shown.map(([d, i]) => [s.x(pressure ? d : cy.volumeCc[i]), map(ys[i])]));
  const guide = u.convert('pressure', 1);
  // Round ticks in the display unit: 50 bar, or 1,000 psi.
  const tick = u.system === 'imperial' ? 1000 : 50;
  const yTicks = Array.from({ length: Math.floor((s.yMax * guide) / tick) + 1 }, (_, i) => i * tick);
  const xTicks = pressure ? [-90, -60, -30, 0, 30, 60, 90, 120] : [0, 100, 200, 300, 400, 500, 600, 800, 1000].filter((v) => v <= s.vMax);
  const showGuide = cycle.peakBar > PEAK_PRESSURE_GUIDE_BAR * 0.92;
  const peakX = pressure ? s.x(cycle.peakDeg) : s.x(sampleCycle(cycle.volumeCc, cycle.peakDeg));

  return (
    <>
      {yTicks.map((t) => (
        <g key={t}>
          <line x1={PAD.l} x2={PAD.l + s.plotW} y1={s.y(t / guide)} y2={s.y(t / guide)} stroke={C.grid} />
          <text x={PAD.l - 6} y={s.y(t / guide) + 3.5} textAnchor="end" fontSize="10.5" fill={C.text}>{fmt(t)}</text>
        </g>
      ))}
      {xTicks.map((t) => (
        <g key={t}>
          <line x1={s.x(t)} x2={s.x(t)} y1={PAD.t} y2={s.bottom} stroke={C.grid} strokeWidth={pressure && t === 0 ? 2 : 1} />
          <text x={s.x(t)} y={s.bottom + 14} textAnchor="middle" fontSize="10.5" fill={C.text}>{tr(pressure && t === 0 ? 'TDC' : t)}</text>
        </g>
      ))}
      <text x={0} y={10} fontSize="10.5" fill={C.text}>{u.label('pressure')}</text>
      <text x={PAD.l + s.plotW / 2} y={s.height - 3} textAnchor="middle" fontSize="10.5" fill={C.text}>
        {tr(pressure ? 'Crank angle, ° after top dead centre' : 'Cylinder volume, cm³')}
      </text>
      {showGuide && (
        <g>
          <line x1={PAD.l} x2={PAD.l + s.plotW} y1={s.y(PEAK_PRESSURE_GUIDE_BAR)} y2={s.y(PEAK_PRESSURE_GUIDE_BAR)} stroke={C.limit} strokeDasharray="4 3" />
          <text x={PAD.l + s.plotW - 4} y={s.y(PEAK_PRESSURE_GUIDE_BAR) - 5} textAnchor="end" fontSize="10.5" fill={C.limit}>{tr('Typical limit')}</text>
        </g>
      )}

      {p.live && (
        <>
          {pressure && cycle.firing && (
            <g>
              <rect x={s.x(cycle.soiDeg)} width={Math.max(2, s.x(Math.min(X_MAX, cycle.eoiDeg)) - s.x(cycle.soiDeg))} y={PAD.t + PRESSURE_H - 7} height={7} fill={C.inject} />
              <text x={s.x(cycle.soiDeg) - 5} y={PAD.t + PRESSURE_H - 2} textAnchor="end" fontSize="10.5" fill={C.inject}>{tr('Injection')}</text>
              <line x1={s.x(cycle.socDeg)} x2={s.x(cycle.socDeg)} y1={PAD.t} y2={s.bottom} stroke={C.burn} strokeDasharray="3 3" />
              <text x={s.x(cycle.socDeg) - 5} y={PAD.t + 10} textAnchor="end" fontSize="10.5" fill={C.burn}>{tr('Burn starts')}</text>
            </g>
          )}
          <path d={line(cycle, cycle.motoredBar, s.y)} fill="none" stroke={C.motored} strokeWidth={1.4} strokeDasharray="2 3" />
          {stock && <path d={line(stock, stock.bar, s.y)} fill="none" stroke={C.stock} strokeWidth={1.5} strokeDasharray="6 4" opacity={0.85} />}
          <path
            d={line(cycle, cycle.bar, s.y) + (pressure ? '' : 'Z')}
            fill={pressure || !cycle.firing ? 'none' : 'rgba(46,230,255,0.09)'}
            stroke={C.now}
            strokeWidth={2.2}
          />
          <circle cx={peakX} cy={s.y(cycle.peakBar)} r={3.5} fill={C.now} />
          <text x={peakX + 9} y={s.y(cycle.peakBar) + 1} fontSize="12" fontWeight="600" fill={C.now}>{u.format('pressure', cycle.peakBar)}</text>
          {!pressure && cycle.firing && (
            <text x={PAD.l + s.plotW - 4} y={s.y(sampleCycle(cycle.bar, 75)) - 26} textAnchor="end" fontSize="10.5" fill={C.text}>
              {tr('Shaded area = work per cycle')}
            </text>
          )}
          {s.hasHeat && (
            <>
              <path
                d={`${line(cycle, cycle.heatRate, s.yHeat)}L${s.x(X_MAX)},${s.yHeat(0)}L${s.x(X_MIN)},${s.yHeat(0)}Z`}
                fill="rgba(255,122,69,0.22)"
              />
              <path d={line(cycle, cycle.heatRate, s.yHeat)} fill="none" stroke={C.burn} strokeWidth={1.8} />
              {stock && <path d={line(stock, stock.heatRate, s.yHeat)} fill="none" stroke={C.stock} strokeWidth={1.2} strokeDasharray="6 4" opacity={0.85} />}
            </>
          )}
        </>
      )}
      {s.hasHeat && (
        <>
          <line x1={PAD.l} x2={PAD.l + s.plotW} y1={s.yHeat(0)} y2={s.yHeat(0)} stroke={C.grid} />
          <text x={PAD.l - 6} y={s.heatTop + 9} textAnchor="end" fontSize="10.5" fill={C.text}>{s.heatMax}</text>
          <text x={PAD.l + 6} y={s.heatTop + 10} fontSize="10.5" fill={C.burn}>{tr('Heat release, J/°')}</text>
        </>
      )}
    </>
  );
});

/** Cylinder pressure against crank angle, or against volume (p–V loop). */
export function CycleChart(p: Props & { crankDeg: number }) {
  const tr = useT();
  const [ref, width] = useElementWidth<HTMLDivElement>(560);
  const { crankDeg, ...base } = p;
  const s = scales(base, width);
  const inView = p.live && (p.kind === 'pressure' ? crankDeg >= X_MIN && crankDeg <= X_MAX : crankDeg >= -180 && crankDeg <= 180);
  const cx = s.x(p.kind === 'pressure' ? crankDeg : sampleCycle(p.cycle.volumeCc, crankDeg));
  return (
    <div ref={ref} className="w-full min-w-0">
      <svg
        width={width}
        height={s.height}
        viewBox={`0 0 ${width} ${s.height}`}
        className="block max-w-full"
        role="img"
        aria-label={
          tr(p.live
            ? `Cylinder pressure against ${p.kind === 'pressure' ? 'crank angle' : 'volume'}. Peak ${p.u.format('pressure', p.cycle.peakBar)} at ${fmt(p.cycle.peakDeg)}° after top dead centre.`
            : 'Cylinder pressure chart. The engine is stopped.')
        }
      >
        <Base {...base} width={width} />
        {inView && (
          <g pointerEvents="none">
            {p.kind === 'pressure' && <line x1={cx} x2={cx} y1={PAD.t} y2={s.bottom} stroke="#e4e8ee" opacity={0.45} />}
            <circle cx={cx} cy={s.y(sampleCycle(p.cycle.bar, crankDeg))} r={5} fill="#0a0c0f" stroke="#e4e8ee" strokeWidth={2} />
          </g>
        )}
      </svg>
    </div>
  );
}
