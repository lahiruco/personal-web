'use client';

import { TriangleAlert } from 'lucide-react';
import { T, useT } from '@/i18n/client';
import type { OperatingMode } from '@/torquelab/types';
import type { DynoRunResult, PowerBasis, ValueBasis } from '@/torquelab/engine/dyno';
import { BASIS_INFO, TEST_TYPE_INFO, ambientLabel } from '@/torquelab/data/dyno/explanations';
import { CONSTRAINT_INFO } from '@/torquelab/data/simulator/explanations';
import { fmt } from '@/torquelab/lib/format';
import { cn } from '@/torquelab/lib/cn';
import { Panel, SimulatedTag, Tag } from '@/torquelab/components/ui';
import { LIMITER_COLOR } from './DynoChart';
import { useTorqueLab } from '@/torquelab/hooks/useTorqueLab';

const BASES: PowerBasis[] = ['rawEngine', 'correctedEngine', 'wheel'];

function basisOf(r: DynoRunResult, b: PowerBasis): ValueBasis | 'calculated' {
  if (b === 'correctedEngine') return r.config.correction === 'none' ? r.basis.engine : 'calculated';
  return b === 'wheel' ? r.basis.wheel : r.basis.engine;
}

const BASIS_TONE = { measured: 'green', estimated: 'amber', calculated: 'cyan' } as const;
const BASIS_HINT = {
  measured: 'Read directly by the dyno',
  estimated: 'Worked out from the drivetrain model',
  calculated: 'Raw figure × correction factor',
} as const;

