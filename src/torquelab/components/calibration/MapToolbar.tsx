'use client';

import { forwardRef, useImperativeHandle, useRef, useState } from 'react';
import { Redo2, RotateCcw, Undo2, Waves, Grid3x3, MousePointerSquareDashed } from 'lucide-react';
import { useT } from '@/i18n/client';
import { rangeSize, rowAxis, type AnyMap, type CellRange } from '@/torquelab/engine/calibration';
import type { MapInfo } from '@/torquelab/data/calibration/maps';
import { fmt } from '@/torquelab/lib/format';
import { cn } from '@/torquelab/lib/cn';

export interface MapToolbarHandle {
  /** Focus the value box, pre-filled with a typed character */
  startEntry: (char: string) => void;
}

interface MapToolbarProps {
  map: AnyMap;
  info: MapInfo;
  selection: CellRange;
  advanced: boolean;
  canUndo: boolean;
  canRedo: boolean;
  onStep: (kind: 'pct' | 'abs', amount: number) => void;
  onSet: (value: number) => void;
  onFill: () => void;
  onSmooth: () => void;
  onReset: () => void;
  onSelectAll: () => void;
  onUndo: () => void;
  onRedo: () => void;
  /** Return keyboard focus to the table */
  onDone: () => void;
}

const btn =
  'inline-flex h-8 items-center justify-center gap-1.5 border border-tl-line2 px-2.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-tl-fg transition-colors hover:border-tl-steel hover:bg-tl-hover disabled:pointer-events-none disabled:opacity-35';

export const MapToolbar = forwardRef<MapToolbarHandle, MapToolbarProps>(function MapToolbar(p, ref) {
  const t = useT();
  const { map, info, selection: s } = p;
  const [entry, setEntry] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useImperativeHandle(ref, () => ({
    startEntry: (char) => {
      setEntry(char);
      requestAnimationFrame(() => {
        const el = inputRef.current;
        el?.focus();
        el?.setSelectionRange(char.length, char.length);
      });
    },
  }));

  const xs = map.x.values;
  const ys = rowAxis(map);
  const n = rangeSize(s);
  const xSpan = s.x0 === s.x1 ? fmt(xs[s.x0]) : `${fmt(xs[s.x0])}–${fmt(xs[s.x1])}`;
  const ySpan = map.kind === '2d' ? (s.y0 === s.y1 ? fmt(ys[s.y0], 1) : `${fmt(ys[s.y0], 1)}–${fmt(ys[s.y1], 1)}`) : null;
  const single = n === 1;
  const fillable = s.x1 > s.x0 || s.y1 > s.y0;

  const apply = () => {
    const v = parseFloat(entry);
    if (Number.isFinite(v)) p.onSet(v);
    setEntry('');
    p.onDone();
  };

  const stepLabel = (v: number) => (info.steps.kind === 'pct' ? `${v > 0 ? '+' : '−'}${Math.abs(v)}%` : `${v > 0 ? '+' : '−'}${fmt(Math.abs(v), Math.abs(v) < 0.1 ? 2 : Math.abs(v) < 1 ? 2 : 0)}`);

  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2.5">
      <div className="min-w-0 text-[11px] leading-tight">
        <div className="font-semibold uppercase tracking-[0.12em] text-tl-steel">
          {t(single ? 'Cell' : `${n} cells`)}
          {!single && <span className="tl-num ml-1.5 text-tl-dim">{s.x1 - s.x0 + 1}×{s.y1 - s.y0 + 1}</span>}
        </div>
        <div className="tl-num mt-0.5 text-tl-muted">
          {t(xSpan)} {map.x.unit}
          {t(ySpan && ` · ${ySpan} ${(map as { y: { unit: string } }).y.unit}`)}
        </div>
      </div>

      <div className="flex items-center gap-1" role="group" aria-label={t('Adjust selection')}>
        {info.steps.values.map((v) => (
          <button
            key={v}
            type="button"
            className={cn(btn, 'tl-num min-w-[48px] px-2', v > 0 ? 'text-tl-cyan' : 'text-tl-steel')}
            onClick={() => p.onStep(info.steps.kind, v)}
            title={t(info.steps.kind === 'pct' ? `Scale selection by ${v}%` : `Add ${v} ${map.unit} to selection`)}
          >
            {t(stepLabel(v))}
          </button>
        ))}
      </div>

      {p.advanced && (
        <form
          className="flex items-center"
          onSubmit={(e) => {
            e.preventDefault();
            apply();
          }}
        >
          <input
            ref={inputRef}
            value={entry}
            onChange={(e) => setEntry(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Escape') {
                setEntry('');
                p.onDone();
              }
            }}
            inputMode="decimal"
            placeholder={t('Value')}
            aria-label={t(`Set selected cells (${map.unit})`)}
            className="tl-num h-8 w-20 border border-r-0 border-tl-line2 bg-tl-bg px-2 text-sm text-tl-fg outline-none placeholder:text-tl-dim focus:border-tl-cyan/60"
          />
          <button type="submit" className={btn} disabled={!entry}>
            {t('Set')}
          </button>
        </form>
      )}

      <div className="flex items-center gap-1">
        {p.advanced && (
          <>
            <button type="button" className={btn} onClick={p.onFill} disabled={!fillable} title={t('Fill the selection by bilinear interpolation between its corner cells')}>
              <Grid3x3 size={13} /> {t('Fill')}
            </button>
            <button type="button" className={btn} onClick={p.onSmooth} disabled={single} title={t("Smooth the selection without changing the map's overall shape")}>
              <Waves size={13} /> {t('Smooth')}
            </button>
          </>
        )}
        <button type="button" className={btn} onClick={p.onReset} title={t('Restore the selection to stock')}>
          <RotateCcw size={13} /> {t('Stock')}
        </button>
        <button type="button" className={cn(btn, 'px-2')} onClick={p.onSelectAll} title={t('Select the whole map (Ctrl/⌘ A)')} aria-label={t('Select all cells')}>
          <MousePointerSquareDashed size={14} />
        </button>
      </div>

      <div className="ml-auto flex items-center gap-1">
        <button type="button" className={cn(btn, 'px-2')} onClick={p.onUndo} disabled={!p.canUndo} title={t('Undo (Ctrl/⌘ Z)')} aria-label={t('Undo')}>
          <Undo2 size={14} />
        </button>
        <button type="button" className={cn(btn, 'px-2')} onClick={p.onRedo} disabled={!p.canRedo} title={t('Redo (Ctrl/⌘ Shift Z)')} aria-label={t('Redo')}>
          <Redo2 size={14} />
        </button>
      </div>
    </div>
  );
});
