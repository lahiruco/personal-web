'use client';

import { CheckCircle2, CircleSlash, Info, ShieldAlert, TrendingDown, TrendingUp, Ban, Loader2 } from 'lucide-react';
import { T, useT } from '@/i18n/client';
import type { EngineProfile } from '@/torquelab/types';
import { engineConstants, STANDARD_ENVIRONMENT, type TestConditions } from '@/torquelab/engine/simulation';
import type { Finding, FindingTone } from '@/torquelab/engine/analysis';
import type { ComparisonResult } from '@/torquelab/hooks/useComparison';
import { fmt } from '@/torquelab/lib/format';
import { cn } from '@/torquelab/lib/cn';
import { Panel, SimulatedTag } from '@/torquelab/components/ui';
import { ComparisonChart } from './ComparisonChart';
import { useTorqueLab } from '@/torquelab/hooks/useTorqueLab';
import type { Quantity, Units } from '@/torquelab/lib/units';

const TONE: Record<FindingTone, { icon: typeof Info; cls: string; label: string }> = {
  gain: { icon: TrendingUp, cls: 'border-tl-green/35 text-tl-green', label: 'Gain' },
  loss: { icon: TrendingDown, cls: 'border-tl-red/35 text-tl-red', label: 'Loss' },
  blocked: { icon: Ban, cls: 'border-tl-amber/40 text-tl-amber', label: 'Blocked' },
  nochange: { icon: CircleSlash, cls: 'border-tl-line2 text-tl-steel', label: 'No effect' },
  risk: { icon: ShieldAlert, cls: 'border-tl-red/45 text-tl-red', label: 'Risk' },
  info: { icon: Info, cls: 'border-tl-line2 text-tl-steel', label: 'Info' },
};

const ORDER: FindingTone[] = ['gain', 'loss', 'blocked', 'nochange', 'risk', 'info'];

const PEDALS = [25, 50, 75, 100];
const AMBIENTS = [
  { name: 'Standard', place: 'sea level', env: STANDARD_ENVIRONMENT },
  { name: 'Hot day', place: 'sea level', env: { ambientC: 40, ambientPressureBar: 1.01325 } },
  { name: 'Cold day', place: 'sea level', env: { ambientC: 0, ambientPressureBar: 1.01325 } },
  { name: 'Altitude', place: '1,500 m', env: { ambientC: 20, ambientPressureBar: 0.845 } },
];
const ambientText = (a: (typeof AMBIENTS)[number], u: Units) => `${a.name} · ${u.format('temperature', a.env.ambientC)} · ${a.place}`;

function Delta({
  label,
  q,
  stock: stockM,
  mod: modM,
  unit: unitM = '',
  decimals: decM = 0,
  invert = false,
  refLabel,
}: {
  label: string;
  /** Convert to the display unit; without it the values are shown as given */
  q?: Quantity;
  stock: number;
  mod: number;
  unit?: string;
  decimals?: number;
  invert?: boolean;
  refLabel: string;
}) {
  const tr = useT();
  const { u } = useTorqueLab();
  const stock = q ? u.convert(q, stockM) : stockM;
  const mod = q ? u.convert(q, modM) : modM;
  const unit = q ? u.label(q) : unitM;
  const decimals = q ? u.decimals(q, decM) : decM;
  const d = mod - stock;
  const rel = stock !== 0 ? (d / Math.abs(stock)) * 100 : 0;
  const small = Math.abs(rel) < 0.5;
  const good = invert ? d < 0 : d > 0;
  return (
    <div className="min-w-0 bg-tl-panel p-3">
      <div className="text-[10.5px] font-semibold uppercase tracking-[0.12em] text-tl-steel">{tr(label)}</div>
      <div className="mt-1 flex items-baseline gap-1.5">
        <span className="tl-num text-xl font-semibold text-tl-fg">{fmt(mod, decimals)}</span>
        <span className="text-xs text-tl-muted">{unit}</span>
      </div>
      <div className="tl-num mt-0.5 text-[11px]">
        <span className={cn(small ? 'text-tl-dim' : good ? 'text-tl-green' : 'text-tl-red')}>
          {d >= 0 ? '+' : '−'}
          {fmt(Math.abs(d), decimals)} {unit}
        </span>
        <span className="text-tl-dim"> · {tr(refLabel)} {fmt(stock, decimals)}</span>
      </div>
    </div>
  );
}

function FindingRow({ f }: { f: Finding }) {
  const tr = useT();
  const t = TONE[f.tone];
  const Icon = t.icon;
  return (
    <li className={cn('flex gap-3 border-l-2 bg-tl-bg/60 px-3 py-2.5', t.cls)}>
      <Icon size={15} className="mt-0.5 shrink-0" aria-hidden />
      <div className="min-w-0">
        <div className="flex flex-wrap items-baseline gap-x-2">
          <span className="text-[10px] font-semibold uppercase tracking-[0.12em] opacity-80">{tr(t.label)}</span>
          <span className="text-[13px] font-semibold text-tl-fg">{tr(f.title)}</span>
        </div>
        <p className="mt-1 text-[12.5px] leading-relaxed text-tl-muted">{tr(f.detail)}</p>
      </div>
    </li>
  );
}

