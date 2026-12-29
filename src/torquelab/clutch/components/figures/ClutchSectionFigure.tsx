import { getT } from '@/i18n/server';
import { ArrowDefs, Leader, SvgScroll } from './svg';

/**
 * Labelled cross-section of a single-plate, dry, push-type diaphragm-spring
 * clutch, engaged. Schematic proportions; drawn as the top half and mirrored
 * about the shaft axis.
 */
const C = 230; // shaft axis (y)
const y = (h: number) => C - h; // height above the axis → SVG y

function Half() {
  return (
    <g>
      {/* Crankshaft flange */}
      <rect x={24} y={y(30)} width={56} height={30} className="fill-cl-metal2 stroke-cl-line2" />
      {/* Flywheel */}
      <path d={`M80,${y(0)} V${y(172)} H128 V${y(150)} H122 V${y(26)} H118 V${y(0)} Z`} className="fill-cl-metal stroke-cl-line2" />
      {/* Starter ring gear */}
      <rect x={82} y={y(184)} width={30} height={12} className="fill-cl-metal2 stroke-cl-line2" />
      {[86, 92, 98, 104].map((x) => (
        <line key={x} x1={x} x2={x} y1={y(184)} y2={y(178)} className="stroke-cl-line2" />
      ))}
      {/* Pilot bearing */}
      <rect x={104} y={y(22)} width={14} height={10} className="fill-cl-raised stroke-cl-dim" />
      {/* Input shaft */}
      <rect x={104} y={y(12)} width={316} height={12} className="fill-cl-metal2 stroke-cl-line2" />
      {/* Disc hub on splines */}
      <rect x={128} y={y(36)} width={40} height={22} className="fill-cl-metal2 stroke-cl-line2" />
      {[134, 142, 150, 158].map((x) => (
        <line key={x} x1={x} x2={x} y1={y(14)} y2={y(18)} className="stroke-cl-dim" />
      ))}
      {/* Disc carrier plate */}
      <rect x={136.5} y={y(126)} width={5} height={90} className="fill-cl-metal2 stroke-cl-line2" />
      {/* Torsional damper spring (in hub window) */}
      <rect x={130} y={y(60)} width={18} height={12} rx={2} className="fill-none stroke-cl-amber" strokeWidth={1.3} />
      {[133, 137, 141, 145].map((x) => (
        <line key={x} x1={x} x2={x - 2} y1={y(48)} y2={y(60)} className="stroke-cl-amber" />
      ))}
      {/* Friction facings */}
      <rect x={128} y={y(126)} width={8.5} height={50} className="fill-cl-facing" />
      <rect x={141.5} y={y(126)} width={8.5} height={50} className="fill-cl-facing" />
      {/* Pressure plate */}
      <path d={`M150,${y(70)} V${y(140)} H178 V${y(136)} H184 V${y(128)} H178 V${y(70)} Z`} className="fill-cl-metal stroke-cl-line2" />
      {/* Clutch cover (bolted to the flywheel) */}
      <path d={`M128,${y(172)} H132 V${y(158)} H200 Q214,${y(158)} 214,${y(140)} V${y(104)} H209 V${y(140)} Q209,${y(153)} 198,${y(153)} H137 V${y(172)}`} className="fill-cl-metal2 stroke-cl-line2" />
      {/* Diaphragm spring: outer rim on the pressure-plate ridge, pivot rings at the cover, fingers to the bearing */}
      <path d={`M185,${y(132)} L203,${y(114)} L238,${y(36)}`} className="fill-none stroke-cl-green" strokeWidth={4.5} strokeLinejoin="round" strokeLinecap="round" />
      <circle cx={200} cy={y(119)} r={3} className="fill-cl-raised stroke-cl-dim" />
      <circle cx={209} cy={y(110)} r={3} className="fill-cl-raised stroke-cl-dim" />
      {/* Release bearing on its guide sleeve */}
      <rect x={240} y={y(44)} width={26} height={22} className="fill-cl-raised stroke-cl-muted" />
      <circle cx={253} cy={y(33)} r={4.5} className="fill-none stroke-cl-muted" />
      <rect x={236} y={y(20)} width={70} height={6} className="fill-cl-line2" />
    </g>
  );
}

