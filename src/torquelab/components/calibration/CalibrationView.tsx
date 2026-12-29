'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import { Link, T, useT } from '@/i18n/client';
import { TriangleAlert } from 'lucide-react';
import type { CalibrationMaps, MapId } from '@/torquelab/types';
import {
  checkCalibration,
  diffCalibration,
  fillBilinear,
  fullRange,
  isMapId,
  normaliseRange,
  offsetCells,
  replaceMap,
  resetCells,
  scaleCells,
  setCells,
  smoothCells,
  type AnyMap,
  type CellRange,
} from '@/torquelab/engine/calibration';
import { defaultTestConditions, type TestConditions } from '@/torquelab/engine/simulation';
import { MAP_LABELS } from '@/torquelab/engine/analysis';
import { MAP_INFO } from '@/torquelab/data/calibration/maps';
import { LESSON_FOR_MAP, getLesson, lessonHref } from '@/torquelab/data/learning/lessons';
import { useTorqueLab } from '@/torquelab/hooks/useTorqueLab';
import { useActiveCalibration } from '@/torquelab/hooks/useActiveCalibration';
import { useMapHistory } from '@/torquelab/hooks/useMapHistory';
import { useComparison } from '@/torquelab/hooks/useComparison';
import { PageHeader, Panel, SimulatedTag, Tag } from '@/torquelab/components/ui';
import { cn } from '@/torquelab/lib/cn';
import { CalibrationBar } from './CalibrationBar';
import { ProjectBar } from './ProjectBar';
import { MapList } from './MapList';
import { MapTable, type Cursor } from './MapTable';
import { MapToolbar, type MapToolbarHandle } from './MapToolbar';
import { MapSliceChart } from './MapSliceChart';
import { ComparisonPanel } from './ComparisonPanel';
import { ChecksList } from './ChecksList';

// Three.js loads only when the 3D view is on screen, and never on the server.
const MapSurface3D = dynamic(() => import('./MapSurface3D').then((m) => m.MapSurface3D), {
  ssr: false,
  loading: Loading3D,
});

function Loading3D() {
  const t = useT();
  return <div className="flex h-[300px] items-center justify-center text-xs text-tl-dim">{t('Loading 3D view…')}</div>;
}

const ORIGIN: Cursor = { col: 0, row: 0 };

