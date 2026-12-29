'use client';

import { useState } from 'react';
import { useT } from '@/i18n/client';
import type { Calibration, OperatingMode } from '@/torquelab/types';
import { lookup2D, lookupCells2D } from '@/torquelab/engine/calibration';
import { fmt } from '@/torquelab/lib/format';
import { cn } from '@/torquelab/lib/cn';
import { Slider, Stat } from './common';

export function MapLookupFigure({ calibration, mode }: { calibration: Calibration; mode: OperatingMode }) {
  const t = useT();
  const map = calibration.maps.injectionQuantity;
  const xs = map.x.values;
  const ys = map.y.values;
  const [rpm, setRpm] = useState(Math.round((xs[0] + xs[xs.length - 1]) / 2 / 10) * 10 + 120);
  const [pedal, setPedal] = useState(65);
  const cells = lookupCells2D(map, rpm, pedal);
  const weight = new Map(cells.map((c) => [`${c.col},${c.row}`, c.weight]));
  const value = lookup2D(map, rpm, pedal);
  const rows = [...ys.keys()].reverse();

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Slider label="Engine speed" value={rpm} min={xs[0]} max={xs[xs.length - 1]} step={10} unit="rpm" onChange={setRpm} />
        <Slider label="Pedal" value={pedal} min={0} max={100} step={1} unit="%" onChange={setPedal} />
      </div>

      <div className="overflow-x-auto border border-tl-line">
        <table className="tl-num w-full border-collapse text-[10.5px]">
          <thead>
            <tr>
              <th className="sticky left-0 bg-tl-panel px-1.5 py-1 text-left font-semibold text-tl-dim">%\rpm</th>
              {xs.map((x) => (
                <th key={x} className="px-1 py-1 text-right font-semibold text-tl-dim">
                  {x}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((j) => (
              <tr key={j} className="border-t border-tl-line">
                <th className="sticky left-0 bg-tl-panel px-1.5 py-0.5 text-left font-semibold text-tl-dim">{ys[j]}</th>
                {xs.map((_, i) => {
                  const w = weight.get(`${i},${j}`);
                  return (
                    <td
                      key={i}
                      className={cn('px-1 py-0.5 text-right', w ? 'text-tl-bg font-semibold' : 'text-tl-muted')}
                      style={w ? { background: `rgba(46,230,255,${0.3 + 0.7 * w})` } : undefined}
                      title={t(w ? `Weight ${fmt(w * 100, 0)}%` : undefined)}
                    >
                      {fmt(map.values[j][i], 1)}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="text-[11px] text-tl-dim">{t('Injection quantity map (mg per stroke) from the active calibration. Highlighted cells are the ones being read; brighter = more weight.')}</p>

      <div className="grid gap-2 sm:grid-cols-[180px_minmax(0,1fr)]">
        <Stat label="ECU reads" value={fmt(value, 2)} unit="mg" tone="cyan" />
        <div className="border border-tl-line bg-tl-bg/40 px-2.5 py-2 text-[12px] text-tl-muted">
          {cells.map((c, k) => (
            <span key={k} className="tl-num mr-3 inline-block">
              {fmt(c.weight * 100, 0)}% × {fmt(map.values[c.row][c.col], 1)}
            </span>
          ))}
          {mode === 'advanced' && (
            <div className="tl-num mt-1 text-[11px] text-tl-dim">
              = {cells.map((c) => fmt(c.weight * map.values[c.row][c.col], 2)).join(' + ')} = {fmt(value, 2)} mg
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
