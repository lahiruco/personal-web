'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Pause, Play, RotateCcw } from 'lucide-react';
import {
  compileCrank,
  crankPulsesPerSecond,
  crankToothHz,
  probeTable,
  readMeter,
  swing,
  visualSlowdown,
  CRANK,
  GAP_CENTRE_DEG,
  type CrankFault,
  type CrankState,
  type CrankType,
  type MeterMode,
  type MeterReading,
  type NodeId,
} from '@/torquelab/engine/sensors';
import { CRANKSHAFT, STATUS_TEXT, type TestSetup } from '@/torquelab/data/sensors/crankshaft';
import { S } from '@/torquelab/data/sensors/strings';
import { useTorqueLab } from '@/torquelab/hooks/useTorqueLab';
import { useCrankClock } from '@/torquelab/hooks/useCrankClock';
import { useElementWidth } from '@/torquelab/hooks/useElementWidth';
import { getModule } from '@/torquelab/lib/navigation';
import { fmt } from '@/torquelab/lib/format';
import { cn } from '@/torquelab/lib/cn';
import { PageHeader, SimulatedTag, Tag } from '@/torquelab/components/ui';
import { CrankStage } from './CrankStage';
import { LabScope, type ScopeLane } from './LabScope';
import { LearnTab } from './LearnTab';
import { TestTab } from './TestTab';
import { BreakTab, availableFaults } from './BreakTab';
import { chip } from './controls';

type Tab = 'learn' | 'test' | 'break';
const TABS: Tab[] = ['learn', 'test', 'break'];
const START: CrankState = { type: 'inductive', rpm: 800, gapMm: 1, key: 'running', connected: true, fault: null };
const RATES = [1, 0.25, 0.05];
const GAP_TRIGGER = { label: S.scope.gap, turn: GAP_CENTRE_DEG / 360 };
const startProbes = (type: CrankType): { red: NodeId; black: NodeId } => (type === 'hall' ? { red: 'h2', black: 'h3' } : { red: 'h1', black: 'h2' });

