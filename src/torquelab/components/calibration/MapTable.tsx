'use client';

import { useCallback, useEffect, useId, useMemo, useRef } from 'react';
import { useT } from '@/i18n/client';
import { gridOf, inRange, normaliseRange, rowAxis, type AnyMap, type CellRange } from '@/torquelab/engine/calibration';
import { heatCss } from '@/torquelab/lib/heat';
import { fmt } from '@/torquelab/lib/format';
import { cn } from '@/torquelab/lib/cn';

export interface Cursor {
  col: number;
  row: number;
}

interface MapTableProps {
  map: AnyMap;
  reference: AnyMap;
  decimals: number;
  selection: CellRange;
  cursor: Cursor;
  onSelect: (selection: CellRange, cursor: Cursor) => void;
  /** Cells flagged by calibration checks, as "col,row" */
  flagged: Set<string>;
  /** usage[row][col]: cell read by the current comparison test */
  usage?: boolean[][];
  showUsage: boolean;
  /** +1 / −1 key step on the selection */
  onStep: (direction: 1 | -1) => void;
  onUndo: () => void;
  onRedo: () => void;
  /** A printable key was typed: start a value entry with it (Advanced) */
  onTypeStart?: (char: string) => void;
}

/**
 * The primary calibration editing surface: a 2D table of the map with
 * stock-relative highlighting, mouse and keyboard selection.
 */
