'use client';

import { useEffect, useId, useState } from 'react';
import { Minus, Plus, Info } from 'lucide-react';
import { T, useT } from '@/i18n/client';
import type { SpecBasis } from '@/torquelab/types';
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
  /** Where this value comes from; undefined = educational assumption */
  basis?: SpecBasis;
  /** When provided, the user can mark the value validated (citing a source) or revert it */
  onBasisChange?: (basis: SpecBasis | null) => void;
}

function BasisBadge({ basis, onClick, open }: { basis?: SpecBasis; onClick?: () => void; open: boolean }) {
  const t = useT();
  const validated = basis?.kind === 'validated';
  const title = validated
    ? `Validated against: ${basis?.source}`
    : 'Educational assumption — a representative value, not checked against a real engine';
  const cls = cn(
    'border px-1.5 py-px text-[9.5px] font-semibold uppercase tracking-[0.12em]',
    validated ? 'border-tl-green/45 text-tl-green' : 'border-dashed border-tl-line2 text-tl-dim',
    onClick && 'hover:border-tl-cyan/60 hover:text-tl-cyan',
    open && 'border-tl-cyan/60 text-tl-cyan',
  );
  const label = validated ? 'Validated' : 'Assumed';
  return onClick ? (
    <button type="button" title={t(title)} aria-expanded={open} onClick={onClick} className={cls}>
      {t(label)}
    </button>
  ) : (
    <span title={t(title)} className={cls}>
      {t(label)}
    </span>
  );
}

function BasisEditor({ basis, onChange, onClose }: { basis?: SpecBasis; onChange: (b: SpecBasis | null) => void; onClose: () => void }) {
  const t = useT();
  const [source, setSource] = useState(basis?.source ?? '');
  const validated = basis?.kind === 'validated';
  return (
    <div className="mt-2 space-y-2 border-t border-tl-line pt-2">
      <p className="text-[11px] leading-relaxed text-tl-muted">
        {t('Mark this value validated only after checking it against a real source. Changing the value later turns it back into an assumption.')}
      </p>
      <input
        value={source}
        onChange={(e) => setSource(e.target.value)}
        placeholder={t('Source — e.g. manufacturer datasheet, dyno measurement')}
        maxLength={160}
        className="h-8 w-full border border-tl-line2 bg-tl-panel px-2 text-xs text-tl-fg outline-none placeholder:text-tl-dim focus:border-tl-cyan/60"
      />
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          disabled={!source.trim()}
          onClick={() => {
            onChange({ kind: 'validated', source: source.trim() });
            onClose();
          }}
          className="border border-tl-green/50 px-2 py-1 text-[11px] font-semibold uppercase tracking-[0.1em] text-tl-green hover:bg-tl-green/10 disabled:opacity-40"
        >
          {t(validated ? 'Update source' : 'Mark validated')}
        </button>
        {validated && (
          <button
            type="button"
            onClick={() => {
              onChange(null);
              onClose();
            }}
            className="border border-tl-line2 px-2 py-1 text-[11px] font-semibold uppercase tracking-[0.1em] text-tl-muted hover:text-tl-fg"
          >
            {t('Revert to assumption')}
          </button>
        )}
      </div>
    </div>
  );
}

export function SpecField({ field, value, stockValue, showHelp, onCommit, basis, onBasisChange }: SpecFieldProps) {
  const t = useT();
  const id = useId();
  const [draft, setDraft] = useState(value.toFixed(field.decimals));
  const [helpOpen, setHelpOpen] = useState(false);
  const [basisOpen, setBasisOpen] = useState(false);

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
          {t(field.label)}
        </label>
        <span className="flex items-center gap-2">
          <BasisBadge basis={basis} open={basisOpen} onClick={onBasisChange ? () => setBasisOpen((o) => !o) : undefined} />
          {!showHelp && (
            <button
              type="button"
              aria-label={t(`About ${field.label}`)}
              aria-expanded={helpOpen}
              onClick={() => setHelpOpen((o) => !o)}
              className={cn('text-tl-dim hover:text-tl-cyan', helpOpen && 'text-tl-cyan')}
            >
              <Info size={13} />
            </button>
          )}
        </span>
      </div>

      <div className="mt-1.5 flex items-center gap-1">
        <button
          type="button"
          aria-label={t(`Decrease ${field.label}`)}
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
          aria-label={t(`Increase ${field.label}`)}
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
            <T>Stock {fmt(stockValue, field.decimals)}</T>
          </span>
        )}
      </div>

      {basisOpen && onBasisChange && <BasisEditor basis={basis} onChange={onBasisChange} onClose={() => setBasisOpen(false)} />}

      {(showHelp || helpOpen) && (
        <p className="mt-2 border-t border-tl-line pt-2 text-xs leading-relaxed text-tl-muted">{t(field.help)}</p>
      )}
    </div>
  );
}