export function CrankshaftLab() {
  const { mode } = useTorqueLab();
  const advanced = mode === 'advanced';
  const [st, setSt] = useState<CrankState>(START);
  const patch = useCallback((p: Partial<CrankState>) => setSt((s) => ({ ...s, ...p })), []);
  const [tab, setTab] = useState<Tab>('learn');
  const [focus, setFocus] = useState('');
  const [playing, setPlaying] = useState(true);
  const [rate, setRate] = useState(1);
  const [compare, setCompare] = useState(true);
  const [probes, setProbes] = useState(startProbes(START.type));
  const [meter, setMeter] = useState<MeterMode>('acv');
  const bench = useRef<HTMLDivElement>(null);
  const [stageRef, stageWidth] = useElementWidth<HTMLDivElement>(700);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) setPlaying(false);
  }, []);

  // A fault that Beginner mode doesn't offer can't stay active unseen.
  useEffect(() => {
    if (st.fault && !availableFaults(st.type, advanced).includes(st.fault)) patch({ fault: null });
  }, [advanced, st.fault, st.type, patch]);

  const cycle = useMemo(() => compileCrank(st), [st]);
  const slow = visualSlowdown(cycle.rpm) / rate;
  const clock = useCrankClock((6 * cycle.rpm) / slow, playing, bench);
  const { type } = st;

  // ── Scope lanes ─────────────────────────────────────────────────────
  const name = (t: CrankType) => CRANKSHAFT.variants[t].name;
  const lanes = useMemo<ScopeLane[]>(() => {
    if (tab === 'test') return [{ id: 'probe', label: S.scope.probes, table: probeTable(cycle, probes.red, probes.black), live: true }];
    const live: ScopeLane = {
      id: type,
      label: `${name(type)}: ${S.scope.laneAtEcu}`,
      table: cycle.ecu,
      ghost: st.fault ? compileCrank({ ...st, fault: null }).ecu : undefined,
      live: true,
    };
    if (tab !== 'learn' || !compare) return [live];
    const other: CrankType = type === 'hall' ? 'inductive' : 'hall';
    const o: ScopeLane = { id: other, label: name(other), table: compileCrank({ ...st, type: other, fault: null, connected: true }).ecu, live: false };
    // Fixed order, so switching sensors moves the highlight and not the traces.
    return type === 'inductive' ? [live, o] : [o, live];
  }, [cycle, st, type, tab, compare, probes]);

  // ── Meter: ten readings a second at most, and only while it is on show ──
  const [reading, setReading] = useState<MeterReading>({ value: 0, note: null });
  useEffect(() => {
    if (tab === 'test') setReading(readMeter(cycle, meter, probes.red, probes.black, clock.deg.current));
  }, [tab, cycle, meter, probes, clock.deg]);

  const chooseType = (t: CrankType) => {
    patch({ type: t, fault: st.fault === 'open-supply' ? null : st.fault, connected: true });
    setProbes(startProbes(t));
    setMeter(t === 'hall' ? 'dcv' : 'acv');
  };
  const setProbe = useCallback((which: 'red' | 'black', node: NodeId) => setProbes((p) => ({ ...p, [which]: node })), []);
  const setConnected = (connected: boolean) => {
    patch({ connected });
    // Plugged in, both sides of the connector are one pin.
    if (connected) setProbes((p) => ({ red: p.red.replace('s', 'h') as NodeId, black: p.black === 'chassis' ? 'chassis' : (p.black.replace('s', 'h') as NodeId) }));
  };
  const applySetup = (s: TestSetup) => {
    patch({ key: s.key, connected: s.connected });
    setProbes({ red: s.red, black: s.black });
    setMeter(s.mode);
  };
  const setFault = useCallback((fault: CrankFault | null) => patch({ fault, key: 'running', connected: true }), [patch]);
  const reset = () => {
    setSt({ ...START, type });
    setProbes(startProbes(type));
    setRate(1);
  };
  const chooseTab = (t: Tab) => {
    setTab(t);
    setFocus('');
    // Learn and Break always show a running, plugged-in sensor.
    if (t !== 'test') patch({ key: 'running', connected: true });
  };

  // ── Check yourself: solved by operating the bench ─────────────────────
  const [progress, setProgress] = useState(0);
  const lostGap = useRef(0);
  useEffect(() => {
    if (st.type !== 'inductive' || st.fault || st.key !== 'running') return;
    const cranking = st.rpm >= 180 && st.rpm <= 220;
    const status = cycle.decoded.status;
    if (progress === 0 && cranking && status === 'synchronised') setProgress(1);
    else if (progress === 1 && cranking && status !== 'synchronised') {
      lostGap.current = st.gapMm;
      setProgress(2);
    } else if (progress === 2 && st.gapMm >= lostGap.current && st.rpm > 220 && status === 'synchronised') setProgress(3);
  }, [st, cycle, progress]);

  const onTabKey = (e: React.KeyboardEvent) => {
    const i = TABS.indexOf(tab);
    const next = e.key === 'ArrowRight' ? i + 1 : e.key === 'ArrowLeft' ? i - 1 : null;
    if (next === null) return;
    e.preventDefault();
    const t = TABS[(next + TABS.length) % TABS.length];
    chooseTab(t);
    document.getElementById(`sl-tab-${t}`)?.focus();
  };

  const v = swing(cycle.ecu);
  const status = cycle.decoded.status;
  const faults = useMemo(() => (tab === 'break' ? availableFaults(type, advanced) : null), [tab, type, advanced]);

  const readouts: { label: string; value: string; unit?: string; tone?: string; more?: boolean }[] = [
    { label: S.read.speed, value: fmt(cycle.rpm), unit: 'rpm' },
    { label: S.read.signal, value: fmt(v.max - v.min, 1), unit: `V ${S.read.swing}` },
    {
      label: S.read.ecu,
      value: cycle.decoded.rpm === null ? STATUS_TEXT[status].short : fmt(cycle.decoded.rpm),
      unit: cycle.decoded.rpm === null ? undefined : 'rpm',
      tone: status === 'synchronised' ? 'text-tl-cyan' : status === 'waiting' ? 'text-tl-muted' : 'text-tl-red',
    },
    { label: S.read.frequency, value: fmt(crankToothHz(cycle.rpm)), unit: 'Hz', more: true },
    { label: S.read.pulses, value: fmt(crankPulsesPerSecond(cycle.rpm)), unit: '/s', more: true },
    { label: S.read.coil, value: type === 'inductive' ? fmt(CRANK.coilOhm) : S.read.noReading, unit: type === 'inductive' ? 'Ω' : undefined, more: true },
  ];

  return (
    <div className="sl-root space-y-5">
      <PageHeader
        code={getModule('sensors').code}
        eyebrow={S.module}
        title={CRANKSHAFT.name}
        description={CRANKSHAFT.job}
        actions={
          <>
            <Tag>{CRANKSHAFT.abbreviation}</Tag>
            <Tag>{CRANKSHAFT.systemLabel}</Tag>
            <Tag tone="cyan">{CRANKSHAFT.variants[type].signalType}</Tag>
            <SimulatedTag />
          </>
        }
      />

      <div ref={bench} className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_390px] xl:grid-rows-[auto_auto_1fr]">
        {/* ── Stage ─────────────────────────────────────────────── */}
        <div data-live className="min-w-0 border border-tl-line bg-tl-panel xl:col-start-1 xl:row-start-1">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-tl-line px-3 py-2">
            <div role="radiogroup" aria-label={S.stage.type} className="flex gap-1.5">
              {(['inductive', 'hall'] as const).map((t) => (
                <button key={t} type="button" role="radio" aria-checked={type === t} className={chip(type === t)} onClick={() => chooseType(t)}>
                  {name(t)}
                </button>
              ))}
            </div>
            <span className="tl-num text-[14px] font-semibold text-tl-amber" aria-live="off">
              {cycle.rpm > 0 ? S.stage.shown(fmt(slow)) : S.stage.still}
            </span>
          </div>
          <div ref={stageRef} className="p-2 max-sm:min-h-[140vw]">
            <CrankStage
              cycle={cycle}
              clock={clock}
              tall={stageWidth < 540}
              focus={focus}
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
            <button type="button" className={chip(false, 'min-w-11 px-2 sm:min-w-0')} aria-label={S.stage.back} onClick={() => { setPlaying(false); clock.nudge(-1); }}>
              <ChevronLeft size={16} aria-hidden />
            </button>
            <button type="button" className={chip(false, 'min-w-11 px-2 sm:min-w-0')} aria-label={S.stage.forward} onClick={() => { setPlaying(false); clock.nudge(1); }}>
              <ChevronRight size={16} aria-hidden />
            </button>
            <div role="radiogroup" aria-label={S.stage.clock} className="flex gap-1.5">
              {RATES.map((r) => (
                <button key={r} type="button" role="radio" aria-checked={rate === r} className={chip(rate === r, 'tl-num')} onClick={() => setRate(r)}>
                  {r}×
                </button>
              ))}
            </div>
            <button type="button" className={chip(false, 'ml-auto')} onClick={reset}>
              <RotateCcw size={13} aria-hidden /> {S.stage.reset}
            </button>
          </div>
        </div>

        {/* ── Scope ─────────────────────────────────────────────── */}
        <div data-live className="min-w-0 xl:col-start-1 xl:row-start-3">
          <LabScope
            lanes={lanes}
            periodS={cycle.rpm > 0 ? 60 / cycle.rpm : 0}
            periods={0.6}
            trigger={GAP_TRIGGER}
            clock={clock}
            advanced={advanced}
            actions={
              tab === 'learn' ? (
                <button type="button" aria-pressed={compare} className={chip(compare)} onClick={() => setCompare((c) => !c)}>
                  {S.scope.compare}
                </button>
              ) : undefined
            }
          />
        </div>

        {/* ── Learn / Test / Break ──────────────────────────────── */}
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
                <LearnTab cycle={cycle} advanced={advanced} focus={focus} onFocus={setFocus} progress={progress} onRestart={() => setProgress(0)} />
              </div>
              <div id="sl-panel-test" role="tabpanel" aria-labelledby="sl-tab-test" hidden={tab !== 'test'}>
                <TestTab
                  cycle={cycle}
                  mode={meter}
                  onMode={setMeter}
                  probes={probes}
                  onProbe={setProbe}
                  onKey={(key) => patch({ key })}
                  onConnected={setConnected}
                  onSetup={applySetup}
                  reading={reading}
                />
              </div>
              <div id="sl-panel-break" role="tabpanel" aria-labelledby="sl-tab-break" hidden={tab !== 'break'}>
                <BreakTab cycle={cycle} advanced={advanced} onFault={setFault} />
              </div>
            </div>
          </div>
        </div>

        {/* ── Input: beside the model on a desk, under the thumb on a phone ── */}
        <div className="sticky bottom-0 z-10 min-w-0 border border-tl-line2 bg-tl-raised px-4 py-2 xl:static xl:col-start-1 xl:row-start-2 xl:border-tl-line xl:bg-tl-panel xl:py-3">
          <div className="grid grid-cols-2 gap-x-5 sm:gap-x-8">
            <label className="block min-w-0">
              <span className="flex flex-wrap items-baseline justify-between gap-x-2 text-[12.5px] text-tl-muted">
                <span className="max-sm:hidden">{S.stage.speed}</span>
                <span className="sm:hidden">{S.stage.speedShort}</span>
                <span className="tl-num text-[17px] font-semibold text-tl-fg">{fmt(st.rpm)} <span className="text-[12px] text-tl-muted">rpm</span></span>
              </span>
              <input type="range" className="sl-range" min={100} max={6000} step={50} value={st.rpm} onChange={(e) => patch({ rpm: Number(e.target.value), key: 'running' })} />
            </label>
            <label className="block min-w-0">
              <span className="flex flex-wrap items-baseline justify-between gap-x-2 text-[12.5px] text-tl-muted">
                {S.stage.gap}
                <span className="tl-num text-[17px] font-semibold text-tl-fg">{fmt(st.gapMm, 1)} <span className="text-[12px] text-tl-muted">mm</span></span>
              </span>
              <input type="range" className="sl-range" min={0.3} max={3} step={0.1} value={st.gapMm} onChange={(e) => patch({ gapMm: Number(e.target.value) })} />
            </label>
          </div>
          <dl className="mt-1 hidden grid-cols-3 gap-x-6 gap-y-3 border-t border-tl-line pt-3 sm:grid">
            {readouts.filter((r) => advanced || !r.more).map((r) => (
              <div key={r.label} className="min-w-0">
                <dt className="text-[12px] text-tl-muted">{r.label}</dt>
                <dd className={cn('tl-num text-[22px] font-semibold leading-tight', r.tone ?? 'text-tl-fg')}>
                  {r.value}
                  {r.unit && <span className="ml-1.5 text-[13px] font-medium text-tl-muted">{r.unit}</span>}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
      <p className="text-[12px] text-tl-dim">{S.stage.gapNote}. {S.typical}.</p>
    </div>
  );
}
