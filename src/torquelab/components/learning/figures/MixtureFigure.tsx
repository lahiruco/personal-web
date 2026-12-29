'use client';

import { useState } from 'react';
import { T, useT } from '@/i18n/client';
import type { Calibration, EngineProfile } from '@/torquelab/types';
import { engineConstants } from '@/torquelab/engine/simulation';
import { mixturePoint } from '@/torquelab/engine/learning';
import { fmt } from '@/torquelab/lib/format';
import { Slider, Stat } from './common';

const L_LO = 0.8;
const L_HI = 3;

export function MixtureFigure({ engine, calibration }: { engine: EngineProfile; calibration: Calibration }) {
  const t = useT();
  const c = engineConstants(engine);
  const [rpm, setRpm] = useState(2000);
  const [boost, setBoost] = useState(Math.round(c.turboMaxBoostBar * 0.6 * 10) / 10);
  const [fuel, setFuel] = useState(30);
  const m = mixturePoint(c, calibration, rpm, boost, fuel);
  const lambdaTone = m.lambda < 1 ? 'red' : m.lambda < m.lambdaMin ? 'amber' : 'green';
  const pos = (l: number) => `${((Math.min(L_HI, Math.max(L_LO, l)) - L_LO) / (L_HI - L_LO)) * 100}%`;

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-3">
        <Slider label="Engine speed" value={rpm} min={c.idleRpm} max={c.redlineRpm} step={50} unit="rpm" onChange={setRpm} />
        <Slider label="Boost" value={boost} min={0} max={c.turboMaxBoostBar} step={0.05} decimals={2} unit="bar" onChange={setBoost} />
        <Slider label="Fuel requested" value={fuel} min={0} max={Math.ceil(c.injectorMaxMg)} step={1} unit="mg" onChange={setFuel} />
      </div>

      <div>
        <div className="flex justify-between text-[10.5px] font-semibold uppercase tracking-[0.1em] text-tl-dim">
          <span>{t('Lambda')}</span>
          <span className="tl-num normal-case tracking-normal text-tl-fg">λ = {Number.isFinite(m.lambda) ? fmt(m.lambda, 2) : '∞'}</span>
        </div>
        <div className="relative mt-1 h-5 border border-tl-line2 bg-tl-bg">
          <div className="absolute inset-y-0 left-0 bg-tl-red/30" style={{ width: pos(1) }} title={t('Not enough air: fuel can’t all burn')} />
          <div className="absolute inset-y-0 bg-tl-amber/25" style={{ left: pos(1), width: `calc(${pos(m.lambdaMin)} - ${pos(1)})` }} title={t('Smoke zone')} />
          <div className="absolute inset-y-0 right-0 bg-tl-green/15" style={{ left: pos(m.lambdaMin) }} />
          <div className="absolute -top-1 bottom-[-4px] w-1 bg-tl-cyan" style={{ left: `calc(${pos(m.lambda)} - 2px)` }} />
        </div>
        <div className="mt-0.5 flex justify-between text-[10px] text-tl-dim">
          <span>{L_LO}</span>
          <span><T>rich ← λ = 1 · smoke limit λ {fmt(m.lambdaMin, 2)} → lean</T></span>
          <span>{L_HI}+</span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        <Stat label="Air trapped" value={fmt(m.airMg, 0)} unit="mg/cyl" hint="Air in one cylinder per cycle" />
        <Stat label="Air–fuel ratio" value={Number.isFinite(m.afr) ? fmt(m.afr, 1) : '—'} unit=": 1" />
        <Stat label="Lambda" value={Number.isFinite(m.lambda) ? fmt(m.lambda, 2) : '∞'} tone={lambdaTone} />
        <Stat label="After smoke limiter" value={fmt(m.limitedFuelMg, 1)} unit="mg" tone={m.limitedFuelMg < fuel - 0.05 ? 'amber' : 'default'} hint="Fuel the ECU would really inject" />
        <Stat label="Smoke" value={fmt(m.smokePct, 0)} unit="%" tone={m.smokePct > 20 ? 'red' : m.smokePct > 2 ? 'amber' : 'default'} />
        <Stat label="Exhaust temp" value={fuel > 0 ? fmt(m.egtC, 0) : '—'} unit="°C" tone={m.egtC > c.egtLimitC ? 'red' : 'default'} />
        <Stat label="Smoke limit fuel" value={fmt(m.smokeMaxFuelMg, 1)} unit="mg" hint="Most fuel this air allows at the minimum lambda" />
        <Stat label="Min. lambda" value={fmt(m.lambdaMin, 2)} hint="From the active calibration’s smoke limiter" />
      </div>
    </div>
  );
}
