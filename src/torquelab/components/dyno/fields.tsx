'use client';

import { useEffect, useId, useState } from 'react';
import { useT } from '@/i18n/client';
import { cn } from '@/torquelab/lib/cn';

/** Compact numeric input: edits freely, clamps and commits on blur or Enter. */
export function NumberField({
  label,
  value,
  unit,
  limits,
  step,
  decimals,
  hint,
  disabled,
  onCommit,
}: {
  label: string;
  value: number;
  unit?: string;
  limits: readonly [number, number];
  step: number;
  decimals: number;
  hint?: string;
  disabled?: boolean;
  onCommit: (v: number) => void;
}) {
  const t = useT();
  const id = useId();
  const [text, setText] = useState(value.toFixed(decimals));
  useEffect(() => setText(value.toFixed(decimals)), [value, decimals]);
  const commit = () => {
    const v = Number(text);
    if (!Number.isFinite(v)) return setText(value.toFixed(decimals));
    const c = Math.min(limits[1], Math.max(limits[0], Number(v.toFixed(decimals))));
    setText(c.toFixed(decimals));
    if (c !== value) onCommit(c);
  };
  return (
    <label htmlFor={id} className="block min-w-0" title={t(hint)}>
      <span className="block truncate text-[10.5px] font-semibold uppercase tracking-[0.1em] text-tl-dim">{t(label)}</span>
      <span className={cn('mt-1 flex h-8 items-center border border-tl-line2 bg-tl-bg focus-within:border-tl-cyan', disabled && 'opacity-50')}>
        <input
          id={id}
          type="number"
          inputMode="decimal"
          step={step}
          min={limits[0]}
          max={limits[1]}
          value={text}
          disabled={disabled}
          onChange={(e) => setText(e.target.value)}
          onBlur={commit}
          onKeyDown={(e) => {
            if (e.key === 'Enter') (e.target as HTMLInputElement).blur();
          }}
          className="tl-num h-full w-full min-w-0 bg-transparent px-2 text-[13px] text-tl-fg outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none"
        />
        {unit && <span className="shrink-0 pr-2 text-[11px] text-tl-dim">{unit}</span>}
      </span>
    </label>
  );
}

/** Row of mutually exclusive options. */
export function Segmented<T extends string | number>({
  label,
  value,
  options,
  onChange,
  disabled,
}: {
  label: string;
  value: T;
  options: { value: T; label: string; title?: string }[];
  onChange: (v: T) => void;
  disabled?: boolean;
}) {
  const t = useT();
  return (
    <div className="min-w-0">
      <div className="text-[10.5px] font-semibold uppercase tracking-[0.1em] text-tl-dim">{t(label)}</div>
      <div className="mt-1 flex flex-wrap border border-tl-line2" role="radiogroup" aria-label={t(label)}>
        {options.map((o) => (
          <button
            key={String(o.value)}
            type="button"
            role="radio"
            aria-checked={value === o.value}
            title={t(o.title)}
            disabled={disabled}
            onClick={() => onChange(o.value)}
            className={cn(
              'min-w-0 flex-1 px-2.5 py-1.5 text-[11.5px] font-semibold transition-colors disabled:opacity-50',
              value === o.value ? 'bg-tl-cyan/15 text-tl-cyan' : 'text-tl-muted hover:bg-tl-hover hover:text-tl-fg',
            )}
          >
            {t(o.label)}
          </button>
        ))}
      </div>
    </div>
  );
}

export function Toggle({ label, checked, onChange, disabled, hint }: { label: string; checked: boolean; onChange: (v: boolean) => void; disabled?: boolean; hint?: string }) {
  const t = useT();
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      disabled={disabled}
      title={t(hint)}
      onClick={() => onChange(!checked)}
      className="flex items-center gap-2.5 text-[12.5px] text-tl-fg disabled:opacity-50"
    >
      <span className={cn('relative h-4 w-7 border transition-colors', checked ? 'border-tl-cyan bg-tl-cyan/25' : 'border-tl-line2 bg-tl-bg')}>
        <span className={cn('absolute top-[1px] h-2.5 w-2.5 transition-all', checked ? 'left-[13px] bg-tl-cyan' : 'left-[1px] bg-tl-dim')} />
      </span>
      {t(label)}
    </button>
  );
}
