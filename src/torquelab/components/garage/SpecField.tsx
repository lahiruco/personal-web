'use client';

import { useEffect, useId, useState } from 'react';
import { Minus, Plus, Info } from 'lucide-react';
import type { NumericSpecField } from '@/torquelab/data/engines/specFields';
import { clampToField } from '@/torquelab/data/engines/specFields';
import { fmt } from '@/torquelab/lib/format';
import { cn } from '@/torquelab/lib/cn';

interface SpecFieldProps {
  field: NumericSpecField;
  value: number;
  stockValue?: number;
  showHelp: boolean;
  onCommit: (value: number) => void;
}

export function SpecField({ field, value, stockValue, showHelp, onCommit }: SpecFieldProps) {
  const id = useId();
  const [draft, setDraft] = useState(value.toFixed(field.decimals));
  const [helpOpen, setHelpOpen] = useState(false);

  useEffect(() => setDraft(value.toFixed(field.decimals)), [value, field.decimals]);

  const modified = stockValue !== undefined && Math.abs(stockValue - value) > 1e-9;

  const commit = (raw: number) => {
    const next = clampToField(field, raw);
    if (next === null) {
      setDraft(value.toFixed(field.decimals));
      return;
    }
    setDraft(next.toFixed(field.decimals));
    if (next !== value) onCommit(next);
  };

  return (
    <div
      className={cn(
        'relative border bg-tl-bg/70 px-3 py-2.5 transition-colors',
        modified ? 'border-tl-cyan/45' : 'border-tl-line hover:border-tl-line2',
      )}
    >
      {modified && <span className="absolute inset-y-0 left-0 w-[2px] bg-tl-cyan" aria-hidden />}
      <div className="flex items-center justify-between gap-2">
        <label htmlFor={id} className="text-[11px] font-semibold uppercase tracking-[0.1em] text-tl-steel">
          {field.label}
        </label>
        {!showHelp && (
          <button
            type="button"
            aria-label={`About ${field.label}`}
            aria-expanded={helpOpen}
            onClick={() => setHelpOpen((o) => !o)}
            className={cn('text-tl-dim hover:text-tl-cyan', helpOpen && 'text-tl-cyan')}
          >
            <Info size={13} />
          </button>
        )}
      </div>

      <div className="mt-1.5 flex items-center gap-1">
        <button
          type="button"
          aria-label={`Decrease ${field.label}`}
          onClick={() => commit(value - field.step)}
          disabled={value <= field.min}
          className="flex h-8 w-7 items-center justify-center text-tl-dim hover:text-tl-fg disabled:opacity-30"
        >
          <Minus size={13} />
        </button>
        <input
          id={id}
          type="number"
          inputMode="decimal"
          min={field.min}
          max={field.max}
          step={field.step}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={() => commit(parseFloat(draft))}
          onKeyDown={(e) => {
            if (e.key === 'Enter') (e.target as HTMLInputElement).blur();
            if (e.key === 'Escape') setDraft(value.toFixed(field.decimals));
          }}
          className={cn(
            'tl-num h-8 w-full min-w-0 bg-transparent text-center text-2xl font-semibold outline-none',
            modified ? 'text-tl-cyan' : 'text-tl-fg',
          )}
        />
        <button
          type="button"
          aria-label={`Increase ${field.label}`}
          onClick={() => commit(value + field.step)}
          disabled={value >= field.max}
          className="flex h-8 w-7 items-center justify-center text-tl-dim hover:text-tl-fg disabled:opacity-30"
        >
          <Plus size={13} />
        </button>
        {field.unit && <span className="tl-num w-9 shrink-0 text-right text-sm text-tl-muted">{field.unit}</span>}
      </div>

      <div className="mt-1 flex items-center justify-between text-[10.5px] text-tl-dim">
        <span className="tl-num">
          {fmt(field.min, field.decimals)}–{fmt(field.max, field.decimals)}
        </span>
        {stockValue !== undefined && (
          <span className={cn('tl-num', modified && 'text-tl-cyan/80')}>
            Stock {fmt(stockValue, field.decimals)}
          </span>
        )}
      </div>

      {(showHelp || helpOpen) && (
        <p className="mt-2 border-t border-tl-line pt-2 text-xs leading-relaxed text-tl-muted">{field.help}</p>
      )}
    </div>
  );
}
