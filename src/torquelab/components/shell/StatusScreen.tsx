'use client';

import { useT } from '@/i18n/client';
import { cn } from '@/torquelab/lib/cn';

/** Full-page message inside the TorqueLab shell: not found, errors, reloads. */
export function StatusScreen({
  code,
  eyebrow,
  title,
  tone = 'cyan',
  children,
  actions,
  footer,
}: {
  code: string;
  eyebrow: string;
  title: string;
  tone?: 'cyan' | 'amber' | 'red';
  children?: React.ReactNode;
  actions?: React.ReactNode;
  footer?: React.ReactNode;
}) {
  const t = useT();
  return (
    <div className="flex min-h-[60vh] items-center justify-center py-6">
      <section className="tl-corners relative w-full max-w-2xl overflow-hidden border border-tl-line bg-tl-panel/80 p-6 md:p-10">
        <div
          className={cn(
            'pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full blur-3xl',
            tone === 'cyan' && 'bg-tl-cyan/[0.07]',
            tone === 'amber' && 'bg-tl-amber/[0.07]',
            tone === 'red' && 'bg-tl-red/[0.07]',
          )}
          aria-hidden
        />
        <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em]">
          <span className={cn('tl-num', tone === 'cyan' ? 'text-tl-cyan' : tone === 'amber' ? 'text-tl-amber' : 'text-tl-red')}>{code}</span>
          <span className="h-px w-6 bg-tl-line2" aria-hidden />
          <span className="text-tl-dim">{t(eyebrow)}</span>
        </div>
        <h1 className="mt-3 font-tech text-[34px] font-bold uppercase leading-none tracking-[0.02em] text-tl-fg md:text-[44px]">{t(title)}</h1>
        {children && <div className="mt-4 space-y-3 text-sm leading-relaxed text-tl-muted">{children}</div>}
        {actions && <div className="mt-6 flex flex-wrap gap-2">{actions}</div>}
        {footer && <div className="mt-6 border-t border-tl-line pt-4">{footer}</div>}
      </section>
    </div>
  );
}
