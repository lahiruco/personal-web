'use client';

import { ArrowRight, Shuffle, Stethoscope } from 'lucide-react';
import { T, useT } from '@/i18n/client';
import type { EngineProfile } from '@/torquelab/types';
import { DTC_DEFS, MONITOR_IDS } from '@/torquelab/engine/diagnostics';
import { SCENARIOS } from '@/torquelab/data/diagnostics/explanations';
import { ButtonLink, Panel } from '@/torquelab/components/ui';

/** Dashboard entry to the Diagnostics bench. */
export function DiagnosticsCard({ engine }: { engine: EngineProfile }) {
  const t = useT();
  return (
    <Panel title="Diagnostics" code="DGN" className="flex flex-col" bodyClassName="flex flex-1 flex-col">
      <div className="flex items-center gap-4">
        <div className="flex h-16 w-16 shrink-0 items-center justify-center border border-tl-amber/50 bg-tl-amber/[0.06]">
          <Stethoscope size={22} className="text-tl-amber" />
        </div>
        <div>
          <div className="font-tech text-xl font-bold uppercase tracking-[0.04em]">{t('Fault-finding bench')}</div>
          <p className="mt-0.5 text-[13px] text-tl-muted">
            <T>Break sensors and components on the {engine.code}, drive it, and read the codes, freeze frames and live data the ECU records.</T>
          </p>
        </div>
      </div>
      <div className="mt-4 grid grid-cols-3 gap-px border border-tl-line bg-tl-line text-center">
        {[
          [SCENARIOS.length, 'scenarios'],
          [DTC_DEFS.length, 'fault codes'],
          [MONITOR_IDS.length, 'self-checks'],
        ].map(([n, l]) => (
          <div key={l} className="bg-tl-panel px-2 py-2">
            <div className="tl-num text-[17px] font-semibold text-tl-fg">{t(n)}</div>
            <div className="text-[10.5px] uppercase tracking-[0.1em] text-tl-dim">{t(l)}</div>
          </div>
        ))}
      </div>
      <div className="mt-auto flex flex-wrap items-center gap-2 pt-5">
        <ButtonLink href="/torquelab/diagnostics?mystery=1" variant="primary">
          <Shuffle size={13} /> {t('Mystery fault')}
        </ButtonLink>
        <ButtonLink href="/torquelab/diagnostics" variant="ghost">
          {t('Open diagnostics')} <ArrowRight size={13} />
        </ButtonLink>
      </div>
    </Panel>
  );
}
