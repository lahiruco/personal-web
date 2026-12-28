'use client';

import { useCallback, useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Pause, Play, RotateCcw } from 'lucide-react';
import {
  partProbe,
  readPart,
  startState,
  type KeyState,
  type PartFaultId,
  type PartMeterMode,
  type PartModel,
  type PartNode,
  type PartState,
} from '@/torquelab/engine/sensors';
import type { PartSpec, PartTestSetup } from '@/torquelab/data/sensors/partSpec';
import { S } from '@/torquelab/data/sensors/strings';
import { SYSTEM_LABEL } from '@/torquelab/data/sensors/labels';
import { useTorqueLab } from '@/torquelab/hooks/useTorqueLab';
import { useCrankClock } from '@/torquelab/hooks/useCrankClock';
import { useElementWidth } from '@/torquelab/hooks/useElementWidth';
import { getModule } from '@/torquelab/lib/navigation';
import { fmt } from '@/torquelab/lib/format';
import { cn } from '@/torquelab/lib/cn';
import { PageHeader, SimulatedTag, Tag } from '@/torquelab/components/ui';
import { LabScope, type ScopeLane } from './LabScope';
import { PartStage } from './PartStage';
import type { CutawayProps } from './parts/kit';
import { PartBreak, PartLearn, PartTest, faultsFor } from './PartTabs';
import { Recorder } from './recorder';
import { chip } from './controls';

type Tab = 'learn' | 'test' | 'break';
const TABS: Tab[] = ['learn', 'test', 'break'];
const RATES = [1, 0.25, 0.05];
/** Slow signals run in real time: one turn of the clock is this long, s */
const TURN_S = 4;
const START_TRIGGER = { label: S.scope.start, turn: 0 };

const twoFigures = (v: number) => {
  const mag = 10 ** (Math.floor(Math.log10(v)) - 1);
  return Math.max(1, Math.round(v / mag) * mag);
};
const firstProbes = (m: PartModel): { red: PartNode; black: PartNode } => {
  const signal = m.pins.find((p) => p.live && !p.fromEcu) ?? m.pins.find((p) => p.live) ?? m.pins[0];
  const ground = m.wiring.groundPin;
  return { red: `h${signal.number}`, black: ground === signal.number ? '0' : `h${ground}` };
};

