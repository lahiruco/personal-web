'use client';

import { T, useT } from '@/i18n/client';
import type { ModelReadouts } from '@/torquelab/clutch/calc/model';
import { MODEL_LIMITS } from '@/torquelab/clutch/calc/model';
import { num } from '@/torquelab/clutch/lib/format';
import { ArrowDefs } from '../figures/svg';
import { Part, type SelectProps } from './Selectable';
import type { ShowFlags } from './SectionView';

export const FACE_CX = 160;
export const FACE_CY = 168;
/** px per mm of radius: the largest disc (Do 430 mm) fills the view */
const K = 118 / 215;

interface FaceViewProps extends SelectProps {
  r: ModelReadouts;
  show: ShowFlags;
  flyRef: React.Ref<SVGGElement>;
  discRef: React.Ref<SVGGElement>;
}

const ring = (cx: number, cy: number, ro: number, ri: number) =>
  `M${cx + ro},${cy} A${ro},${ro} 0 1,0 ${cx - ro},${cy} A${ro},${ro} 0 1,0 ${cx + ro},${cy} Z M${cx + ri},${cy} A${ri},${ri} 0 1,1 ${cx - ri},${cy} A${ri},${ri} 0 1,1 ${cx + ri},${cy} Z`;

/**
 * Front view of the friction disc in front of the flywheel. The flywheel and
 * disc groups are rotated by GSAP through the forwarded refs; everything else
 * (forces, radii) is drawn in the fixed frame.
 */
