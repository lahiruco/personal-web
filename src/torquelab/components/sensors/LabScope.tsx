'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { range } from '@/torquelab/engine/sensors';
import type { CrankClock } from '@/torquelab/hooks/useCrankClock';
import { useElementWidth } from '@/torquelab/hooks/useElementWidth';
import { S } from '@/torquelab/data/sensors/strings';
import { fmt } from '@/torquelab/lib/format';
import { cn } from '@/torquelab/lib/cn';
import { chip } from './controls';
import type { Recorder } from './recorder';

export interface ScopeLane {
  id: string;
  label: string;
  unit?: 'V' | 'A';
  /** One period of the signal, evenly spaced */
  table: ArrayLike<number>;
  /** The same signal without the fault */
  ghost?: ArrayLike<number>;
  /** Names of the recorded signals, for slow signals shown as a history */
  rec?: string;
  ghostRec?: string;
  /** Largest value to leave room for, so the scale doesn't jump while a control moves */
  full?: number;
  /** The sensor on the bench; other lanes are for comparison and drawn dimmer */
  live: boolean;
}

const DIVS = 10;
const LANE_DIVS = 4;
const VOLTS = [0.05, 0.1, 0.2, 0.5, 1, 2, 5, 10, 20, 50];
const TIMES = [0.5, 1, 2, 5, 10, 20, 50, 100, 200, 500, 1000]; // ms
const mod = (n: number, m: number) => ((n % m) + m) % m;
const timeText = (ms: number) => (ms >= 1000 ? `${ms / 1000} s` : `${ms} ms`);

const pick = (list: number[], need: number) => list.find((v) => v >= need) ?? list[list.length - 1];

/** Volts per division and where 0 V sits, for one lane. */
function vertical(lane: ScopeLane, manual: number | null) {
  let { min, max } = range(lane.table);
  max = Math.max(max, lane.full ?? 0);
  if (lane.ghost) {
    const g = range(lane.ghost);
    min = Math.min(min, g.min);
    max = Math.max(max, g.max);
  }
  const bipolar = min < -0.05;
  const need = bipolar ? Math.max(-min, max) / 1.8 : Math.max(max, 0.1) / 3.2;
  return { perDiv: manual ?? pick(VOLTS, need), zero: bipolar ? 0.5 : 0.88 };
}

type Trigger = 'roll' | 'gap';
interface Snapshot {
  lanes: ScopeLane[];
  periodS: number;
  deg: number;
  recorder?: Recorder;
}
interface Props {
  lanes: ScopeLane[];
  /** Real length of one period, s. 0 when nothing repeats. */
  periodS: number;
  clock: CrankClock;
  advanced: boolean;
  actions?: React.ReactNode;
  /** Periods across the screen on the automatic time base */
  periods?: number;
  /** Optional trigger: its name, and where in the period it sits (0–1) */
  trigger?: { label: string; turn: number };
  /** Set for slow signals: the screen shows their recent history instead of a period */
  recorder?: Recorder;
}

