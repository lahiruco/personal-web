import { T, useT } from '@/i18n/client';
import type { EngineProfile } from '@/torquelab/types';
import { displacementCc } from '@/torquelab/engine';
import { fmt } from '@/torquelab/lib/format';
import { cn } from '@/torquelab/lib/cn';

/**
 * Simplified engine layout diagram: inline cylinders, common rail and
 * turbocharger air path. Scales the cylinder count and bore from the profile.
 */
export function EngineSchematic({ engine, className }: { engine: EngineProfile; className?: string }) {
  const t = useT();
  const n = engine.geometry.cylinders;
  const turbo = engine.induction.type === 'turbocharged';
  const isCR = engine.fuelSystem.injection === 'common-rail';
  const blockX = 120;
  const blockW = 250;
  const pitch = blockW / n;
  const r = Math.min(pitch / 2 - 6, Math.max(14, (engine.geometry.boreMm / 84) * 22));
  const cy = 140;
  const cylX = (i: number) => blockX + pitch * (i + 0.5);

  const label = 'tl-num fill-tl-dim text-[10px] tracking-[0.12em] uppercase';

  return (
    <svg viewBox="0 0 520 220" className={cn('h-auto w-full', className)} role="img" aria-label={t(`Schematic of ${engine.code}`)}>
      {/* engine block */}
      <rect x={blockX} y={95} width={blockW} height={90} className="fill-tl-bg stroke-tl-line2" />
      <line x1={blockX} x2={blockX + blockW} y1={185} y2={185} className="stroke-tl-steel/40" strokeWidth={3} />
      {Array.from({ length: n }, (_, i) => (
        <g key={i}>
          <circle cx={cylX(i)} cy={cy} r={r} className="fill-tl-raised stroke-tl-steel/70" strokeWidth={1.25} />
          <circle cx={cylX(i)} cy={cy} r={r * 0.32} className="fill-none stroke-tl-line2" />
          <text x={cylX(i)} y={cy + r + 14} textAnchor="middle" className={label}>{i + 1}</text>
        </g>
      ))}

      {/* fuel system */}
      {isCR && (
        <g>
          <rect x={30} y={36} width={46} height={20} className="fill-tl-bg stroke-tl-line2" />
          <text x={53} y={50} textAnchor="middle" className={label}>{t('HPP')}</text>
          <line x1={76} x2={blockX + 8} y1={46} y2={46} className="stroke-tl-cyan/60" strokeWidth={1.5} />
          <rect x={blockX + 8} y={40} width={blockW - 16} height={12} className="fill-tl-cyan/10 stroke-tl-cyan" />
          <text x={blockX + blockW / 2} y={32} textAnchor="middle" className="tl-num fill-tl-cyan text-[10.5px] tracking-[0.14em]">
            <T>RAIL · {fmt(engine.fuelSystem.maxRailPressureBar)} BAR</T>
          </text>
        </g>
      )}
      {Array.from({ length: n }, (_, i) => (
        <g key={`inj-${i}`}>
          <line x1={cylX(i)} x2={cylX(i)} y1={52} y2={cy - r - 8} className="stroke-tl-cyan/50" />
          <rect x={cylX(i) - 3} y={cy - r - 12} width={6} height={10} className="fill-tl-cyan" />
        </g>
      ))}

      {/* air path */}
      {turbo ? (
        <g>
          {/* charge air: compressor → intercooler → manifold */}
          <path d={`M428,80 H${engine.induction.intercooled ? 418 : 380} `} className="stroke-tl-steel/60 fill-none" />
          {engine.induction.intercooled && (
            <>
              <rect x={386} y={70} width={32} height={20} className="fill-tl-bg stroke-tl-line2" />
              <text x={402} y={84} textAnchor="middle" className={label}>{t('IC')}</text>
            </>
          )}
          <path d={`M386,80 H${blockX + blockW - 14} V95`} className="stroke-tl-steel/60 fill-none" />
          {/* exhaust: manifold → turbine */}
          <path d={`M${blockX + blockW},165 H428`} className="stroke-tl-amber/60 fill-none" />
          {/* compressor & turbine */}
          <circle cx={450} cy={80} r={22} className="fill-tl-bg stroke-tl-steel" strokeWidth={1.25} />
          <path d="M450,80 m-11,0 a11,11 0 1,1 11,11" className="fill-none stroke-tl-steel/60" />
          <circle cx={450} cy={160} r={22} className="fill-tl-bg stroke-tl-amber" strokeWidth={1.25} />
          <path d="M450,160 m-11,0 a11,11 0 1,1 11,11" className="fill-none stroke-tl-amber/60" />
          <line x1={450} x2={450} y1={102} y2={138} className="stroke-tl-line2" strokeWidth={3} />
          <text x={482} y={124} className={label}>
            {t(engine.induction.turbo === 'variable-geometry' ? 'VGT' : engine.induction.turbo === 'wastegate' ? 'WG' : 'FGT')}
          </text>
          {/* inlet / outlet */}
          <path d="M514,80 H472" className="stroke-tl-steel/60 fill-none" markerEnd="url(#tl-arrow)" />
          <path d="M472,160 H514" className="stroke-tl-amber/60 fill-none" markerEnd="url(#tl-arrow-amber)" />
          <text x={492} y={72} textAnchor="middle" className={label}>{t('Air')}</text>
          <text x={492} y={152} textAnchor="middle" className={label}>{t('Exh')}</text>
          <text x={450} y={202} textAnchor="middle" className="tl-num fill-tl-amber text-[10.5px] tracking-[0.14em]">
            <T>{fmt(engine.induction.maxBoostBar, 2)} BAR</T>
          </text>
        </g>
      ) : (
        <path d={`M514,80 H${blockX + blockW - 14} V95`} className="stroke-tl-steel/60 fill-none" />
      )}

      <defs>
        <marker id="tl-arrow" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto">
          <path d="M0,0 L8,4 L0,8 z" className="fill-tl-steel/70" />
        </marker>
        <marker id="tl-arrow-amber" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto">
          <path d="M0,0 L8,4 L0,8 z" className="fill-tl-amber/70" />
        </marker>
      </defs>

      <text x={blockX} y={208} className="tl-num fill-tl-muted text-[11px] tracking-[0.14em]">
        <T>I{n} · {fmt(displacementCc(engine.geometry))} CC · {engine.geometry.compressionRatio.toFixed(1)}:1</T>
      </text>
    </svg>
  );
}
