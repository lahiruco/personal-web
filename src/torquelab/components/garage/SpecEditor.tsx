'use client';

import { Lock } from 'lucide-react';
import { T, useT } from '@/i18n/client';
import type { EngineProfile, SpecBasis, TurboType } from '@/torquelab/types';
import { SPEC_FIELDS, SPEC_GROUPS } from '@/torquelab/data/engines/specFields';
import { useTorqueLab } from '@/torquelab/hooks/useTorqueLab';
import { LABELS } from '@/torquelab/lib/format';
import { cn } from '@/torquelab/lib/cn';
import { Panel, Tag } from '@/torquelab/components/ui';
import { SpecField } from './SpecField';

function FixedRow({ label, value }: { label: string; value: string }) {
  const tr = useT();
  return (
    <div className="flex items-center justify-between border border-dashed border-tl-line px-3 py-2.5">
      <span className="text-[11px] font-semibold uppercase tracking-[0.1em] text-tl-steel">{tr(label)}</span>
      <span className="flex items-center gap-1.5 text-[13px] text-tl-fg">
        {tr(value)}
        <Lock size={11} className="text-tl-dim" aria-label={tr('Fixed for this platform')} />
      </span>
    </div>
  );
}

export function SpecEditor({ engine }: { engine: EngineProfile }) {
  const tr = useT();
  const { mode, updateEngine, stockOf } = useTorqueLab();
  const stock = stockOf(engine);
  const beginner = mode === 'beginner';
  const hiddenCount = SPEC_FIELDS.filter((f) => !f.beginner).length;
  const validatedCount = SPEC_FIELDS.filter((f) => engine.specBasis?.[f.key]?.kind === 'validated').length;

  const withBasis = (e: EngineProfile, key: string, basis: SpecBasis | null): EngineProfile => {
    const next = { ...(e.specBasis ?? {}) };
    if (basis) next[key] = basis;
    else delete next[key];
    return { ...e, specBasis: next };
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 border border-tl-line bg-tl-panel/70 px-4 py-2.5 text-xs text-tl-muted">
        <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-tl-steel">{tr('Value basis')}</span>
        <span className="border border-dashed border-tl-line2 px-1.5 py-px text-[9.5px] font-semibold uppercase tracking-[0.12em] text-tl-dim">{tr('Assumed')}</span>
        <span>{tr('educational assumption')}</span>
        <span className="border border-tl-green/45 px-1.5 py-px text-[9.5px] font-semibold uppercase tracking-[0.12em] text-tl-green">{tr('Validated')}</span>
        <span>{tr('checked against a source you cite')}</span>
        <span className="tl-num ml-auto text-tl-dim">
          <T>{validatedCount} of {SPEC_FIELDS.length} validated</T>
        </span>
        {!beginner && <span className="basis-full text-[11px] text-tl-dim">{tr('Click a badge to record the source you checked a value against.')}</span>}
      </div>

      {beginner && (
        <div className="flex flex-wrap items-center gap-2 border border-tl-line bg-tl-panel/70 px-4 py-2.5 text-xs text-tl-muted">
          <Tag tone="default">{tr('Beginner view')}</Tag>
          <T>Showing core parameters with explanations. {hiddenCount} further parameters are available in Advanced mode.</T>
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
                  // A validated value that is then changed is no longer the validated value.
                  onCommit={(v) => updateEngine(engine.id, (e) => withBasis(f.set(e, v), f.key, null))}
                  basis={engine.specBasis?.[f.key]}
                  onBasisChange={beginner ? undefined : (b) => updateEngine(engine.id, (e) => withBasis(e, f.key, b))}
                />
              ))}
            </div>

            {g.id === 'induction' && (
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                {beginner ? (
                  <FixedRow label="Turbocharger" value={LABELS.turbo[engine.induction.turbo]} />
                ) : (
                  <label className="flex items-center justify-between gap-3 border border-tl-line bg-tl-bg/70 px-3 py-2">
                    <span className="text-[11px] font-semibold uppercase tracking-[0.1em] text-tl-steel">{tr('Turbocharger')}</span>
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
                        <option key={t} value={t}>{tr(LABELS.turbo[t])}</option>
                      ))}
                    </select>
                  </label>
                )}
                {beginner ? (
                  <FixedRow label="Intercooler" value={engine.induction.intercooled ? 'Fitted' : 'None'} />
                ) : (
                  <label className="flex cursor-pointer items-center justify-between gap-3 border border-tl-line bg-tl-bg/70 px-3 py-2">
                    <span className="text-[11px] font-semibold uppercase tracking-[0.1em] text-tl-steel">{tr('Intercooler')}</span>
                    <span className="flex items-center gap-2 text-[13px] text-tl-fg">
                      {tr(engine.induction.intercooled ? 'Fitted' : 'None')}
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
