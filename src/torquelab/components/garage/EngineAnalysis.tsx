'use client';

import { CheckCircle2, CircleAlert, Info, OctagonAlert } from 'lucide-react';
import { useT } from '@/i18n/client';
import type { EngineProfile } from '@/torquelab/types';
import { checkEngineSpec, deriveEngineFigures } from '@/torquelab/engine';
import { fmt } from '@/torquelab/lib/format';
import { cn } from '@/torquelab/lib/cn';
import { Panel, SimulatedTag } from '@/torquelab/components/ui';

function Row({ label, value, unit, hint }: { label: string; value: string; unit?: string; hint?: string }) {
  const t = useT();
  return (
    <div className="flex items-baseline justify-between gap-3 py-2" title={t(hint)}>
      <span className="text-[13px] text-tl-muted">{t(label)}</span>
      <span className="tl-num text-lg font-semibold text-tl-fg">
        {t(value)}
        {unit && <span className="ml-1 text-xs font-medium text-tl-dim">{unit}</span>}
      </span>
    </div>
  );
}

export function DerivedFigures({ engine }: { engine: EngineProfile }) {
  const d = deriveEngineFigures(engine);
  return (
    <Panel title="Derived figures" code="CAL" actions={<SimulatedTag label="Calculated" />}>
      <div className="divide-y divide-tl-line">
        <Row label="Displacement" value={fmt(d.displacementCc)} unit="cc" />
        <Row label="Bore / stroke" value={fmt(d.boreStrokeRatio, 3)} hint="Below 1.0 = undersquare (long stroke)" />
        <Row label="Piston speed @ redline" value={fmt(d.meanPistonSpeedAtRedline, 1)} unit="m/s" hint="Mean piston speed" />
        <Row label="BMEP @ peak torque" value={fmt(d.bmepAtPeakTorqueBar, 1)} unit="bar" hint="Brake mean effective pressure" />
        <Row label="Specific power" value={fmt(d.specificPowerKwPerL, 1)} unit="kW/L" />
        <Row label="Specific torque" value={fmt(d.specificTorqueNmPerL)} unit="N·m/L" />
        <Row label="Rated power" value={fmt(d.powerHp)} unit="hp" />
      </div>
    </Panel>
  );
}

const ICONS = { info: Info, warning: CircleAlert, critical: OctagonAlert } as const;

export function SpecChecks({ engine }: { engine: EngineProfile }) {
  const t = useT();
  const checks = checkEngineSpec(engine);
  return (
    <Panel title="Plausibility checks" code="CHK">
      {checks.length === 0 ? (
        <div className="flex items-start gap-2.5 text-[13px] text-tl-green">
          <CheckCircle2 size={15} className="mt-0.5 shrink-0" />
          <span>{t('All parameters are consistent and within the typical range for this engine type.')}</span>
        </div>
      ) : (
        <ul className="space-y-2.5">
          {checks.map((c) => {
            const Icon = ICONS[c.severity];
            return (
              <li
                key={c.id}
                className={cn(
                  'border-l-2 py-1 pl-3',
                  c.severity === 'critical' && 'border-tl-red',
                  c.severity === 'warning' && 'border-tl-amber',
                  c.severity === 'info' && 'border-tl-steel',
                )}
              >
                <div
                  className={cn(
                    'flex items-center gap-1.5 text-[13px] font-semibold',
                    c.severity === 'critical' && 'text-tl-red',
                    c.severity === 'warning' && 'text-tl-amber',
                    c.severity === 'info' && 'text-tl-steel',
                  )}
                >
                  <Icon size={14} /> {t(c.title)}
                </div>
                <p className="mt-0.5 text-xs leading-relaxed text-tl-muted">{t(c.detail)}</p>
              </li>
            );
          })}
        </ul>
      )}
      <p className="mt-4 border-t border-tl-line pt-3 text-[11px] leading-relaxed text-tl-dim">
        {t('Guidance based on typical production-engine ranges. Educational only — not an engineering assessment.')}
      </p>
    </Panel>
  );
}
