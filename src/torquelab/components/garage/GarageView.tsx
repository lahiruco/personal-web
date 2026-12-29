'use client';

import { Copy, RotateCcw, Trash2 } from 'lucide-react';
import { T, useT } from '@/i18n/client';
import { useTorqueLab } from '@/torquelab/hooks/useTorqueLab';
import { deriveEngineFigures } from '@/torquelab/engine';
import { fmt, LABELS } from '@/torquelab/lib/format';
import { cn } from '@/torquelab/lib/cn';
import { Button, PageHeader, Panel, Tag } from '@/torquelab/components/ui';
import { EngineSchematic } from './EngineSchematic';
import { SpecEditor } from './SpecEditor';
import { DerivedFigures, SpecChecks } from './EngineAnalysis';

export function GarageView() {
  const t = useT();
  const { engines, engine, selectEngine, duplicateEngine, restoreEngine, deleteEngine, isModified, stockOf, u } =
    useTorqueLab();
  const modified = isModified(engine);
  const d = deriveEngineFigures(engine);
  const stock = stockOf(engine);

  return (
    <div className="space-y-6">
      <PageHeader
        code="02"
        eyebrow="Virtual Garage"
        title="Engine Configuration"
        description="Choose a virtual engine and adjust its base specification. Changes here define the hardware the calibration and simulator modules will work with."
        actions={
          <>
            <Button onClick={() => duplicateEngine(engine.id)}>
              <Copy size={13} /> {t('Duplicate as variant')}
            </Button>
            <Button
              disabled={!modified}
              onClick={() => {
                if (window.confirm(t(`Restore ${engine.code} to its stock specification? Your edits will be lost.`))) {
                  restoreEngine(engine.id);
                }
              }}
            >
              <RotateCcw size={13} /> {t('Restore stock')}
            </Button>
            {!engine.builtIn && (
              <Button
                variant="danger"
                onClick={() => {
                  if (window.confirm(t(`Delete ${engine.code}? This cannot be undone.`))) deleteEngine(engine.id);
                }}
              >
                <Trash2 size={13} /> {t('Delete')}
              </Button>
            )}
          </>
        }
      />

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_330px] 2xl:grid-cols-[250px_minmax(0,1fr)_340px]">
        {/* Engine list */}
        <div className="min-w-0 xl:col-span-2 2xl:sticky 2xl:top-0 2xl:col-span-1 2xl:self-start">
          <div className="mb-2 flex items-center justify-between px-0.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-tl-dim">
            <span>{t('Engines')}</span>
            <span className="tl-num">{engines.length}</span>
          </div>
          <ul className="flex gap-2 overflow-x-auto pb-1 2xl:flex-col 2xl:overflow-visible">
            {engines.map((e) => {
              const active = e.id === engine.id;
              const ed = deriveEngineFigures(e);
              return (
                <li key={e.id} className="w-[240px] shrink-0 2xl:w-auto">
                  <button
                    type="button"
                    onClick={() => selectEngine(e.id)}
                    aria-pressed={active}
                    className={cn(
                      'relative w-full border px-3 py-3 text-left transition-colors',
                      active ? 'tl-corners border-tl-cyan/50 bg-tl-cyan/[0.05]' : 'border-tl-line bg-tl-panel/80 hover:border-tl-line2',
                    )}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className={cn('tl-num text-[15px] font-semibold', active ? 'text-tl-cyan' : 'text-tl-fg')}>{e.code}</span>
                      <span className="flex gap-1">
                        {!e.builtIn && <Tag tone="muted" className="px-1.5 py-0">{t('Variant')}</Tag>}
                        {isModified(e) && <span className="mt-1 h-1.5 w-1.5 rounded-full bg-tl-amber" title={t('Modified')} />}
                      </span>
                    </div>
                    <div className="mt-0.5 truncate text-xs text-tl-muted">{t(e.name)}</div>
                    <div className="tl-num mt-2 text-xs text-tl-dim">
                      {fmt(ed.displacementL, 1)} L · {u.format('power', e.rated.powerKw)} · {u.format('torque', e.rated.torqueNm)}
                    </div>
                  </button>
                </li>
              );
            })}
          </ul>
          <p className="mt-3 hidden text-[11px] leading-relaxed text-tl-dim 2xl:block">
            {t('Additional reference engines (petrol, larger diesels) will be added in later milestones.')}
          </p>
        </div>

        {/* Main column */}
        <div className="min-w-0 space-y-5">
          <Panel corners bodyClassName="p-0">
            <div className="grid 2xl:grid-cols-[1fr_1.15fr]">
              <div className="border-b border-tl-line p-5 2xl:border-b-0 2xl:border-r">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="tl-num text-[11px] font-semibold tracking-[0.14em] text-tl-cyan">{engine.code}</span>
                  {modified ? <Tag tone="amber">{t('Modified')}</Tag> : <Tag tone="green">{t('Stock')}</Tag>}
                  {!engine.builtIn && stock && <Tag tone="muted"><T>Based on {stock.code}</T></Tag>}
                </div>
                <h2 className="mt-2 font-tech text-[26px] font-bold uppercase leading-tight tracking-[0.02em]">{t(engine.name)}</h2>
                <p className="mt-2 text-[13px] leading-relaxed text-tl-muted">{t(engine.description)}</p>
                <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2.5 text-[13px]">
                  {[
                    ['Configuration', `Inline ${engine.geometry.cylinders}-cylinder`],
                    ['Displacement', `${fmt(d.displacementL, 1)} L`],
                    ['Fuel', LABELS.fuel[engine.fuelSystem.fuel]],
                    ['Induction', LABELS.induction[engine.induction.type]],
                    ['Injection', LABELS.injection[engine.fuelSystem.injection]],
                    ['Valvetrain', `DOHC ${engine.geometry.valvesPerCylinder * engine.geometry.cylinders}v`],
                  ].map(([k, v]) => (
                    <div key={k}>
                      <dt className="text-[10.5px] font-semibold uppercase tracking-[0.12em] text-tl-dim">{t(k)}</dt>
                      <dd className="text-tl-fg">{t(v)}</dd>
                    </div>
                  ))}
                </dl>
              </div>
              <div className="flex items-center justify-center bg-tl-bg/60 p-4 [&>svg]:max-w-[560px]">
                <EngineSchematic engine={engine} />
              </div>
            </div>
            <div className="border-t border-tl-line px-5 py-2.5 text-[11px] text-tl-dim">
              {t('Educational sample specification — representative of its class, not data for any real vehicle.')}
            </div>
          </Panel>

          <SpecEditor engine={engine} />
        </div>

        {/* Analysis column */}
        <div className="space-y-5 xl:sticky xl:top-0 xl:self-start">
          <DerivedFigures engine={engine} />
          <SpecChecks engine={engine} />
        </div>
      </div>
    </div>
  );
}