export function DynoResults({ name, run, mode, basis }: { name: string; run: DynoRunResult; mode: OperatingMode; basis: PowerBasis }) {
  const t = useT();
  const { u } = useTorqueLab();
  const adv = mode === 'advanced';
  const s = run.summary;
  const peak = run.points.reduce((a, b) => (b.rawEngine.powerKw > a.rawEngine.powerKw ? b : a), run.points[0]);
  const cfs = run.points.map((p) => p.correctionFactor);
  const segs = s.limiterSegments.filter((x) => x.limiter);

  return (
    <Panel title="Run result" code="RES" actions={<SimulatedTag />} bodyClassName="space-y-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div className="min-w-0">
          <div className="truncate text-[14px] font-semibold text-tl-fg">{name}</div>
          <div className="text-[11.5px] text-tl-muted">
            <T>{run.calibration.name} · {TEST_TYPE_INFO[run.config.testType].label} · {ambientLabel(run.config.ambient, u)} · pedal {run.config.pedalPct}%
            {run.config.noise.enabled && ` · noise ±${run.config.noise.torquePct}%`}</T>
          </div>
        </div>
        <span className="tl-num text-[11px] text-tl-dim"><T>{fmt(run.durationS, 1)} s simulated</T></span>
      </div>

      {run.incomplete && (
        <div className="flex gap-2 border border-tl-amber/40 bg-tl-amber/[0.06] px-3 py-2 text-[12px] text-tl-amber">
          <TriangleAlert size={14} className="mt-0.5 shrink-0" />
          <T>The engine could not accelerate the drum to {fmt(run.config.endRpm)} rpm. The curve stops where acceleration ended.</T>
        </div>
      )}

      <div className="grid gap-px border border-tl-line bg-tl-line sm:grid-cols-3">
        {BASES.map((b) => {
          const f = s[b];
          const kind = basisOf(run, b);
          return (
            <div key={b} className={cn('min-w-0 bg-tl-panel p-3', b === basis && 'bg-tl-raised')}>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10.5px] font-semibold uppercase tracking-[0.12em] text-tl-steel">{t(BASIS_INFO[b].label)}</span>
                <Tag tone={BASIS_TONE[kind]}>
                  <span title={t(BASIS_HINT[kind])}>{t(kind)}</span>
                </Tag>
              </div>
              <div className="mt-1.5 flex items-baseline gap-1.5">
                <span className="tl-num text-2xl font-semibold text-tl-fg">{u.value('power', f.peakPowerKw, 1)}</span>
                <span className="text-xs text-tl-muted">{u.label('power')}</span>
                <span className="tl-num text-[11px] text-tl-dim">@ {fmt(f.peakPowerRpm)}</span>
              </div>
              <div className="tl-num mt-0.5 text-[12px] text-tl-muted">
                {u.format('torque', f.peakTorqueNm)} @ {fmt(f.peakTorqueRpm)}
              </div>
              <p className="mt-1.5 text-[11px] leading-snug text-tl-dim">{t(BASIS_INFO[b].short)}</p>
            </div>
          );
        })}
      </div>

      <dl className="grid grid-cols-2 gap-x-4 gap-y-2 text-[12px] sm:grid-cols-4">
        <div>
          <dt className="text-tl-dim">{t('Torque band (≥90%)')}</dt>
          <dd className="tl-num text-tl-fg">{fmt(s[basis].torqueBand[0])}–{fmt(s[basis].torqueBand[1])} rpm</dd>
        </div>
        <div>
          <dt className="text-tl-dim">{t('Mean power')}</dt>
          <dd className="tl-num text-tl-fg">{u.format('power', s[basis].meanPowerKw, 1)}</dd>
        </div>
        <div>
          <dt className="text-tl-dim">{t('Correction factor')}</dt>
          <dd className={cn('tl-num', run.correction.inRange ? 'text-tl-fg' : 'text-tl-amber')}>
            {t(run.config.correction === 'none' ? 'off' : `${fmt(Math.min(...cfs), 3)}–${fmt(Math.max(...cfs), 3)}`)}
            {t(!run.correction.inRange && ' · outside valid range')}
          </dd>
        </div>
        <div>
          <dt className="text-tl-dim">{t('Max EGT · smoke')}</dt>
          <dd className="tl-num text-tl-fg">
            {u.format('temperature', s.maxEgtC)} · {fmt(s.maxSmokePct)}%
          </dd>
        </div>
      </dl>

      {!run.correction.inRange && (
        <p className="text-[11.5px] leading-relaxed text-tl-amber">
          <T>The air was too far from reference conditions (atmospheric factor {fmt(run.correction.minFa, 3)}–{fmt(run.correction.maxFa, 3)}, valid 0.93–1.07). Corrected figures are shown but the standard does not cover them.</T>
        </p>
      )}

      {adv && peak && (
        <div>
          <div className="text-[10.5px] font-semibold uppercase tracking-[0.12em] text-tl-steel"><T>Where the power goes at {fmt(peak.rpm)} rpm</T></div>
          <div className="mt-2 flex h-5 w-full overflow-hidden border border-tl-line text-[10px]">
            {[
              { k: 'Wheel', v: peak.wheel.powerKw, c: 'bg-tl-cyan/70' },
              { k: 'Drivetrain loss', v: peak.drivetrainLossKw, c: 'bg-tl-amber/70' },
              { k: 'Rotating parts', v: peak.inertiaPowerKw, c: 'bg-tl-steel/60' },
            ].map((x) => (
              <div key={x.k} className={cn('h-full', x.c)} style={{ width: `${(Math.max(0, x.v) / Math.max(1e-6, peak.rawEngine.powerKw)) * 100}%` }} title={`${t(x.k)}: ${u.format('power', x.v, 1)}`} />
            ))}
          </div>
          <p className="tl-num mt-1.5 text-[11.5px] text-tl-muted">
            <T>Engine {u.format('power', peak.rawEngine.powerKw, 1)} = wheel {u.value('power', peak.wheel.powerKw, 1)} + drivetrain loss {u.value('power', peak.drivetrainLossKw, 1)} + accelerating rotating parts {u.format('power', peak.inertiaPowerKw, 1)}</T>
            {t(run.config.testType === 'ramp' && ` (engine accelerating at ${fmt(peak.accelRpmS)} rpm/s)`)}
          </p>
        </div>
      )}

      <div>
        <div className="text-[10.5px] font-semibold uppercase tracking-[0.12em] text-tl-steel">{t('What shaped the curve')}</div>
        {segs.length === 0 ? (
          <p className="mt-1 text-[12px] text-tl-muted">{t('No limiter restricted torque anywhere in the tested range.')}</p>
        ) : (
          <ul className="mt-1.5 space-y-1">
            {segs.map((x, i) => (
              <li key={i} className="flex items-start gap-2 text-[12px] text-tl-muted">
                <span className="mt-1 h-2 w-3 shrink-0" style={{ background: LIMITER_COLOR[x.limiter!] }} />
                <span>
                  <span className="tl-num text-tl-fg">
                    {fmt(x.from)}–{fmt(x.to)} rpm
                  </span>{' '}
                  {t(CONSTRAINT_INFO[x.limiter!].label)}: {t(CONSTRAINT_INFO[x.limiter!].explain)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </Panel>
  );
}
