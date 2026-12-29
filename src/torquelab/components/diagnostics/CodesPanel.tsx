'use client';

import { useState } from 'react';
import { ChevronDown, Eraser } from 'lucide-react';
import { T, useT } from '@/i18n/client';
import type { OperatingMode as AppMode } from '@/torquelab/types/app';
import { DTC_BY_CODE, type DtcRecord, type FreezeFrame } from '@/torquelab/engine/diagnostics';
import { CODE_INFO, REACTION_LABEL, STATUS_INFO } from '@/torquelab/data/diagnostics/explanations';
import { fmt } from '@/torquelab/lib/format';
import { cn } from '@/torquelab/lib/cn';
import { Button, Panel, Tag } from '@/torquelab/components/ui';
import { useTorqueLab } from '@/torquelab/hooks/useTorqueLab';

const STATUS_TONE = { pending: 'amber', confirmed: 'red', history: 'muted' } as const;
const STATUS_ORDER = { confirmed: 0, pending: 1, history: 2 } as const;

export function CodesPanel({ codes, mode, onClear }: { codes: DtcRecord[]; mode: AppMode; onClear: () => void }) {
  const t = useT();
  const [open, setOpen] = useState<string | null>(null);
  const [cleared, setCleared] = useState(false);
  const list = [...codes].sort((a, b) => STATUS_ORDER[a.status] - STATUS_ORDER[b.status] || a.firstSeenS - b.firstSeenS);

  return (
    <Panel
      title="Trouble codes"
      code="DTC"
      bodyClassName="p-0"
      actions={
        <Button
          variant="ghost"
          className="h-7 px-2"
          onClick={() => {
            onClear();
            setCleared(true);
          }}
          title={t('Erase stored codes, turn the warning light off and reset every self-check')}
        >
          <Eraser size={13} /> {t('Clear codes')}
        </Button>
      }
    >
      {list.length === 0 ? (
        <div className="p-4 text-[12.5px] text-tl-muted">
          {t(cleared
            ? 'Codes cleared. Every self-check is back to “not run” — if a fault is still there, its code will return once its check runs again.'
            : 'No codes stored. The ECU has not found a problem — or the check that would find it has not run yet.')}
        </div>
      ) : (
        <ul className="divide-y divide-tl-line">
          {list.map((r) => {
            const def = DTC_BY_CODE[r.code];
            const info = CODE_INFO[r.code];
            const expanded = open === r.code;
            return (
              <li key={r.code}>
                <button
                  type="button"
                  onClick={() => setOpen(expanded ? null : r.code)}
                  aria-expanded={expanded}
                  className="flex w-full flex-wrap items-center gap-x-3 gap-y-1 px-4 py-2.5 text-left hover:bg-tl-hover"
                >
                  <span className="tl-num w-14 text-[15px] font-semibold text-tl-fg">{r.code}</span>
                  <span className="min-w-0 flex-1 basis-[calc(100%-5rem)] text-[12.5px] text-tl-fg sm:basis-0">{t(def.title)}</span>
                  <span className="ml-[4.25rem] flex items-center gap-1.5 sm:ml-0">
                    <Tag tone={STATUS_TONE[r.status]}>{t(r.status)}</Tag>
                    {r.active && <Tag tone="cyan">{t('active')}</Tag>}
                    <ChevronDown size={14} className={cn('text-tl-dim transition-transform', expanded && 'rotate-180')} />
                  </span>
                </button>
                {expanded && (
                  <div className="space-y-3 border-t border-tl-line bg-tl-bg/40 px-4 py-3 text-[12px]">
                    <p className="text-tl-fg">{t(info.meaning)}</p>
                    <p className="text-[11.5px] text-tl-dim">{t(STATUS_INFO[r.status])}</p>
                    <div className="flex flex-wrap gap-1.5">
                      {def.reactions.map((x) => (
                        <Tag key={x} tone={x === 'limp' ? 'red' : x === 'mil' ? 'amber' : 'default'}>
                          {t(REACTION_LABEL[x])}
                        </Tag>
                      ))}
                    </div>
                    {r.freezeFrame && <FreezeFrameGrid f={r.freezeFrame} />}
                    <div className="grid gap-3 md:grid-cols-2">
                      <List title="Possible causes" items={info.causes} />
                      <List title="How to narrow it down" items={info.checks} />
                    </div>
                    {mode === 'advanced' && (
                      <p className="tl-num text-[11px] text-tl-dim">
                        <T>First seen {fmt(r.firstSeenS, 1)} s · last {fmt(r.lastSeenS, 1)} s · {r.occurrences} occurrence{r.occurrences === 1 ? '' : 's'} · pending after {def.pendingS} s,
                        confirmed after {def.confirmS} s of failing</T>
                      </p>
                    )}
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </Panel>
  );
}

function FreezeFrameGrid({ f }: { f: FreezeFrame }) {
  const t = useT();
  const { u } = useTorqueLab();
  const cells: [string, string][] = [
    ['Engine speed', `${fmt(f.rpm)} rpm`],
    ['Load', `${fmt(f.loadPct)} %`],
    ['Pedal', `${fmt(f.pedalPct)} %`],
    ['Coolant', u.format('temperature', f.coolantC)],
    ['Boost', u.format('pressure', f.boostBar, 2)],
    ['Rail', u.format('pressure', f.railBar)],
    ['Intake air', u.format('temperature', f.iatC)],
    ['Exhaust', u.format('temperature', f.egtC)],
  ];
  return (
    <div>
      <div className="text-[10.5px] font-semibold uppercase tracking-[0.1em] text-tl-dim">
        <T>Freeze frame · conditions when first detected ({fmt(f.timeS, 1)} s{f.mode === 'limp' ? ', already in limp mode' : ''})</T>
      </div>
      <div className="mt-1.5 grid grid-cols-2 gap-px border border-tl-line bg-tl-line sm:grid-cols-4">
        {cells.map(([k, v]) => (
          <div key={k} className="bg-tl-panel px-2.5 py-1.5">
            <div className="text-[10px] uppercase tracking-[0.08em] text-tl-dim">{t(k)}</div>
            <div className="tl-num text-[12.5px] text-tl-fg">{t(v)}</div>
          </div>
        ))}
      </div>
      <p className="mt-1 text-[11px] text-tl-dim">{t('Freeze-frame values are what the ECU’s sensors read — a faulty sensor shows its wrong value here too.')}</p>
    </div>
  );
}

function List({ title, items }: { title: string; items: string[] }) {
  const t = useT();
  return (
    <div>
      <div className="text-[10.5px] font-semibold uppercase tracking-[0.1em] text-tl-dim">{t(title)}</div>
      <ul className="mt-1 list-disc space-y-0.5 pl-4 text-[12px] text-tl-muted">
        {items.map((i) => (
          <li key={i}>{t(i)}</li>
        ))}
      </ul>
    </div>
  );
}
