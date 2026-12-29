import { getT } from '@/i18n/server';
import { ArrowDefs, Axes, SvgScroll, chartScale, path } from './svg';

/**
 * Left: a block pressed on a surface — normal force, applied force, friction.
 * Right: friction force against applied force — static friction follows the
 * applied force up to the limit μs·Fn, then sliding starts and friction drops
 * to the kinetic value μk·Fn. Illustrative values (μs 0.40, μk 0.32).
 */
export function FrictionFigure() {
  const t = getT();
  const id = 'ff';
  const muS = 0.4;
  const muK = 0.32;
  const s = chartScale({ x0: 380, y0: 34, w: 300, h: 170, xMin: 0, xMax: 1, yMin: 0, yMax: 0.5 });
  const pts: [number, number][] = [
    [s.X(0), s.Y(0)],
    [s.X(muS), s.Y(muS)],
  ];
  return (
    <SvgScroll minWidth={600}>
      <svg viewBox="0 0 720 260" className="cl-svg h-auto w-full" role="img" aria-labelledby={`${id}-t ${id}-d`}>
        <title id={`${id}-t`}>{t('Friction force and normal force')}</title>
        <desc id={`${id}-d`}>
          {t('A block is pressed onto a surface by the normal force Fn. When a sideways force P is applied, friction F opposes it. The graph shows friction rising with P until it reaches the limiting value μs times Fn; after that the block slides and friction falls to the kinetic value μk times Fn.')}
        </desc>
        <ArrowDefs id={id} />

        {/* Surface and block */}
        <line x1={30} x2={320} y1={170} y2={170} className="stroke-cl-muted" strokeWidth={1.5} />
        {Array.from({ length: 15 }, (_, i) => (
          <line key={i} x1={36 + i * 19} x2={28 + i * 19} y1={170} y2={180} className="stroke-cl-line2" />
        ))}
        <rect x={120} y={110} width={100} height={60} className="fill-cl-metal stroke-cl-line2" />
        <rect x={120} y={162} width={100} height={8} className="fill-cl-facing" />
        {/* Fn */}
        <line x1={170} x2={170} y1={40} y2={104} className="stroke-cl-accent" strokeWidth={2.4} markerEnd={`url(#${id}-accent)`} />
        <text x={178} y={60} className="fill-cl-accent" fontSize={13} fontWeight={700} fontStyle="italic">
          Fₙ
        </text>
        <text x={178} y={76} className="fill-cl-dim" fontSize={10.5}>
          {t('normal (clamping) force')}
        </text>
        {/* P */}
        <line x1={40} x2={114} y1={140} y2={140} className="stroke-cl-violet" strokeWidth={2.4} markerEnd={`url(#${id}-violet)`} />
        <text x={40} y={130} className="fill-cl-violet" fontSize={13} fontWeight={700} fontStyle="italic">
          P
        </text>
        <text x={56} y={130} className="fill-cl-dim" fontSize={10.5}>
          {t('applied')}
        </text>
        {/* F */}
        <line x1={226} x2={296} y1={166} y2={166} className="stroke-cl-amber" strokeWidth={2.4} markerStart={`url(#${id}-amber)`} />
        <text x={250} y={156} className="fill-cl-amber" fontSize={13} fontWeight={700} fontStyle="italic">
          F
        </text>
        <text x={226} y={198} className="fill-cl-dim" fontSize={10.5}>
          {t('friction acts along the contact')}
        </text>
        <text x={226} y={212} className="fill-cl-dim" fontSize={10.5}>
          {t('surface, opposing motion')}
        </text>

        {/* Graph */}
        <Axes
          s={s}
          xTitle="Applied force P (as a multiple of Fₙ)"
          yTitle="Friction F / Fₙ"
          xTicks={[0, 0.25, 0.5, 0.75, 1].map((v) => ({ v, label: v.toFixed(2) }))}
          yTicks={[0, 0.1, 0.2, 0.3, 0.4, 0.5].map((v) => ({ v, label: v.toFixed(1) }))}
        />
        <rect x={s.X(0)} y={s.y0} width={s.X(muS) - s.X(0)} height={s.h} className="fill-cl-green/[0.07]" />
        <rect x={s.X(muS)} y={s.y0} width={s.X(1) - s.X(muS)} height={s.h} className="fill-cl-amber/[0.07]" />
        <path d={path(pts)} className="fill-none stroke-cl-green" strokeWidth={2.4} />
        <line x1={s.X(muS)} x2={s.X(muS)} y1={s.Y(muS)} y2={s.Y(muK)} className="stroke-cl-dim" strokeDasharray="3 3" />
        <line x1={s.X(muS)} x2={s.X(1)} y1={s.Y(muK)} y2={s.Y(muK)} className="stroke-cl-amber" strokeWidth={2.4} />
        <circle cx={s.X(muS)} cy={s.Y(muS)} r={4} className="fill-cl-accent" />
        <text x={s.X(muS) + 8} y={s.Y(muS) - 6} className="fill-cl-accent" fontSize={11} fontWeight={600}>
          {t('limiting friction μₛFₙ')}
        </text>
        <text x={s.X(0.06)} y={s.y0 + 14} className="fill-cl-green" fontSize={10.5} fontWeight={600}>
          {t('STATIC: no sliding')}
        </text>
        <text x={s.X(0.5)} y={s.y0 + 14} className="fill-cl-amber" fontSize={10.5} fontWeight={600}>
          {t('KINETIC: sliding')}
        </text>
        <text x={s.X(0.62)} y={s.Y(muK) + 16} className="fill-cl-amber" fontSize={11}>
          μₖFₙ
        </text>
      </svg>
    </SvgScroll>
  );
}
