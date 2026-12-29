'use client';

import { useMemo, useState } from 'react';
import { Link, T, useGoTo, useT } from '@/i18n/client';
import { ArrowLeft, Download, GitCompare, History, Pencil, Save, SlidersHorizontal, Trash2 } from 'lucide-react';
import { specFingerprint } from '@/torquelab/engine/calibration';
import { MAP_LABELS } from '@/torquelab/engine/analysis';
import {
  compareVersions,
  exportProjects,
  latestVersion,
  planOpen,
  projectFileName,
  renameProject,
  restoreVersion,
  saveVersion,
  type ProjectBundle,
  type ProjectVersion,
} from '@/torquelab/engine/projects';
import { newId, type ProjectStore } from '@/torquelab/lib/projectStore';
import { useTorqueLab } from '@/torquelab/hooks/useTorqueLab';
import { downloadJson, formatWhen, linkOf, useOpenVersion, useProjectBundle, useProjectLinks, useProjectStore } from '@/torquelab/hooks/useProjects';
import { cn } from '@/torquelab/lib/cn';
import { Button, PageHeader, Panel, Tag } from '@/torquelab/components/ui';
import { Field, Notice, type NoticeState } from './bits';
import { VersionCompare } from './VersionCompare';

export function ProjectView({ projectId }: { projectId: string }) {
  const t = useT();
  const store = useProjectStore();
  if (!store) return <div className="py-24 text-center text-sm text-tl-dim">{t('Loading workspace…')}</div>;
  return <ProjectDetail key={store.kind} store={store} projectId={projectId} />;
}

function ProjectDetail({ store, projectId }: { store: ProjectStore; projectId: string }) {
  const t = useT();
  const { bundle, setBundle, error } = useProjectBundle(store, projectId);
  const [notice, setNotice] = useState<NoticeState>(null);
  const [pair, setPair] = useState<[number, number] | null>(null);

  if (error) return <Notice notice={{ tone: 'red', text: error }} />;
  if (bundle === undefined) return <div className="py-24 text-center text-sm text-tl-dim">{t('Loading project…')}</div>;
  if (bundle === null)
    return (
      <div className="space-y-4 py-16 text-center">
        <p className="text-sm text-tl-muted">
          {t(store.kind === 'cloud'
            ? 'This project isn’t in your account. It may have been deleted, or it may be saved only in a browser — sign out to see that browser’s projects.'
            : 'This project doesn’t exist in this browser. It may have been deleted, saved on another device, or kept in your account — sign in to see it.')}
        </p>
        <Link href="/torquelab/projects" className="text-[13px] text-tl-cyan hover:underline">
          {t('Back to My Projects')}
        </Link>
      </div>
    );

  const versions = [...bundle.versions].sort((a, b) => b.number - a.number);
  const latest = versions[0];
  const compare: [number, number] = pair ?? [versions[1]?.number ?? latest.number, latest.number];

  /** Store first, then show: the page never claims a save that didn't happen. */
  const commit = async (fn: () => Promise<ProjectBundle>, ok: string) => {
    try {
      setBundle(await fn());
      setNotice({ tone: 'green', text: ok });
    } catch (e) {
      setNotice({ tone: 'red', text: (e as Error).message });
    }
  };

  return (
    <div className="space-y-5">
      <Link href="/torquelab/projects" className="inline-flex items-center gap-1.5 text-[12px] text-tl-muted hover:text-tl-cyan">
        <ArrowLeft size={13} /> {t('My Projects')}
      </Link>
      <Header bundle={bundle} store={store} onSaved={(b) => commit(async () => b, 'Project details saved.')} onNotice={setNotice} />
      <Notice notice={notice} onClose={() => setNotice(null)} />

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_360px]">
        <div className="min-w-0 space-y-5">
          <Timeline
            bundle={bundle}
            versions={versions}
            compare={compare}
            onCompare={(v) => setPair([Math.max(1, v.number - 1), v.number])}
            onRestore={(v) =>
              commit(async () => {
                const r = restoreVersion(bundle, v.number, newId(), Date.now());
                if (!r.ok) throw new Error(`Version ${v.number} is the same as the latest version — nothing to restore.`);
                await store.addVersion(r.version, r.version.createdAt);
                setPair([v.number, r.version.number]);
                return r.bundle;
              }, `Version ${v.number} restored as version ${latest.number + 1}.`)
            }
          />
          {bundle.versions.length > 1 ? (
            <VersionCompare bundle={bundle} from={compare[0]} to={compare[1]} onChange={(a, b) => setPair([a, b])} />
          ) : (
            <Panel title="Compare versions" code="CMP">
              <p className="text-[12.5px] text-tl-muted">{t('Save a second version to compare what changed — map by map, and on the simulated dyno.')}</p>
            </Panel>
          )}
        </div>
        <div className="min-w-0 space-y-5">
          <SaveVersion bundle={bundle} latest={latest} onSave={(fn, ok) => commit(fn, ok)} store={store} />
          <EnginePanel bundle={bundle} />
        </div>
      </div>
    </div>
  );
}

