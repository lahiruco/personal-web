'use client';

import { Activity, ArrowRight } from 'lucide-react';
import { T, useT } from '@/i18n/client';
import type { EngineProfile } from '@/torquelab/types';
import { compareRuns, type PowerBasis } from '@/torquelab/engine/dyno';
import { BASIS_INFO, TEST_TYPE_INFO, ambientLabel } from '@/torquelab/data/dyno/explanations';
import { useTorqueLab } from '@/torquelab/hooks/useTorqueLab';
import { fmt } from '@/torquelab/lib/format';
import { cn } from '@/torquelab/lib/cn';
import { ButtonLink, Panel, Tag } from '@/torquelab/components/ui';

const BASES: PowerBasis[] = ['rawEngine', 'correctedEngine', 'wheel'];
const SHORT: Record<PowerBasis, string> = { rawEngine: 'Raw', correctedEngine: 'Corrected', wheel: 'Wheel' };

/** Dashboard summary of the engine's latest dyno run and how it compares with the baseline. */
export function DynoCard({ engine }: { engine: EngineProfile }) {
  const t = useT();
  const { dynoRunsFor, hydrated, u } = useTorqueLab();
  const runs = dynoRunsFor(engine.id);
  const latest = runs[runs.length - 1] ?? null;
  const baseline = runs.find((r) => r.baseline) ?? null;
  const cmp = latest && baseline && latest.id !== baseline.id ? compareRuns(baseline.result, latest.result, 'correctedEngine') : null;

  return (
    <Panel title="Virtual Dyno" code="DYN" className="flex flex-col" bodyClassName="flex flex-1 flex-col">
      {!hydrated ? (
        // Runs live in the browser workspace; avoid flashing the empty state before it loads.
        <div className="flex-1 text-[12.5px] text-tl-dim">{t('Loading dyno history…')}</div>
      ) : !latest ? (
        <div className="flex flex-1 items-center gap-4">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center border border-tl-line2 bg-tl-bg">
            <Activity size={22} className="text-tl-dim" />
          </div>
          <div>
            <div className="font-tech text-xl font-bold uppercase tracking-[0.04em]">{t('No dyno runs yet')}</div>
            <p className="mt-0.5 text-[13px] text-tl-muted"><T>Measure the {engine.code}’s power and torque curve, then compare calibrations like for like.</T></p>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="min-w-0">
            <div className="truncate text-[13px] font-semibold text-tl-fg">{latest.name}</div>
            <div className="truncate text-[11.5px] text-tl-dim">
              {latest.result.calibration.name} · {t(TEST_TYPE_INFO[latest.result.config.testType].label)} · {t(ambientLabel(latest.result.config.ambient, u))}
            </div>
          </div>
          <div className="grid grid-cols-3 gap-px border border-tl-line bg-tl-line">
            {BASES.map((b) => (
              <div key={b} className="min-w-0 bg-tl-panel px-2.5 py-2">
                <div title={t(BASIS_INFO[b].short)} className="truncate text-[10px] font-semibold uppercase tracking-[0.1em] text-tl-dim">{t(SHORT[b])}</div>
                <div className="tl-num mt-0.5 text-[17px] font-semibold text-tl-fg">
                  {u.value('power', latest.result.summary[b].peakPowerKw, 1)}
                  <span className="ml-1 text-[11px] font-normal text-tl-muted">{u.label('power')}</span>
                </div>
                <div className="tl-num text-[11px] text-tl-muted">{u.format('torque', latest.result.summary[b].peakTorqueNm)}</div>
              </div>
            ))}
          </div>
          {cmp ? (
            <div className="flex flex-wrap items-center gap-2 text-[12px]">
              <span className="text-tl-muted">{t('vs baseline (corrected)')}</span>
              <span className={cn('tl-num font-semibold', cmp.peakPower.deltaKw >= 0 ? 'text-tl-green' : 'text-tl-red')}>
                {u.delta('power', cmp.peakPower.deltaKw, 1)}
              </span>
              <Tag tone={cmp.fair ? 'green' : 'amber'}>{t(cmp.fair ? 'Like for like' : 'Conditions differ')}</Tag>
            </div>
          ) : (
            <p className="text-[12px] text-tl-dim">{t(baseline ? 'This run is the baseline.' : 'Mark a run as the baseline to track changes against it.')}</p>
          )}
        </div>
      )}
      <div className="mt-auto flex items-center gap-3 pt-5">
        <ButtonLink href="/torquelab/dyno" variant={latest ? 'secondary' : 'primary'}>
          <Activity size={13} /> {t('Open dyno')} <ArrowRight size={13} />
        </ButtonLink>
        {runs.length > 0 && <span className="tl-num text-xs text-tl-dim"><T>{runs.length} run{runs.length === 1 ? '' : 's'} saved</T></span>}
      </div>
    </Panel>
  );
}
