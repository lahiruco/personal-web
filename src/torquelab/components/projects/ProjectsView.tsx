'use client';

import { useRef, useState } from 'react';
import { Link, T, useGoTo, useT } from '@/i18n/client';
import { Cloud, Download, FolderOpen, FolderPlus, HardDrive, Trash2, Upload, X } from 'lucide-react';
import { specFingerprint } from '@/torquelab/engine/calibration';
import {
  createProject,
  exportProjects,
  parseProjectFile,
  projectFileName,
  rekeyImported,
  type ProjectBundle,
  type ProjectSummary,
} from '@/torquelab/engine/projects';
import { newId, type ProjectStore } from '@/torquelab/lib/projectStore';
import { useTorqueLab } from '@/torquelab/hooks/useTorqueLab';
import { useStockCalibration } from '@/torquelab/hooks/useStockCalibration';
import { downloadJson, formatWhen, useProjectLinks, useProjectList, useProjectStore } from '@/torquelab/hooks/useProjects';
import { Button, PageHeader, Panel, Tag } from '@/torquelab/components/ui';
import { useAccount } from '@/torquelab/hooks/useAccount';
import { Field, Notice, type NoticeState } from './bits';
import { LocalUpload } from './LocalUpload';

export function ProjectsView() {
  const t = useT();
  const store = useProjectStore();
  if (!store) return <div className="py-24 text-center text-sm text-tl-dim">{t('Loading workspace…')}</div>;
  return <ProjectsList key={store.kind} store={store} />;
}

function ProjectsList({ store }: { store: ProjectStore }) {
  const t = useT();
  const { list, error, refresh } = useProjectList(store);
  const account = useAccount();
  const [creating, setCreating] = useState(false);
  const [notice, setNotice] = useState<NoticeState>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const exportAll = async () => {
    if (!list?.length) return;
    const bundles = (await Promise.all(list.map((s) => store.get(s.project.id)))).filter((b): b is ProjectBundle => !!b);
    const now = Date.now();
    downloadJson(exportProjects(bundles, now), projectFileName(bundles, now));
  };

  const importFile = async (file: File) => {
    try {
      const r = parseProjectFile(await file.text());
      if (!r.ok) return setNotice({ tone: 'red', text: `Couldn’t import “${file.name}”: ${r.error}` });
      const taken = (list ?? []).map((s) => s.project.name);
      const bundles = rekeyImported(r.bundles, taken, newId, Date.now());
      for (const b of bundles) await store.addBundle(b);
      setNotice({
        tone: r.warnings.length ? 'amber' : 'green',
        text: `Imported ${bundles.map((b) => `“${b.project.name}”`).join(', ')}.${r.warnings.length ? ` ${r.warnings.join(' ')}` : ''}`,
      });
    } catch (e) {
      setNotice({ tone: 'red', text: (e as Error).message });
    }
    await refresh();
  };

  return (
    <div className="space-y-5">
      <PageHeader
        code="08"
        eyebrow="My Projects"
        title="My Projects"
        description="Keep calibration work as projects: save versions as you go, compare any two, and reopen them in the Calibration editor."
        actions={
          <>
            <Button variant="primary" onClick={() => setCreating(true)}>
              <FolderPlus size={14} /> {t('New project')}
            </Button>
            <Button onClick={() => fileRef.current?.click()} title={t('Import a TorqueLab project file (.json)')}>
              <Upload size={14} /> {t('Import')}
            </Button>
            {!!list?.length && (
              <Button variant="ghost" onClick={exportAll} title={t('Download every project as one file')}>
                <Download size={14} /> {t('Export all')}
              </Button>
            )}
            <input
              ref={fileRef}
              type="file"
              accept="application/json,.json"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                e.target.value = '';
                if (f) void importFile(f);
              }}
            />
          </>
        }
      />

      <Notice notice={notice} onClose={() => setNotice(null)} />
      {error && <Notice notice={{ tone: 'red', text: error }} />}
      {creating && <NewProject store={store} onClose={() => setCreating(false)} />}
      {store.kind === 'cloud' && list && <LocalUpload cloud={store} cloudList={list} onChanged={refresh} onNotice={setNotice} />}

      {list === null ? (
        <div className="py-16 text-center text-sm text-tl-dim">{t('Loading projects…')}</div>
      ) : list.length === 0 ? (
        !creating && <EmptyState onNew={() => setCreating(true)} />
      ) : (
        <ul className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3">
          {list.map((s) => (
            <ProjectCard key={s.project.id} s={s} store={store} onChanged={refresh} onNotice={setNotice} />
          ))}
        </ul>
      )}

      <p className="flex items-start gap-2 text-[11.5px] text-tl-dim">
        {store.kind === 'cloud' ? <Cloud size={13} className="mt-0.5 shrink-0" /> : <HardDrive size={13} className="mt-0.5 shrink-0" />}
        <span>
          {t(store.kind === 'cloud'
            ? `Projects are saved to your account${account.user ? ` (${account.user.email})` : ''} and available wherever you sign in.`
            : 'Projects are saved in this browser. Export them to keep a copy or move them to another device.')}
          {store.kind === 'browser' && account.status === 'signedOut' && (
            <>
              {' '}
              <Link href="/torquelab/settings#account" className="text-tl-cyan underline decoration-tl-cyan/40 underline-offset-2 hover:decoration-tl-cyan">
                {t('Sign in to keep them in your account →')}
              </Link>
            </>
          )}
        </span>
      </p>
    </div>
  );
}