function Header({ bundle, store, onSaved, onNotice }: { bundle: ProjectBundle; store: ProjectStore; onSaved: (b: ProjectBundle) => void; onNotice: (n: NoticeState) => void }) {
  const t = useT();
  const goTo = useGoTo();
  const links = useProjectLinks();
  const p = bundle.project;
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(p.name);
  const [description, setDescription] = useState(p.description);
  const [confirm, setConfirm] = useState(false);

  const save = async () => {
    const b = renameProject(bundle, name, description, Date.now());
    try {
      await store.updateProject(b.project);
      links.rename(p.id, b.project.name);
      onSaved(b);
      setEditing(false);
    } catch (e) {
      onNotice({ tone: 'red', text: (e as Error).message });
    }
  };
  const remove = async () => {
    try {
      await store.deleteProject(p.id);
      links.unlink(p.id);
      goTo('/torquelab/projects');
    } catch (e) {
      onNotice({ tone: 'red', text: (e as Error).message });
    }
  };

  if (editing)
    return (
      <Panel title="Project details" code="EDT">
        <div className="grid gap-4 md:grid-cols-2">
          <Field label="Name">
            <input value={name} onChange={(e) => setName(e.target.value)} maxLength={80} className="tl-input" autoFocus />
          </Field>
          <Field label="Description">
            <textarea value={description} onChange={(e) => setDescription(e.target.value)} maxLength={500} rows={2} className="tl-input h-auto py-1.5" />
          </Field>
        </div>
        <div className="mt-4 flex gap-2">
          <Button variant="primary" onClick={save}>
            {t('Save details')}
          </Button>
          <Button variant="ghost" onClick={() => (setEditing(false), setName(p.name), setDescription(p.description))}>
            {t('Cancel')}
          </Button>
        </div>
      </Panel>
    );

  return (
    <PageHeader
      code="08"
      eyebrow={`Project · ${p.engine.code} · created ${formatWhen(p.createdAt)}`}
      title={p.name}
      description={p.description || undefined}
      actions={
        confirm ? (
          <>
            <span className="text-[12px] text-tl-red"><T>Delete this project and its {bundle.versions.length} versions?</T></span>
            <Button variant="danger" onClick={remove}>
              {t('Delete project')}
            </Button>
            <Button variant="ghost" onClick={() => setConfirm(false)}>
              {t('Keep')}
            </Button>
          </>
        ) : (
          <>
            <Button onClick={() => setEditing(true)}>
              <Pencil size={13} /> {t('Edit')}
            </Button>
            <Button onClick={() => downloadJson(exportProjects([bundle], Date.now()), projectFileName([bundle], Date.now()))}>
              <Download size={13} /> {t('Export')}
            </Button>
            <Button variant="ghost" className="hover:text-tl-red" onClick={() => setConfirm(true)} aria-label={t('Delete project')}>
              <Trash2 size={14} />
            </Button>
          </>
        )
      }
    />
  );
}

function Timeline({
  bundle,
  versions,
  compare,
  onCompare,
  onRestore,
}: {
  bundle: ProjectBundle;
  versions: ProjectVersion[];
  compare: [number, number];
  onCompare: (v: ProjectVersion) => void;
  onRestore: (v: ProjectVersion) => void;
}) {
  const t = useT();
  const open = useOpenVersion();
  const latest = versions[0];
  return (
    <Panel title="Versions" code="VER" bodyClassName="p-0" actions={<span className="tl-num text-[11px] text-tl-dim"><T>{versions.length} saved</T></span>}>
      <ol className="divide-y divide-tl-line">
        {versions.map((v, i) => {
          const prev = versions[i + 1];
          const c = prev ? compareVersions(prev, v) : null;
          const inCompare = compare.includes(v.number);
          return (
            <li key={v.id} className={cn('flex flex-col gap-2 px-4 py-3 sm:flex-row sm:items-start', inCompare && 'bg-tl-cyan/[0.04]')}>
              <div className="tl-num w-10 shrink-0 text-[18px] font-semibold text-tl-cyan">v{v.number}</div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[13px] text-tl-fg">{t(v.note)}</span>
                  {v === latest && <Tag tone="cyan">{t('Latest')}</Tag>}
                  {v.restoredFrom !== null && <Tag tone="muted"><T>Restored from v{v.restoredFrom}</T></Tag>}
                </div>
                <div className="mt-0.5 text-[11.5px] text-tl-dim">
                  {formatWhen(v.createdAt)}
                  {c && (
                    <>
                      {' · '}
                      {t(c.changedCells === 0
                        ? 'no map changes from the previous version'
                        : `${c.changedCells} cell${c.changedCells === 1 ? '' : 's'} changed in ${c.changedMaps.map((m) => MAP_LABELS[m]).join(', ')}`)}
                    </>
                  )}
                  {c?.specDiffers && <span className="text-tl-amber"> {t('· engine specification changed')}</span>}
                </div>
              </div>
              <div className="flex shrink-0 flex-wrap gap-1">
                <Button variant="ghost" className="h-7 px-2" onClick={() => open(bundle, v)} title={t('Load this version into the Calibration editor')}>
                  <SlidersHorizontal size={13} /> {t('Open')}
                </Button>
                {prev && (
                  <Button variant="ghost" className="h-7 px-2" onClick={() => onCompare(v)} title={t(`Compare with v${prev.number}`)}>
                    <GitCompare size={13} /> {t('Diff')}
                  </Button>
                )}
                {v !== latest && (
                  <Button variant="ghost" className="h-7 px-2" onClick={() => onRestore(v)} title={t('Save this version again as the newest one')}>
                    <History size={13} /> {t('Restore')}
                  </Button>
                )}
              </div>
            </li>
          );
        })}
      </ol>
    </Panel>
  );
}

