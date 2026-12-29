import { useT } from '@/i18n/client';
import { cn } from '@/torquelab/lib/cn';

interface PanelProps {
  title?: string;
  /** Short channel code shown before the title, e.g. "GEO" */
  code?: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  bodyClassName?: string;
  corners?: boolean;
}

export function Panel({ title, code, actions, children, className, bodyClassName, corners }: PanelProps) {
  const t = useT();
  return (
    <section
      className={cn(
        'min-w-0 border border-tl-line bg-tl-panel',
        corners && 'tl-corners',
        className,
      )}
    >
      {(title || actions) && (
        <header className="flex items-center justify-between gap-3 border-b border-tl-line px-4 h-10">
          <div className="flex items-center gap-2.5 min-w-0">
            {code && (
              <span className="tl-num text-[11px] font-semibold tracking-[0.14em] text-tl-cyan">{code}</span>
            )}
            {title && (
              <h2 className="truncate text-[11px] font-semibold uppercase tracking-[0.14em] text-tl-steel">
                {t(title)}
              </h2>
            )}
          </div>
          {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
        </header>
      )}
      <div className={cn('p-4', bodyClassName)}>{children}</div>
    </section>
  );
}
