'use client';

import { useState } from 'react';
import { T, useT } from '@/i18n/client';
import type { EngineProfile } from '@/torquelab/types';
import { kwToHp, type CurvePoint } from '@/torquelab/engine';
import { useElementWidth } from '@/torquelab/hooks/useElementWidth';
import { fmt } from '@/torquelab/lib/format';
import { useTorqueLab } from '@/torquelab/hooks/useTorqueLab';

const H = 280;
const PAD = { top: 16, right: 52, bottom: 30, left: 48 };

function niceMax(v: number, step: number) {
  return Math.ceil((v * 1.1) / step) * step;
}

/**
 * Full-load torque & power chart drawn in SVG. Chart.js arrives with the
 * Virtual Dyno milestone; this keeps the dashboard dependency-free.
 */
export function FullLoadChart({ engine, points }: { engine: EngineProfile; points: CurvePoint[] }) {
  const tr = useT();
  const [wrapRef, width] = useElementWidth<HTMLDivElement>();
  const [hover, setHover] = useState<number | null>(null);
  const { u } = useTorqueLab();
  const imperial = u.system === 'imperial';
  const tUnit = u.label('torque');
  const pUnit = u.label('power');

  // Plotted in the display unit; `kw` keeps the metric power for the hover readout.
  const curve = points.map((p) => ({ rpm: p.rpm, torqueNm: u.convert('torque', p.torqueNm), powerKw: u.convert('power', p.powerKw), kw: p.powerKw }));
  const { idleRpm, redlineRpm } = engine.limits;

  const tMax = niceMax(Math.max(1, ...curve.map((p) => p.torqueNm)), 50);
  const pMax = niceMax(Math.max(1, ...curve.map((p) => p.powerKw)), 20);

  const w = Math.max(width, 280);
  const iw = w - PAD.left - PAD.right;
  const ih = H - PAD.top - PAD.bottom;
  const x = (rpm: number) => PAD.left + ((rpm - idleRpm) / (redlineRpm - idleRpm)) * iw;
  const yT = (t: number) => PAD.top + ih - (t / tMax) * ih;
  const yP = (p: number) => PAD.top + ih - (p / pMax) * ih;

  const torquePath = curve.map((p, i) => `${i ? 'L' : 'M'}${x(p.rpm).toFixed(1)},${yT(p.torqueNm).toFixed(1)}`).join('');
  const powerPath = curve.map((p, i) => `${i ? 'L' : 'M'}${x(p.rpm).toFixed(1)},${yP(p.powerKw).toFixed(1)}`).join('');
  const first = curve[0]?.rpm ?? idleRpm;
  const last = curve.at(-1)?.rpm ?? redlineRpm;
  const torqueArea = `${torquePath}L${x(last)},${PAD.top + ih}L${x(first)},${PAD.top + ih}Z`;

  const rpmTicks: number[] = [];
  for (let r = Math.ceil(idleRpm / 1000) * 1000; r <= redlineRpm; r += w < 520 ? 1000 : 500) rpmTicks.push(r);
  const gridRows = 5;

  const peakP = curve.reduce((a, b) => (b.powerKw > a.powerKw ? b : a), curve[0] ?? { rpm: 0, torqueNm: 0, powerKw: 0, kw: 0 });
  const hp = hover !== null ? curve[hover] : null;

  const onMove = (e: React.PointerEvent<SVGRectElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const rpm = idleRpm + ((e.clientX - rect.left) / rect.width) * (redlineRpm - idleRpm);
    let best = 0;
    curve.forEach((p, i) => {
      if (Math.abs(p.rpm - rpm) < Math.abs(curve[best].rpm - rpm)) best = i;
    });
    setHover(curve.length ? best : null);
  };

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-[11px] font-semibold uppercase tracking-[0.12em]">
        <span className="flex items-center gap-2 text-tl-fg">
          <span className="h-[2px] w-5 bg-tl-cyan" /> <T>Torque <span className="text-tl-dim">{tUnit}</span></T>
        </span>
        <span className="flex items-center gap-2 text-tl-fg">
          <span className="h-[2px] w-5 border-t-2 border-dashed border-tl-amber" /> <T>Power <span className="text-tl-dim">{pUnit}</span></T>
        </span>
        <span className="tl-num ml-auto text-tl-muted normal-case tracking-normal text-xs">
          {tr(hp
            ? `${fmt(hp.rpm)} rpm · ${fmt(hp.torqueNm)} ${tUnit} · ${fmt(hp.powerKw)} ${pUnit} (${imperial ? `${fmt(hp.kw)} kW` : `${fmt(kwToHp(hp.kw))} hp`})`
            : `Peak ${fmt(peakP.powerKw)} ${pUnit} @ ${fmt(peakP.rpm)} rpm`)}
        </span>
      </div>
      <div ref={wrapRef} className="w-full min-w-0 overflow-hidden">
        <svg width={w} height={H} className="block select-none" role="img" aria-label={tr(`Simulated full-load curve for ${engine.code}`)}>
          <defs>
            <linearGradient id="tl-torque-fill" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stopColor="#2ee6ff" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#2ee6ff" stopOpacity="0" />
            </linearGradient>
          </defs>

          {Array.from({ length: gridRows + 1 }, (_, i) => {
            const yy = PAD.top + (ih / gridRows) * i;
            const tv = tMax - (tMax / gridRows) * i;
            const pv = pMax - (pMax / gridRows) * i;
            return (
              <g key={i}>
                <line x1={PAD.left} x2={PAD.left + iw} y1={yy} y2={yy} className="stroke-tl-line" strokeDasharray={i === gridRows ? undefined : '2 4'} />
                <text x={PAD.left - 8} y={yy + 4} textAnchor="end" className="tl-num fill-tl-dim text-[11px]">{fmt(tv)}</text>
                <text x={PAD.left + iw + 8} y={yy + 4} className="tl-num fill-tl-dim text-[11px]">{fmt(pv)}</text>
              </g>
            );
          })}
          {rpmTicks.map((r) => (
            <g key={r}>
              <line x1={x(r)} x2={x(r)} y1={PAD.top + ih} y2={PAD.top + ih + 4} className="stroke-tl-line2" />
              <text x={x(r)} y={H - 8} textAnchor="middle" className="tl-num fill-tl-dim text-[11px]">{fmt(r)}</text>
            </g>
          ))}

          {/* torque plateau band */}
          <rect
            x={x(engine.rated.torqueRpmFrom)}
            width={Math.max(0, x(engine.rated.torqueRpmTo) - x(engine.rated.torqueRpmFrom))}
            y={PAD.top}
            height={ih}
            className="fill-tl-cyan/[0.04]"
          />

          <path d={torqueArea} fill="url(#tl-torque-fill)" />
          <path d={torquePath} fill="none" className="stroke-tl-cyan" strokeWidth={2} />
          <path d={powerPath} fill="none" className="stroke-tl-amber" strokeWidth={1.75} strokeDasharray="5 3" />

          {hp && (
            <g pointerEvents="none">
              <line x1={x(hp.rpm)} x2={x(hp.rpm)} y1={PAD.top} y2={PAD.top + ih} className="stroke-tl-steel/50" />
              <circle cx={x(hp.rpm)} cy={yT(hp.torqueNm)} r={3.5} className="fill-tl-bg stroke-tl-cyan" strokeWidth={2} />
              <circle cx={x(hp.rpm)} cy={yP(hp.powerKw)} r={3.5} className="fill-tl-bg stroke-tl-amber" strokeWidth={2} />
            </g>
          )}

          <rect
            x={PAD.left}
            y={PAD.top}
            width={iw}
            height={ih}
            fill="transparent"
            onPointerMove={onMove}
            onPointerLeave={() => setHover(null)}
          />
        </svg>
      </div>
      <div className="mt-1 flex justify-between text-[10px] font-semibold uppercase tracking-[0.16em] text-tl-dim">
        <span><T>Torque · {tUnit}</T></span>
        <span>{tr('Engine speed · rpm')}</span>
        <span><T>Power · {pUnit}</T></span>
      </div>
    </div>
  );
}
