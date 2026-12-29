import { getT, T } from '@/i18n/server';
import { cn } from '@/torquelab/lib/cn';

/** One lettered lesson section (A–I). */
export function LessonSection({ id, letter, title, lead, children }: { id: string; letter: string; title: string; lead?: React.ReactNode; children: React.ReactNode }) {
  const t = getT();
  return (
    <section id={id} aria-labelledby={`${id}-h`} className="scroll-mt-20 border-t border-cl-line pt-8">
      <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-cl-dim">
        <span className="cl-num text-cl-accent"><T>Section {letter}</T></span>
      </p>
      <h2 id={`${id}-h`} className="mt-1.5 font-tech text-[26px] font-bold uppercase leading-tight tracking-[0.02em] text-cl-fg md:text-[30px]">
        {t(title)}
      </h2>
      {lead && <p className="mt-2 max-w-[68ch] text-[15px] leading-relaxed text-cl-muted">{t(lead)}</p>}
      <div className="mt-5">{children}</div>
    </section>
  );
}

/** A sub-heading inside a section. */
export function H3({ id, children }: { id?: string; children: React.ReactNode }) {
  return (
    <h3 id={id} className="mb-2 mt-7 scroll-mt-20 text-[16px] font-semibold text-cl-fg">
      {children}
    </h3>
  );
}

/** Body text with the lesson's reading measure. */
export function P({ children, className }: { children: React.ReactNode; className?: string }) {
  return <p className={cn('my-3 max-w-[72ch] text-[14.5px] leading-[1.7] text-cl-muted [&_strong]:font-semibold [&_strong]:text-cl-fg', className)}>{children}</p>;
}

export function UL({ children }: { children: React.ReactNode }) {
  return <ul className="my-3 max-w-[72ch] list-disc space-y-1.5 pl-5 text-[14.5px] leading-[1.65] text-cl-muted marker:text-cl-accent [&_strong]:font-semibold [&_strong]:text-cl-fg">{children}</ul>;
}

export function OL({ children }: { children: React.ReactNode }) {
  return <ol className="my-3 max-w-[72ch] list-decimal space-y-1.5 pl-5 text-[14.5px] leading-[1.65] text-cl-muted marker:text-cl-dim [&_strong]:font-semibold [&_strong]:text-cl-fg">{children}</ol>;
}

/** Table wrapper that scrolls sideways on small screens. */
export function TableWrap({ caption, children }: { caption?: string; children: React.ReactNode }) {
  const t = getT();
  return (
    <div className="my-4 overflow-x-auto border border-cl-line bg-cl-panel">
      <table className="cl-table min-w-[520px]">
        {caption && <caption className="px-3 pt-2.5 text-left text-[11.5px] text-cl-dim">{t(caption)}</caption>}
        {children}
      </table>
    </div>
  );
}

/** A figure frame for lesson SVGs. */
export function Figure({ code, title, caption, children }: { code: string; title: string; caption?: React.ReactNode; children: React.ReactNode }) {
  const t = getT();
  return (
    <figure className="my-6 min-w-0">
      <div className="border border-cl-line bg-cl-panel">
        <div className="flex h-10 items-center gap-2.5 border-b border-cl-line px-4">
          <span className="cl-num text-[11.5px] font-semibold tracking-[0.14em] text-cl-accent">{t(code)}</span>
          <span className="truncate text-[11px] font-semibold uppercase tracking-[0.14em] text-cl-muted">{t(title)}</span>
        </div>
        <div className="p-3 sm:p-4">{children}</div>
      </div>
      {caption && <figcaption className="mt-1.5 max-w-[72ch] text-[12px] leading-relaxed text-cl-dim">{t(caption)}</figcaption>}
    </figure>
  );
}
