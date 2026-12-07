'use client';

import { useEffect, useState } from 'react';
import { Activity, Copy, FilePlus2, Pencil, Trash2, Check, X, Play } from 'lucide-react';
import type { CalibrationMaps, EngineProfile, SavedCalibration } from '@/torquelab/types';
import { useTorqueLab } from '@/torquelab/hooks/useTorqueLab';
import { Button, ButtonLink, Tag } from '@/torquelab/components/ui';
import { cn } from '@/torquelab/lib/cn';
import { dynoHref } from '@/torquelab/lib/navigation';

/** Pick, create, rename, duplicate and delete the engine's calibrations. */
export function CalibrationBar({ engine, stockMaps, saved, editedCells }: { engine: EngineProfile; stockMaps: CalibrationMaps; saved: SavedCalibration | null; editedCells: number }) {
  const { calibrationsFor, setActiveCalibration, createCalibration, renameCalibration, deleteCalibration } = useTorqueLab();
  const list = calibrationsFor(engine.id);
  const [renaming, setRenaming] = useState(false);
  const [name, setName] = useState(saved?.name ?? '');
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    setRenaming(false);
    setConfirmDelete(false);
    setName(saved?.name ?? '');
  }, [saved?.id, saved?.name]);

  return (
    <div className="flex flex-wrap items-center gap-2 border border-tl-line bg-tl-panel px-3 py-2.5">
      <span className="tl-num text-[11px] font-semibold tracking-[0.14em] text-tl-cyan">CAL</span>
      {renaming && saved ? (
        <form
          className="flex items-center"
          onSubmit={(e) => {
            e.preventDefault();
            renameCalibration(saved.id, name);
            setRenaming(false);
          }}
        >
          <input
            autoFocus
            value={name}
            maxLength={60}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => e.key === 'Escape' && setRenaming(false)}
            aria-label="Calibration name"
            className="h-9 w-56 border border-tl-cyan/50 bg-tl-bg px-2 text-[13px] text-tl-fg outline-none"
          />
          <Button type="submit" variant="ghost" aria-label="Save name" className="px-2.5">
            <Check size={14} />
          </Button>
          <Button variant="ghost" aria-label="Cancel rename" className="px-2.5" onClick={() => setRenaming(false)}>
            <X size={14} />
          </Button>
        </form>
      ) : (
        <select
          value={saved?.id ?? ''}
          onChange={(e) => setActiveCalibration(engine.id, e.target.value || null)}
          aria-label="Active calibration"
          className="h-9 max-w-[260px] border border-tl-line2 bg-tl-bg px-2 text-[13px] text-tl-fg outline-none"
        >
          <option value="">{engine.code} stock (read-only)</option>
          {list.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      )}

      {saved ? (
        <Tag tone={editedCells ? 'cyan' : 'muted'}>{editedCells ? `${editedCells} cells edited` : 'Same as stock'}</Tag>
      ) : (
        <Tag tone="muted">Stock</Tag>
      )}

      <div className="ml-auto flex flex-wrap items-center gap-1.5">
        <Button variant="ghost" onClick={() => createCalibration(engine, stockMaps)} title="New calibration from stock">
          <FilePlus2 size={14} /> New
        </Button>
        {saved && (
          <>
            <Button variant="ghost" onClick={() => createCalibration(engine, saved.maps, `${saved.name} copy`.slice(0, 60))} title="Duplicate">
              <Copy size={14} /> Duplicate
            </Button>
            <Button variant="ghost" onClick={() => setRenaming(true)} title="Rename">
              <Pencil size={14} /> Rename
            </Button>
            {confirmDelete ? (
              <span className="flex items-center gap-1.5 text-xs text-tl-muted">
                Delete “{saved.name}”?
                <Button variant="danger" className={cn('h-8')} onClick={() => deleteCalibration(saved.id)}>
                  Delete
                </Button>
                <Button variant="ghost" className="h-8" onClick={() => setConfirmDelete(false)}>
                  Keep
                </Button>
              </span>
            ) : (
              <Button variant="ghost" onClick={() => setConfirmDelete(true)} title="Delete" aria-label="Delete calibration">
                <Trash2 size={14} />
              </Button>
            )}
          </>
        )}
        <ButtonLink href="/torquelab/simulator" variant="secondary">
          <Play size={13} /> Run in simulator
        </ButtonLink>
        <ButtonLink href={dynoHref(saved?.id ?? null)} variant="secondary">
          <Activity size={13} /> Run on dyno
        </ButtonLink>
      </div>
    </div>
  );
}
