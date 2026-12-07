'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { FolderKanban, FolderPlus, Save, Unlink } from 'lucide-react';
import type { EngineProfile, SavedCalibration } from '@/torquelab/types';
import { diffCalibration, specFingerprint } from '@/torquelab/engine/calibration';
import { createProject, latestVersion, sameMaps, saveVersion, type ProjectBundle } from '@/torquelab/engine/projects';
import { newId, type ProjectStore } from '@/torquelab/lib/projectStore';
import { useTorqueLab } from '@/torquelab/hooks/useTorqueLab';
import { linkOf, useProjectBundle, useProjectList, useProjectStore } from '@/torquelab/hooks/useProjects';
import { Button, Tag } from '@/torquelab/components/ui';
import { Notice, type NoticeState } from '@/torquelab/components/projects/bits';

const where = (s: ProjectStore) => (s.kind === 'cloud' ? 'your account' : 'this browser');

/**
 * The project context of the calibration being edited: which project and
 * version it came from, whether it has changed since, and saving it as the
 * next version. A calibration outside any project can start one or join one.
 */
export function ProjectBar({ engine, saved }: { engine: EngineProfile; saved: SavedCalibration | null }) {
  const store = useProjectStore();
  const [notice, setNotice] = useState<NoticeState>(null);
  useEffect(() => setNotice(null), [saved?.id]);
  if (!store || !saved) return null;
  return (
    <div className="space-y-2">
      {saved.project ? (
        <Linked key={`${store.kind}:${saved.project.projectId}`} store={store} engine={engine} saved={saved} onNotice={setNotice} />
      ) : (
        <Unlinked key={store.kind} store={store} engine={engine} saved={saved} onNotice={setNotice} />
      )}
      <Notice notice={notice} onClose={() => setNotice(null)} />
    </div>
  );
}

const shell = 'flex flex-wrap items-center gap-2 border border-tl-line bg-tl-panel px-3 py-2.5 text-[12.5px]';
const Code = () => <span className="tl-num text-[11px] font-semibold tracking-[0.14em] text-tl-cyan">PRJ</span>;

function Linked({ store, engine, saved, onNotice }: { store: ProjectStore; engine: EngineProfile; saved: SavedCalibration; onNotice: (n: NoticeState) => void }) {
  const tl = useTorqueLab();
  const link = saved.project!;
  const { bundle, setBundle } = useProjectBundle(store, link.projectId);
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);

  const status = useMemo(() => {
    const latest = bundle ? latestVersion(bundle.versions) : null;
    if (!bundle || !latest) return null;
    const base = bundle.versions.find((v) => v.number === link.version) ?? latest;
    const changed = sameMaps(base.maps, saved.maps) ? 0 : Math.max(1, Object.values(diffCalibration(base.maps, saved.maps)).reduce((a, d) => a + d.changed, 0));
    return { latest, base, changed, unchangedFromLatest: sameMaps(latest.maps, saved.maps) };
  }, [bundle, link.version, saved.maps]);

  if (bundle === undefined)
    return (
      <div className={shell}>
        <Code />
        <span className="text-tl-dim">Loading project “{link.projectName}”…</span>
      </div>
    );

  if (!bundle || !status)
    return (
      <div className={shell}>
        <Code />
        <span className="min-w-0 flex-1 text-tl-muted">
          This calibration came from “{link.projectName}”, which isn’t in {where(store)}.
        </span>
        <Button variant="ghost" className="h-7 px-2" onClick={() => tl.linkCalibration(saved.id, null)}>
          <Unlink size={13} /> Unlink
        </Button>
      </div>
    );

  const { latest, base, changed, unchangedFromLatest } = status;
  const next = latest.number + 1;
  const save = async () => {
    const r = saveVersion(bundle, saved.maps, engine, note, newId(), Date.now());
    if (!r.ok) return onNotice({ tone: 'amber', text: `Nothing new to save — this calibration matches v${latest.number}.` });
    setBusy(true);
    try {
      await store.addVersion(r.version, r.version.createdAt);
      tl.linkCalibration(saved.id, linkOf(r.bundle, r.version));
      setBundle(r.bundle);
      setNote('');
      onNotice({ tone: 'green', text: `Saved as version ${r.version.number} of “${bundle.project.name}”.` });
    } catch (e) {
      onNotice({ tone: 'red', text: (e as Error).message });
    }
    setBusy(false);
  };

  return (
    <div className={shell}>
      <Code />
      <Link href={`/torquelab/projects/${bundle.project.id}`} className="flex min-w-0 items-center gap-1.5 text-tl-fg hover:text-tl-cyan" title="Open the project">
        <FolderKanban size={14} className="shrink-0 text-tl-dim" />
        <span className="truncate font-medium">{bundle.project.name}</span>
      </Link>
      <span className="tl-num text-tl-dim">from v{base.number}</span>
      {changed === 0 ? (
        <Tag tone="green">Saved</Tag>
      ) : (
        <Tag tone="amber">
          {changed} cell{changed === 1 ? '' : 's'} changed since v{base.number}
        </Tag>
      )}
      {base.number !== latest.number && <span className="text-[11.5px] text-tl-dim">Latest is v{latest.number}</span>}
      {!unchangedFromLatest && (
        <form
          className="ml-auto flex w-full min-w-0 items-center gap-2 sm:w-auto"
          onSubmit={(e) => {
            e.preventDefault();
            void save();
          }}
        >
          <input value={note} onChange={(e) => setNote(e.target.value)} maxLength={280} placeholder="Note for this version" aria-label="Version note" className="tl-input h-8 min-w-0 flex-1 sm:w-56" />
          <Button type="submit" variant="primary" className="h-8" disabled={busy}>
            <Save size={13} /> Save as v{next}
          </Button>
        </form>
      )}
    </div>
  );
}