export function ClutchSectionFigure() {
  const t = getT();
  const id = 'csf';
  return (
    <SvgScroll minWidth={640}>
      <svg viewBox="0 0 780 460" className="cl-svg h-auto w-full" role="img" aria-labelledby={`${id}-t ${id}-d`}>
        <title id={`${id}-t`}>{t('Cross-section of a single-plate dry clutch')}</title>
        <desc id={`${id}-d`}>
          {t('The crankshaft bolts to the flywheel. The friction disc, with a facing on each side, sits between the flywheel and the pressure plate and slides on the splines of the gearbox input shaft. A diaphragm spring, pivoting on the clutch cover, pushes the pressure plate towards the flywheel with the clamping force W. The release bearing presses the spring fingers to disengage.')}
        </desc>
        <ArrowDefs id={id} />

        {/* Bell-housing hint and side labels */}
        <text x={40} y={24} className="fill-cl-dim" fontSize={11} fontWeight={600} letterSpacing="0.12em">
          {t('ENGINE SIDE')}
        </text>
        <text x={300} y={24} className="fill-cl-dim" fontSize={11} fontWeight={600} letterSpacing="0.12em">
          {t('GEARBOX SIDE')}
        </text>

        <Half />
        <g transform={`translate(0 ${2 * C}) scale(1 -1)`}>
          <Half />
        </g>

        {/* Shaft axis */}
        <line x1={14} x2={430} y1={C} y2={C} className="stroke-cl-dim" strokeDasharray="14 4 3 4" strokeWidth={0.9} />
        <text x={424} y={C - 6} textAnchor="end" className="fill-cl-dim" fontSize={10}>
          {t('axis of rotation')}
        </text>

        {/* Clamping force W on the pressure plate (both halves) */}
        {[1, -1].map((s) => (
          <g key={s}>
            <line x1={232} x2={188} y1={C - s * 88} y2={C - s * 88} className="stroke-cl-accent" strokeWidth={2.2} markerEnd={`url(#${id}-accent)`} />
          </g>
        ))}
        <text x={236} y={C - 84} className="fill-cl-accent" fontSize={14} fontStyle="italic" fontWeight={700}>
          W
        </text>
        <text x={236} y={C + 96} className="fill-cl-accent" fontSize={14} fontStyle="italic" fontWeight={700}>
          W
        </text>

        {/* Release force from fork / slave cylinder */}
        <line x1={300} x2={270} y1={C - 46} y2={C - 46} className="stroke-cl-amber" strokeWidth={1.8} markerEnd={`url(#${id}-amber)`} strokeDasharray="4 3" />
        <text x={304} y={C - 42} className="fill-cl-amber" fontSize={10.5}>
          {t('release force (pedal)')}
        </text>

        {/* Rotation indicator on the crankshaft */}
        <path d={`M40,${C - 52} A18,10 0 1,0 64,${C - 52}`} className="fill-none stroke-cl-violet" strokeWidth={1.6} markerEnd={`url(#${id}-violet)`} />
        <text x={30} y={C - 66} className="fill-cl-violet" fontSize={10.5}>
          {t('ω engine')}
        </text>

        {/* Leaders, ordered top to bottom */}
        <Leader x1={97} y1={y(190)} x2={470} y2={40} label="Starter ring gear" />
        <Leader x1={134} y1={y(166)} x2={470} y2={70} label="Clutch cover" sub="bolted to the flywheel, carries the spring" />
        <Leader x1={100} y1={y(150)} x2={470} y2={108} label="Flywheel" sub="driving member, friction face 1" />
        <Leader x1={164} y1={y(110)} x2={470} y2={146} label="Pressure plate" sub="driving member, friction face 2" />
        <Leader x1={132} y1={y(100)} x2={470} y2={184} label="Friction facings" sub="riveted or bonded to both sides of the disc" />
        <Leader x1={220} y1={y(88)} x2={470} y2={222} label="Diaphragm spring" sub="supplies the clamping force W" />
        <Leader x1={139} y1={C + 80} x2={470} y2={260} label="Friction disc (driven plate)" />
        <Leader x1={139} y1={C + 54} x2={470} y2={290} label="Torsional damper springs" />
        <Leader x1={253} y1={C + 33} x2={470} y2={320} label="Release (throw-out) bearing" />
        <Leader x1={160} y1={C + 30} x2={470} y2={350} label="Splined hub" sub="disc slides axially, turns with the shaft" />
        <Leader x1={111} y1={C + 18} x2={470} y2={388} label="Pilot bearing" />
        <Leader x1={380} y1={C + 6} x2={470} y2={418} label="Gearbox input shaft" />
        <Leader x1={52} y1={C + 24} x2={470} y2={446} label="Crankshaft flange" />
      </svg>
    </SvgScroll>
  );
}