export function FaceView({ r, show, selected, onSelect, flyRef, discRef }: FaceViewProps) {
  const t = useT();
  const id = 'cfv';
  const cx = FACE_CX;
  const cy = FACE_CY;
  const RO = r.ro * 1000 * K;
  const RI = r.ri * 1000 * K;
  const RM = r.rm * 1000 * K;
  const FLY = RO + 16;
  const hub = Math.min(RI - 8, 26);
  const sel = { selected, onSelect };
  // Friction arrows: length ∝ limiting friction per interface (max at μ 0.6, W 10 kN)
  const fMax = MODEL_LIMITS.mu.max * MODEL_LIMITS.W.max;
  const arrowDeg = r.fLimit > 0 ? 8 + 34 * Math.min(1, r.fLimit / fMax) : 0;
  const pt = (rad: number, deg: number) => [cx + rad * Math.cos((deg * Math.PI) / 180), cy - rad * Math.sin((deg * Math.PI) / 180)] as const;

  return (
    <svg viewBox="0 0 320 330" className="cl-svg h-auto w-full touch-manipulation" role="group" aria-label={t('Clutch disc face view. Select a part to read about it.')}>
      <ArrowDefs id={id} />
      <text x={12} y={18} className="fill-cl-dim" fontSize={10.5} fontWeight={600} letterSpacing="0.12em">
        {t('FACE VIEW (DISC)')}
      </text>

      {/* Flywheel behind the disc — turns with the engine */}
      <Part id="flywheel" {...sel}>
        <g ref={flyRef}>
          <circle cx={cx} cy={cy} r={FLY} className="fill-cl-metal stroke-cl-line2" />
          {Array.from({ length: 12 }, (_, i) => {
            const [x1, y1] = pt(FLY - 7, i * 30);
            const [x2, y2] = pt(FLY - 1, i * 30);
            return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} className="stroke-cl-line2" strokeWidth={2} />;
          })}
          <circle cx={pt(FLY - 4, 90)[0]} cy={pt(FLY - 4, 90)[1]} r={3} className="fill-cl-amber" />
        </g>
      </Part>

      {/* Disc — turns with the gearbox input shaft */}
      <g ref={discRef}>
        <Part id="facings" {...sel}>
          <path d={ring(cx, cy, RO, RI)} fillRule="evenodd" className={show.surfaces ? 'fill-cl-facing stroke-cl-accent' : 'fill-cl-facing/80 stroke-cl-facing'} strokeWidth={show.surfaces ? 2 : 1} />
          {Array.from({ length: 10 }, (_, i) => {
            const [x1, y1] = pt(RI + 2, i * 36 + 18);
            const [x2, y2] = pt(RO - 2, i * 36 + 18);
            return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} className="stroke-cl-bg/50" strokeWidth={1.2} />;
          })}
          {Array.from({ length: 10 }, (_, i) => {
            const [x, y] = pt((RO + RI) / 2, i * 36);
            return <circle key={i} cx={x} cy={y} r={1.8} className="fill-cl-metal2" />;
          })}
        </Part>
        <Part id="disc" {...sel}>
          <circle cx={cx} cy={cy} r={Math.max(RI - 1, hub + 2)} className="fill-cl-metal2/70 stroke-cl-line2" />
          <circle cx={cx} cy={cy} r={hub} className="fill-cl-metal stroke-cl-line2" />
          <circle cx={cx} cy={cy} r={hub * 0.45} className="fill-cl-bg stroke-cl-dim" />
          <circle cx={pt(RO - 5, 90)[0]} cy={pt(RO - 5, 90)[1]} r={3} className="fill-cl-fg" />
        </Part>
        {RI > 46 && (
          <Part id="damper" {...sel}>
            {Array.from({ length: 4 }, (_, i) => {
              const [x, y] = pt((RI + hub) / 2, i * 90 + 45);
              return <rect key={i} x={x - 7} y={y - 4} width={14} height={8} rx={2} transform={`rotate(${-(i * 90 + 45) + 90} ${x} ${y})`} className="fill-cl-raised stroke-cl-amber" strokeWidth={1.2} />;
            })}
          </Part>
        )}
      </g>

      {show.radii && (
        <>
          <Part id="radii" {...sel}>
            <circle cx={cx} cy={cy} r={RO} className="fill-none stroke-cl-fg" strokeWidth={1} strokeDasharray="1 3" />
            <circle cx={cx} cy={cy} r={RI} className="fill-none stroke-cl-violet" strokeWidth={1} strokeDasharray="1 3" />
            <line x1={cx} y1={cy} x2={pt(RO, 35)[0]} y2={pt(RO, 35)[1]} className="stroke-cl-fg" strokeWidth={1.4} markerEnd={`url(#${id}-fg)`} />
            <text x={pt(RO + 12, 35)[0]} y={pt(RO + 12, 35)[1]} className="fill-cl-fg" fontSize={11} fontWeight={600}>
              Rₒ
            </text>
            <line x1={cx} y1={cy} x2={pt(RI, 200)[0]} y2={pt(RI, 200)[1]} className="stroke-cl-violet" strokeWidth={1.4} markerEnd={`url(#${id}-violet)`} />
            <text x={pt(RI * 0.55, 212)[0] - 6} y={pt(RI * 0.55, 212)[1] + 4} textAnchor="middle" className="fill-cl-violet" fontSize={11} fontWeight={600}>
              Rᵢ
            </text>
          </Part>
          <Part id="meanRadius" {...sel}>
            <circle cx={cx} cy={cy} r={RM} className="fill-none stroke-cl-accent" strokeWidth={1.6} strokeDasharray="5 4" />
            <line x1={cx} y1={cy} x2={pt(RM, -40)[0]} y2={pt(RM, -40)[1]} className="stroke-cl-accent" strokeWidth={1.4} markerEnd={`url(#${id}-accent)`} />
            <text x={pt(RM + 14, -40)[0]} y={pt(RM + 14, -40)[1] + 4} className="fill-cl-accent" fontSize={11} fontWeight={600}>
              Rₘ
            </text>
          </Part>
        </>
      )}

      {/* Friction force on the disc acts tangentially at Rm, in the direction of rotation (it drives the disc) */}
      {show.forces && arrowDeg > 0 && (
        <Part id="frictionForce" {...sel}>
          {Array.from({ length: 6 }, (_, i) => {
            const a0 = i * 60 + 70;
            const a1 = a0 + arrowDeg;
            const [x0, y0] = pt(RM, a0);
            const [x1, y1] = pt(RM, a1);
            return <path key={i} d={`M${x0},${y0} A${RM},${RM} 0 0,0 ${x1},${y1}`} className="fill-none stroke-cl-amber" strokeWidth={2.6} markerEnd={`url(#${id}-amber)`} />;
          })}
          <text x={pt(RM - 14, 96)[0]} y={pt(RM - 14, 96)[1] + 4} textAnchor="middle" className="fill-cl-amber" fontSize={11} fontWeight={700}>
            F
          </text>
        </Part>
      )}

      {/* Direction of rotation (counter-clockwise, viewed from the gearbox side) */}
      <path d={`M${pt(FLY + 8, 150)[0]},${pt(FLY + 8, 150)[1]} A${FLY + 8},${FLY + 8} 0 0,0 ${pt(FLY + 8, 210)[0]},${pt(FLY + 8, 210)[1]}`} className="fill-none stroke-cl-violet" strokeWidth={1.6} markerEnd={`url(#${id}-violet)`} />
      <text x={pt(FLY + 20, 180)[0]} y={pt(FLY + 20, 180)[1] + 4} textAnchor="middle" className="fill-cl-violet" fontSize={11}>
        ω
      </text>

      <text x={12} y={322} className="fill-cl-dim" fontSize={10}>
        <T>Amber dot: flywheel · white dot: disc. Dᵢ {num(r.ri * 2000, 0)} mm, Dₒ {num(r.ro * 2000, 0)} mm</T>
      </text>
    </svg>
  );
}