function EmptyState({ onNew }: { onNew: () => void }) {
  const t = useT();
  return (
    <Panel>
      <div className="flex flex-col items-center py-10 text-center">
        <FolderOpen size={30} className="text-tl-dim" />
        <div className="mt-3 font-tech text-xl font-bold uppercase tracking-[0.04em] text-tl-fg">{t('No projects yet')}</div>
        <p className="mt-1 max-w-md text-[13px] text-tl-muted">
          {t('Start a project from the stock calibration or one you’ve edited. Each time you save, TorqueLab keeps a numbered version you can compare or go back to.')}
        </p>
        <Button variant="primary" className="mt-5" onClick={onNew}>
          <FolderPlus size={14} /> {t('New project')}
        </Button>
      </div>
    </Panel>
  );
}

function NewProject({ store, onClose }: { store: ProjectStore; onClose: () => void }) {
  const t = useT();
  const tl = useTorqueLab();
  const goTo = useGoTo();
  const stock = useStockCalibration(tl.engine);
  const saved = tl.calibrationsFor(tl.engine.id);
  const [source, setSource] = useState(tl.activeCalibrationFor(tl.engine.id)?.id ?? 'stock');
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const cal = saved.find((c) => c.id === source) ?? stock;
  const stale = cal !== stock && 'specFingerprint' in cal && cal.specFingerprint !== specFingerprint(tl.engine);

  const create = async () => {
    setBusy(true);
    try {
      const b = createProject(
        { name: name || `${tl.engine.code} · ${cal.name}`, description, engine: tl.engine, maps: cal.maps, note: note || `Started from ${cal.name}` },
        { project: newId(), version: newId() },
        Date.now(),
      );
      await store.addBundle(b);
      // A saved calibration used as the start now belongs to this project.
      if (cal !== stock) tl.linkCalibration(cal.id, { projectId: b.project.id, projectName: b.project.name, version: 1 });
      goTo(`/torquelab/projects/${b.project.id}`);
    } catch (e) {
      setErr((e as Error).message);
      setBusy(false);
    }
  };

  return (
    <Panel title="New project" code="NEW" actions={<Button variant="ghost" className="h-7 px-2" onClick={onClose} aria-label={t('Cancel')}><X size={14} /></Button>}>
      <div className="grid gap-4 md:grid-cols-2">
        <Field label="Name">
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder={`${tl.engine.code} · ${cal.name}`} maxLength={80} className="tl-input" autoFocus />
        </Field>
        <Field label="Start from" hint={`Calibrations for the selected engine, ${tl.engine.code}. Switch engines in the Virtual Garage.`}>
          <select value={source} onChange={(e) => setSource(e.target.value)} className="tl-input">
            <option value="stock">{t('Stock calibration')}</option>
            {saved.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
                {t(c.project ? ` (in “${c.project.projectName}”)` : '')}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Description (optional)">
          <textarea value={description} onChange={(e) => setDescription(e.target.value)} maxLength={500} rows={2} className="tl-input h-auto py-1.5" placeholder={t('What are you trying to learn or change?')} />
        </Field>
        <Field label="Note for version 1 (optional)">
          <input value={note} onChange={(e) => setNote(e.target.value)} maxLength={280} placeholder={t(`Started from ${cal.name}`)} className="tl-input" />
        </Field>
      </div>
      {stale && <p className="mt-3 text-[12px] text-tl-amber">{t('This calibration was made before the engine’s specification changed. The project will use the engine as it is now.')}</p>}
      {err && <p className="mt-3 text-[12px] text-tl-red">{t(err)}</p>}
      <div className="mt-4 flex gap-2">
        <Button variant="primary" disabled={busy} onClick={create}>
          <FolderPlus size={14} /> {t('Create project')}
        </Button>
        <Button variant="ghost" onClick={onClose}>
          {t('Cancel')}
        </Button>
      </div>
    </Panel>
  );
}

function ProjectCard({ s, store, onChanged, onNotice }: { s: ProjectSummary; store: ProjectStore; onChanged: () => void; onNotice: (n: NoticeState) => void }) {
  const t = useT();
  const tl = useTorqueLab();
  const links = useProjectLinks();
  const [confirm, setConfirm] = useState(false);
  const p = s.project;
  const fp = specFingerprint(p.engine);
  const inWorkspace = tl.engines.some((e) => specFingerprint(e) === fp);
  const href = `/torquelab/projects/${p.id}`;

  const exportOne = async () => {
    const b = await store.get(p.id);
    if (b) downloadJson(exportProjects([b], Date.now()), projectFileName([b], Date.now()));
  };
  const remove = async () => {
    try {
      await store.deleteProject(p.id);
      links.unlink(p.id);
      onNotice({ tone: 'green', text: `Deleted “${p.name}”.` });
    } catch (e) {
      onNotice({ tone: 'red', text: (e as Error).message });
    }
    onChanged();
  };

  return (
    <li className="flex flex-col border border-tl-line bg-tl-panel">
      <Link href={href} className="group block flex-1 p-4 hover:bg-tl-hover">
        <div className="flex items-center justify-between gap-2">
          <span className="tl-num text-[11px] font-semibold tracking-[0.12em] text-tl-cyan">{p.engine.code}</span>
          <Tag tone="muted">
            <T>{s.versionCount} version{s.versionCount === 1 ? '' : 's'}</T>
          </Tag>
        </div>
        <h2 className="mt-2 truncate font-tech text-[20px] font-bold uppercase leading-tight tracking-[0.02em] text-tl-fg group-hover:text-tl-cyan">{p.name}</h2>
        {p.description && <p className="mt-1 line-clamp-2 text-[12.5px] text-tl-muted">{p.description}</p>}
        {s.latest && (
          <p className="mt-2 truncate text-[12px] text-tl-muted">
            <span className="tl-num text-tl-fg">v{s.latest.number}</span> · {t(s.latest.note)}
          </p>
        )}
        <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px] text-tl-dim">
          <span><T>Updated {formatWhen(p.updatedAt)}</T></span>
          {!inWorkspace && <Tag tone="amber">{t('Engine not in garage')}</Tag>}
        </div>
      </Link>
      <div className="flex items-center gap-1 border-t border-tl-line px-2 py-1.5">
        {confirm ? (
          <>
            <span className="px-2 text-[12px] text-tl-red">{t('Delete this project and all its versions?')}</span>
            <Button variant="danger" className="ml-auto h-7 px-2" onClick={remove}>
              {t('Delete')}
            </Button>
            <Button variant="ghost" className="h-7 px-2" onClick={() => setConfirm(false)}>
              {t('Keep')}
            </Button>
          </>
        ) : (
          <>
            <Button variant="ghost" className="h-7 px-2" onClick={exportOne}>
              <Download size={13} /> {t('Export')}
            </Button>
            <Button variant="ghost" className="ml-auto h-7 px-2 hover:text-tl-red" onClick={() => setConfirm(true)} aria-label={t(`Delete ${p.name}`)}>
              <Trash2 size={13} />
            </Button>
          </>
        )}
      </div>
    </li>
  );
}
