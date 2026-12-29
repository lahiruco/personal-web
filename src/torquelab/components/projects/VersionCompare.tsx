'use client';

import { useMemo, useState } from 'react';
import { T, useT } from '@/i18n/client';
import type { Calibration, MapId } from '@/torquelab/types';
import { MAP_IDS, MAP_LIMITS } from '@/torquelab/engine/calibration';
import { MAP_LABELS } from '@/torquelab/engine/analysis';
import { defaultTestConditions, type TestConditions } from '@/torquelab/engine/simulation';
import { compareVersions, type ProjectBundle, type ProjectVersion } from '@/torquelab/engine/projects';
import { useComparison } from '@/torquelab/hooks/useComparison';
import { fmt } from '@/torquelab/lib/format';
import { cn } from '@/torquelab/lib/cn';
import { Panel } from '@/torquelab/components/ui';
import { ComparisonPanel } from '@/torquelab/components/calibration/ComparisonPanel';

const asCalibration = (b: ProjectBundle, v: ProjectVersion): Calibration => ({
  id: `${b.project.id}:v${v.number}`,
  name: `v${v.number}`,
  engineId: b.project.engine.id,
  stock: false,
  maps: v.maps,
});

/** Two versions side by side: what changed in the maps, and what that does on the simulated dyno. */
export function VersionCompare({ bundle, from, to, onChange }: { bundle: ProjectBundle; from: number; to: number; onChange: (from: number, to: number) => void }) {
  const t = useT();
  const byNumber = (n: number) => bundle.versions.find((v) => v.number === n) ?? bundle.versions[0];
  const a = byNumber(from);
  const b = byNumber(to);
  const c = useMemo(() => compareVersions(a, b), [a, b]);
  const engine = bundle.project.engine;
  const ref = useMemo(() => asCalibration(bundle, a), [bundle, a]);
  const cand = useMemo(() => asCalibration(bundle, b), [bundle, b]);
  const [conditions, setConditions] = useState<TestConditions>(() => defaultTestConditions(engine));
  const { result, pending } = useComparison(engine, ref, cand, conditions, 250, `version ${a.number}`);
  const numbers = [...bundle.versions].map((v) => v.number).sort((x, y) => x - y);

  const pick = (label: string, value: number, set: (n: number) => void) => (
    <label className="flex items-center gap-2 text-[12px] text-tl-muted">
      {t(label)}
      <select value={value} onChange={(e) => set(Number(e.target.value))} className="tl-input h-8 w-auto py-0">
        {numbers.map((n) => (
          <option key={n} value={n}>
            v{n} · {t(byNumber(n).note.slice(0, 40))}
          </option>
        ))}
      </select>
    </label>
  );

  return (
    <div className="space-y-5">
      <Panel title="Compare versions" code="DIF">
        <div className="flex flex-wrap items-center gap-3">
          {pick('From', a.number, (n) => onChange(n, b.number))}
          <span className="text-tl-dim">→</span>
          {pick('To', b.number, (n) => onChange(a.number, n))}
        </div>
        {c.specDiffers && (
          <p className="mt-3 text-[12px] text-tl-amber">{t('These versions were saved against different engine specifications, so their maps may not line up cell for cell.')}</p>
        )}
        {a.number === b.number ? (
          <p className="mt-4 text-[12.5px] text-tl-muted">{t('Pick two different versions.')}</p>
        ) : c.changedCells === 0 ? (
          <p className="mt-4 text-[12.5px] text-tl-muted">
            <T>v{a.number} and v{b.number} have identical maps.</T>
          </p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[520px] text-[12.5px]">
              <thead>
                <tr className="border-b border-tl-line text-left text-[10.5px] uppercase tracking-[0.1em] text-tl-dim">
                  <th className="py-1.5 pr-3 font-semibold">{t('Map')}</th>
                  <th className="py-1.5 pr-3 text-right font-semibold">{t('Cells changed')}</th>
                  <th className="py-1.5 pr-3 text-right font-semibold">{t('Largest change')}</th>
                  <th className="py-1.5 pr-3 text-right font-semibold">{t('Average change')}</th>
                  <th className="py-1.5 font-semibold">{t('Where')}</th>
                </tr>
              </thead>
              <tbody>
                {MAP_IDS.map((id) => (
                  <MapRow key={id} id={id} d={c.maps[id]} unit={b.maps[id].unit} />
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>
      {a.number !== b.number && (
        <ComparisonPanel
          engine={engine}
          conditions={conditions}
          onConditions={setConditions}
          result={result}
          pending={pending}
          hasEdits={c.changedCells > 0}
          title={`v${a.number} vs v${b.number} on the simulated dyno`}
          labels={[`v${a.number}`, `v${b.number}`]}
        />
      )}
    </div>
  );
}

function MapRow({ id, d, unit }: { id: MapId; d: ReturnType<typeof compareVersions>['maps'][MapId]; unit: string }) {
  const t = useT();
  const dec = MAP_LIMITS[id].decimals;
  const signed = (v: number) => `${v >= 0 ? '+' : '−'}${fmt(Math.abs(v), dec)}`;
  return (
    <tr className={cn('border-b border-tl-line/60', !d.changed && 'text-tl-dim')}>
      <td className="py-1.5 pr-3">{t(MAP_LABELS[id])}</td>
      <td className="tl-num py-1.5 pr-3 text-right">
        {d.changed ? (
          <>
            <span className="text-tl-fg">{d.changed}</span> / {d.total}
          </>
        ) : (
          '—'
        )}
      </td>
      <td className={cn('tl-num py-1.5 pr-3 text-right', d.changed && (d.maxDelta > 0 ? 'text-tl-green' : 'text-tl-red'))}>
        {d.changed ? (
          <>
            {signed(d.maxDelta)} {unit}
            {d.maxPct !== null && <span className="text-tl-dim"> ({signed(d.maxPct).replace(/\.\d+/, '')}%)</span>}
          </>
        ) : (
          ''
        )}
      </td>
      <td className="tl-num py-1.5 pr-3 text-right">{t(d.changed ? `${signed(d.meanDelta)} ${unit}` : '')}</td>
      <td className="py-1.5">{d.changed ? <MiniMask mask={d.changedMask} /> : null}</td>
    </tr>
  );
}

/** Tiny grid showing which cells changed. Rows are drawn top = highest axis value, like the map editor. */
function MiniMask({ mask }: { mask: boolean[][] }) {
  const rows = [...mask].reverse();
  const cols = mask[0]?.length ?? 0;
  const cell = rows.length > 1 ? 4 : 6;
  return (
    <svg width={cols * cell} height={rows.length * cell} aria-hidden className="block">
      {rows.map((r, j) =>
        r.map((on, i) => <rect key={`${i},${j}`} x={i * cell} y={j * cell} width={cell - 1} height={cell - 1} fill={on ? '#2ee6ff' : '#222831'} />),
      )}
    </svg>
  );
}