export function CalibrationView() {
  const t = useT();
  const { engine, mode, createCalibration, updateCalibrationMaps, hydrated } = useTorqueLab();
  const { stock, active, saved, specChanged } = useActiveCalibration(engine);
  const advanced = mode === 'advanced';

  const [mapId, setMapId] = useState<MapId>('injectionQuantity');
  const [selection, setSelection] = useState<CellRange>({ x0: 0, x1: 0, y0: 0, y1: 0 });
  const [cursor, setCursor] = useState<Cursor>(ORIGIN);
  const [showUsage, setShowUsage] = useState(false);
  const [view, setView] = useState<'slice' | '3d'>('slice');
  const [conditions, setConditions] = useState<TestConditions>(() => defaultTestConditions(engine));
  const [notice, setNotice] = useState<string | null>(null);
  const tableRef = useRef<HTMLDivElement>(null);
  const toolbarRef = useRef<MapToolbarHandle>(null);
  const history = useMapHistory(saved?.id ?? 'stock');
  // The first edit to stock creates a calibration (which resets history);
  // seed the new history with the stock maps so that edit can be undone.
  const undoSeed = useRef<{ maps: CalibrationMaps } | null>(null);
  useEffect(() => {
    if (saved && undoSeed.current) history.record(undoSeed.current.maps);
    undoSeed.current = null;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [saved?.id]);

  // New engine → new speed range for the test.
  useEffect(() => setConditions((c) => ({ ...defaultTestConditions(engine), pedalPct: c.pedalPct, environment: c.environment })), [engine]);

  const map: AnyMap = active.maps[mapId];
  const ref: AnyMap = stock.maps[mapId];
  const info = MAP_INFO[mapId];
  // Keep the selection inside the map (axes change with the engine).
  const sel = useMemo(() => normaliseRange(map, selection), [map, selection]);
  const cur = useMemo(
    () => ({ col: Math.min(cursor.col, map.x.values.length - 1), row: Math.min(cursor.row, (map.kind === '2d' ? map.values.length : 1) - 1) }),
    [cursor, map],
  );

  // Start on the full-load row of the injection map — the row most edits target.
  const selectMap = useCallback(
    (id: MapId, cells?: [number, number][]) => {
      const m = active.maps[id];
      setMapId(id);
      if (cells?.length) {
        const cols = cells.map((c) => c[0]);
        const rows = cells.map((c) => c[1]);
        const r = normaliseRange(m, { x0: Math.min(...cols), x1: Math.max(...cols), y0: Math.min(...rows), y1: Math.max(...rows) });
        setSelection(r);
        setCursor({ col: r.x0, row: r.y0 });
      } else {
        const last = m.kind === '2d' && id === 'injectionQuantity' ? m.values.length - 1 : 0;
        setSelection({ x0: 0, x1: m.x.values.length - 1, y0: last, y1: last });
        setCursor({ col: 0, row: last });
      }
      requestAnimationFrame(() => tableRef.current?.querySelector<HTMLElement>('[role="grid"]')?.focus({ preventScroll: true }));
    },
    [active.maps],
  );

  // Initial selection once the workspace has loaded.
  const didInit = useRef(false);
  useEffect(() => {
    if (!hydrated || didInit.current) return;
    didInit.current = true;
    // `?map=<id>` (from the Learning Centre) opens that map.
    const wanted = new URLSearchParams(window.location.search).get('map');
    if (wanted && isMapId(wanted)) return selectMap(wanted);
    const m = active.maps.injectionQuantity;
    const last = m.values.length - 1;
    setSelection({ x0: 0, x1: m.x.values.length - 1, y0: last, y1: last });
    setCursor({ col: 0, row: last });
  }, [hydrated, active.maps, selectMap]);

  const diffs = useMemo(() => diffCalibration(stock.maps, active.maps), [stock, active]);
  const editedCells = useMemo(() => Object.values(diffs).reduce((a, d) => a + d.changed, 0), [diffs]);
  const checks = useMemo(() => checkCalibration(engine, active), [engine, active]);
  const flagged = useMemo(() => new Set(checks.filter((c) => c.mapId === mapId).flatMap((c) => c.cells.map(([i, j]) => `${i},${j}`))), [checks, mapId]);
  const { result, pending } = useComparison(engine, stock, active, conditions);

  // ── Editing ──────────────────────────────────────────────────────────
  const edit = useCallback(
    (fn: (m: AnyMap) => AnyMap) => {
      const next = fn(active.maps[mapId]);
      const maps = replaceMap(active.maps, next);
      if (saved) {
        history.record(saved.maps);
        updateCalibrationMaps(saved.id, maps);
      } else {
        // Stock is read-only: the first edit creates a working copy.
        undoSeed.current = { maps: active.maps };
        createCalibration(engine, maps);
        setNotice(`Stock is read-only, so your edit started a new calibration. The stock maps are unchanged.`);
      }
    },
    [active.maps, mapId, saved, history, updateCalibrationMaps, createCalibration, engine],
  );

  const onStep = (kind: 'pct' | 'abs', amount: number) => edit((m) => (kind === 'pct' ? scaleCells(m, sel, amount) : offsetCells(m, sel, amount)));
  const undo = () => {
    if (!saved) return;
    const prev = history.undo(saved.maps);
    if (prev) updateCalibrationMaps(saved.id, prev);
  };
  const redo = () => {
    if (!saved) return;
    const next = history.redo(saved.maps);
    if (next) updateCalibrationMaps(saved.id, next);
  };
  const focusTable = () => tableRef.current?.querySelector<HTMLElement>('[role="grid"]')?.focus({ preventScroll: true });

  return (
    <div className="space-y-5">
      <PageHeader
        code="03"
        eyebrow="ECU Calibration"
        title="ECU Calibration"
        description={
          <>
            <T>Edit the virtual ECU&apos;s maps for the {engine.code} and see — on identical test conditions — what each change does to the engine, and why it
            sometimes does nothing at all. Results are a <span className="text-tl-amber">simulated estimate</span>; nothing here can be written to a vehicle.</T>
          </>
        }
        actions={<SimulatedTag label="Virtual ECU · educational" />}
      />

      <CalibrationBar engine={engine} stockMaps={stock.maps} saved={saved} editedCells={editedCells} />
      <ProjectBar engine={engine} saved={saved} />

      {specChanged && (
        <div className="flex items-start gap-2.5 border border-tl-amber/40 bg-tl-amber/[0.06] px-4 py-3 text-[13px] text-tl-amber">
          <TriangleAlert size={15} className="mt-0.5 shrink-0" />
          <span>
            {t('The engine specification changed after this calibration was created. Its maps are kept as they were, so the comparison with the regenerated stock includes differences you did not make.')}
          </span>
        </div>
      )}
      {notice && (
        <div className="flex items-start justify-between gap-3 border border-tl-cyan/40 bg-tl-cyan/[0.05] px-4 py-2.5 text-[13px] text-tl-cyan">
          <span>{t(notice)}</span>
          <button type="button" className="text-xs uppercase tracking-[0.1em] text-tl-dim hover:text-tl-fg" onClick={() => setNotice(null)}>
            {t('Dismiss')}
          </button>
        </div>
      )}

      <div className="grid gap-5 lg:grid-cols-[230px_minmax(0,1fr)]">
        <div className="min-w-0 space-y-5">
          <MapList current={mapId} onSelect={(id) => selectMap(id)} diffs={diffs} checks={checks} />
          <div className="hidden lg:block">
            <ChecksList checks={checks} onJump={selectMap} />
          </div>
        </div>

        <div className="min-w-0 space-y-5">
          <Panel
            title={MAP_LABELS[mapId]}
            code={info.code}
            actions={
              <>
                <Tag tone="muted">{map.unit}</Tag>
                <label className="hidden cursor-pointer items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.1em] text-tl-dim hover:text-tl-fg sm:flex">
                  <input type="checkbox" checked={showUsage} onChange={(e) => setShowUsage(e.target.checked)} className="h-3.5 w-3.5 accent-[#2ee6ff]" />
                  {t('Cells the test reads')}
                </label>
              </>
            }
          >
            <div className="mb-4 grid gap-3 text-[13px] leading-relaxed md:grid-cols-[1fr_1fr]">
              <p className="text-tl-muted">
                <span className="font-semibold text-tl-fg">{t(info.short)}. </span>
                {t(advanced ? info.advanced : info.beginner)}{' '}
                <Link href={lessonHref(LESSON_FOR_MAP[mapId])} className="whitespace-nowrap text-tl-cyan underline decoration-tl-cyan/40 underline-offset-2 hover:decoration-tl-cyan">
                  <T>Lesson: {getLesson(LESSON_FOR_MAP[mapId])?.title} →</T>
                </Link>
              </p>
              <p className="border-l-2 border-tl-amber/50 pl-3 text-tl-muted">
                <span className="text-[10.5px] font-semibold uppercase tracking-[0.12em] text-tl-amber">{t('Raising it ·')} </span>
                {t(info.raise)}
              </p>
            </div>

            <MapToolbar
              ref={toolbarRef}
              map={map}
              info={info}
              selection={sel}
              advanced={advanced}
              canUndo={!!saved && history.canUndo}
              canRedo={!!saved && history.canRedo}
              onStep={onStep}
              onSet={(v) => edit((m) => setCells(m, sel, v))}
              onFill={() => edit((m) => fillBilinear(m, sel))}
              onSmooth={() => edit((m) => smoothCells(m, sel, 0.5))}
              onReset={() => edit((m) => resetCells(m, ref, sel))}
              onSelectAll={() => {
                setSelection(fullRange(map));
                focusTable();
              }}
              onUndo={undo}
              onRedo={redo}
              onDone={focusTable}
            />

            <div ref={tableRef} className="mt-3">
              <MapTable
                map={map}
                reference={ref}
                decimals={info.decimals}
                selection={sel}
                cursor={cur}
                onSelect={(s, c) => {
                  setSelection(s);
                  setCursor(c);
                }}
                flagged={flagged}
                usage={result?.cmp.used[mapId]}
                showUsage={showUsage}
                onStep={(d) => edit((m) => offsetCells(m, sel, d * info.keyStep))}
                onUndo={undo}
                onRedo={redo}
                onTypeStart={advanced ? (ch) => toolbarRef.current?.startEntry(ch) : undefined}
              />
            </div>

            <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-tl-dim">
              <span className="flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 bg-tl-cyan" /> {t('Edited (differs from stock)')}
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-0 w-0 border-b-[6px] border-r-[6px] border-b-tl-amber border-r-transparent" /> {t('Flagged by a check')}
              </span>
              {showUsage && (
                <span className="flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-tl-fg/80" /> {t('Read by the comparison test')}
                </span>
              )}
              <span className="ml-auto hidden md:inline">
                <T>Drag or Shift-click to select · arrows move · Shift+arrows extend · +/− step {info.keyStep} {map.unit}</T>
                {t(advanced ? ' · type a number to set' : '')}{t(' · Ctrl/⌘ Z undo')}
              </span>
            </div>
          </Panel>

          <Panel
            title={view === 'slice' ? 'Map slice' : '3D surface'}
            code="VIS"
            actions={
              <div className="flex border border-tl-line2" role="tablist" aria-label={t('Visualisation')}>
                {(['slice', '3d'] as const).map((v) => (
                  <button
                    key={v}
                    type="button"
                    role="tab"
                    aria-selected={view === v}
                    onClick={() => setView(v)}
                    className={cn('px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.08em]', view === v ? 'bg-tl-cyan/15 text-tl-cyan' : 'text-tl-dim hover:text-tl-fg')}
                  >
                    {t(v === 'slice' ? '2D slice' : '3D surface')}
                  </button>
                ))}
              </div>
            }
          >
            {view === 'slice' || map.kind === '1d' ? (
              <>
                <MapSliceChart map={map} reference={ref} cursor={cur} selection={sel} decimals={info.decimals} />
                {view === '3d' && <p className="mt-2 text-xs text-tl-dim">{t('A 1D curve has no surface — shown as a line.')}</p>}
              </>
            ) : (
              <MapSurface3D map={map} reference={ref} selection={sel} decimals={info.decimals} />
            )}
          </Panel>
        </div>
      </div>

      <ComparisonPanel engine={engine} conditions={conditions} onConditions={setConditions} result={result} pending={pending} hasEdits={editedCells > 0} />

      <div className="lg:hidden">
        <ChecksList checks={checks} onJump={selectMap} />
      </div>

      <p className="border-t border-tl-line pt-4 text-[11.5px] leading-relaxed text-tl-dim">
        {t("TorqueLab's ECU is a teaching model. Its maps, limits and the engine they drive are educational sample data — internally consistent, but not taken from any real vehicle. Nothing in TorqueLab can read from, connect to or write to a real ECU.")}
      </p>
    </div>
  );
}
