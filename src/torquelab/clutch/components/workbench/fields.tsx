'use client';

import { useId } from 'react';
import { AlertTriangle, XCircle } from 'lucide-react';
import { useT } from '@/i18n/client';
import { cn } from '@/torquelab/lib/cn';
import { M } from '../Formula';

const inputBase =
  'h-9 min-w-0 border bg-cl-bg px-2.5 text-[13.5px] text-cl-fg outline-none transition-colors placeholder:text-cl-dim focus:border-cl-accent';

interface NumberFieldProps<U extends string> {
  label: string;
  /** TeX symbol shown before the label */
  sym?: string;
  value: string;
  onChange: (v: string) => void;
  unit?: U;
  units?: readonly U[];
  onUnit?: (u: U) => void;
  /** Fixed unit text when there is no unit choice */
  unitText?: string;
  error?: string;
  warning?: string;
  hint?: string;
}

/** Text input for a number with an optional unit selector, error and warning. */
export function NumberField<U extends string>({ label, sym, value, onChange, unit, units, onUnit, unitText, error, warning, hint }: NumberFieldProps<U>) {
  const t = useT();
  const id = useId();
  const msgId = `${id}-msg`;
  const described = error || warning || hint ? msgId : undefined;
  return (
    <div className="min-w-0">
      <label htmlFor={id} className="flex items-baseline gap-1.5 text-[12px] text-cl-muted">
        {sym && (
          <span className="text-cl-fg">
            <M>{sym}</M>
          </span>
        )}
        {t(label)}
      </label>
      <div className="mt-1 flex">
        <input
          id={id}
          type="text"
          inputMode="decimal"
          autoComplete="off"
          spellCheck={false}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          aria-invalid={error ? true : undefined}
          aria-describedby={described}
          className={cn(inputBase, 'cl-num w-full flex-1 text-[15px]', error ? 'border-cl-red' : warning ? 'border-cl-amber/70' : 'border-cl-line2')}
        />
        {units && unit && onUnit ? (
          <select
            aria-label={t(`${label} unit`)}
            value={unit}
            onChange={(e) => onUnit(e.target.value as U)}
            className={cn(inputBase, '-ml-px w-[84px] shrink-0 cursor-pointer border-cl-line2 pr-1 text-[12.5px]')}
          >
            {units.map((u) => (
              <option key={u} value={u}>
                {u}
              </option>
            ))}
          </select>
        ) : (
          unitText !== undefined && (
            <span className="-ml-px flex h-9 w-[84px] shrink-0 items-center border border-cl-line2 bg-cl-raised px-2.5 text-[12.5px] text-cl-dim">{t(unitText || 'no unit')}</span>
          )
        )}
      </div>
      {(error || warning || hint) && (
        <p id={msgId} className={cn('mt-1 flex gap-1.5 text-[11.5px] leading-snug', error ? 'text-cl-red' : warning ? 'text-cl-amber' : 'text-cl-dim')}>
          {error ? <XCircle size={12} className="mt-0.5 shrink-0" aria-hidden /> : warning ? <AlertTriangle size={12} className="mt-0.5 shrink-0" aria-hidden /> : null}
          <span>{t(error ?? warning ?? hint)}</span>
        </p>
      )}
    </div>
  );
}

/** Two-or-more option toggle (radio group). */
export function Segmented<T extends string>({ label, value, options, onChange }: { label: string; value: T; options: { value: T; label: string }[]; onChange: (v: T) => void }) {
  const t = useT();
  const name = useId();
  return (
    <fieldset className="min-w-0">
      <legend className="mb-1 text-[10.5px] font-semibold uppercase tracking-[0.12em] text-cl-dim">{t(label)}</legend>
      <div className="flex border border-cl-line2">
        {options.map((o) => (
          <label
            key={o.value}
            className={cn(
              'flex h-9 flex-1 cursor-pointer items-center justify-center whitespace-nowrap px-2.5 text-[12px] font-semibold transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-cl-accent',
              value === o.value ? 'bg-cl-accent/15 text-cl-accent' : 'text-cl-muted hover:bg-cl-raised hover:text-cl-fg',
            )}
          >
            <input type="radio" name={name} value={o.value} checked={value === o.value} onChange={() => onChange(o.value)} className="sr-only" />
            {t(o.label)}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function UnitSelect<U extends string>({ label, value, units, onChange }: { label: string; value: U; units: readonly U[]; onChange: (u: U) => void }) {
  const t = useT();
  const id = useId();
  return (
    <div className="min-w-0">
      <label htmlFor={id} className="text-[12px] text-cl-muted">
        {t(label)}
      </label>
      <select id={id} value={value} onChange={(e) => onChange(e.target.value as U)} className={cn(inputBase, 'mt-1 block w-full cursor-pointer border-cl-line2')}>
        {units.map((u) => (
          <option key={u} value={u}>
            {u}
          </option>
        ))}
      </select>
    </div>
  );
}

export function Group({ step, title, children }: { step: string; title: string; children: React.ReactNode }) {
  const t = useT();
  return (
    <fieldset className="min-w-0 border border-cl-line bg-cl-panel">
      <legend className="sr-only">{t(title)}</legend>
      <div aria-hidden className="flex h-9 items-center gap-2 border-b border-cl-line px-3.5">
        <span className="cl-num text-[11px] font-semibold tracking-[0.14em] text-cl-accent">{t(step)}</span>
        <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-cl-muted">{t(title)}</span>
      </div>
      <div className="grid gap-3 p-3.5 sm:grid-cols-2 lg:grid-cols-1 2xl:grid-cols-2">{children}</div>
    </fieldset>
  );
}
