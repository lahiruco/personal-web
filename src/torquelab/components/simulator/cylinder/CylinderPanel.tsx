'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { Pause, Play } from 'lucide-react';
import { T, useT } from '@/i18n/client';
import type { EngineProfile } from '@/torquelab/types';
import { cylinderCycle, engineConstants, type SimOutputs } from '@/torquelab/engine/simulation';
import { CYCLE_HELP as H, PEAK_PRESSURE_GUIDE_BAR, STROKES, explainCycle, strokeAt } from '@/torquelab/data/simulator/cylinder';
import { useCrankAngle } from '@/torquelab/hooks/useCrankAngle';
import type { Units } from '@/torquelab/lib/units';
import { fmt } from '@/torquelab/lib/format';
import { cn } from '@/torquelab/lib/cn';
import { Panel, Readout, SimulatedTag, type Tone } from '@/torquelab/components/ui';
import { CylinderAnimation } from './CylinderAnimation';
import { CycleChart, type ChartKind } from './CycleChart';

const RATES = [
  { rate: 1 / 25, label: '1/25' },
  { rate: 1 / 100, label: '1/100' },
];

/** "8° BTDC" / "13° ATDC" */
const crankAngle = (deg: number, decimals = 0) => {
  const v = fmt(Math.abs(deg), decimals);
  return Number(v) === 0 ? 'TDC' : `${v}° ${deg < 0 ? 'BTDC' : 'ATDC'}`;
};

const chip = (on: boolean) =>
  cn(
    'h-7 border px-2.5 text-[11px] font-semibold transition-colors',
    on ? 'border-tl-cyan/60 bg-tl-cyan/[0.08] text-tl-cyan' : 'border-tl-line text-tl-muted hover:border-tl-line2 hover:text-tl-fg',
  );

function Key({ colour, dash, children }: { colour: string; dash?: string; children: React.ReactNode }) {
  return (
    <span className="flex items-center gap-1.5">
      <svg width="18" height="6" aria-hidden>
        <line x1="0" x2="18" y1="3" y2="3" stroke={colour} strokeWidth="2" strokeDasharray={dash} />
      </svg>
      {children}
    </span>
  );
}

