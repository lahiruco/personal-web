import { useT } from '@/i18n/client';
interface PageHeaderProps {
  code: string;
  eyebrow: string;
  title: string;
  description?: React.ReactNode;
  actions?: React.ReactNode;
}

export function PageHeader({ code, eyebrow, title, description, actions }: PageHeaderProps) {
  const t = useT();
  return (
    <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
      <div className="min-w-0">
        <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em]">
          <span className="tl-num text-tl-cyan">{code}</span>
          <span className="h-px w-6 bg-tl-line2" aria-hidden />
          <span className="text-tl-dim">{t(eyebrow)}</span>
        </div>
        <h1 className="mt-2 font-tech text-[34px] font-bold uppercase leading-none tracking-[0.02em] text-tl-fg md:text-[40px]">
          {t(title)}
        </h1>
        {description && <p className="mt-3 max-w-2xl text-sm leading-relaxed text-tl-muted">{t(description)}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}