function SaveVersion({
  bundle,
  latest,
  store,
  onSave,
}: {
  bundle: ProjectBundle;
  latest: ProjectVersion;
  store: ProjectStore;
  onSave: (fn: () => Promise<ProjectBundle>, ok: string) => void;
}) {
  const t = useT();
  const tl = useTorqueLab();
  const fp = specFingerprint(bundle.project.engine);
  const engine = tl.engines.find((e) => e.id === bundle.project.engine.id && specFingerprint(e) === fp) ?? tl.engines.find((e) => specFingerprint(e) === fp);
  const options = useMemo(() => (engine ? tl.calibrationsFor(engine.id) : []), [engine, tl]);
  const linked = options.filter((c) => c.project?.projectId === bundle.project.id).sort((a, b) => b.updatedAt - a.updatedAt)[0];
  const [chosen, setChosen] = useState<string | null>(null);
  const source = options.find((c) => c.id === chosen) ?? linked ?? (engine ? tl.activeCalibrationFor(engine.id) : null) ?? options[0];
  const [note, setNote] = useState('');

  if (!engine)
    return (
      <Panel title="Save a new version" code="SAV">
        <p className="text-[12.5px] text-tl-muted">
          {t('The project’s engine isn’t in your garage. Open a version first — TorqueLab adds the engine, and your edits can then be saved here.')}
        </p>
      </Panel>
    );

  return (
    <Panel title="Save a new version" code="SAV">
      {options.length === 0 ? (
        <p className="text-[12.5px] text-tl-muted">
          <T>No edited calibrations for {engine.code} yet. Open a version in the Calibration editor, change a map, then come back to save it.</T>
        </p>
      ) : (
        <div className="space-y-3">
          <Field label="From calibration" hint="Calibrations in your workspace for this engine.">
            <select value={source?.id} onChange={(e) => setChosen(e.target.value)} className="tl-input">
              {options.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                  {t(c.project?.projectId === bundle.project.id ? ` (from v${c.project.version})` : '')}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Note">
            <input value={note} onChange={(e) => setNote(e.target.value)} maxLength={280} placeholder={t('What did you change, and why?')} className="tl-input" />
          </Field>
          <Button
            variant="primary"
            className="w-full"
            disabled={!source}
            onClick={() =>
              source &&
              onSave(async () => {
                const r = saveVersion(bundle, source.maps, engine, note, newId(), Date.now());
                if (!r.ok) throw new Error(`“${source.name}” is the same as v${latest.number} — nothing new to save.`);
                await store.addVersion(r.version, r.version.createdAt);
                tl.linkCalibration(source.id, linkOf(r.bundle, r.version));
                setNote('');
                return r.bundle;
              }, `Saved “${source.name}” as version ${latest.number + 1}.`)
            }
          >
            <Save size={14} /> <T>Save as v{latest.number + 1}</T>
          </Button>
        </div>
      )}
    </Panel>
  );
}

function EnginePanel({ bundle }: { bundle: ProjectBundle }) {
  const t = useT();
  const tl = useTorqueLab();
  const e = bundle.project.engine;
  const plan = planOpen(bundle.project, tl.engines, 'preview');
  const match = plan.kind === 'existing' ? tl.engines.find((x) => x.id === plan.engineId) : null;
  return (
    <Panel title="Engine" code="ENG">
      <div className="tl-num text-[16px] font-semibold text-tl-fg">{e.code}</div>
      <div className="text-[12.5px] text-tl-muted">{t(e.name)}</div>
      <p className="mt-2 text-[12px] text-tl-dim">
        {t(match
          ? `Matches “${match.code}” in your garage. Opening a version uses it.`
          : 'Not in your garage with this specification. Opening a version adds it as a variant, so the maps run on the engine they were written for.')}
      </p>
      {latestVersion(bundle.versions)?.specFingerprint !== specFingerprint(e) && (
        <p className="mt-2 text-[12px] text-tl-amber">{t('The latest version was saved against a different engine specification.')}</p>
      )}
    </Panel>
  );
}
