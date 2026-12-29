'use client';

import { useMemo, useState } from 'react';
import { T } from '@/i18n/client';
import type { EngineProfile } from '@/torquelab/types';
import { NOZZLE, injectedMassMg, relativeDropletSize, sprayVelocityMs } from '@/torquelab/engine/learning';
import { fmt } from '@/torquelab/lib/format';
import { Legend, LineChart, Slider, Stat } from './common';

const PULSE_MAX = 2.5;
const pulses = Array.from({ length: 51 }, (_, i) => (i / 50) * PULSE_MAX);

export function CommonRailFigure({ engine }: { engine: EngineProfile }) {
  const maxRail = engine.fuelSystem.maxRailPressureBar;
  const [rail, setRail] = useState(Math.round((maxRail * 0.6) / 50) * 50);
  const [pulse, setPulse] = useState(1);
  const q = injectedMassMg(rail, pulse);
  const curve = (bar: number) => pulses.map((t) => [t, injectedMassMg(bar, t)] as [number, number]);
  const yMax = useMemo(() => Math.ceil(injectedMassMg(maxRail, PULSE_MAX) / 20) * 20, [maxRail]);

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Slider label="Rail pressure" value={rail} min={200} max={maxRail} step={50} unit="bar" onChange={setRail} />
        <Slider label="Pulse length" value={pulse} min={0} max={PULSE_MAX} step={0.05} decimals={2} unit="ms" onChange={setPulse} />
      </div>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        <Stat label="Fuel injected" value={fmt(q, 1)} unit="mg" tone="cyan" />
        <Stat label="Spray speed" value={fmt(sprayVelocityMs(rail), 0)} unit="m/s" />
        <Stat label="Droplet size" value={fmt(relativeDropletSize(rail) * 100, 0)} unit="% of 500 bar" hint="Trend only: average droplet size relative to a 500 bar injection" />
        <Stat label="Needle opening delay" value={fmt(NOZZLE.openingDelayMs, 2)} unit="ms" />
      </div>
      <div>
        <Legend
          items={[
            { label: `${fmt(rail)} bar (selected)`, color: '#2ee6ff' },
            { label: '500 bar', color: '#9aa5b6', dash: '5 4' },
            { label: `${fmt(maxRail)} bar (max)`, color: '#ffb020', dash: '2 3' },
          ]}
        />
        <LineChart
          ariaLabel="Injected fuel against pulse length at three rail pressures"
          x={[0, PULSE_MAX]}
          y={[0, yMax]}
          xTicks={[0, 0.5, 1, 1.5, 2, 2.5]}
          yTicks={[0, yMax / 2, yMax]}
          xLabel="Pulse length, ms"
          yLabel="mg"
          series={[
            { points: curve(500), color: '#9aa5b6', dash: '5 4' },
            { points: curve(maxRail), color: '#ffb020', dash: '2 3' },
            { points: curve(rail), color: '#2ee6ff', width: 2.2 },
          ]}
          dots={[{ x: pulse, y: q, color: '#2ee6ff' }]}
        />
      </div>
      <p className="text-[11px] text-tl-dim">
        <T>Nozzle: {NOZZLE.holes} holes × {NOZZLE.holeDiameterMm} mm, injecting against {NOZZLE.cylinderBar} bar of cylinder pressure.</T>
      </p>
    </div>
  );
}
