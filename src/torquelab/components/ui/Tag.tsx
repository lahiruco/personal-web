import { useT } from '@/i18n/client';
import { cn } from '@/torquelab/lib/cn';
import type { Tone } from './Readout';

const tones: Record<Tone, string> = {
  default: 'border-tl-line2 text-tl-steel',
  cyan: 'border-tl-cyan/40 text-tl-cyan bg-tl-cyan/[0.06]',
  amber: 'border-tl-amber/40 text-tl-amber bg-tl-amber/[0.06]',
  red: 'border-tl-red/40 text-tl-red bg-tl-red/[0.07]',
  green: 'border-tl-green/40 text-tl-green bg-tl-green/[0.06]',
  muted: 'border-tl-line text-tl-dim',
};

export function Tag({
  children,
  tone = 'default',
  className,
}: {
  children: React.ReactNode;
  tone?: Tone;
  className?: string;
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 whitespace-nowrap border px-2 py-[3px] text-[10.5px] font-semibold uppercase tracking-[0.1em]',
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}

/** Standard label for any computed or modelled number. */
export function SimulatedTag({ label = 'Simulated estimate' }: { label?: string }) {
  const t = useT();
  return (
    <Tag tone="amber">
      <span className="h-1.5 w-1.5 rounded-full bg-tl-amber" aria-hidden />
      {t(label)}
    </Tag>
  );
}
