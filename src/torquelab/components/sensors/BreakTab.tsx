'use client';

import type { CrankCycle, CrankFault } from '@/torquelab/engine/sensors';
import { swing } from '@/torquelab/engine/sensors';
import { CRANKSHAFT, FAULT_REASON, GAP_REASON, STATUS_TEXT } from '@/torquelab/data/sensors/crankshaft';
import { S } from '@/torquelab/data/sensors/strings';
import { fmt } from '@/torquelab/lib/format';
import { cn } from '@/torquelab/lib/cn';
import { Heading } from './LearnTab';

/** Faults that exist on this circuit at this reading level. */
export const availableFaults = (type: CrankCycle['state']['type'], advanced: boolean): CrankFault[] =>
  CRANKSHAFT.faults.filter((f) => (advanced || f.basic) && !(type === 'inductive' && f.id === 'open-supply')).map((f) => f.id);

export function BreakTab({ cycle, advanced, onFault }: { cycle: CrankCycle; advanced: boolean; onFault: (f: CrankFault | null) => void }) {
  const { type, fault } = cycle.state;
  const list = availableFaults(type, advanced);
  const st = STATUS_TEXT[cycle.decoded.status];
  const v = swing(cycle.ecu);
  const flat = v.max - v.min < 0.05;
  const signal = flat ? `Flat at ${fmt(v.max, 1)} V` : `Swings from ${fmt(v.min, 1)} V to ${fmt(v.max, 1)} V`;
  const code = CRANKSHAFT.codes.find((c) => c.code === cycle.decoded.code);
  const reason = fault ? FAULT_REASON[fault][type] : cycle.decoded.status === 'no-signal' || cycle.decoded.status === 'irregular' ? GAP_REASON[type] : null;

  return (
    <div className="space-y-6">
      <section className="space-y-3">
        <p className="text-[14px] leading-relaxed text-tl-muted">{S.break.intro}</p>
        <div role="radiogroup" aria-label="Fault" className="divide-y divide-tl-line border border-tl-line2">
          {[null, ...CRANKSHAFT.faults.map((f) => f.id)].map((id) => {
            const f = CRANKSHAFT.faults.find((x) => x.id === id);
            const on = fault === id;
            return (
              <button
                key={id ?? 'none'}
                type="button"
                role="radio"
                aria-checked={on}
                hidden={id !== null && !list.includes(id)}
                onClick={() => onFault(id)}
                className={cn('w-full px-3 py-2.5 text-left transition-colors duration-200', on ? (id ? 'bg-tl-red/10' : 'bg-tl-raised') : 'hover:bg-tl-hover')}
              >
                <span className={cn('flex items-center gap-2 text-[14px] font-semibold', on && id ? 'text-tl-red' : 'text-tl-fg')}>
                  <span className={cn('h-2.5 w-2.5 rounded-full border', on ? (id ? 'border-tl-red bg-tl-red' : 'border-tl-cyan bg-tl-cyan') : 'border-tl-dim')} aria-hidden />
                  {f?.name ?? S.break.none}
                </span>
                {f && <span className="mt-0.5 block pl-[18px] text-[13px] leading-snug text-tl-muted">{f.what}</span>}
              </button>
            );
          })}
        </div>
        {!advanced && <p className="text-[12.5px] text-tl-muted">{S.break.more}</p>}
      </section>

      <section className="space-y-3" aria-live="polite">
        <Heading>{S.break.now}</Heading>
        <p className="text-[14px] leading-relaxed text-tl-fg">{signal}{reason ? '.' : ''} {reason && <span className="text-tl-muted">{reason}</span>}</p>
        <Heading>{S.break.believes}</Heading>
        <p className="text-[14px] leading-relaxed text-tl-muted">{st.ecu}</p>
        <Heading>{S.break.driver}</Heading>
        <p className="text-[14px] leading-relaxed text-tl-muted">{st.driver}</p>
        <Heading>{S.break.code}</Heading>
        <p className="text-[14px] text-tl-muted">
          {code ? <><span className="tl-num mr-2 text-[17px] font-semibold text-tl-red">{code.code}</span>{code.title}</> : S.break.noCode}
        </p>
        {cycle.decoded.status === 'no-signal' && <p className="text-[12.5px] leading-relaxed text-tl-muted">{S.break.stillTurning}</p>}
      </section>

      {/* Every explanation stays in the page for search engines and no-script readers. */}
      <div hidden>
        {CRANKSHAFT.faults.map((f) => (
          <p key={f.id}>{f.name}. {FAULT_REASON[f.id].inductive} {FAULT_REASON[f.id].hall}</p>
        ))}
      </div>
    </div>
  );
}
