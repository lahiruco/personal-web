'use client';

import { useState } from 'react';
import { Download, Pencil, Star, Trash2 } from 'lucide-react';
import { T, useT } from '@/i18n/client';
import type { SavedDynoRun } from '@/torquelab/types';
import type { PowerBasis } from '@/torquelab/engine/dyno';
import { TEST_TYPE_INFO, ambientLabel } from '@/torquelab/data/dyno/explanations';
import { MAX_DYNO_RUNS, useTorqueLab } from '@/torquelab/hooks/useTorqueLab';
import { csvFileName, dynoRunCsv } from '@/torquelab/lib/dynoCsv';
import { fmt } from '@/torquelab/lib/format';
import { cn } from '@/torquelab/lib/cn';
import type { UnitSystem } from '@/torquelab/lib/units';
import { Panel } from '@/torquelab/components/ui';

export const MAX_OVERLAY = 4;

function downloadCsv(run: SavedDynoRun, units: UnitSystem) {
  const blob = new Blob([dynoRunCsv(run.name, run.result, units)], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = csvFileName(run.name);
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function RunHistory({
  runs,
  overlay,
  colorOf,
  focusId,
  basis,
  onFocus,
  onToggleOverlay,
  onBaseline,
  onRename,
  onDelete,
}: {
  runs: SavedDynoRun[];
  overlay: string[];
  colorOf: (id: string) => string | null;
  focusId: string | null;
  basis: PowerBasis;
  onFocus: (id: string) => void;
  onToggleOverlay: (id: string) => void;
  onBaseline: (id: string | null) => void;
  onRename: (id: string, name: string) => void;
  onDelete: (id: string) => void;
}) {
  const t = useT();
  const { u } = useTorqueLab();
  const [editing, setEditing] = useState<string | null>(null);
  const [draft, setDraft] = useState('');
  const [confirm, setConfirm] = useState<string | null>(null);
  const list = [...runs].reverse();

  return (
    <Panel
      title="Run history"
      code="LOG"
      actions={<span className="tl-num text-[11px] text-tl-dim"><T>{runs.length}/{MAX_DYNO_RUNS} kept · overlay up to {MAX_OVERLAY}</T></span>}
      bodyClassName="p-0"
    >
      {list.length === 0 ? (
        <p className="p-4 text-[12.5px] text-tl-muted">{t('No runs yet. Start a test — finished runs are saved here in this browser.')}</p>
      ) : (
        <ul className="divide-y divide-tl-line">
          {list.map((r) => {
            const color = colorOf(r.id);
            const on = overlay.includes(r.id);
            const full = !on && overlay.length >= MAX_OVERLAY;
            const f = r.result.summary[basis];
            return (
              <li key={r.id} className={cn('flex flex-wrap items-center gap-x-3 gap-y-1.5 px-4 py-2.5', focusId === r.id && 'bg-tl-raised')}>
                <button
                  type="button"
                  onClick={() => onToggleOverlay(r.id)}
                  disabled={full}
                  aria-pressed={on}
                  title={t(full ? `Up to ${MAX_OVERLAY} runs can be overlaid` : on ? 'Hide from chart' : 'Show on chart')}
                  className={cn('flex h-4 w-4 shrink-0 items-center justify-center border disabled:opacity-30', on ? 'border-transparent' : 'border-tl-line2')}
                  style={on && color ? { background: color } : undefined}
                />
                <button type="button" onClick={() => onFocus(r.id)} className="min-w-0 flex-1 basis-[calc(100%-2rem)] text-left sm:basis-0">
                  {editing === r.id ? (
                    <input
                      autoFocus
                      value={draft}
                      onChange={(e) => setDraft(e.target.value)}
                      onClick={(e) => e.stopPropagation()}
                      onBlur={() => {
                        onRename(r.id, draft);
                        setEditing(null);
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') (e.target as HTMLInputElement).blur();
                        if (e.key === 'Escape') setEditing(null);
                      }}
                      className="h-7 w-full border border-tl-cyan bg-tl-bg px-2 text-[13px] text-tl-fg outline-none"
                    />
                  ) : (
                    <span className="block truncate text-[13px] text-tl-fg">
                      {r.name}
                      {r.baseline && <span className="ml-2 text-[10.5px] font-semibold uppercase tracking-[0.1em] text-tl-amber">{t('Baseline')}</span>}
                    </span>
                  )}
                  <span className="block truncate text-[11px] text-tl-dim">
                    {r.result.calibration.name} · {t(TEST_TYPE_INFO[r.result.config.testType].label)} · {t(ambientLabel(r.result.config.ambient, u))}
                    {t(r.result.config.noise.enabled && ' · noise')} · {new Date(r.createdAt).toLocaleString()}
                  </span>
                </button>
                <span className="tl-num ml-7 shrink-0 text-[12px] text-tl-fg sm:ml-0 sm:text-right">
                  {u.format('power', f.peakPowerKw, 1)}
                  <span className="block text-[11px] text-tl-dim">{u.format('torque', f.peakTorqueNm)}</span>
                </span>
                <div className="ml-auto flex shrink-0 items-center gap-0.5 sm:ml-0">
                  <IconBtn label={r.baseline ? 'Clear baseline' : 'Use as baseline'} onClick={() => onBaseline(r.baseline ? null : r.id)} active={r.baseline}>
                    <Star size={14} fill={r.baseline ? 'currentColor' : 'none'} />
                  </IconBtn>
                  <IconBtn
                    label="Rename"
                    onClick={() => {
                      setDraft(r.name);
                      setEditing(r.id);
                    }}
                  >
                    <Pencil size={13} />
                  </IconBtn>
                  <IconBtn label="Export CSV" onClick={() => downloadCsv(r, u.system)}>
                    <Download size={14} />
                  </IconBtn>
                  {confirm === r.id ? (
                    <span className="flex items-center gap-1 pl-1 text-[11px]">
                      <button type="button" className="font-semibold text-tl-red hover:underline" onClick={() => { onDelete(r.id); setConfirm(null); }}>
                        {t('Delete')}
                      </button>
                      <button type="button" className="text-tl-dim hover:text-tl-fg" onClick={() => setConfirm(null)}>
                        {t('Cancel')}
                      </button>
                    </span>
                  ) : (
                    <IconBtn label="Delete run" onClick={() => setConfirm(r.id)}>
                      <Trash2 size={13} />
                    </IconBtn>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </Panel>
  );
}

function IconBtn({ label, onClick, active, children }: { label: string; onClick: () => void; active?: boolean; children: React.ReactNode }) {
  const t = useT();
  return (
    <button
      type="button"
      aria-label={t(label)}
      title={t(label)}
      onClick={onClick}
      className={cn('flex h-7 w-7 items-center justify-center hover:bg-tl-hover', active ? 'text-tl-amber' : 'text-tl-dim hover:text-tl-fg')}
    >
      {children}
    </button>
  );
}