/** Live view inside one cylinder: moving piston, pressure curve and what it means. */
export function CylinderPanel({ engine, out, refOut, advanced, u }: { engine: EngineProfile; out: SimOutputs; refOut: SimOutputs | null; advanced: boolean; u: Units }) {
  const t = useT();
  const wrap = useRef<HTMLDivElement>(null);
  const [rate, setRate] = useState(RATES[1].rate);
  const [playing, setPlaying] = useState(true);
  const [kind, setKind] = useState<ChartKind>('pressure');
  const [showStock, setShowStock] = useState(true);
  const live = out.phase !== 'off' && out.rpm > 5;
  const [deg, scrub] = useCrankAngle(out.rpm, rate, playing, wrap);

  // Respect the reader's motion preference: they can still press play or drag the crank.
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) setPlaying(false);
  }, []);

  const constants = useMemo(() => engineConstants(engine), [engine]);
  const cycle = useMemo(() => cylinderCycle(out, engine.geometry, constants), [out, engine.geometry, constants]);
  const stock = useMemo(
    () => (refOut && showStock ? cylinderCycle(refOut, engine.geometry, constants) : null),
    [refOut, showStock, engine.geometry, constants],
  );
  const reading = explainCycle(out, cycle);
  const stroke = strokeAt(deg);
  const chart: ChartKind = advanced ? kind : 'pressure';

  const none = '—';
  const firing = live && cycle.firing;
  const peakTone: Tone = !live ? 'default' : cycle.peakBar > PEAK_PRESSURE_GUIDE_BAR ? 'red' : cycle.peakBar > PEAK_PRESSURE_GUIDE_BAR * 0.92 ? 'amber' : 'cyan';
  const vsStock = (text: string) => (live && stock ? `Stock ${text}` : undefined);

  return (
    <Panel title="Inside the cylinder" code="CYL" actions={<SimulatedTag label="Simulated" />} bodyClassName="!p-0">
      <div ref={wrap} className="grid md:grid-cols-[270px_minmax(0,1fr)]">
        <div className="border-b border-tl-line p-4 md:border-b-0 md:border-r">
          <CylinderAnimation deg={deg} cycle={cycle} geometry={engine.geometry} />
          <div className="mt-3 grid grid-cols-4 gap-1" aria-hidden>
            {STROKES.map((s) => (
              <div
                key={s.id}
                className={cn('border-t-2 pt-1 text-center text-[10px] font-semibold', s.id === stroke.id ? 'border-tl-cyan text-tl-cyan' : 'border-tl-line text-tl-dim')}
              >
                {t(s.label)}
              </div>
            ))}
          </div>
          <input
            type="range"
            min={-360}
            max={360}
            step={1}
            value={Math.round(deg)}
            onChange={(e) => {
              setPlaying(false);
              scrub(Number(e.target.value));
            }}
            aria-label={t('Turn the crank by hand')}
            aria-valuetext={t(`${stroke.label} stroke, ${Math.round(deg)} degrees from firing top dead centre`)}
            className="mt-2 h-2 w-full cursor-pointer accent-[#2ee6ff]"
          />
          <p className="mt-2 min-h-[2.6rem] text-xs leading-relaxed text-tl-muted">{t(stroke.explain)}</p>
          <div className="mt-2 flex flex-wrap items-center gap-1">
            <button type="button" onClick={() => setPlaying((v) => !v)} className={cn(chip(false), 'inline-flex items-center gap-1.5')}>
              {playing ? <Pause size={12} /> : <Play size={12} />}
              {t(playing ? 'Pause' : 'Play')}
            </button>
            {RATES.map((r) => (
              <button
                key={r.label}
                type="button"
                aria-pressed={playing && rate === r.rate}
                aria-label={t(`Play at ${r.label} of real speed`)}
                onClick={() => {
                  setRate(r.rate);
                  setPlaying(true);
                }}
                className={cn(chip(playing && rate === r.rate), 'tl-num')}
              >
                <T>{r.label} speed</T>
              </button>
            ))}
          </div>
        </div>

        <div className="min-w-0 p-4">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
            <div className="flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-tl-muted">
              <Key colour="#2ee6ff">{t(refOut ? 'Your calibration' : 'Pressure')}</Key>
              {stock && <Key colour="#e4e8ee" dash="6 4">{t('Stock, same speed and pedal')}</Key>}
              <Key colour="#808997" dash="2 3">{t('Compression only')}</Key>
            </div>
            <div className="flex flex-wrap gap-1">
              {refOut && (
                <button type="button" aria-pressed={showStock} onClick={() => setShowStock((v) => !v)} className={chip(showStock)}>
                  {t('Compare stock')}
                </button>
              )}
              {advanced && (
                <>
                  <button type="button" aria-pressed={kind === 'pressure'} onClick={() => setKind('pressure')} className={chip(kind === 'pressure')}>
                    {t('Crank angle')}
                  </button>
                  <button type="button" aria-pressed={kind === 'pv'} onClick={() => setKind('pv')} className={chip(kind === 'pv')}>
                    {t('p–V loop')}
                  </button>
                </>
              )}
            </div>
          </div>
          <CycleChart kind={chart} cycle={cycle} stock={stock} live={live} heat={advanced} u={u} crankDeg={deg} />
          <div className="mt-3 border-t border-tl-line pt-3">
            <h3 className={cn('text-sm font-semibold', reading.id === 'early' || reading.id === 'late' ? 'text-tl-amber' : 'text-tl-fg')}>{t(reading.title)}</h3>
            <p className="mt-1 max-w-[68ch] text-[13px] leading-relaxed text-tl-muted">{t(reading.body)}</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-px border-t border-tl-line bg-tl-line sm:grid-cols-4 [&>*]:bg-tl-panel [&>*]:p-4">
        <Readout size="sm" label="Peak pressure" hint={H.peak} value={live ? u.value('pressure', cycle.peakBar) : none} unit={u.label('pressure')} tone={peakTone} sub={stock && vsStock(u.format('pressure', stock.peakBar))} />
        <Readout size="sm" label="Peak at" hint={H.peakAt} value={live ? crankAngle(cycle.peakDeg) : none} sub={stock && vsStock(crankAngle(stock.peakDeg))} />
        <Readout size="sm" label="Injection starts" hint={H.injection} value={firing ? crankAngle(cycle.soiDeg, 1) : none} sub={stock && vsStock(crankAngle(stock.soiDeg, 1))} />
        <Readout size="sm" label="Work per cycle" hint={H.work} value={live ? fmt(cycle.workJ) : none} unit="J" sub={stock && vsStock(`${fmt(stock.workJ)} J`)} />
        {advanced && (
          <>
            <Readout size="sm" label="Half burned at" hint={H.ca50} value={firing ? crankAngle(cycle.ca50Deg, 1) : none} sub={stock && vsStock(crankAngle(stock.ca50Deg, 1))} />
            <Readout size="sm" label="Peak gas temp" hint={H.temp} value={live ? u.value('temperature', cycle.peakTempK - 273.15) : none} unit={u.label('temperature')} sub={stock && vsStock(u.format('temperature', stock.peakTempK - 273.15))} />
            <Readout size="sm" label="Pressure rise" hint={H.rise} value={live ? u.value('pressure', cycle.maxRiseBarPerDeg, 1) : none} unit={`${u.label('pressure')}/°`} sub={stock && vsStock(u.value('pressure', stock.maxRiseBarPerDeg, 1))} />
            <Readout size="sm" label="Heat kept in gas" hint={H.heat} value={firing ? fmt(cycle.heatShare * 100) : none} unit="%" sub={stock && vsStock(`${fmt(stock.heatShare * 100)} %`)} />
          </>
        )}
      </div>
    </Panel>
  );
}
