import { ImageResponse } from 'next/og';
import { TL_TITLE } from '@/torquelab/lib/seo';

export const alt = TL_TITLE;
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

const C = {
  bg: '#0a0c0f',
  panel: '#111419',
  line: '#222831',
  line2: '#2d3440',
  fg: '#e4e8ee',
  muted: '#8b94a3',
  dim: '#5a6371',
  cyan: '#2ee6ff',
  amber: '#ffb020',
};

// Chart area on the right of the card
const X0 = 640;
const X1 = 1130;
const Y0 = 150;
const Y1 = 500;

/** Shape of a turbo-diesel full-load curve, rpm fraction 0..1 → value fraction 0..1. */
const torque = (t: number) => (t < 0.32 ? 0.42 + 0.58 * Math.sin((t / 0.32) * (Math.PI / 2)) : t < 0.55 ? 1 : 1 - 0.5 * ((t - 0.55) / 0.45) ** 1.6);
const power = (t: number) => torque(t) * (0.15 + 0.85 * t) * 1.05;

function path(fn: (t: number) => number): string {
  const pts: string[] = [];
  for (let i = 0; i <= 60; i++) {
    const t = i / 60;
    const x = X0 + t * (X1 - X0);
    const y = Y1 - fn(t) * (Y1 - Y0) * 0.88;
    pts.push(`${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`);
  }
  return pts.join(' ');
}

export default function OpenGraphImage() {
  const grid = [0, 1, 2, 3, 4, 5];
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', position: 'relative', background: C.bg, color: C.fg, fontFamily: 'sans-serif' }}>
        {/* chart */}
        <svg width="1200" height="630" viewBox="0 0 1200 630" style={{ position: 'absolute', left: 0, top: 0 }}>
          <rect x={X0 - 30} y={Y0 - 50} width={X1 - X0 + 60} height={Y1 - Y0 + 100} fill={C.panel} stroke={C.line2} />
          {grid.map((i) => (
            <line key={`h${i}`} x1={X0} x2={X1} y1={Y0 + (i * (Y1 - Y0)) / 5} y2={Y0 + (i * (Y1 - Y0)) / 5} stroke={C.line} strokeWidth="1" />
          ))}
          {grid.map((i) => (
            <line key={`v${i}`} y1={Y0} y2={Y1} x1={X0 + (i * (X1 - X0)) / 5} x2={X0 + (i * (X1 - X0)) / 5} stroke={C.line} strokeWidth="1" />
          ))}
          <path d={path(power)} fill="none" stroke={C.amber} strokeWidth="4" strokeDasharray="12 8" />
          <path d={path(torque)} fill="none" stroke={C.cyan} strokeWidth="5" />
        </svg>
        <div style={{ position: 'absolute', left: X0 - 6, top: Y0 - 38, display: 'flex', gap: 28, fontSize: 18, letterSpacing: 3, color: C.muted }}>
          <span style={{ color: C.cyan }}>— TORQUE</span>
          <span style={{ color: C.amber }}>- - POWER</span>
          <span style={{ color: C.dim }}>SIMULATED</span>
        </div>

        {/* text */}
        <div style={{ position: 'absolute', left: 70, top: 64, bottom: 60, width: 520, display: 'flex', flexDirection: 'column' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
            <svg width="64" height="64" viewBox="0 0 32 32">
              <rect x="0.5" y="0.5" width="31" height="31" fill="#161a20" stroke={C.line2} />
              <path d="M5 24 C 9 24, 10 11, 15 10 L 20 10 C 24 10, 25 16, 27 19" fill="none" stroke={C.cyan} strokeWidth="2" />
              <path d="M5 27 H27" stroke={C.line2} strokeWidth="1" />
              <circle cx="20" cy="10" r="2" fill={C.fg} />
            </svg>
            <div style={{ display: 'flex', fontSize: 40, fontWeight: 700, letterSpacing: 6 }}>
              TORQUE<span style={{ color: C.cyan }}>LAB</span>
            </div>
          </div>

          <div style={{ display: 'flex', marginTop: 56, fontSize: 58, fontWeight: 700, lineHeight: 1.08 }}>ECU calibration, learned on a virtual engine</div>
          <div style={{ display: 'flex', marginTop: 26, fontSize: 25, color: C.muted, lineHeight: 1.4 }}>
            Edit the maps, run the engine, put it on the dyno and track down faults.
          </div>

          <div style={{ display: 'flex', marginTop: 'auto', gap: 22, fontSize: 21, letterSpacing: 3, color: C.cyan }}>
            <span>UNDERSTAND.</span>
            <span>CALIBRATE.</span>
            <span>SIMULATE.</span>
          </div>
        </div>

        <div style={{ position: 'absolute', right: 70, bottom: 30, display: 'flex', fontSize: 18, color: C.dim, letterSpacing: 1 }}>
          Free in the browser · never connects to a real vehicle
        </div>
      </div>
    ),
    size,
  );
}