export function MapTable(p: MapTableProps) {
  const t = useT();
  const { map, reference, decimals, selection, cursor, onSelect } = p;
  const grid = gridOf(map);
  const ref = gridOf(reference);
  const xs = map.x.values;
  const ys = rowAxis(map);
  const is2D = map.kind === '2d';
  const tableRef = useRef<HTMLDivElement>(null);
  const uid = useId();
  const cellId = (col: number, row: number) => `${uid}-cell-${col}-${row}`;
  const dragging = useRef<Cursor | null>(null);

  // Colour scale spans both stock and current values, so edits stay comparable.
  const [lo, hi] = useMemo(() => {
    const all = [...grid.flat(), ...ref.flat()];
    return [Math.min(...all), Math.max(...all)];
  }, [grid, ref]);
  const norm = (v: number) => (hi > lo ? (v - lo) / (hi - lo) : 0.5);

  const select = useCallback(
    (anchor: Cursor, to: Cursor) => onSelect(normaliseRange(map, { x0: anchor.col, x1: to.col, y0: anchor.row, y1: to.row }), to),
    [map, onSelect],
  );

  useEffect(() => {
    const up = () => (dragging.current = null);
    window.addEventListener('pointerup', up);
    return () => window.removeEventListener('pointerup', up);
  }, []);

  const anchorOf = (): Cursor => {
    // the corner of the selection opposite the cursor
    const col = cursor.col === selection.x0 ? selection.x1 : selection.x0;
    const row = cursor.row === selection.y0 ? selection.y1 : selection.y0;
    return { col, row };
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    const mod = e.metaKey || e.ctrlKey;
    if (mod && e.key.toLowerCase() === 'z') {
      e.preventDefault();
      if (e.shiftKey) p.onRedo();
      else p.onUndo();
      return;
    }
    if (mod && e.key.toLowerCase() === 'y') {
      e.preventDefault();
      p.onRedo();
      return;
    }
    if (mod && e.key.toLowerCase() === 'a') {
      e.preventDefault();
      onSelect({ x0: 0, x1: xs.length - 1, y0: 0, y1: ys.length - 1 }, cursor);
      return;
    }
    const moves: Record<string, [number, number]> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
    if (moves[e.key]) {
      e.preventDefault();
      const [dx, dy] = moves[e.key];
      const next = {
        col: Math.min(xs.length - 1, Math.max(0, cursor.col + dx)),
        row: Math.min(ys.length - 1, Math.max(0, cursor.row + dy)),
      };
      if (e.shiftKey) select(anchorOf(), next);
      else select(next, next);
      return;
    }
    if (e.key === '+' || e.key === '=' || e.key === 'PageUp') {
      e.preventDefault();
      p.onStep(1);
      return;
    }
    if (e.key === '-' || e.key === '_' || e.key === 'PageDown') {
      e.preventDefault();
      p.onStep(-1);
      return;
    }
    if (p.onTypeStart && !mod && /^[0-9.]$/.test(e.key)) {
      e.preventDefault();
      p.onTypeStart(e.key);
    }
  };

  // Keep the cursor cell in view while moving with the keyboard.
  // Only while the table has focus — never move the page on load or on clicks elsewhere.
  useEffect(() => {
    const root = tableRef.current;
    if (!root || !root.contains(document.activeElement)) return;
    const el = root.querySelector<HTMLElement>(`[data-cell="${cursor.col},${cursor.row}"]`);
    if (!el) return;
    // Scroll the table's own box, not the page.
    const head = 32;
    const left = 64;
    if (el.offsetTop - head < root.scrollTop) root.scrollTop = el.offsetTop - head;
    else if (el.offsetTop + el.offsetHeight > root.scrollTop + root.clientHeight) root.scrollTop = el.offsetTop + el.offsetHeight - root.clientHeight;
    if (el.offsetLeft - left < root.scrollLeft) root.scrollLeft = el.offsetLeft - left;
    else if (el.offsetLeft + el.offsetWidth > root.scrollLeft + root.clientWidth) root.scrollLeft = el.offsetLeft + el.offsetWidth - root.clientWidth;
  }, [cursor.col, cursor.row]);

  const sel = selection;

  return (
    <div
      ref={tableRef}
      tabIndex={0}
      role="grid"
      aria-label={t(`${map.label} table`)}
      aria-rowcount={ys.length + 1}
      aria-colcount={xs.length + 1}
      aria-activedescendant={cellId(cursor.col, cursor.row)}
      onKeyDown={onKeyDown}
      className="relative max-h-[460px] overflow-auto border border-tl-line bg-tl-bg outline-none focus-visible:border-tl-cyan"
    >
      <table role="presentation" className="border-separate border-spacing-0 text-[12px]">
        <thead role="rowgroup">
          <tr role="row">
            <th role="columnheader" className="sticky left-0 top-0 z-30 h-8 min-w-[64px] border-b border-r border-tl-line bg-tl-raised px-2 text-left align-bottom">
              <div className="tl-num text-[9.5px] font-semibold uppercase leading-tight tracking-[0.08em] text-tl-dim">
                {t(is2D ? `${(map as { y: { unit: string } }).y.unit} ↓` : map.unit)}
                <br />
                {map.x.unit} →
              </div>
            </th>
            {xs.map((x, i) => (
              <th
                key={i}
                role="columnheader"
                scope="col"
                className={cn(
                  'tl-num sticky top-0 z-20 h-8 min-w-[50px] border-b border-tl-line bg-tl-raised px-1 text-center font-semibold',
                  i >= sel.x0 && i <= sel.x1 ? 'text-tl-cyan' : 'text-tl-steel',
                )}
              >
                {fmt(x)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody role="rowgroup">
          {grid.map((row, j) => (
            <tr key={j} role="row">
              <th
                role="rowheader"
                scope="row"
                className={cn(
                  'tl-num sticky left-0 z-10 border-r border-tl-line bg-tl-raised px-2 text-right font-semibold',
                  j >= sel.y0 && j <= sel.y1 ? 'text-tl-cyan' : 'text-tl-steel',
                )}
              >
                {is2D ? fmt(ys[j], ys[j] % 1 ? 1 : 0) : <span className="text-tl-dim">{map.unit}</span>}
              </th>
              {row.map((v, i) => {
                const stockV = ref[j]?.[i] ?? v;
                const changed = Math.abs(v - stockV) > 10 ** -(decimals + 1);
                const selected = inRange(sel, i, j);
                const isCursor = cursor.col === i && cursor.row === j;
                const flag = p.flagged.has(`${i},${j}`);
                const used = p.showUsage && p.usage?.[j]?.[i];
                return (
                  <td
                    key={i}
                    id={cellId(i, j)}
                    data-cell={`${i},${j}`}
                    role="gridcell"
                    aria-selected={selected}
                    title={`${fmt(xs[i])} ${map.x.unit}${is2D ? ` · ${fmt(ys[j], 1)} ${(map as { y: { unit: string } }).y.unit}` : ''}\n${fmt(v, decimals)} ${map.unit}${changed ? ` ${t(`(stock ${fmt(stockV, decimals)})`)}` : ''}${flag ? `\n${t('⚠ flagged by a calibration check')}` : ''}${used ? `\n${t('● read by the comparison test')}` : ''}`}
                    onPointerDown={(e) => {
                      e.preventDefault();
                      tableRef.current?.focus({ preventScroll: true });
                      const here = { col: i, row: j };
                      if (e.shiftKey) select(anchorOf(), here);
                      else {
                        dragging.current = here;
                        select(here, here);
                      }
                    }}
                    onPointerEnter={() => dragging.current && select(dragging.current, { col: i, row: j })}
                    style={{ backgroundColor: heatCss(norm(v), selected ? 0.62 : 0.4) }}
                    className={cn(
                      'tl-num relative h-7 cursor-cell select-none border-b border-r border-tl-bg/70 px-1.5 text-center font-medium tabular-nums',
                      changed ? 'text-tl-cyan' : 'text-tl-fg/90',
                      selected && 'shadow-[inset_0_0_0_1px_rgba(46,230,255,0.55)]',
                      isCursor && 'shadow-[inset_0_0_0_2px_#2ee6ff]',
                    )}
                  >
                    {fmt(v, decimals)}
                    {changed && <span className="absolute right-0.5 top-0.5 h-1 w-1 bg-tl-cyan" aria-hidden />}
                    {flag && (
                      <span
                        className="absolute bottom-0 left-0 h-0 w-0 border-b-[6px] border-r-[6px] border-b-tl-amber border-r-transparent"
                        aria-hidden
                      />
                    )}
                    {used && <span className="absolute bottom-0.5 right-0.5 h-1 w-1 rounded-full bg-tl-fg/80" aria-hidden />}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
