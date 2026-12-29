'use client';

import { useState } from 'react';
import { T, useT } from '@/i18n/client';
import type { EngineProfile } from '@/torquelab/types';
import { boostCapacityBar, engineConstants } from '@/torquelab/engine/simulation/physics';
import { chargeAir } from '@/torquelab/engine/learning';
import { fmt } from '@/torquelab/lib/format';
import { Toggle } from '@/torquelab/components/dyno/fields';
import { Legend, LineChart, Slider, Stat } from './common';

export function TurboFigure({ engine }: { engine: EngineProfile }) {
  const tr = useT();
  const [ambientC, setAmbientC] = useState(25);
  const c = engineConstants(engine, { ambientC, ambientPressureBar: 1.01325 });
  const maxBoost = Math.max(0.5, c.turboMaxBoostBar);
  const [boost, setBoost] = useState(Math.round(maxBoost * 0.75 * 20) / 20);
  const [intercooled, setIntercooled] = useState(c.intercooled || !c.turbocharged);
  const r = chargeAir(c, boost, intercooled);

  const rpms = Array.from({ length: 41 }, (_, i) => c.idleRpm + (i / 40) * (c.redlineRpm - c.idleRpm));
  const capacity = rpms.map((n) => [n, boostCapacityBar(n, c.fuelRefMg, c)] as [number, number]);
  const yMax = Math.ceil((maxBoost + 0.2) * 2) / 2;

  return (
    <div className="space-y-4">
      <div className="grid items-end gap-4 sm:grid-cols-3">
        <Slider label="Boost" value={boost} min={0} max={maxBoost} step={0.05} decimals={2} unit="bar" onChange={setBoost} />
        <Slider label="Outside air" value={ambientC} min={-10} max={45} step={1} unit="°C" onChange={setAmbientC} />
        <div className="pb-1">
          <Toggle label="Intercooler fitted" checked={intercooled} onChange={setIntercooled} />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        <Stat label="Compressor out" value={fmt(r.compressorOutC, 0)} unit="°C" tone={r.compressorOutC > 120 ? 'amber' : 'default'} />
        <Stat label="Into the engine" value={fmt(r.chargeC, 0)} unit="°C" tone={intercooled ? 'green' : 'default'} />
        <Stat label="Air density" value={`×${fmt(r.densityRatio, 2)}`} hint="Compared with the outside air" tone="cyan" />
        <Stat label="Air per cylinder" value={fmt(r.airMg, 0)} unit="mg" hint={`At 2500 rpm. Without boost: ${fmt(r.naturalAirMg, 0)} mg`} />
      </div>
      <p className="text-[11.5px] text-tl-muted">
        <T>Pressure ratio {fmt((c.ambientBar + boost) / c.ambientBar, 2)} gives density ×{fmt(r.densityRatio, 2)} — {intercooled ? 'the intercooler wins most of the heat back' : 'less, because the air is hot'}. That is{' '}
        {fmt(r.airMg - r.naturalAirMg, 0)} mg more air per cylinder than without boost.</T>
      </p>
      <div>
        <div className="text-[10.5px] font-semibold uppercase tracking-[0.1em] text-tl-dim">{tr('Boost available at full load (turbo lag)')}</div>
        <Legend items={[{ label: 'Most boost the turbo can make', color: '#2ee6ff' }]} />
        <LineChart
          ariaLabel="Boost the turbo can make against engine speed"
          x={[c.idleRpm, c.redlineRpm]}
          y={[0, yMax]}
          xTicks={[1000, 2000, 3000, 4000].filter((t) => t >= c.idleRpm && t <= c.redlineRpm)}
          yTicks={Array.from({ length: Math.round(yMax / 0.5) + 1 }, (_, i) => i * 0.5)}
          xLabel="Engine speed, rpm"
          yLabel="bar"
          height={170}
          series={[{ points: capacity, color: '#2ee6ff' }]}
          vlines={[{ x: c.spoolRpm, label: 'full boost from here', color: '#ffb020' }]}
        />
      </div>
    </div>
  );
}
