import { getT } from '@/i18n/server';

/** Small SVG building blocks shared by the lesson figures. Colours come from the lesson theme tokens. */

// Literal class names so Tailwind's scanner sees them.
const MARKER_FILL = {
  accent: 'fill-cl-accent',
  amber: 'fill-cl-amber',
  red: 'fill-cl-red',
  green: 'fill-cl-green',
  violet: 'fill-cl-violet',
  fg: 'fill-cl-fg',
  dim: 'fill-cl-dim',
} as const;

/** Arrowheads `url(#<id>-<colour>)` for each lesson colour. */
export function ArrowDefs({ id }: { id: string }) {
  return (
    <defs>
      {(Object.keys(MARKER_FILL) as (keyof typeof MARKER_FILL)[]).map((c) => (
        <marker key={c} id={`${id}-${c}`} viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M0,0 L10,5 L0,10 z" className={MARKER_FILL[c]} />
        </marker>
      ))}
    </defs>
  );
}

/** Wrapper that keeps figure text legible on phones by scrolling instead of shrinking past `minWidth`. */
export function SvgScroll({ minWidth, children }: { minWidth: number; children: React.ReactNode }) {
  return (
    <div className="overflow-x-auto">
      <div style={{ minWidth }}>{children}</div>
    </div>
  );
}

/** Text label with a leader line from (x1, y1) on the part to the label at (x2, y2). */
export function Leader({ x1, y1, x2, y2, label, sub, anchor = 'start' }: { x1: number; y1: number; x2: number; y2: number; label: string; sub?: string; anchor?: 'start' | 'end' }) {
  const tr = getT();
  const elbowX = anchor === 'start' ? x2 - 8 : x2 + 8;
  return (
    <g>
      <polyline points={`${x1},${y1} ${elbowX},${y2} ${x2},${y2}`} className="fill-none stroke-cl-dim" strokeWidth={0.8} />
      <circle cx={x1} cy={y1} r={2.2} className="fill-cl-fg" />
      <text x={anchor === 'start' ? x2 + 4 : x2 - 4} y={y2 + 4} textAnchor={anchor} className="fill-cl-fg" fontSize={12.5} fontWeight={600}>
        {tr(label)}
      </text>
      {sub && (
        <text x={anchor === 'start' ? x2 + 4 : x2 - 4} y={y2 + 18} textAnchor={anchor} className="fill-cl-dim" fontSize={10.5}>
          {tr(sub)}
        </text>
      )}
    </g>
  );
}

/** Simple x/y chart frame: axes, ticks and axis titles. Returns mappers for plotting. */
export function chartScale(opts: { x0: number; y0: number; w: number; h: number; xMin: number; xMax: number; yMin: number; yMax: number }) {
  const { x0, y0, w, h, xMin, xMax, yMin, yMax } = opts;
  return {
    X: (v: number) => x0 + ((v - xMin) / (xMax - xMin)) * w,
    Y: (v: number) => y0 + h - ((v - yMin) / (yMax - yMin)) * h,
    ...opts,
  };
}

export function Axes({ s, xTitle, yTitle, xTicks = [], yTicks = [] }: { s: ReturnType<typeof chartScale>; xTitle: string; yTitle: string; xTicks?: { v: number; label: string }[]; yTicks?: { v: number; label: string }[] }) {
  const tr = getT();
  const bottom = s.y0 + s.h;
  return (
    <g>
      {yTicks.map((t) => (
        <g key={`y${t.v}`}>
          <line x1={s.x0} x2={s.x0 + s.w} y1={s.Y(t.v)} y2={s.Y(t.v)} className="stroke-cl-line" strokeWidth={0.8} />
          <text x={s.x0 - 6} y={s.Y(t.v) + 4} textAnchor="end" className="fill-cl-dim" fontSize={10.5}>
            {t.label}
          </text>
        </g>
      ))}
      {xTicks.map((t) => (
        <g key={`x${t.v}`}>
          <line x1={s.X(t.v)} x2={s.X(t.v)} y1={bottom} y2={bottom + 4} className="stroke-cl-dim" strokeWidth={0.8} />
          <text x={s.X(t.v)} y={bottom + 16} textAnchor="middle" className="fill-cl-dim" fontSize={10.5}>
            {t.label}
          </text>
        </g>
      ))}
      <line x1={s.x0} y1={bottom} x2={s.x0 + s.w} y2={bottom} className="stroke-cl-muted" strokeWidth={1.2} />
      <line x1={s.x0} y1={s.y0} x2={s.x0} y2={bottom} className="stroke-cl-muted" strokeWidth={1.2} />
      <text x={s.x0 + s.w / 2} y={bottom + 34} textAnchor="middle" className="fill-cl-muted" fontSize={11.5}>
        {tr(xTitle)}
      </text>
      <text transform={`translate(${s.x0 - 40} ${s.y0 + s.h / 2}) rotate(-90)`} textAnchor="middle" className="fill-cl-muted" fontSize={11.5}>
        {tr(yTitle)}
      </text>
    </g>
  );
}

export const path = (pts: [number, number][]) => pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
