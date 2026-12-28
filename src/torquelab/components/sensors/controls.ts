import { cn } from '@/torquelab/lib/cn';

/** Small toggle button: 44 px tall on touch screens, compact on larger ones. */
export const chip = (on: boolean, extra?: string) =>
  cn(
    'inline-flex h-11 items-center justify-center gap-1.5 border px-3 text-[12px] font-semibold transition-colors duration-200 disabled:opacity-40 sm:h-8',
    on ? 'border-tl-cyan/60 bg-tl-cyan/[0.08] text-tl-cyan' : 'border-tl-line2 text-tl-muted hover:border-tl-steel hover:text-tl-fg',
    extra,
  );