/** Oscilloscope. Time on screen is real engine time, not slowed time. */
export function LabScope({ lanes, periodS, clock, advanced, actions, periods = 1, trigger: trig, recorder }: Props) {
  const [wrap, width] = useElementWidth<HTMLDivElement>(560);
  const canvas = useRef<HTMLCanvasElement>(null);
  const readout = useRef<HTMLSpanElement>(null);
  const [voltsDiv, setVolts] = useState<number | null>(null);
  const [timeDiv, setTime] = useState<number | null>(null);
  const [trigger, setTrigger] = useState<Trigger>('roll');
  const [frozen, setFrozen] = useState<Snapshot | null>(null);
  const [cursor, setCursor] = useState<number | null>(null);

  const shown = frozen ?? { lanes, periodS, deg: 0, recorder };
  const manualV = advanced ? voltsDiv : null;
  const ms = (advanced ? timeDiv : null) ?? (shown.recorder ? 1000 : shown.periodS > 0 ? pick(TIMES, (periods * shown.periodS * 1000) / DIVS) : 5);
  const mode: Trigger = advanced && trig ? trigger : 'roll';
  const trigTurn = trig?.turn ?? 0;
  const laneH = shown.lanes.length > 1 ? 88 : 176;
  const height = shown.lanes.length * laneH;
  const scales = useMemo(() => shown.lanes.map((l) => vertical(l, manualV)), [shown.lanes, manualV]);

  useEffect(() => {
    const el = canvas.current;
    const ctx = el?.getContext('2d');
    if (!el || !ctx) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    el.width = Math.round(width * dpr);
    el.height = Math.round(height * dpr);
    const css = getComputedStyle(el);
    const col = (n: string) => css.getPropertyValue(`--sl-${n}`).trim();
    const c = { signal: col('signal'), line: col('line'), line2: col('line2'), dim: col('dim'), fg: col('fg'), ghost: col('ground') };
    // Share of a period per pixel
    const perPx = shown.periodS > 0 ? (ms * DIVS) / 1000 / shown.periodS / width : 0;
    const secPerPx = (ms * DIVS) / 1000 / width;
    const history = shown.recorder;
    let lastText = 0;

    return clock.onFrame((clockDeg, now) => {
      const turn = (frozen ? frozen.deg : clockDeg) / 360;
      // Position in the period at the left edge: rolling keeps "now" on the right.
      const left = mode === 'roll' ? turn - width * perPx : trigTurn - (width / DIVS) * perPx;
      const valueAt = (t: ArrayLike<number>, x: number) => t[Math.min(t.length - 1, Math.floor(mod(left + x * perPx, 1) * t.length))];
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      shown.lanes.forEach((lane, li) => {
        const top = li * laneH;
        const { perDiv, zero } = scales[li];
        const pxPerV = laneH / LANE_DIVS / perDiv;
        const y = (v: number) => Math.min(top + laneH - 1, Math.max(top + 1, top + laneH * zero - v * pxPerV));
        ctx.lineWidth = 1;
        ctx.strokeStyle = c.line;
        ctx.beginPath();
        for (let i = 1; i < DIVS; i++) {
          const x = Math.round((i / DIVS) * width) + 0.5;
          ctx.moveTo(x, top);
          ctx.lineTo(x, top + laneH);
        }
        for (let v = Math.ceil(-(1 - zero) * LANE_DIVS); v <= zero * LANE_DIVS; v++) {
          const yy = Math.round(top + laneH * zero - (v * laneH) / LANE_DIVS) + 0.5;
          ctx.moveTo(0, yy);
          ctx.lineTo(width, yy);
        }
        ctx.stroke();
        ctx.strokeStyle = c.line2;
        ctx.beginPath();
        ctx.moveTo(0, Math.round(y(0)) + 0.5);
        ctx.lineTo(width, Math.round(y(0)) + 0.5);
        if (li) {
          ctx.moveTo(0, top + 0.5);
          ctx.lineTo(width, top + 0.5);
        }
        ctx.stroke();

        const trace = (t: ArrayLike<number>, rec?: string) => {
          ctx.beginPath();
          const px = 1 / dpr;
          if (history && rec) {
            for (let x = 0; x <= width; x++) ctx.lineTo(x, y(history.at(rec, (width - x) * secPerPx)));
            ctx.stroke();
            return;
          }
          const n = t.length;
          const span = Math.max(1, Math.ceil(perPx * px * n));
          for (let x = 0; x <= width; x += px) {
            const i = Math.min(n - 1, Math.floor(mod(left + x * perPx, 1) * n));
            // Draw the full range inside each pixel, so no spike is skipped.
            let lo = t[i];
            let hi = t[i];
            let hiLast = true;
            for (let k = 1; k < span; k++) {
              const v = t[(i + k) % n];
              if (v < lo) {
                lo = v;
                hiLast = false;
              }
              if (v > hi) {
                hi = v;
                hiLast = true;
              }
            }
            // Join the two extremes in the order they happened.
            ctx.lineTo(x, y(hiLast ? lo : hi));
            if (hi !== lo) ctx.lineTo(x, y(hiLast ? hi : lo));
          }
          ctx.stroke();
        };
        if (lane.ghost) {
          ctx.strokeStyle = c.ghost;
          ctx.globalAlpha = 0.55;
          ctx.setLineDash([3, 3]);
          trace(lane.ghost, lane.ghostRec);
          ctx.setLineDash([]);
          ctx.globalAlpha = 1;
        }
        ctx.strokeStyle = c.signal;
        ctx.globalAlpha = lane.live ? 1 : 0.5;
        ctx.lineWidth = lane.live ? 1.8 : 1.3;
        trace(lane.table, lane.rec);
        ctx.globalAlpha = 1;
      });

      if (mode === 'gap' && perPx > 0) {
        const x = mod(turn - left, 1) / perPx;
        if (x < width) {
          ctx.strokeStyle = c.dim;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(x, 0);
          ctx.lineTo(x, height);
          ctx.stroke();
        }
      }
      if (cursor !== null) {
        const x = cursor * width;
        ctx.strokeStyle = c.fg;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
        if (readout.current && (now - lastText > 100 || now < lastText)) {
          lastText = now;
          const t = (mode === 'roll' ? cursor - 1 : cursor - 1 / DIVS) * ms * DIVS;
          const live = shown.lanes.find((l) => l.live) ?? shown.lanes[0];
          const v = history && live.rec ? history.at(live.rec, (width - x) * secPerPx) : valueAt(live.table, x);
          readout.current.textContent = `${ms >= 1000 ? `${fmt(t / 1000, 1)} s` : `${fmt(t, 2)} ms`} · ${fmt(v, 2)} ${live.unit ?? 'V'}`;
        }
      }
    });
    // `shown` is rebuilt every render; its parts are the real dependencies.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [clock, shown.lanes, shown.periodS, shown.recorder, frozen, width, height, laneH, scales, ms, mode, trigTurn, cursor]);

  const move = (e: React.PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    setCursor(Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)));
  };
  const select = 'h-11 border border-tl-line2 bg-tl-bg px-2 text-[12px] text-tl-fg sm:h-8';

  return (
    <section className="h-full border border-tl-line bg-tl-panel">
      <header className="flex flex-wrap items-center justify-between gap-2 border-b border-tl-line px-3 py-2">
        <h2 className="flex items-center gap-2.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-tl-steel">
          <span className="tl-num text-tl-cyan">SCP</span>
          {S.scope.title}
        </h2>
        <div className="flex flex-wrap gap-1.5">
          {actions}
        <button type="button" aria-pressed={!!frozen} className={chip(!!frozen)} onClick={() => setFrozen(frozen ? null : { lanes, periodS, deg: clock.deg.current, recorder: recorder?.clone() })}>
          {frozen ? S.scope.live : S.scope.freeze}
        </button>
        <button type="button" aria-pressed={cursor !== null} className={chip(cursor !== null)} onClick={() => setCursor(cursor === null ? 0.5 : null)}>
          {S.scope.cursor}
        </button>
        </div>
      </header>
      <div className="p-3">
        {advanced && (
          <div className="flex flex-wrap items-center gap-2 pb-3">
            <label className="flex items-center gap-1.5 text-[11px] text-tl-muted">
              {S.scope.volts}
              <select className={select} value={voltsDiv ?? ''} onChange={(e) => setVolts(e.target.value ? Number(e.target.value) : null)}>
                <option value="">{S.scope.auto}</option>
                {VOLTS.map((v) => <option key={v} value={v}>{v}</option>)}
              </select>
            </label>
            <label className="flex items-center gap-1.5 text-[11px] text-tl-muted">
              {S.scope.time}
              <select className={select} value={timeDiv ?? ''} onChange={(e) => setTime(e.target.value ? Number(e.target.value) : null)}>
                <option value="">{S.scope.auto}</option>
                {TIMES.map((v) => <option key={v} value={v}>{timeText(v)}</option>)}
              </select>
            </label>
            {trig && <label className="flex items-center gap-1.5 text-[11px] text-tl-muted">
              {S.scope.trigger}
              <select className={select} value={trigger} onChange={(e) => setTrigger(e.target.value as Trigger)}>
                <option value="roll">{S.scope.roll}</option>
                <option value="gap">{trig.label}</option>
              </select>
            </label>}
          </div>
        )}

      <div ref={wrap} className="w-full min-w-0 overflow-hidden border border-tl-line bg-tl-bg">
        <div className={cn('relative', cursor !== null && 'cursor-ew-resize touch-pan-y')} style={{ height }} onPointerDown={cursor !== null ? move : undefined} onPointerMove={(e) => cursor !== null && e.buttons === 1 && move(e)}>
          <canvas ref={canvas} role="img" aria-label={S.scope.aria} className="absolute inset-0 h-full w-full" />
          {shown.lanes.map((l, i) => (
            <div key={l.id} className="pointer-events-none absolute inset-x-2 flex justify-between text-[11px]" style={{ top: i * laneH + 5 }}>
              <span className={cn('bg-tl-bg/80 px-1', l.live ? 'text-tl-cyan' : 'text-tl-muted')}>{l.label}</span>
              <span className="tl-num bg-tl-bg/80 px-1 text-tl-muted">{scales[i].perDiv} {l.unit ?? 'V'}/div</span>
            </div>
          ))}
        </div>
      </div>
      <div className="mt-1.5 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-[11px] text-tl-muted">
        <span className="tl-num">{timeText(ms)}/div</span>
        {shown.lanes.some((l) => l.ghost) && (
          <span className="flex items-center gap-1.5">
            <svg width="18" height="6" aria-hidden><line x1="0" x2="18" y1="3" y2="3" className="stroke-tl-steel" strokeWidth="2" strokeDasharray="3 3" /></svg>
            {S.scope.healthy}
          </span>
        )}
        {cursor !== null && <span ref={readout} className="tl-num text-[13px] text-tl-fg" />}
      </div>
      {cursor !== null && (
        <input type="range" min={0} max={1000} value={Math.round(cursor * 1000)} onChange={(e) => setCursor(Number(e.target.value) / 1000)} aria-label={S.scope.cursorAria} className="sl-range" />
      )}
      </div>
    </section>
  );
}
