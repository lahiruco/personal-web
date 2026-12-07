import { ArrowLeft } from 'lucide-react';
import { getModule } from '@/torquelab/lib/navigation';
import { ButtonLink, PageHeader, Panel, Tag } from '@/torquelab/components/ui';

/** Holding page for modules scheduled in later milestones. */
export function ModulePlaceholder({ moduleId }: { moduleId: string }) {
  const m = getModule(moduleId);
  const Icon = m.icon;
  return (
    <div className="space-y-6">
      <PageHeader code={m.code} eyebrow={m.label} title={m.label} description={m.summary} />
      <div className="grid gap-5 lg:grid-cols-[1fr_340px]">
        <Panel title="Scheduled capabilities" code="PLN" corners>
          <ul className="grid gap-px bg-tl-line sm:grid-cols-2">
            {(m.planned ?? []).map((p, i) => (
              <li key={p} className="flex gap-3 bg-tl-panel p-4">
                <span className="tl-num text-xs font-semibold text-tl-cyan">{String(i + 1).padStart(2, '0')}</span>
                <span className="text-[13px] leading-relaxed text-tl-fg">{p}</span>
              </li>
            ))}
          </ul>
        </Panel>
        <Panel title="Module status" code="SYS">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center border border-tl-line2 bg-tl-bg">
              <Icon size={22} className="text-tl-dim" />
            </div>
            <div>
              <Tag tone="muted">Milestone {m.milestone}</Tag>
              <p className="mt-2 text-[13px] text-tl-muted">Not yet online in this build.</p>
            </div>
          </div>
          <div className="mt-5">
            <ButtonLink href="/torquelab" variant="ghost" className="-ml-3">
              <ArrowLeft size={14} /> Back to dashboard
            </ButtonLink>
          </div>
        </Panel>
      </div>
    </div>
  );
}
