'use client';

import { Link, useT } from '@/i18n/client';
import { ArrowRight, Cloud, FolderOpen, FolderPlus, HardDrive } from 'lucide-react';
import { useProjectList, useProjectStore, formatWhen } from '@/torquelab/hooks/useProjects';
import { ButtonLink, Panel, Tag } from '@/torquelab/components/ui';

const SHOWN = 4;

/** Dashboard: the most recently changed projects, from the account or this browser. */
export function RecentProjectsCard() {
  const t = useT();
  const store = useProjectStore();
  const { list, error } = useProjectList(store);
  const recent = (list ?? []).slice(0, SHOWN);

  return (
    <Panel
      title="Recent projects"
      code="PRJ"
      className="flex flex-col"
      bodyClassName="flex flex-1 flex-col"
      actions={
        store && (
          <span className="flex items-center gap-1.5 text-[10.5px] uppercase tracking-[0.12em] text-tl-dim" title={t(store.kind === 'cloud' ? 'Saved to your account' : 'Saved in this browser')}>
            {store.kind === 'cloud' ? <Cloud size={12} /> : <HardDrive size={12} />}
            {t(store.kind === 'cloud' ? 'Account' : 'Browser')}
          </span>
        )
      }
    >
      {error ? (
        <p className="text-[12.5px] text-tl-red">{t(error)}</p>
      ) : list === null ? (
        <div className="py-8 text-center text-xs text-tl-dim">{t('Loading projects…')}</div>
      ) : recent.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center py-4 text-center">
          <FolderOpen size={26} className="text-tl-dim" />
          <div className="mt-3 text-sm font-medium text-tl-fg">{t('No calibration projects yet')}</div>
          <p className="mt-1 max-w-xs text-xs leading-relaxed text-tl-muted">
            {t('Start a project to keep numbered versions of a calibration, compare any two and reopen them later.')}
          </p>
          <ButtonLink href="/torquelab/projects" variant="primary" className="mt-4">
            <FolderPlus size={13} /> {t('New project')}
          </ButtonLink>
        </div>
      ) : (
        <>
          <ul className="-mx-1 divide-y divide-tl-line">
            {recent.map((s) => (
              <li key={s.project.id}>
                <Link href={`/torquelab/projects/${s.project.id}`} className="group flex items-center gap-3 px-1 py-2.5 hover:bg-tl-hover">
                  <span className="tl-num w-16 shrink-0 truncate text-[11px] font-semibold tracking-[0.1em] text-tl-cyan">{s.project.engine.code}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[13px] text-tl-fg group-hover:text-tl-cyan">{s.project.name}</span>
                    <span className="block truncate text-[11px] text-tl-dim">
                      {t(s.latest ? `v${s.latest.number} · ${s.latest.note}` : 'No versions')} · {formatWhen(s.project.updatedAt)}
                    </span>
                  </span>
                  <Tag tone="muted">v{s.latest?.number ?? 0}</Tag>
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-auto pt-4">
            <ButtonLink href="/torquelab/projects" variant="ghost">
              {t(list.length > SHOWN ? `All ${list.length} projects` : 'Open My Projects')} <ArrowRight size={13} />
            </ButtonLink>
          </div>
        </>
      )}
    </Panel>
  );
}
