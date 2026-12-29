import { useT } from '@/i18n/client';
import { fmt } from '@/torquelab/lib/format';
import { cn } from '@/torquelab/lib/cn';

interface ArcGaugeProps {
  label: string;
  unit: string;
  value: number;
  min: number;
  max: number;
  /** Major tick spacing in value units */
  majorStep: number;
  minorPerMajor?: number;
  /** Values at/above this are drawn as the red zone */
  redFrom?: number;
  /** Divide tick labels by this (e.g. 1000 for ×1000 rpm) */
  tickDivisor?: number;
  decimals?: number;
  tickDecimals?: number;
  sub?: React.ReactNode;
  alert?: boolean;
  className?: string;
}

const START = 135; // degrees, measured clockwise from +x
const SWEEP = 270;

/** Point on a circle. Rounded so server and browser render identical markup. */
function polar(cx: number, cy: number, r: number, deg: number) {
  const a = (deg * Math.PI) / 180;
  const round = (v: number) => Math.round(v * 100) / 100;
  return [round(cx + r * Math.cos(a)), round(cy + r * Math.sin(a))] as const;
}

function arc(cx: number, cy: number, r: number, from: number, to: number) {
  const [x1, y1] = polar(cx, cy, r, from);
  const [x2, y2] = polar(cx, cy, r, to);
  const large = to - from > 180 ? 1 : 0;
  return `M${x1},${y1} A${r},${r} 0 ${large} 1 ${x2},${y2}`;
}

/** Instrument-cluster style 270° gauge. */
export function ArcGauge({
  label,
  unit,
  value,
  min,
  max,
  majorStep,
  minorPerMajor = 5,
  redFrom,
  tickDivisor = 1,
  decimals = 0,
  tickDecimals = 0,
  sub,
  alert,
  className,
}: ArcGaugeProps) {
  const t = useT();
  const cx = 100;
  const cy = 100;
  const r = 82;
  const toDeg = (v: number) => START + ((Math.min(max, Math.max(min, v)) - min) / (max - min)) * SWEEP;
  const needle = toDeg(value);

  const majors: number[] = [];
  for (let v = min; v <= max + 1e-9; v += majorStep) majors.push(v);
  const minors: number[] = [];
  const minorStep = majorStep / minorPerMajor;
  for (let v = min; v <= max + 1e-9; v += minorStep) minors.push(v);

  const [nx, ny] = polar(cx, cy, r - 16, needle);

  return (
    <div className={cn('relative', className)}>
      <svg viewBox="0 0 200 178" className="block h-auto w-full" role="img" aria-label={`${t(label)}: ${fmt(value, decimals)} ${unit}`}>
        <path d={arc(cx, cy, r, START, START + SWEEP)} className="fill-none stroke-tl-line" strokeWidth={6} />
        {redFrom !== undefined && redFrom < max && (
          <path d={arc(cx, cy, r, toDeg(redFrom), START + SWEEP)} className="fill-none stroke-tl-red/70" strokeWidth={6} />
        )}
        <path
          d={arc(cx, cy, r, START, Math.max(START + 0.01, needle))}
          className={cn('fill-none transition-[d] duration-75', alert ? 'stroke-tl-red' : 'stroke-tl-cyan')}
          strokeWidth={6}
        />
        {minors.map((v) => {
          const [x1, y1] = polar(cx, cy, r - 6, toDeg(v));
          const [x2, y2] = polar(cx, cy, r - 10, toDeg(v));
          return <line key={`m${v}`} x1={x1} y1={y1} x2={x2} y2={y2} className="stroke-tl-line2" strokeWidth={1} />;
        })}
        {majors.map((v) => {
          const [x1, y1] = polar(cx, cy, r - 6, toDeg(v));
          const [x2, y2] = polar(cx, cy, r - 15, toDeg(v));
          const [tx, ty] = polar(cx, cy, r - 25, toDeg(v));
          const red = redFrom !== undefined && v >= redFrom;
          return (
            <g key={`M${v}`}>
              <line x1={x1} y1={y1} x2={x2} y2={y2} className={red ? 'stroke-tl-red' : 'stroke-tl-steel'} strokeWidth={1.5} />
              <text x={tx} y={ty + 3.5} textAnchor="middle" className={cn('tl-num text-[10px]', red ? 'fill-tl-red' : 'fill-tl-muted')}>
                {(v / tickDivisor).toFixed(tickDecimals)}
              </text>
            </g>
          );
        })}
        <line x1={cx} y1={cy} x2={nx} y2={ny} className="stroke-tl-fg" strokeWidth={2} strokeLinecap="round" />
        <circle cx={cx} cy={cy} r={5} className="fill-tl-raised stroke-tl-fg" strokeWidth={1.5} />
        <text x={cx} y={cy + 36} textAnchor="middle" className={cn('tl-num text-[26px] font-semibold', alert ? 'fill-tl-red' : 'fill-tl-fg')}>
          {fmt(value, decimals)}
        </text>
        <text x={cx} y={cy + 52} textAnchor="middle" className="fill-tl-dim text-[9px] font-semibold uppercase tracking-[0.18em]">
          {t(label)} · {unit}
        </text>
      </svg>
      {sub && <div className="-mt-1 text-center text-[11px] text-tl-muted">{t(sub)}</div>}
    </div>
  );
}
