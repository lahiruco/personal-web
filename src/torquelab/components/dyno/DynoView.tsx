'use client';

import { useEffect, useMemo, useState } from 'react';
import { FastForward, Loader2 } from 'lucide-react';
import { T, useT } from '@/i18n/client';
import type { Calibration } from '@/torquelab/types';
import { engineConstants } from '@/torquelab/engine/simulation';
import { normaliseDynoConfig, resolveDynoConfig, runDyno, type DynoConfig, type PowerBasis } from '@/torquelab/engine/dyno';
import { DYNO_GUIDE, TEST_TYPE_INFO, ambientLabel } from '@/torquelab/data/dyno/explanations';
import { useTorqueLab } from '@/torquelab/hooks/useTorqueLab';
import { useStockCalibration } from '@/torquelab/hooks/useStockCalibration';
import { liveView, useDynoPlayback } from '@/torquelab/hooks/useDynoPlayback';
import { fmt } from '@/torquelab/lib/format';
import { Button, PageHeader, Panel, SimulatedTag, Tag } from '@/torquelab/components/ui';
import { DynoSetupPanel, type CalibrationOption } from './DynoSetupPanel';
import { DynoChart, type ChartRun } from './DynoChart';
import { DynoResults } from './DynoResults';
import { RunComparisonPanel } from './RunComparisonPanel';
import { MAX_OVERLAY, RunHistory } from './RunHistory';
import { PointTable } from './PointTable';
import { RelatedLessons } from '@/torquelab/components/learning/RelatedLessons';

const PALETTE = ['#2ee6ff', '#ffb020', '#3ddc97', '#b78cff'];

export function DynoView() {
  const t = useT();
  const { hydrated } = useTorqueLab();
  // Calibrations and run history live in the browser's workspace.
  if (!hydrated) return <div className="py-24 text-center text-sm text-tl-dim">{t('Loading workspace…')}</div>;
  return <DynoBench />;
}

