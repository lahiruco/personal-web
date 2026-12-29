'use client';

import { useMemo, useState } from 'react';
import { T } from '@/i18n/client';
import type { EngineProfile } from '@/torquelab/types';
import { IGNITION_DELAY_DEG, cylinderTrace } from '@/torquelab/engine/learning';
import { fmt } from '@/torquelab/lib/format';
import { Legend, LineChart, Slider, Stat } from './common';

const X: [number, number] = [-60, 100];

export function TimingFigure({ engine }: { engine: EngineProfile }) {
  const g = engine.geometry;
  const [soi, setSoi] = useState(8);
  const [fuel, setFuel] = useState(35);
  const t = useMemo(
    () => cylinderTrace({ boreMm: g.boreMm, strokeMm: g.strokeMm, rodMm: g.strokeMm * 1.6, compressionRatio: g.compressionRatio, intakeBar: 2.2, intakeK: 320, fuelMg: fuel, soiDeg: soi }),
    [soi, fuel, g.boreMm, g.strokeMm, g.compressionRatio],
  );
  const pts = (ys: number[]) => t.deg.map((d, i) => [d, ys[i]] as [number, number]);
  const yMax = 220;
  const peakTone = t.peakBar > 180 ? 'red' : t.peakBar > 150 ? 'amber' : 'default';
  const nox = t.peakTempK > 1700 ? 'High' : t.peakTempK > 1500 ? 'Medium' : 'Low';

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Slider
          label="Start of injection"
          value={soi}
          min={-5}
          max={25}
          step={1}
          onChange={setSoi}
          format={(v) => (v >= 0 ? `${v}° BTDC` : `${-v}° ATDC`)}
        />
        <Slider label="Fuel per injection" value={fuel} min={10} max={60} step={1} unit="mg" onChange={setFuel} />
      </div>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
        <Stat label="Peak pressure" value={fmt(t.peakBar, 0)} unit="bar" tone={peakTone} />
        <Stat label="Peak at" value={t.peakDeg >= 0 ? `${fmt(t.peakDeg)}°` : `${fmt(-t.peakDeg)}°`} unit={t.peakDeg >= 0 ? 'ATDC' : 'BTDC'} />
        <Stat label="Efficiency" value={fmt(t.efficiency * 100, 1)} unit="%" hint="Gross indicated: work on the piston ÷ fuel energy" tone="cyan" />
        <Stat label="Exhaust gas" value={fmt(t.exhaustOpenC, 0)} unit="°C" hint="Gas temperature when the exhaust valve opens" />
        <Stat label="NOx tendency" value={nox} tone={nox === 'High' ? 'red' : nox === 'Medium' ? 'amber' : 'green'} hint={`Peak mean gas temperature ${fmt(t.peakTempK, 0)} K`} />
      </div>
      <div>
        <Legend
          items={[
            { label: 'Firing', color: '#2ee6ff' },
            { label: 'Motored (no fuel)', color: '#9aa5b6', dash: '5 4' },
          ]}
        />
        <LineChart
          ariaLabel="Cylinder pressure against crank angle"
          x={X}
          y={[0, yMax]}
          xTicks={[-60, -30, 0, 30, 60, 90]}
          yTicks={[0, 50, 100, 150, 200]}
          xLabel="Crank angle, ° after top dead centre"
          yLabel="bar"
          height={230}
          series={[
            { points: pts(t.motoredBar), color: '#9aa5b6', dash: '5 4' },
            { points: pts(t.bar), color: '#2ee6ff', width: 2.2 },
          ]}
          vlines={[
            { x: -soi, label: 'injection', color: '#ffb020' },
            { x: t.socDeg, label: 'burn', color: '#ff7a45' },
          ]}
          dots={[{ x: t.peakDeg, y: t.peakBar, color: '#2ee6ff' }]}
        />
      </div>
      <p className="text-[11px] text-tl-dim">
        <T>{fmt(g.boreMm)} × {fmt(g.strokeMm)} mm cylinder, compression {fmt(g.compressionRatio, 1)}:1, 2.2 bar intake. Ignition delay {IGNITION_DELAY_DEG}°.</T>
      </p>
    </div>
  );
}