export function ComparisonPanel({
  engine,
  conditions,
  onConditions,
  result,
  pending,
  hasEdits,
  title = 'Stock vs modified',
  labels = ['Stock', 'Modified'],
}: {
  title?: string;
  /** Names of the reference and candidate runs */
  labels?: [string, string];
  engine: EngineProfile;
  conditions: TestConditions;
  onConditions: (c: TestConditions) => void;
  result: ComparisonResult | null;
  pending: boolean;
  hasEdits: boolean;
}) {
  const tr = useT();
  const { u } = useTorqueLab();
  const c = engineConstants(engine, conditions.environment);
  const envIdx = AMBIENTS.findIndex(
    (a) => a.env.ambientC === conditions.environment.ambientC && Math.abs(a.env.ambientPressureBar - conditions.environment.ambientPressureBar) < 1e-6,
  );
  const findings = result ? [...result.findings].sort((a, b) => ORDER.indexOf(a.tone) - ORDER.indexOf(b.tone)) : [];

  return (
    <Panel
      title={title}
      code="CMP"
      actions={
        <>
          {pending && <Loader2 size={14} className="animate-spin text-tl-dim" aria-label={tr('Updating comparison')} />}
          <SimulatedTag />
        </>
      }
    >
      {/* Test conditions — applied identically to both runs */}
      <div className="flex flex-wrap items-end gap-x-6 gap-y-3 border-b border-tl-line pb-4">
        <div>
          <div className="text-[10.5px] font-semibold uppercase tracking-[0.12em] text-tl-steel">{tr('Pedal')}</div>
          <div className="mt-1.5 flex border border-tl-line2" role="radiogroup" aria-label={tr('Pedal position for both runs')}>
            {PEDALS.map((p) => (
              <button
                key={p}
                type="button"
                role="radio"
                aria-checked={conditions.pedalPct === p}
                onClick={() => onConditions({ ...conditions, pedalPct: p })}
                className={cn('tl-num px-3 py-1.5 text-xs font-semibold', conditions.pedalPct === p ? 'bg-tl-cyan/15 text-tl-cyan' : 'text-tl-dim hover:text-tl-fg')}
              >
                {p}%
              </button>
            ))}
          </div>
        </div>
        <label className="min-w-0">
          <div className="text-[10.5px] font-semibold uppercase tracking-[0.12em] text-tl-steel">{tr('Ambient air')}</div>
          <select
            value={envIdx < 0 ? 0 : envIdx}
            onChange={(e) => onConditions({ ...conditions, environment: { ...AMBIENTS[Number(e.target.value)].env } })}
            className="mt-1.5 h-[34px] max-w-full border border-tl-line2 bg-tl-panel px-2 text-[13px] text-tl-fg outline-none"
          >
            {AMBIENTS.map((a, i) => (
              <option key={a.name} value={i}>
                {tr(ambientText(a, u))}
              </option>
            ))}
          </select>
        </label>
        <p className="min-w-[220px] flex-1 text-[11.5px] leading-relaxed text-tl-dim">
          <T>Both calibrations run on the same virtual dyno: {fmt(conditions.rpms[0])}–{fmt(conditions.rpms[conditions.rpms.length - 1])} rpm in{' '}
          {conditions.rpms.length > 1 ? fmt(conditions.rpms[1] - conditions.rpms[0]) : '—'} rpm steps, {conditions.pedalPct} % pedal, warm engine,{' '}
          {u.format('temperature', conditions.environment.ambientC)} and{' '}
          {u.system === 'metric' ? `${fmt(conditions.environment.ambientPressureBar * 1000)} mbar` : u.format('pressure', conditions.environment.ambientPressureBar, 3)}, {result?.cmp.conditions.settleS ?? 6} s to settle at
          each speed. The calibration is the only difference.</T>
        </p>
      </div>

      {!result ? (
        <div className="flex h-40 items-center justify-center text-sm text-tl-dim">{tr('Running both calibrations…')}</div>
      ) : (
        <div className={cn('transition-opacity', pending && 'opacity-60')}>
          <div className="mt-4 grid grid-cols-2 gap-px border border-tl-line bg-tl-line md:grid-cols-3 xl:grid-cols-5">
            <Delta refLabel={labels[0].toLowerCase()} label="Peak torque" q="torque" stock={result.cmp.stock.peakTorqueNm} mod={result.cmp.modified.peakTorqueNm} />
            <Delta refLabel={labels[0].toLowerCase()} label="Peak power" q="power" stock={result.cmp.stock.peakPowerKw} mod={result.cmp.modified.peakPowerKw} decimals={1} />
            <Delta refLabel={labels[0].toLowerCase()} label="Max EGT" q="temperature" stock={result.cmp.stock.maxEgtC} mod={result.cmp.modified.maxEgtC} invert />
            <Delta refLabel={labels[0].toLowerCase()} label="Max smoke" stock={result.cmp.stock.maxSmokePct} mod={result.cmp.modified.maxSmokePct} unit="%" invert />
            <Delta
              refLabel={labels[0].toLowerCase()}
              label="Mech. stress"
              stock={result.cmp.stock.maxMechanicalStress * 100}
              mod={result.cmp.modified.maxMechanicalStress * 100}
              unit="%"
              invert
            />
          </div>

          <div className="mt-5 grid gap-5 xl:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
            <ComparisonChart
              points={result.cmp.points}
              ctx={{ designTorqueNm: c.designTorqueNm, turboMaxBoostBar: c.turboMaxBoostBar, egtLimitC: c.egtLimitC }}
              labels={labels}
            />
            <div className="min-w-0">
              <h3 className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-tl-steel">
                {tr(hasEdits ? 'What changed — and why' : 'Comparison')}
                {!findings.some((f) => f.tone === 'risk') && hasEdits && <CheckCircle2 size={13} className="text-tl-green" aria-label={tr('No risks flagged')} />}
              </h3>
              <ul className="mt-2.5 space-y-2">
                {findings.map((f) => (
                  <FindingRow key={f.id} f={f} />
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}
    </Panel>
  );
}
