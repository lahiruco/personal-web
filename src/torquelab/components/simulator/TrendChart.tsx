'use client';

import { useEffect, useRef } from 'react';
import { useT } from '@/i18n/client';
import { TREND_HZ, TREND_LEN, TREND_SECONDS, type TrendBuffers, type TrendChannel } from '@/torquelab/hooks/useEngineSimulation';

export interface TrendLane {
  channel: TrendChannel;
  label: string;
  unit: string;
  color: string;
  min: number;
  max: number;
  decimals?: number;
  /** Optional horizontal limit line */
  limit?: number;
  /** Converts recorded (metric) values to the lane's display unit; min, max and limit are already in it */
  toDisplay?: (v: number) => number;
}

const LANE_H = 64;
const GAP = 10;
const LABEL_W = 92;

/** Rolling strip chart drawn on canvas (one lane per channel). */
export function TrendChart({ trend, version, lanes }: { trend: TrendBuffers; version: number; lanes: TrendLane[] }) {
  const t = useT();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const height = lanes.length * LANE_H + (lanes.length - 1) * GAP + 18;

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;
    const dpr = window.devicePixelRatio || 1;
    const w = wrap.clientWidth;
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(height * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${height}px`;
    }
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const css = getComputedStyle(wrap);
    const tech = css.getPropertyValue('--font-rajdhani').trim() || 'sans-serif';
    const ui = css.getPropertyValue('--font-inter').trim() || 'system-ui, sans-serif';
    ctx.clearRect(0, 0, w, height);

    const plotX = LABEL_W;
    const plotW = Math.max(10, w - LABEL_W - 4);
    const n = trend.length;
    const xAt = (i: number) => plotX + ((TREND_LEN - n + i) / (TREND_LEN - 1)) * plotW;

    lanes.forEach((lane, li) => {
      const top = li * (LANE_H + GAP);
      const show = lane.toDisplay ?? ((v: number) => v);
      const yAt = (v: number) => top + LANE_H - ((Math.min(lane.max, Math.max(lane.min, v)) - lane.min) / (lane.max - lane.min)) * LANE_H;

      // lane frame & grid
      ctx.fillStyle = 'rgba(10,12,15,0.6)';
      ctx.fillRect(plotX, top, plotW, LANE_H);
      ctx.strokeStyle = '#222831';
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let g = 0; g <= 2; g++) {
        const y = Math.round(top + (LANE_H / 2) * g) + 0.5;
        ctx.moveTo(plotX, y);
        ctx.lineTo(plotX + plotW, y);
      }
      for (let s = 0; s <= TREND_SECONDS; s += 5) {
        const x = Math.round(plotX + (s / TREND_SECONDS) * plotW) + 0.5;
        ctx.moveTo(x, top);
        ctx.lineTo(x, top + LANE_H);
      }
      ctx.stroke();

      if (lane.limit !== undefined) {
        ctx.strokeStyle = 'rgba(255,77,79,0.6)';
        ctx.setLineDash([4, 3]);
        ctx.beginPath();
        const y = Math.round(yAt(lane.limit)) + 0.5;
        ctx.moveTo(plotX, y);
        ctx.lineTo(plotX + plotW, y);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      const data = trend.data[lane.channel];
      if (n > 1) {
        // area
        ctx.beginPath();
        ctx.moveTo(xAt(0), top + LANE_H);
        for (let i = 0; i < n; i++) ctx.lineTo(xAt(i), yAt(show(data[i])));
        ctx.lineTo(xAt(n - 1), top + LANE_H);
        ctx.closePath();
        ctx.fillStyle = lane.color + '1f';
        ctx.fill();
        // line
        ctx.beginPath();
        for (let i = 0; i < n; i++) (i ? ctx.lineTo : ctx.moveTo).call(ctx, xAt(i), yAt(show(data[i])));
        ctx.strokeStyle = lane.color;
        ctx.lineWidth = 1.6;
        ctx.stroke();
      }

      // labels
      const latest = n ? show(data[n - 1]) : 0;
      ctx.fillStyle = '#8b94a3';
      ctx.font = `600 10px ${ui}`;
      ctx.fillText(t(lane.label).toUpperCase(), 0, top + 12);
      ctx.fillStyle = lane.color;
      ctx.font = `600 20px ${tech}`;
      ctx.fillText(latest.toFixed(lane.decimals ?? 0), 0, top + 36);
      ctx.fillStyle = '#808997';
      ctx.font = `500 10px ${ui}`;
      ctx.fillText(lane.unit, 0, top + 50);
      ctx.textAlign = 'right';
      ctx.fillText(String(lane.max), plotX - 6, top + 10);
      ctx.fillText(String(lane.min), plotX - 6, top + LANE_H);
      ctx.textAlign = 'left';
    });

    // time axis
    ctx.fillStyle = '#808997';
    ctx.font = `500 10px ${ui}`;
    ctx.textAlign = 'center';
    for (let s = 0; s <= TREND_SECONDS; s += 5) {
      const x = plotX + (s / TREND_SECONDS) * plotW;
      ctx.fillText(s === TREND_SECONDS ? t('now') : `-${TREND_SECONDS - s}s`, Math.min(x, plotX + plotW - 10), height - 3);
    }
    ctx.textAlign = 'left';
  }, [trend, version, lanes, height, t]);

  return (
    <div ref={wrapRef} className="w-full min-w-0">
      <canvas ref={canvasRef} aria-label={t(`Trend of the last ${TREND_SECONDS} seconds, sampled at ${TREND_HZ} Hz`)} role="img" />
    </div>
  );
}
