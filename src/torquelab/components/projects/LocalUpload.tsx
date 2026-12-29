'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { CloudUpload, HardDrive } from 'lucide-react';
import { T, useT } from '@/i18n/client';
import type { ProjectBundle, ProjectSummary } from '@/torquelab/engine/projects';
import { browserProjectStore, newId, type ProjectStore } from '@/torquelab/lib/projectStore';
import { Button, Panel } from '@/torquelab/components/ui';
import type { NoticeState } from './bits';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Gives a project fresh ids if its old ones can't be used as database keys. */
function cloudReady(b: ProjectBundle): ProjectBundle {
  if (UUID.test(b.project.id) && b.versions.every((v) => UUID.test(v.id))) return b;
  const projectId = newId();
  return { project: { ...b.project, id: projectId }, versions: b.versions.map((v) => ({ ...v, id: newId(), projectId })) };
}

/**
 * Shown when signed in and this browser still holds projects from before:
 * upload the ones the account doesn't have, then optionally clear the
 * browser copies. Nothing is removed from the browser until the user asks.
 */
export function LocalUpload({ cloud, cloudList, onChanged, onNotice }: { cloud: ProjectStore; cloudList: ProjectSummary[]; onChanged: () => void; onNotice: (n: NoticeState) => void }) {
  const t = useT();
  const local = useMemo(() => browserProjectStore(), []);
  const [localList, setLocalList] = useState<ProjectSummary[]>([]);
  const [busy, setBusy] = useState(false);

  const refreshLocal = useCallback(async () => setLocalList(await local.list()), [local]);
  useEffect(() => void refreshLocal(), [refreshLocal]);

  const inCloud = new Set(cloudList.map((s) => s.project.id));
  const pending = localList.filter((s) => !inCloud.has(s.project.id));
  const uploaded = localList.filter((s) => inCloud.has(s.project.id));
  if (!localList.length) return null;

  const upload = async () => {
    setBusy(true);
    const done: string[] = [];
    let failure: string | null = null;
    for (const s of pending) {
      try {
        const b = await local.get(s.project.id);
        if (!b) continue;
        const ready = cloudReady(b);
        await cloud.addBundle(ready);
        // Kept ids keep calibration links working; replaced ids mean the browser copy is now a different project.
        if (ready.project.id !== b.project.id) await local.deleteProject(b.project.id);
        done.push(b.project.name);
      } catch (e) {
        failure = `Couldn’t upload “${s.project.name}”: ${(e as Error).message}`;
        break;
      }
    }
    setBusy(false);
    onNotice(
      failure
        ? { tone: 'red', text: done.length ? `Uploaded ${done.length} project${done.length === 1 ? '' : 's'}. ${failure}` : failure }
        : { tone: 'green', text: `Uploaded ${done.map((n) => `“${n}”`).join(', ')} to your account. The copies in this browser are untouched.` },
    );
    await refreshLocal();
    onChanged();
  };

  const clearUploaded = async () => {
    setBusy(true);
    try {
      for (const s of uploaded) await local.deleteProject(s.project.id);
      onNotice({ tone: 'green', text: `Removed ${uploaded.length} browser cop${uploaded.length === 1 ? 'y' : 'ies'}. The projects stay in your account.` });
    } catch (e) {
      onNotice({ tone: 'red', text: (e as Error).message });
    }
    setBusy(false);
    await refreshLocal();
  };

  return (
    <Panel title="Projects in this browser" code="LOC">
      <div className="space-y-3 text-[12.5px] text-tl-muted">
        {pending.length > 0 && (
          <div className="flex flex-wrap items-center gap-3">
            <CloudUpload size={16} className="text-tl-cyan" />
            <p className="min-w-0 flex-1">
              <T>{pending.length} project{pending.length === 1 ? '' : 's'} saved in this browser {pending.length === 1 ? 'isn’t' : 'aren’t'} in your account yet:{' '}
              <span className="text-tl-fg">{pending.map((s) => s.project.name).join(', ')}</span>.</T>
            </p>
            <Button variant="primary" disabled={busy} onClick={upload}>
              <CloudUpload size={13} /> {t(busy ? 'Uploading…' : `Upload ${pending.length}`)}
            </Button>
          </div>
        )}
        {uploaded.length > 0 && (
          <div className="flex flex-wrap items-center gap-3">
            <HardDrive size={16} className="text-tl-dim" />
            <p className="min-w-0 flex-1">
              <T>{uploaded.length} project{uploaded.length === 1 ? ' is' : 's are'} in your account and still have a copy in this browser. The browser copies are shown again when you sign out.</T>
            </p>
            <Button variant="ghost" disabled={busy} onClick={clearUploaded}>
              {t('Remove browser copies')}
            </Button>
          </div>
        )}
      </div>
    </Panel>
  );
}
