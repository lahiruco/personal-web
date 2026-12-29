import { getT, T } from '@/i18n/server';
import { annularArea, averagePressure, meanRadiusUniformPressure, meanRadiusUniformWear, uniformWearPressureAt } from '@/torquelab/clutch/calc';
import { num } from '@/torquelab/clutch/lib/format';
import { Axes, SvgScroll, chartScale, path } from './svg';

/**
 * Local contact pressure across the face for the reference clutch
 * (Ro 125 mm, Ri 75 mm, W 4000 N) under both theories, computed by the calc
 * library. Also marks the two mean radii.
 */
export function PressureFigure() {
  const t = getT();
  const id = 'pf';
  const ro = 0.125;
  const ri = 0.075;
  const W = 4000;
  const pAvg = averagePressure(W, annularArea(ro, ri)) / 1e6; // MPa
  const wearAt = (r: number) => uniformWearPressureAt(r, W, ro, ri) / 1e6;
  const rmP = meanRadiusUniformPressure(ro, ri);
  const rmW = meanRadiusUniformWear(ro, ri);
  const s = chartScale({ x0: 70, y0: 26, w: 560, h: 210, xMin: 70, xMax: 130, yMin: 0, yMax: 0.2 });
  const wearPts: [number, number][] = Array.from({ length: 41 }, (_, i) => {
    const r = ri + (i / 40) * (ro - ri);
    return [s.X(r * 1000), s.Y(wearAt(r))];
  });
  return (
    <SvgScroll minWidth={560}>
      <svg viewBox="0 0 720 300" className="cl-svg h-auto w-full" role="img" aria-labelledby={`${id}-t ${id}-d`}>
        <title id={`${id}-t`}>{t('Pressure across the friction face: uniform pressure and uniform wear')}</title>
        <desc id={`${id}-d`}>
          <T>For a face from 75 to 125 millimetres radius clamped with 4000 newtons, uniform-pressure theory assumes the same {num(pAvg, 3)} megapascals everywhere. Uniform-wear theory gives {num(wearAt(ri), 3)} megapascals at the inner edge falling to {num(wearAt(ro), 3)} at the outer edge. Both average to {num(pAvg, 3)} megapascals.</T>
        </desc>
        <Axes
          s={s}
          xTitle="Radius r (mm)"
          yTitle="Local pressure p (N/mm²)"
          xTicks={[75, 85, 95, 105, 115, 125].map((v) => ({ v, label: String(v) }))}
          yTicks={[0, 0.05, 0.1, 0.15, 0.2].map((v) => ({ v, label: v.toFixed(2) }))}
        />
        {/* Friction face extent */}
        <rect x={s.X(75)} y={s.y0} width={s.X(125) - s.X(75)} height={s.h} className="fill-cl-facing/[0.08]" />
        {/* Uniform pressure */}
        <line x1={s.X(75)} x2={s.X(125)} y1={s.Y(pAvg)} y2={s.Y(pAvg)} className="stroke-cl-accent" strokeWidth={2.6} />
        {/* Uniform wear */}
        <path d={path(wearPts)} className="fill-none stroke-cl-green" strokeWidth={2.6} />
        <circle cx={s.X(75)} cy={s.Y(wearAt(ri))} r={4} className="fill-cl-green" />
        <text x={s.X(75) + 8} y={s.Y(wearAt(ri)) - 6} className="fill-cl-green" fontSize={11} fontWeight={600}>
          <T>p_max = {num(wearAt(ri), 3)} at Rᵢ</T>
        </text>
        <text x={s.X(118)} y={s.Y(pAvg) - 8} textAnchor="middle" className="fill-cl-accent" fontSize={11} fontWeight={600}>
          <T>uniform pressure {num(pAvg, 3)}</T>
        </text>
        <text x={s.X(118)} y={s.Y(wearAt(0.118)) + 18} textAnchor="middle" className="fill-cl-green" fontSize={11} fontWeight={600}>
          {t('uniform wear: p·r = constant')}
        </text>

        {/* Mean radii */}
        {[
          { r: rmW * 1000, cls: 'stroke-cl-green', tcls: 'fill-cl-green', label: `Rm wear ${num(rmW * 1000, 1)}`, dy: 0 },
          { r: rmP * 1000, cls: 'stroke-cl-accent', tcls: 'fill-cl-accent', label: `Rm pressure ${num(rmP * 1000, 1)}`, dy: 14 },
        ].map((m) => (
          <g key={m.label}>
            <line x1={s.X(m.r)} x2={s.X(m.r)} y1={s.y0 + 30} y2={s.y0 + s.h} className={m.cls} strokeDasharray="4 3" strokeWidth={1.2} />
            <text x={s.X(m.r) + (m.dy ? 6 : -6)} y={s.y0 + 22 + m.dy} textAnchor={m.dy ? 'start' : 'end'} className={m.tcls} fontSize={10.5} fontWeight={600}>
              {t(m.label)} mm
            </text>
          </g>
        ))}
      </svg>
    </SvgScroll>
  );
}
