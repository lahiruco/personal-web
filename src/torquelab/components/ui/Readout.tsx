import { useT } from '@/i18n/client';
import { cn } from '@/torquelab/lib/cn';

export type Tone = 'default' | 'cyan' | 'amber' | 'red' | 'green' | 'muted';

const toneText: Record<Tone, string> = {
  default: 'text-tl-fg',
  cyan: 'text-tl-cyan',
  amber: 'text-tl-amber',
  red: 'text-tl-red',
  green: 'text-tl-green',
  muted: 'text-tl-muted',
};

interface ReadoutProps {
  label: string;
  value: string;
  unit?: string;
  sub?: React.ReactNode;
  tone?: Tone;
  size?: 'sm' | 'md' | 'lg';
  /** Tooltip explaining the channel */
  hint?: string;
  className?: string;
}

/** An instrument-style numeric readout. */
export function Readout({ label, value, unit, sub, tone = 'default', size = 'md', hint, className }: ReadoutProps) {
  const t = useT();
  return (
    <div className={cn('min-w-0', className)} title={t(hint)}>
      <div className="text-[10.5px] font-medium uppercase tracking-[0.12em] text-tl-dim">{t(label)}</div>
      <div className="mt-1 flex items-baseline gap-1.5">
        <span
          className={cn(
            'tl-num font-semibold leading-none',
            size === 'lg' && 'text-[40px]',
            size === 'md' && 'text-[28px]',
            size === 'sm' && 'text-xl',
            toneText[tone],
          )}
        >
          {t(value)}
        </span>
        {unit && <span className="tl-num text-sm font-medium text-tl-muted">{unit}</span>}
      </div>
      {sub && <div className="mt-1.5 text-xs text-tl-muted">{t(sub)}</div>}
    </div>
  );
}
