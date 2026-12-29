'use client';

import { useState } from 'react';
import { T, useT } from '@/i18n/client';
import { gridOf, rowAxis, type AnyMap, type CellRange } from '@/torquelab/engine/calibration';
import { useElementWidth } from '@/torquelab/hooks/useElementWidth';
import { fmt } from '@/torquelab/lib/format';
import { cn } from '@/torquelab/lib/cn';
import type { Cursor } from './MapTable';

const H = 210;
const PAD = { top: 14, right: 14, bottom: 30, left: 48 };

/**
 * A 2D cut through the map at the cursor: values along engine speed (or along
 * the map's second axis), current against stock.
 */
export function MapSliceChart({ map, reference, cursor, selection, decimals }: { map: AnyMap; reference: AnyMap; cursor: Cursor; selection: CellRange; decimals: number }) {
  const tr = useT();
  const [wrapRef, width] = useElementWidth<HTMLDivElement>(480);
  const [along, setAlong] = useState<'x' | 'y'>('x');
  const is2D = map.kind === '2d';
  const dir = is2D ? along : 'x';
  const g = gridOf(map);
  const r = gridOf(reference);
  const xsAll = map.x.values;
  const ysAll = rowAxis(map);

  const axis = dir === 'x' ? xsAll : ysAll;
  const cur = dir === 'x' ? g[cursor.row] : g.map((row) => row[cursor.col]);
  const stock = dir === 'x' ? r[cursor.row] ?? cur : r.map((row) => row[cursor.col]);
  const selLo = dir === 'x' ? selection.x0 : selection.y0;
  const selHi = dir === 'x' ? selection.x1 : selection.y1;
  const axisUnit = dir === 'x' ? map.x.unit : (map as { y: { unit: string } }).y?.unit ?? '';
  const fixedLabel = is2D
    ? dir === 'x'
      ? `at ${fmt(ysAll[cursor.row], 1)} ${(map as { y: { unit: string } }).y.unit}`
      : `at ${fmt(xsAll[cursor.col])} ${map.x.unit}`
    : '';

  const vals = [...cur, ...stock];
  let lo = Math.min(...vals);
  let hi = Math.max(...vals);
  if (hi - lo < 1e-6) {
    lo -= 1;
    hi += 1;
  }
  const padV = (hi - lo) * 0.12;
  lo -= padV;
  hi += padV;
  const w = Math.max(width, 260);
  const iw = w - PAD.left - PAD.right;
  const ih = H - PAD.top - PAD.bottom;
  const a0 = axis[0];
  const a1 = axis[axis.length - 1] === a0 ? a0 + 1 : axis[axis.length - 1];
  const X = (v: number) => PAD.left + ((v - a0) / (a1 - a0)) * iw;
  const Y = (v: number) => PAD.top + ih - ((v - lo) / (hi - lo)) * ih;
  const path = (vs: number[]) => vs.map((v, i) => `${i ? 'L' : 'M'}${X(axis[i]).toFixed(1)},${Y(v).toFixed(1)}`).join('');
  const yTicks = Array.from({ length: 5 }, (_, i) => lo + ((hi - lo) * i) / 4);
  const changed = cur.some((v, i) => Math.abs(v - stock[i]) > 10 ** -(decimals + 1));

  return (
    <div ref={wrapRef} className="min-w-0">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-[11px]">
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1.5 text-tl-cyan">
            <span className="h-0.5 w-4 bg-tl-cyan" /> {tr(changed ? 'Modified' : 'Current')}
          </span>
          <span className="flex items-center gap-1.5 text-tl-steel">
            <span className="h-0 w-4 border-t border-dashed border-tl-steel" /> {tr('Stock')}
          </span>
          <span className="tl-num text-tl-dim">{tr(fixedLabel)}</span>
        </div>
        {is2D && (
          <div className="flex border border-tl-line2" role="tablist" aria-label={tr('Slice direction')}>
            {(['x', 'y'] as const).map((d) => (
              <button
                key={d}
                type="button"
                role="tab"
                aria-selected={along === d}
                onClick={() => setAlong(d)}
                className={cn('px-2 py-1 font-semibold uppercase tracking-[0.08em]', along === d ? 'bg-tl-cyan/15 text-tl-cyan' : 'text-tl-dim hover:text-tl-fg')}
              >
                <T>Along {d === 'x' ? map.x.label.toLowerCase() : (map as { y: { label: string } }).y.label.toLowerCase()}</T>
              </button>
            ))}
          </div>
        )}
      </div>
      <svg width={w} height={H} className="block" role="img" aria-label={tr(`${map.label} slice`)}>
        {selHi >= selLo && (
          <rect
            x={X(axis[selLo]) - (selLo === selHi ? 4 : 0)}
            y={PAD.top}
            width={Math.max(8, X(axis[selHi]) - X(axis[selLo]))}
            height={ih}
            className="fill-tl-cyan/[0.07]"
          />
        )}
        {yTicks.map((t, i) => (
          <g key={i}>
            <line x1={PAD.left} x2={w - PAD.right} y1={Y(t)} y2={Y(t)} className="stroke-tl-line" strokeWidth={1} />
            <text x={PAD.left - 6} y={Y(t) + 3.5} textAnchor="end" className="tl-num fill-tl-dim text-[10px]">
              {fmt(t, decimals > 0 ? Math.min(2, decimals) : 0)}
            </text>
          </g>
        ))}
        {axis.map((v, i) =>
          i % Math.max(1, Math.ceil(axis.length / Math.max(4, Math.floor(iw / 56)))) === 0 ? (
            <text key={i} x={X(v)} y={H - 10} textAnchor="middle" className="tl-num fill-tl-dim text-[10px]">
              {fmt(v, v % 1 ? 1 : 0)}
            </text>
          ) : null,
        )}
        <text x={w - PAD.right} y={H - 10} textAnchor="end" className="fill-tl-dim text-[9.5px] uppercase">
          {axisUnit}
        </text>
        <path d={path(stock)} fill="none" className="stroke-tl-steel" strokeWidth={1.25} strokeDasharray="4 3" />
        <path d={path(cur)} fill="none" className="stroke-tl-cyan" strokeWidth={2} />
        {cur.map((v, i) => (
          <circle key={i} cx={X(axis[i])} cy={Y(v)} r={i >= selLo && i <= selHi ? 3 : 1.8} className={i >= selLo && i <= selHi ? 'fill-tl-cyan' : 'fill-tl-cyan/60'} />
        ))}
      </svg>
    </div>
  );
}