/** Bench for one component: live stage, controls, scope and the Learn, Test and Break tabs. */
export function PartLab({ model, spec, Cutaway }: { model: PartModel; spec: PartSpec; Cutaway: React.ComponentType<CutawayProps> }) {
  const { mode } = useTorqueLab();
  const advanced = mode === 'advanced';
  const [st, setSt] = useState<PartState>(() => startState(model));
  const patch = useCallback((p: Partial<PartState>) => setSt((s) => ({ ...s, ...p })), []);
  const setX = (id: string, v: number) => setSt((s) => ({ ...s, x: { ...s.x, [id]: v }, key: 'running' }));
  const [tab, setTab] = useState<Tab>('learn');
  const [focus, setFocus] = useState('');
  const [playing, setPlaying] = useState(true);
  const [rate, setRate] = useState(1);
  const [probes, setProbes] = useState(() => firstProbes(model));
  const [meter, setMeter] = useState<PartMeterMode>('dcv');
  const bench = useRef<HTMLDivElement>(null);
  const [stageRef, stageWidth] = useElementWidth<HTMLDivElement>(700);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) setPlaying(false);
  }, []);
  // A fault that Beginner mode doesn't offer can't stay active unseen.
  useEffect(() => {
    if (st.fault && !faultsFor(advanced).includes(st.fault)) patch({ fault: null });
  }, [advanced, st.fault, patch]);

  const cycle = useMemo(() => model.simulate(st), [model, st]);
  const healthy = useMemo(() => (st.fault ? model.simulate({ ...st, fault: null }) : null), [model, st]);
  const base = useDeferredValue(st);

  // ── Time ────────────────────────────────────────────────────────────
  const moving = cycle.periodS > 0 && cycle.viewS > 0;
  const slow = moving ? twoFigures(Math.max(1, cycle.viewS / cycle.periodS)) / rate : 1 / rate;
  const degPerSecond = model.steady ? (360 / TURN_S) * rate : moving ? 360 / (cycle.periodS * slow) : 0;
  const clock = useCrankClock(degPerSecond, playing, bench);

  const recorder = useRef<Recorder | null>(null);
  if (model.steady && !recorder.current) recorder.current = new Recorder();
  const live = useMemo(() => model.pins.filter((p) => p.live).map((p) => p.number), [model]);
  const now = useRef<Record<string, number>>({});
  now.current = useMemo(() => {
    if (!model.steady) return {};
    const values: Record<string, number> = { probe: partProbe(cycle, probes.red, probes.black)[0] };
    for (const p of live) {
      for (const side of ['s', 'h', 'e']) values[`${side}${p}`] = cycle.volts[`${side}${p}`][0];
      values[`good${p}`] = (healthy ?? cycle).volts[`e${p}`][0];
    }
    return values;
  }, [model, cycle, healthy, probes, live]);
  useEffect(() => {
    const rec = recorder.current;
    if (!rec) return;
    let last = clock.deg.current;
    return clock.onFrame((deg) => {
      let step = deg - last;
      if (step < -180) step += 360;
      if (step > 180) step -= 360;
      last = deg;
      if (step < 0) rec.rewind((-step / 360) * TURN_S);
      else rec.advance((step / 360) * TURN_S, now.current);
    });
  }, [clock]);
  // While paused, each change moves time on by one small step, so it still shows on the scope.
  const paused = useRef(!playing);
  paused.current = !playing;
  useEffect(() => {
    if (paused.current) recorder.current?.advance(0.15, now.current);
    clock.redraw();
  }, [cycle, probes, clock]);

  // ── Scope ───────────────────────────────────────────────────────────
  const lanes = useMemo<ScopeLane[]>(() => {
    const scale = (i: number) => model.pins.find((p) => p.number === live[i])?.scale;
    if (tab === 'test') return [{ id: 'probe', label: S.scope.probes, table: partProbe(cycle, probes.red, probes.black), live: true, rec: 'probe', full: model.steady ? scale(0) : undefined }];
    return cycle.lanes.map((l, i) => ({
      id: l.id,
      label: spec.lanes[l.id],
      unit: l.unit,
      table: l.table,
      ghost: healthy?.lanes[i].table,
      live: true,
      rec: `e${live[i]}`,
      ghostRec: `good${live[i]}`,
      full: model.steady ? scale(i) : undefined,
    }));
  }, [cycle, healthy, model, spec, tab, probes, live]);

  const reading = useMemo(() => readPart(model, cycle, meter, probes.red, probes.black), [model, cycle, meter, probes]);

  // ── Bench actions ───────────────────────────────────────────────────
  const setProbe = useCallback((which: 'red' | 'black', node: PartNode) => setProbes((p) => ({ ...p, [which]: node })), []);
  const joinProbes = () => setProbes((p) => ({ red: p.red.replace('s', 'h'), black: p.black.replace('s', 'h') }));
  const setConnected = (connected: boolean) => {
    patch(!connected && spec.keyOffToUnplug ? { connected, key: 'off' } : { connected });
    if (connected) joinProbes();
  };
  const setKey = (key: KeyState) => {
    const plug = key === 'running' && !!spec.keyOffToUnplug && !st.connected;
    patch(plug ? { key, connected: true } : { key });
    if (plug) joinProbes();
  };
  const applySetup = (s: PartTestSetup) => {
    setSt((o) => ({ ...o, key: s.key, connected: s.connected, x: { ...o.x, ...s.x } }));
    setProbes({ red: s.red, black: s.black });
    setMeter(s.mode);
  };
  // The key stays where it is, so key-on checks can be repeated with a fault.
  const setFault = useCallback((fault: PartFaultId | null) => setSt((s) => ({ ...s, fault, connected: true, key: s.key === 'off' ? 'running' : s.key })), []);
  const reset = () => {
    setSt(startState(model));
    setProbes(firstProbes(model));
    setMeter('dcv');
    setRate(1);
  };
  const chooseTab = (t: Tab) => {
    setTab(t);
    setFocus('');
    if (t === 'test') return;
    // Learn and Break always show a plugged-in part.
    if (!st.connected || st.key === 'off') patch({ connected: true, key: 'running' });
    joinProbes();
  };
  const onTabKey = (e: React.KeyboardEvent) => {
    const next = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (!next) return;
    e.preventDefault();
    const t = TABS[(TABS.indexOf(tab) + next + TABS.length) % TABS.length];
    chooseTab(t);
    document.getElementById(`sl-tab-${t}`)?.focus();
  };

  const [progress, setProgress] = useState(0);
  useEffect(() => {
    if (progress < model.challenge.length && st.connected && model.challenge[progress](cycle)) setProgress(progress + 1);
  }, [cycle, st.connected, progress, model]);

  const step = (d: number) => {
    setPlaying(false);
    clock.nudge(model.steady ? d * 9 : d * 3);
  };
  const faults = useMemo(() => (tab === 'break' ? faultsFor(advanced) : null), [tab, advanced]);
  const code = getModule('sensors').code;

  return (
    <div className="sl-root space-y-5">
      <PageHeader
        code={code}
        eyebrow={S.module}
        title={spec.name}
        description={spec.job}
        actions={
          <>
            <Tag>{spec.abbreviation}</Tag>
            <Tag>{SYSTEM_LABEL[spec.system]}</Tag>
            <Tag tone="cyan">{spec.signalType}</Tag>
            <SimulatedTag />
          </>
        }
      />

      <div ref={bench} className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_390px] xl:grid-rows-[auto_auto_1fr]">
        <div data-live className="min-w-0 border border-tl-line bg-tl-panel xl:col-start-1 xl:row-start-1">
          <div ref={stageRef} className="p-2 max-sm:min-h-[150vw]">
            <PartStage
              model={model}
              spec={spec}
              Cutaway={Cutaway}
              cycle={cycle}
              clock={clock}
              tall={stageWidth < 540}
              focus={focus}
              recorder={recorder.current}
              probes={tab === 'test' ? probes : null}
              onProbe={setProbe}
              faults={faults}
              onFault={setFault}
            />
          </div>
          <div className="flex flex-wrap items-center gap-1.5 border-t border-tl-line px-3 py-2">
            <button type="button" className={chip(false)} onClick={() => setPlaying((p) => !p)}>
              {playing ? <Pause size={14} aria-hidden /> : <Play size={14} aria-hidden />}
              {playing ? S.stage.pause : S.stage.play}
            </button>
            <button type="button" className={chip(false, 'min-w-11 px-2 sm:min-w-0')} aria-label={S.stage.back} onClick={() => step(-1)}>
              <ChevronLeft size={16} aria-hidden />
            </button>
            <button type="button" className={chip(false, 'min-w-11 px-2 sm:min-w-0')} aria-label={S.stage.forward} onClick={() => step(1)}>
              <ChevronRight size={16} aria-hidden />
            </button>
            <div role="radiogroup" aria-label={S.stage.clock} className="flex gap-1.5">
              {RATES.map((r) => (
                <button key={r} type="button" role="radio" aria-checked={rate === r} className={chip(rate === r, 'tl-num')} onClick={() => setRate(r)}>
                  {r}×
                </button>
              ))}
            </div>
            <span className="tl-num ml-auto px-1 text-[14px] font-semibold text-tl-amber">
              {model.steady ? (rate === 1 ? S.stage.real : S.stage.shown(fmt(slow))) : moving ? S.stage.shown(fmt(slow)) : S.stage.nothing}
            </span>
            <button type="button" className={chip(false)} onClick={reset}>
              <RotateCcw size={13} aria-hidden /> {S.stage.reset}
            </button>
          </div>
        </div>

        <div data-live className="min-w-0 xl:col-start-1 xl:row-start-3">
          <LabScope lanes={lanes} periodS={cycle.periodS} clock={clock} advanced={advanced} trigger={model.steady ? undefined : START_TRIGGER} recorder={recorder.current ?? undefined} />
        </div>

        <div className="relative min-w-0 border border-tl-line bg-tl-panel xl:col-start-2 xl:row-span-3 xl:row-start-1">
          <div className="flex flex-col xl:absolute xl:inset-0">
            <div role="tablist" aria-label={S.module} className="grid shrink-0 grid-cols-3 border-b border-tl-line" onKeyDown={onTabKey}>
              {TABS.map((t) => (
                <button
                  key={t}
                  id={`sl-tab-${t}`}
                  type="button"
                  role="tab"
                  aria-selected={tab === t}
                  aria-controls={`sl-panel-${t}`}
                  tabIndex={tab === t ? 0 : -1}
                  onClick={() => chooseTab(t)}
                  className={cn('h-12 border-b-2 font-tech text-[17px] font-semibold transition-colors duration-200', tab === t ? 'border-tl-cyan text-tl-fg' : 'border-transparent text-tl-muted hover:text-tl-fg')}
                >
                  {S.tabs[t]}
                </button>
              ))}
            </div>
            <div className="min-h-0 flex-1 p-4 xl:overflow-y-auto">
              <div id="sl-panel-learn" role="tabpanel" aria-labelledby="sl-tab-learn" hidden={tab !== 'learn'}>
                <PartLearn model={model} spec={spec} cycle={cycle} advanced={advanced} base={base} focus={focus} onFocus={setFocus} progress={progress} onRestart={() => setProgress(0)} />
              </div>
              <div id="sl-panel-test" role="tabpanel" aria-labelledby="sl-tab-test" hidden={tab !== 'test'}>
                <PartTest model={model} spec={spec} cycle={cycle} advanced={advanced} mode={meter} onMode={setMeter} probes={probes} onProbe={setProbe} onKey={setKey} onConnected={setConnected} onSetup={applySetup} reading={reading} />
              </div>
              <div id="sl-panel-break" role="tabpanel" aria-labelledby="sl-tab-break" hidden={tab !== 'break'}>
                <PartBreak model={model} spec={spec} cycle={cycle} advanced={advanced} onFault={setFault} />
              </div>
            </div>
          </div>
        </div>

        <div className="sticky bottom-0 z-10 min-w-0 border border-tl-line2 bg-tl-raised px-4 py-2 xl:static xl:col-start-1 xl:row-start-2 xl:border-tl-line xl:bg-tl-panel xl:py-3">
          <div className={cn('grid gap-x-5 sm:gap-x-8', model.controls.length > 1 && 'grid-cols-2')}>
            {model.controls.map((c) => {
              const t = spec.controls[c.id];
              return (
                <label key={c.id} className="block min-w-0">
                  <span className="flex flex-wrap items-baseline justify-between gap-x-2 text-[12.5px] text-tl-muted">
                    <span className={t.short ? 'max-sm:hidden' : undefined}>{t.label}</span>
                    {t.short && <span className="sm:hidden">{t.short}</span>}
                    <span className="tl-num text-[17px] font-semibold text-tl-fg">
                      {fmt(st.x[c.id], c.decimals)} <span className="text-[12px] text-tl-muted">{t.unit}</span>
                    </span>
                  </span>
                  <input type="range" className="sl-range" min={c.min} max={c.max} step={c.step} value={st.x[c.id]} onChange={(e) => setX(c.id, Number(e.target.value))} />
                </label>
              );
            })}
          </div>
          <dl className="mt-1 hidden grid-cols-3 gap-x-6 gap-y-3 border-t border-tl-line pt-3 sm:grid">
            <div className={cn('min-w-0', spec.ecu.tile === false && 'hidden')}>
              <dt className="text-[12px] text-tl-muted">{spec.ecu.label}</dt>
              <dd className={cn('tl-num text-[22px] font-semibold leading-tight', !cycle.healthy ? 'text-tl-red' : cycle.value === null ? 'text-tl-muted' : 'text-tl-cyan')}>
                {cycle.value === null ? spec.status[cycle.status].short : fmt(cycle.value, spec.ecu.decimals)}
                {cycle.value !== null && <span className="ml-1.5 text-[13px] font-medium text-tl-muted">{spec.ecu.unit}</span>}
              </dd>
            </div>
            {cycle.readouts.filter((r) => advanced || !r.more).map((r) => (
              <div key={r.id} className="min-w-0">
                <dt className="text-[12px] text-tl-muted">{spec.readouts[r.id].label}</dt>
                <dd className="tl-num text-[22px] font-semibold leading-tight text-tl-fg">
                  {r.value === null ? S.read.noReading : fmt(r.value, r.decimals)}
                  <span className="ml-1.5 text-[13px] font-medium text-tl-muted">{spec.readouts[r.id].unit}</span>
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
      <p className="text-[12px] text-tl-dim">{S.typical}.</p>
    </div>
  );
}
