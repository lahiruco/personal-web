import { getT } from '@/i18n/server';
import { ArrowDefs, Axes, SvgScroll, chartScale, path } from './svg';

/**
 * Left: front view of a coil-spring pressure plate — nine identical springs in
 * parallel. Right: force–deflection of a linear coil spring and a diaphragm
 * (Belleville) spring with the same force when new; the arrow shows what
 * facing wear does to each. Diaphragm curve: Almen–László form
 * F ∝ x[(h − x)(h − x/2) + t²] with h/t = 1.8 (normalised, illustrative).
 */
export function SpringFigure() {
  const tr = getT();
  const id = 'sf';
  const h = 1.8;
  const t = 1;
  const belleville = (x: number) => x * ((h - x) * (h - x / 2) + t * t);
  const xNew = 1.6;
  const wear = 0.6;
  const xWorn = xNew - wear;
  const k = belleville(xNew) / xNew; // coil spring sized for the same new load
  const s = chartScale({ x0: 360, y0: 30, w: 320, h: 180, xMin: 0, xMax: 3, yMin: 0, yMax: 2.6 });
  const diaPts: [number, number][] = Array.from({ length: 61 }, (_, i) => {
    const x = (i / 60) * 3;
    return [s.X(x), s.Y(belleville(x))];
  });
  const coilPts: [number, number][] = [
    [s.X(0), s.Y(0)],
    [s.X(2.15), s.Y(k * 2.15)],
  ];
  const n = 9;
  return (
    <SvgScroll minWidth={600}>
      <svg viewBox="0 0 720 270" className="cl-svg h-auto w-full" role="img" aria-labelledby={`${id}-t ${id}-d`}>
        <title id={`${id}-t`}>{tr('Clutch springs: parallel coil springs and spring characteristics')}</title>
        <desc id={`${id}-d`}>
          {tr('Nine coil springs spaced around a pressure plate each push with force Fs; together they give the total clamping force. The graph compares a straight-line coil spring with the curved characteristic of a diaphragm spring. When the facings wear, the coil-spring force drops noticeably, while the diaphragm-spring force stays almost the same.')}
        </desc>
        <ArrowDefs id={id} />

        {/* Pressure plate front view */}
        <circle cx={150} cy={130} r={100} className="fill-cl-metal stroke-cl-line2" />
        <circle cx={150} cy={130} r={46} className="fill-cl-panel stroke-cl-line2" />
        {Array.from({ length: n }, (_, i) => {
          const a = (i / n) * Math.PI * 2 - Math.PI / 2;
          const cx = 150 + 73 * Math.cos(a);
          const cy = 130 + 73 * Math.sin(a);
          return (
            <g key={i}>
              <circle cx={cx} cy={cy} r={12} className="fill-cl-raised stroke-cl-amber" strokeWidth={1.6} />
              <circle cx={cx} cy={cy} r={6} className="fill-none stroke-cl-amber" strokeWidth={1.2} />
            </g>
          );
        })}
        <text x={150} y={126} textAnchor="middle" className="fill-cl-fg" fontSize={12} fontWeight={700}>
          N = {n}
        </text>
        <text x={150} y={142} textAnchor="middle" className="fill-cl-dim" fontSize={10}>
          {tr('springs')}
        </text>
        <text x={150} y={252} textAnchor="middle" className="fill-cl-muted" fontSize={11}>
          {tr('F_total = F₁ + F₂ + … + F₉ = 9·k·x')}
        </text>

        {/* Characteristic chart */}
        <Axes s={s} xTitle="Spring deflection x (normalised)" yTitle="Spring force (normalised)" xTicks={[0, 1, 2, 3].map((v) => ({ v, label: String(v) }))} yTicks={[0, 1, 2].map((v) => ({ v, label: String(v) }))} />
        <path d={path(coilPts)} className="fill-none stroke-cl-amber" strokeWidth={2.2} />
        <path d={path(diaPts)} className="fill-none stroke-cl-green" strokeWidth={2.4} />
        <text x={s.X(2.2) + 4} y={s.Y(k * 2.15) + 4} className="fill-cl-amber" fontSize={11} fontWeight={600}>
          {tr('coil (linear)')}
        </text>
        <text x={s.X(2.45)} y={s.Y(belleville(2.45)) + 18} className="fill-cl-green" fontSize={11} fontWeight={600}>
          {tr('diaphragm')}
        </text>

        {/* New and worn operating points */}
        <line x1={s.X(xNew)} x2={s.X(xNew)} y1={s.Y(0)} y2={s.Y(belleville(xNew))} className="stroke-cl-dim" strokeDasharray="3 3" />
        <line x1={s.X(xWorn)} x2={s.X(xWorn)} y1={s.Y(0)} y2={s.Y(belleville(xWorn))} className="stroke-cl-dim" strokeDasharray="3 3" />
        <circle cx={s.X(xNew)} cy={s.Y(belleville(xNew))} r={4} className="fill-cl-fg" />
        <circle cx={s.X(xWorn)} cy={s.Y(belleville(xWorn))} r={4} className="fill-cl-green" />
        <circle cx={s.X(xWorn)} cy={s.Y(k * xWorn)} r={4} className="fill-cl-amber" />
        <text x={s.X(xNew) + 5} y={s.Y(0) - 6} className="fill-cl-dim" fontSize={10}>
          {tr('new')}
        </text>
        <text x={s.X(xWorn) + 5} y={s.Y(0) - 6} className="fill-cl-dim" fontSize={10}>
          {tr('worn')}
        </text>
        <line x1={s.X(xNew) - 4} x2={s.X(xWorn) + 6} y1={s.Y(0.35)} y2={s.Y(0.35)} className="stroke-cl-fg" strokeWidth={1.2} markerEnd={`url(#${id}-fg)`} />
        <text x={(s.X(xNew) + s.X(xWorn)) / 2} y={s.Y(0.35) - 6} textAnchor="middle" className="fill-cl-fg" fontSize={10}>
          {tr('facing wear')}
        </text>
      </svg>
    </SvgScroll>
  );
}