function DynoBench() {
  const t = useT();
  const tl = useTorqueLab();
  const { engine, mode, u } = tl;
  const stock = useStockCalibration(engine);
  const saved = tl.calibrationsFor(engine.id);
  const runs = tl.dynoRunsFor(engine.id);
  const baseline = runs.find((r) => r.baseline) ?? null;

  // ── Calibration on test ────────────────────────────────────────────────
  const options: CalibrationOption[] = useMemo(
    () => [{ id: stock.id, name: stock.name, stock: true }, ...saved.map((c) => ({ id: c.id, name: c.name, stock: false }))],
    [stock, saved],
  );
  // `?calibration=<id|stock>` (from the Calibration page's "Run on dyno") preselects the calibration.
  // DynoBench only renders in the browser, after the workspace has loaded.
  const [calId, setCalId] = useState<string>(() => {
    const wanted = new URLSearchParams(window.location.search).get('calibration');
    if (wanted === 'stock') return stock.id;
    if (wanted && saved.some((c) => c.id === wanted)) return wanted;
    return tl.activeCalibrationFor(engine.id)?.id ?? stock.id;
  });
  useEffect(() => {
    if (!options.some((o) => o.id === calId)) setCalId(tl.activeCalibrationFor(engine.id)?.id ?? stock.id);
  }, [options, calId, tl, engine.id, stock.id]);
  const calibration: Calibration = saved.find((c) => c.id === calId) ?? stock;

  // ── Set-up (remembered per engine) ─────────────────────────────────────
  const config = useMemo(() => resolveDynoConfig(engine, tl.dynoConfig[engine.id]), [engine, tl.dynoConfig]);
  const setConfig = (c: DynoConfig) => tl.setDynoConfig(engine.id, normaliseDynoConfig(engine, c));

  // ── Chart state ────────────────────────────────────────────────────────
  const [basis, setBasis] = useState<PowerBasis>('correctedEngine');
  const [allFigures, setAllFigures] = useState(false);
  const [overlay, setOverlay] = useState<string[]>(() => {
    const last = runs[runs.length - 1];
    return [...new Set([baseline?.id, last?.id].filter(Boolean) as string[])];
  });
  const [focusId, setFocusId] = useState<string | null>(() => runs[runs.length - 1]?.id ?? null);
  const runIds = runs.map((r) => r.id).join();
  useEffect(() => {
    const ids = new Set(runIds.split(','));
    setOverlay((o) => o.filter((id) => ids.has(id)));
    setFocusId((f) => (f && ids.has(f) ? f : (runIds.split(',').filter(Boolean).pop() ?? null)));
  }, [runIds]);

  const addToOverlay = (id: string) =>
    setOverlay((o) => {
      if (o.includes(id)) return o;
      const next = [...o, id];
      while (next.length > MAX_OVERLAY) {
        const drop = next.findIndex((x) => x !== baseline?.id && x !== id);
        next.splice(drop === -1 ? 0 : drop, 1);
      }
      return next;
    });

  // ── Running a test ─────────────────────────────────────────────────────
  const [computing, setComputing] = useState(false);
  const playback = useDynoPlayback((l) => {
    const id = tl.addDynoRun(engine.id, l.result, l.name);
    addToOverlay(id);
    setFocusId(id);
  });
  const running = computing || playback.live !== null;
  const onRun = () => {
    setComputing(true);
    const n = runs.length + 1;
    const name = `Run ${n} · ${calibration.name} · ${TEST_TYPE_INFO[config.testType].label} · ${ambientLabel(config.ambient)}`;
    // Let the button state paint before the (short) synchronous computation.
    setTimeout(() => {
      const result = runDyno(engine, calibration, config);
      setComputing(false);
      playback.start(result, name);
    }, 30);
  };

  const colorOf = (id: string) => {
    const i = overlay.indexOf(id);
    return i === -1 ? null : PALETTE[i % PALETTE.length];
  };
  const live = playback.live;
  const lv = live ? liveView(live) : null;
  const chartRuns: ChartRun[] = [
    ...overlay
      .map((id) => runs.find((r) => r.id === id))
      .filter((r): r is NonNullable<typeof r> => !!r)
      .map((r) => ({ key: r.id, label: r.name.replace(/^Run (\d+) ·.*/, 'Run $1') + (r.baseline ? ' (baseline)' : ''), color: colorOf(r.id)!, result: r.result })),
    ...(live && lv ? [{ key: 'live', label: 'Live run', color: PALETTE[overlay.length % PALETTE.length], result: live.result, visible: lv.visible }] : []),
  ];
  const focusRun = runs.find((r) => r.id === focusId) ?? null;
  const c = engineConstants(engine);
  const limits = { designTorqueNm: c.designTorqueNm, turboMaxBoostBar: c.turboMaxBoostBar, egtLimitC: c.egtLimitC };

  return (
    <div className="space-y-5">
      <PageHeader
        code="05"
        eyebrow="Virtual Dyno"
        title="Virtual Dyno"
        description={
          <>
            <T>Put <b className="font-semibold text-tl-fg">{engine.code}</b> on a virtual dyno: full-load power and torque, stock against modified, under
            conditions you control. Every figure is a simulated estimate — no real engine or vehicle is involved.</T>
          </>
        }
        actions={<SimulatedTag />}
      />

      {mode === 'beginner' && (
        <div className="grid gap-px border border-tl-line bg-tl-line md:grid-cols-3">
          {DYNO_GUIDE.map((g) => (
            <div key={g.title} className="bg-tl-panel p-4">
              <div className="text-[12.5px] font-semibold text-tl-fg">{t(g.title)}</div>
              <p className="mt-1 text-[12px] leading-relaxed text-tl-muted">{t(g.body)}</p>
            </div>
          ))}
        </div>
      )}

      <div className="grid gap-5 xl:grid-cols-[340px_minmax(0,1fr)]">
        {/* Beginner set-up fits on screen and can stay in view; Advanced is taller than the viewport. */}
        <div className={mode === 'beginner' ? 'min-w-0 xl:sticky xl:top-4 xl:self-start' : 'min-w-0'}>
          <DynoSetupPanel
            engine={engine}
            mode={mode}
            config={config}
            onChange={setConfig}
            calibrations={options}
            calibrationId={calibration.id}
            onCalibration={setCalId}
            running={running}
            onRun={onRun}
            onStop={playback.stop}
          />
        </div>

        <div className="min-w-0 space-y-5">
          <Panel
            title="Dyno chart"
            code="DYN"
            actions={
              live && lv ? (
                <div className="flex items-center gap-3">
                  <span className="tl-num hidden text-[11px] text-tl-cyan sm:inline">
                    {lv.rpm !== null ? `${fmt(lv.rpm)} rpm` : '—'} · {t(lv.wheelKw !== null ? `${u.format('power', lv.wheelKw, 1)} wheel` : '—')} · {lv.boostBar !== null ? u.format('pressure', lv.boostBar, 2) : '—'} · {fmt(lv.simS, 1)} s
                  </span>
                  <Tag tone="cyan">
                    <span className="tl-pulse mr-1 inline-block h-1.5 w-1.5 rounded-full bg-tl-cyan" /> {t('Running')}
                  </Tag>
                  <Button variant="ghost" className="h-7 px-2" onClick={playback.skip} title={t('Show the finished run now')}>
                    <FastForward size={13} /> {t('Skip')}
                  </Button>
                </div>
              ) : computing ? (
                <Tag tone="cyan">
                  <Loader2 size={11} className="mr-1 animate-spin" /> {t('Preparing')}
                </Tag>
              ) : null
            }
          >
            {chartRuns.length === 0 ? (
              <div className="flex h-[300px] flex-col items-center justify-center gap-2 text-center">
                <div className="text-[13px] text-tl-fg">{t('No runs on the chart')}</div>
                <p className="max-w-sm text-[12px] text-tl-muted"><T>Choose a calibration and start a test. Finished runs are kept in the history below, where you can overlay up to {MAX_OVERLAY}.</T></p>
              </div>
            ) : (
              <DynoChart
                runs={chartRuns}
                focusKey={live ? 'live' : focusId}
                basis={basis}
                onBasis={setBasis}
                allFigures={allFigures}
                onAllFigures={setAllFigures}
                limits={limits}
                liveRpm={lv?.rpm ?? null}
              />
            )}
          </Panel>

          {live && lv && mode === 'advanced' && live.result.config.testType === 'ramp' && (
            <p className="tl-num -mt-3 text-[11.5px] text-tl-dim sm:hidden">
              {lv.rpm !== null ? `${fmt(lv.rpm)} rpm` : '—'} · {lv.wheelKw !== null ? u.format('power', lv.wheelKw, 1) : '—'} · {fmt(lv.simS, 1)} s
            </p>
          )}

          {focusRun && !live && (
            <div className="grid gap-5 2xl:grid-cols-2">
              <DynoResults name={focusRun.name} run={focusRun.result} mode={mode} basis={basis} />
              <RunComparisonPanel baseline={baseline} focus={focusRun} basis={basis} />
            </div>
          )}
        </div>
      </div>

      <RunHistory
        runs={runs}
        overlay={overlay}
        colorOf={colorOf}
        focusId={focusId}
        basis={basis}
        onFocus={(id) => {
          setFocusId(id);
          addToOverlay(id);
        }}
        onToggleOverlay={(id) => (overlay.includes(id) ? setOverlay((o) => o.filter((x) => x !== id)) : addToOverlay(id))}
        onBaseline={(id) => {
          tl.setDynoBaseline(engine.id, id);
          if (id) addToOverlay(id);
        }}
        onRename={tl.renameDynoRun}
        onDelete={tl.deleteDynoRun}
      />

      {mode === 'advanced' && focusRun && !live && <PointTable run={focusRun.result} />}

      <RelatedLessons
        lessonIds={['turbocharging', 'calibration-fundamentals', 'efi-fundamentals']}
        links={[{ label: 'ECU Calibration', href: '/torquelab/calibration', text: 'Change a map, then come back and compare runs like for like.' }]}
        note="Why does the curve rise and fall where it does? Boost, the smoke limiter and the torque limiter shape it."
      />
    </div>
  );
}
