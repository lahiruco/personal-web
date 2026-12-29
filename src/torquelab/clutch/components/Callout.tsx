import { AlertTriangle, BookOpen, Calculator, Lightbulb } from 'lucide-react';
import { getT } from '@/i18n/server';
import { cn } from '@/torquelab/lib/cn';

const KINDS = {
  key: { icon: Lightbulb, label: 'Key point', box: 'border-cl-accent bg-cl-accent/[0.06]', ink: 'text-cl-accent' },
  mistake: { icon: AlertTriangle, label: 'Common mistake', box: 'border-cl-amber bg-cl-amber/[0.07]', ink: 'text-cl-amber' },
  note: { icon: BookOpen, label: 'Note', box: 'border-cl-line2 bg-cl-raised/60', ink: 'text-cl-muted' },
  example: { icon: Calculator, label: 'Quick example', box: 'border-cl-violet bg-cl-violet/[0.07]', ink: 'text-cl-violet' },
} as const;

export function Callout({ kind, title, children }: { kind: keyof typeof KINDS; title?: string; children: React.ReactNode }) {
  const t = getT();
  const k = KINDS[kind];
  const Icon = k.icon;
  return (
    <aside className={cn('my-4 border-l-2 px-4 py-3 text-[13.5px] leading-relaxed text-cl-fg', k.box)}>
      <p className={cn('mb-1 flex items-center gap-2 text-[10.5px] font-semibold uppercase tracking-[0.12em]', k.ink)}>
        <Icon size={13} aria-hidden /> {t(title ?? k.label)}
      </p>
      <div className="space-y-2 text-cl-muted [&_strong]:text-cl-fg">{children}</div>
    </aside>
  );
}
