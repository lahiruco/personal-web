import { getT } from '@/i18n/server';
import { ArrowDefs, SvgScroll } from './svg';

/** Front view of one friction face: the annulus between Ri and Ro, with radius and diameter dimensions. */
export function AnnulusFigure() {
  const t = getT();
  const id = 'af';
  const cx = 200;
  const cy = 190;
  const ro = 150;
  const ri = 90; // Ri/Ro = 0.6, the reference clutch (Do 250 mm, Di 150 mm)
  return (
    <SvgScroll minWidth={560}>
      <svg viewBox="0 0 720 390" className="cl-svg h-auto w-full" role="img" aria-labelledby={`${id}-t ${id}-d`}>
        <title id={`${id}-t`}>{t('Annular friction face with radii and diameters')}</title>
        <desc id={`${id}-d`}>
          {t('A friction face is a ring. Its outer radius Ro runs from the centre to the outer edge and its inner radius Ri to the inner edge. The outer diameter Do is twice Ro and the inner diameter Di is twice Ri. Only the shaded ring is friction surface.')}
        </desc>
        <ArrowDefs id={id} />
        <defs>
          <pattern id={`${id}-hatch`} width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <line x1="0" y1="0" x2="0" y2="7" className="stroke-cl-facing" strokeWidth="1.4" strokeOpacity="0.55" />
          </pattern>
        </defs>

        {/* Annulus (even-odd ring) */}
        <path
          d={`M${cx + ro},${cy} A${ro},${ro} 0 1,0 ${cx - ro},${cy} A${ro},${ro} 0 1,0 ${cx + ro},${cy} Z M${cx + ri},${cy} A${ri},${ri} 0 1,1 ${cx - ri},${cy} A${ri},${ri} 0 1,1 ${cx + ri},${cy} Z`}
          fillRule="evenodd"
          className="fill-cl-facing/30 stroke-cl-facing"
          strokeWidth={1.5}
        />
        <path
          d={`M${cx + ro},${cy} A${ro},${ro} 0 1,0 ${cx - ro},${cy} A${ro},${ro} 0 1,0 ${cx + ro},${cy} Z M${cx + ri},${cy} A${ri},${ri} 0 1,1 ${cx - ri},${cy} A${ri},${ri} 0 1,1 ${cx + ri},${cy} Z`}
          fillRule="evenodd"
          fill={`url(#${id}-hatch)`}
        />
        {/* Hub area (not friction surface) */}
        <circle cx={cx} cy={cy} r={34} className="fill-cl-metal2 stroke-cl-line2" />
        {Array.from({ length: 16 }, (_, i) => {
          const a = (i / 16) * Math.PI * 2;
          return <line key={i} x1={cx + 14 * Math.cos(a)} y1={cy + 14 * Math.sin(a)} x2={cx + 20 * Math.cos(a)} y2={cy + 20 * Math.sin(a)} className="stroke-cl-dim" strokeWidth={2} />;
        })}
        <circle cx={cx} cy={cy} r={2.5} className="fill-cl-fg" />

        {/* Ro (up-right) and Ri (down-right) radii */}
        <line x1={cx} y1={cy} x2={cx + ro * Math.cos(-0.8)} y2={cy + ro * Math.sin(-0.8)} className="stroke-cl-accent" strokeWidth={2} markerEnd={`url(#${id}-accent)`} />
        <text x={cx + 0.55 * ro * Math.cos(-0.8) + 8} y={cy + 0.55 * ro * Math.sin(-0.8) - 4} className="fill-cl-accent" fontSize={14} fontWeight={700} fontStyle="italic">
          Rₒ
        </text>
        <line x1={cx} y1={cy} x2={cx + ri * Math.cos(0.75)} y2={cy + ri * Math.sin(0.75)} className="stroke-cl-violet" strokeWidth={2} markerEnd={`url(#${id}-violet)`} />
        <text x={cx + 0.6 * ri * Math.cos(0.75) + 8} y={cy + 0.6 * ri * Math.sin(0.75) + 14} className="fill-cl-violet" fontSize={14} fontWeight={700} fontStyle="italic">
          Rᵢ
        </text>

        {/* Do and Di dimension lines */}
        <line x1={cx - ro} x2={cx - ro} y1={cy + 8} y2={cy + ro + 34} className="stroke-cl-dim" strokeWidth={0.8} />
        <line x1={cx + ro} x2={cx + ro} y1={cy + 8} y2={cy + ro + 34} className="stroke-cl-dim" strokeWidth={0.8} />
        <line x1={cx - ro} x2={cx + ro} y1={cy + ro + 28} y2={cy + ro + 28} className="stroke-cl-accent" strokeWidth={1.4} markerStart={`url(#${id}-accent)`} markerEnd={`url(#${id}-accent)`} />
        <text x={cx} y={cy + ro + 23} textAnchor="middle" className="fill-cl-accent" fontSize={13} fontWeight={700} fontStyle="italic">
          Dₒ = 2Rₒ
        </text>
        <line x1={cx - ri} x2={cx - ri} y1={cy - 8} y2={cy - ro - 22} className="stroke-cl-dim" strokeWidth={0.8} />
        <line x1={cx + ri} x2={cx + ri} y1={cy - 8} y2={cy - ro - 22} className="stroke-cl-dim" strokeWidth={0.8} />
        <line x1={cx - ri} x2={cx + ri} y1={cy - ro - 16} y2={cy - ro - 16} className="stroke-cl-violet" strokeWidth={1.4} markerStart={`url(#${id}-violet)`} markerEnd={`url(#${id}-violet)`} />
        <text x={cx} y={cy - ro - 22} textAnchor="middle" className="fill-cl-violet" fontSize={13} fontWeight={700} fontStyle="italic">
          Dᵢ = 2Rᵢ
        </text>

        {/* Key */}
        <g transform="translate(410 70)">
          <rect width={16} height={16} className="fill-cl-facing/30 stroke-cl-facing" />
          <text x={26} y={13} className="fill-cl-fg" fontSize={12.5} fontWeight={600}>
            {t('Friction area of one face')}
          </text>
          <text x={26} y={30} className="fill-cl-dim" fontSize={11}>
            A_f = π(Rₒ² − Rᵢ²) = (π/4)(Dₒ² − Dᵢ²)
          </text>
          <rect y={52} width={16} height={16} className="fill-cl-metal2 stroke-cl-line2" />
          <text x={26} y={65} className="fill-cl-fg" fontSize={12.5} fontWeight={600}>
            {t('Hub and damper region')}
          </text>
          <text x={26} y={82} className="fill-cl-dim" fontSize={11}>
            {t('no facing material: not friction area')}
          </text>
          <text y={124} className="fill-cl-muted" fontSize={11.5}>
            {t('Radius: centre → edge.')}
          </text>
          <text y={142} className="fill-cl-muted" fontSize={11.5}>
            {t('Diameter: edge → edge through the centre.')}
          </text>
          <text y={160} className="fill-cl-muted" fontSize={11.5}>
            {t('R = D / 2 — halve a diameter exactly once.')}
          </text>
          <text y={196} className="fill-cl-dim" fontSize={10.5}>
            {t('Drawn to scale for Dₒ = 250 mm, Dᵢ = 150 mm')}
          </text>
          <text y={211} className="fill-cl-dim" fontSize={10.5}>
            {t('(educational example)')}
          </text>
        </g>
      </svg>
    </SvgScroll>
  );
}