function Unlinked({ store, engine, saved, onNotice }: { store: ProjectStore; engine: EngineProfile; saved: SavedCalibration; onNotice: (n: NoticeState) => void }) {
  const tl = useTorqueLab();
  const { list } = useProjectList(store);
  const fp = specFingerprint(engine);
  const matching = (list ?? []).filter((s) => specFingerprint(s.project.engine) === fp);
  const [busy, setBusy] = useState(false);

  const run = async (fn: () => Promise<{ bundle: ProjectBundle; number: number; text: string }>) => {
    setBusy(true);
    try {
      const { bundle, number, text } = await fn();
      tl.linkCalibration(saved.id, { projectId: bundle.project.id, projectName: bundle.project.name, version: number });
      onNotice({ tone: 'green', text });
    } catch (e) {
      onNotice({ tone: 'red', text: (e as Error).message });
    }
    setBusy(false);
  };

  const start = () =>
    run(async () => {
      const b = createProject({ name: saved.name, description: '', engine, maps: saved.maps, note: `Started from ${saved.name}` }, { project: newId(), version: newId() }, Date.now());
      await store.addBundle(b);
      return { bundle: b, number: 1, text: `Started project “${b.project.name}” with this calibration as version 1.` };
    });

  const addTo = (projectId: string) =>
    run(async () => {
      const b = await store.get(projectId);
      if (!b) throw new Error('That project no longer exists.');
      const r = saveVersion(b, saved.maps, engine, `From ${saved.name}`, newId(), Date.now());
      const n = latestVersion(b.versions)?.number ?? 0;
      if (!r.ok) return { bundle: b, number: n, text: `This calibration already matches v${n} of “${b.project.name}”, so it’s now linked to it — nothing new was saved.` };
      await store.addVersion(r.version, r.version.createdAt);
      return { bundle: r.bundle, number: r.version.number, text: `Saved as version ${r.version.number} of “${b.project.name}”.` };
    });

  return (
    <div className={shell}>
      <Code />
      <span className="min-w-0 flex-1 text-tl-muted">Not in a project. Keep versions of this calibration to compare and go back to.</span>
      <Button variant="secondary" className="h-8" disabled={busy} onClick={start}>
        <FolderPlus size={13} /> Start a project
      </Button>
      {matching.length > 0 && (
        <select
          value=""
          disabled={busy}
          onChange={(e) => e.target.value && void addTo(e.target.value)}
          aria-label="Save to an existing project"
          className="tl-input h-8 w-auto py-0"
        >
          <option value="">Save to project…</option>
          {matching.map((s) => (
            <option key={s.project.id} value={s.project.id}>
              {s.project.name} (as v{s.versionCount + 1})
            </option>
          ))}
        </select>
      )}
    </div>
  );
}
