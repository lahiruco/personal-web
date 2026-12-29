import { Info, OctagonAlert, Play, Square, TriangleAlert } from 'lucide-react';
import { useT } from '@/i18n/client';
import type { SimEvent } from '@/torquelab/hooks/useEngineSimulation';
import { LIMITER_INFO } from '@/torquelab/data/simulator/explanations';
import { cn } from '@/torquelab/lib/cn';
import { Panel } from '@/torquelab/components/ui';

export function EventLog({ events, explain }: { events: SimEvent[]; explain: boolean }) {
  const t = useT();
  return (
    <Panel title="ECU event log" code="LOG" bodyClassName="p-0">
      {events.length === 0 ? (
        <p className="p-4 text-[13px] leading-relaxed text-tl-muted">
          {t('Start the engine and press the pedal. Whenever the ECU limits fuel or protects the engine, it is explained here.')}
        </p>
      ) : (
        <ol className="max-h-[320px] divide-y divide-tl-line overflow-y-auto">
          {events.map((e) => {
            const lim = e.kind === 'start' || e.kind === 'stop' ? null : LIMITER_INFO[e.kind];
            const Icon =
              e.kind === 'start' ? Play : e.kind === 'stop' ? Square : lim?.severity === 'critical' ? OctagonAlert : lim?.severity === 'warning' ? TriangleAlert : Info;
            const tone =
              lim?.severity === 'critical' ? 'text-tl-red' : lim?.severity === 'warning' ? 'text-tl-amber' : lim ? 'text-tl-cyan' : 'text-tl-steel';
            return (
              <li key={e.id} className="flex gap-3 px-4 py-2.5">
                <span className="tl-num w-12 shrink-0 pt-0.5 text-xs text-tl-dim">{e.time.toFixed(1)}s</span>
                <Icon size={14} className={cn('mt-0.5 shrink-0', tone)} />
                <div className="min-w-0">
                  <div className={cn('text-[13px] font-semibold', tone)}>
                    {t(lim ? `${lim.label} — ${lim.short}` : e.kind === 'start' ? 'Engine started' : 'Engine stopped')}
                  </div>
                  {explain && lim && <p className="mt-0.5 text-xs leading-relaxed text-tl-muted">{t(lim.explain)}</p>}
                </div>
              </li>
            );
          })}
        </ol>
      )}
    </Panel>
  );
}
