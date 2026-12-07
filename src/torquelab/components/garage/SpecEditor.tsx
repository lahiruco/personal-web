'use client';

import { Lock } from 'lucide-react';
import type { EngineProfile, TurboType } from '@/torquelab/types';
import { SPEC_FIELDS, SPEC_GROUPS } from '@/torquelab/data/engines/specFields';
import { useTorqueLab } from '@/torquelab/hooks/useTorqueLab';
import { LABELS } from '@/torquelab/lib/format';
import { cn } from '@/torquelab/lib/cn';
import { Panel, Tag } from '@/torquelab/components/ui';
import { SpecField } from './SpecField';

function FixedRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between border border-dashed border-tl-line px-3 py-2.5">
      <span className="text-[11px] font-semibold uppercase tracking-[0.1em] text-tl-steel">{label}</span>
      <span className="flex items-center gap-1.5 text-[13px] text-tl-fg">
        {value}
        <Lock size={11} className="text-tl-dim" aria-label="Fixed for this platform" />
      </span>
    </div>
  );
}

export function SpecEditor({ engine }: { engine: EngineProfile }) {
  const { mode, updateEngine, stockOf } = useTorqueLab();
  const stock = stockOf(engine);
  const beginner = mode === 'beginner';
  const hiddenCount = SPEC_FIELDS.filter((f) => !f.beginner).length;

  return (
    <div className="space-y-5">
      {beginner && (
        <div className="flex flex-wrap items-center gap-2 border border-tl-line bg-tl-panel/70 px-4 py-2.5 text-xs text-tl-muted">
          <Tag tone="default">Beginner view</Tag>
          Showing core parameters with explanations. {hiddenCount} further parameters are available in Advanced mode.
        </div>
      )}

      {SPEC_GROUPS.map((g) => {
        const fields = SPEC_FIELDS.filter((f) => f.group === g.id && (!beginner || f.beginner));
        const showFixed = g.id === 'fuel' || g.id === 'induction';
        if (!fields.length && !showFixed) return null;
        return (
          <Panel key={g.id} title={g.label} code={g.code}>
            <div className={cn('grid gap-3', beginner ? 'sm:grid-cols-2' : 'sm:grid-cols-2 2xl:grid-cols-3')}>
              {fields.map((f) => (
                <SpecField
                  key={f.key}
                  field={f}
                  value={f.get(engine)}
                  stockValue={stock ? f.get(stock) : undefined}
                  showHelp={beginner}
                  onCommit={(v) => updateEngine(engine.id, (e) => f.set(e, v))}
                />
              ))}
            </div>

            {g.id === 'induction' && (
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                {beginner ? (
                  <FixedRow label="Turbocharger" value={LABELS.turbo[engine.induction.turbo]} />
                ) : (
                  <label className="flex items-center justify-between gap-3 border border-tl-line bg-tl-bg/70 px-3 py-2">
                    <span className="text-[11px] font-semibold uppercase tracking-[0.1em] text-tl-steel">Turbocharger</span>
                    <select
                      value={engine.induction.turbo}
                      onChange={(e) =>
                        updateEngine(engine.id, (x) => ({
                          ...x,
                          induction: { ...x.induction, turbo: e.target.value as TurboType },
                        }))
                      }
                      className={cn(
                        'h-8 border border-tl-line2 bg-tl-panel px-2 text-[13px] outline-none',
                        stock && stock.induction.turbo !== engine.induction.turbo ? 'text-tl-cyan' : 'text-tl-fg',
                      )}
                    >
                      {(Object.keys(LABELS.turbo) as TurboType[]).map((t) => (
                        <option key={t} value={t}>{LABELS.turbo[t]}</option>
                      ))}
                    </select>
                  </label>
                )}
                {beginner ? (
                  <FixedRow label="Intercooler" value={engine.induction.intercooled ? 'Fitted' : 'None'} />
                ) : (
                  <label className="flex cursor-pointer items-center justify-between gap-3 border border-tl-line bg-tl-bg/70 px-3 py-2">
                    <span className="text-[11px] font-semibold uppercase tracking-[0.1em] text-tl-steel">Intercooler</span>
                    <span className="flex items-center gap-2 text-[13px] text-tl-fg">
                      {engine.induction.intercooled ? 'Fitted' : 'None'}
                      <input
                        type="checkbox"
                        checked={engine.induction.intercooled}
                        onChange={(e) =>
                          updateEngine(engine.id, (x) => ({
                            ...x,
                            induction: { ...x.induction, intercooled: e.target.checked },
                          }))
                        }
                        className="h-4 w-4 accent-[#2ee6ff]"
                      />
                    </span>
                  </label>
                )}
              </div>
            )}

            {g.id === 'fuel' && (
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                <FixedRow label="Fuel" value={LABELS.fuel[engine.fuelSystem.fuel]} />
                <FixedRow label="Injection" value={LABELS.injection[engine.fuelSystem.injection]} />
              </div>
            )}
          </Panel>
        );
      })}
    </div>
  );
}
