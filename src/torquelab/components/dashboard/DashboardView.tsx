'use client';

import Link from 'next/link';
import { ArrowRight, CheckCircle2, FolderOpen, Play, TriangleAlert } from 'lucide-react';
import { useTorqueLab } from '@/torquelab/hooks/useTorqueLab';
import { checkEngineSpec, deriveEngineFigures, worstSeverity } from '@/torquelab/engine';
import { NAV_MODULES } from '@/torquelab/lib/navigation';
import { MODE_INFO } from '@/torquelab/data/app/modes';
import { fmt, LABELS } from '@/torquelab/lib/format';
import { cn } from '@/torquelab/lib/cn';
import { Button, ButtonLink, Panel, Readout, SimulatedTag, Tag } from '@/torquelab/components/ui';
import { EngineSchematic } from '@/torquelab/components/garage/EngineSchematic';
import { useActiveCalibration } from '@/torquelab/hooks/useActiveCalibration';
import { useFullLoadCurve } from '@/torquelab/hooks/useFullLoadCurve';
import { FullLoadChart } from './FullLoadChart';
import { DynoCard } from './DynoCard';
import { DiagnosticsCard } from './DiagnosticsCard';
import { LearningCard } from './LearningCard';

const TAGLINE = ['Understand', 'Calibrate', 'Simulate', 'Optimise'];

export function DashboardView() {
  const { mode, setMode, engine, isModified } = useTorqueLab();
  const d = deriveEngineFigures(engine);
  const checks = checkEngineSpec(engine);
  const worst = worstSeverity(checks);
  const info = MODE_INFO[mode];
  const other = MODE_INFO[mode === 'beginner' ? 'advanced' : 'beginner'];
  const modified = isModified(engine);
  const { active: calibration, saved } = useActiveCalibration(engine);
  const curve = useFullLoadCurve(engine, calibration);

  return (
    <div className="space-y-5">
      {/* ── Welcome ─────────────────────────────────────────────── */}
      <div className="grid gap-5 xl:grid-cols-[1fr_400px]">
        <section className="tl-corners relative min-w-0 overflow-hidden border border-tl-line bg-tl-panel/80 p-6 md:p-8">
          <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-tl-cyan/[0.07] blur-3xl" aria-hidden />
          <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em]">
            <span className="tl-num text-tl-cyan">01</span>
            <span className="h-px w-6 bg-tl-line2" aria-hidden />
            <span className="text-tl-dim">Workspace</span>
          </div>
          <h1 className="mt-3 font-tech text-4xl font-bold uppercase leading-[0.95] tracking-[0.02em] text-tl-fg md:text-[52px]">
            Welcome to <span className="text-tl-cyan">TorqueLab</span>
          </h1>
          <ol className="mt-4 flex flex-wrap gap-x-5 gap-y-1">
            {TAGLINE.map((w, i) => (
              <li key={w} className="flex items-baseline gap-1.5 font-tech text-lg font-semibold uppercase tracking-[0.12em] text-tl-steel">
                <span className="tl-num text-xs text-tl-cyan">0{i + 1}</span>
                {w}.
              </li>
            ))}
          </ol>
          <p className="mt-5 max-w-2xl text-sm leading-relaxed text-tl-muted">
            An educational environment for understanding ECU remapping. Configure a virtual engine, edit its
            calibration maps, run it in simulation and analyse what changed — and why. Nothing here connects to,
            or writes to, a real vehicle.
          </p>
          <div className="mt-6 flex flex-wrap gap-2">
            <ButtonLink href="/torquelab/garage" variant="primary">
              Open Virtual Garage <ArrowRight size={14} />
            </ButtonLink>
            <ButtonLink href="/torquelab/learning" variant="secondary">
              Learning Centre
            </ButtonLink>
          </div>
        </section>

        <Panel title="Operating mode" code="MOD" corners className="flex flex-col" bodyClassName="flex flex-1 flex-col">
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="font-tech text-3xl font-bold uppercase tracking-[0.04em] text-tl-fg">{info.label}</div>
              <div className="mt-0.5 text-xs text-tl-muted">{info.audience}</div>
            </div>
            <Tag tone={mode === 'advanced' ? 'cyan' : 'default'}>Active</Tag>
          </div>
          <p className="mt-3 text-[13px] leading-relaxed text-tl-muted">{info.summary}</p>
          <ul className="mt-4 space-y-2">
            {info.features.map((f) => (
              <li key={f} className="flex gap-2.5 text-[13px] text-tl-fg">
                <span className="mt-[7px] h-1 w-1 shrink-0 bg-tl-cyan" aria-hidden />
                {f}
              </li>
            ))}
          </ul>
          <div className="mt-auto pt-5">
            <Button variant="ghost" className="-ml-3" onClick={() => setMode(other.id)}>
              Switch to {other.label} <ArrowRight size={14} />
            </Button>
          </div>
        </Panel>
      </div>

      {/* ── Engine figures strip ────────────────────────────────── */}
      <section className="border border-tl-line bg-tl-panel/90">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-tl-line px-4 py-2.5">
          <div className="flex items-center gap-3">
            <span className="tl-num text-[11px] font-semibold tracking-[0.14em] text-tl-cyan">ENG</span>
            <span className="tl-num text-base font-semibold text-tl-fg">{engine.code}</span>
            <span className="hidden text-xs text-tl-muted sm:inline">{engine.name}</span>
            {modified && <Tag tone="amber">Modified</Tag>}
          </div>
          <span className="text-[10.5px] font-semibold uppercase tracking-[0.1em] text-tl-dim">
            Reference specification · educational sample data
          </span>
        </div>
        <div className="grid grid-cols-2 gap-px bg-tl-line md:grid-cols-3 xl:grid-cols-6 [&>*]:bg-tl-panel [&>*]:p-4">
          <Readout label="Displacement" value={fmt(d.displacementCc)} unit="cc" sub={`${fmt(engine.geometry.boreMm, 1)} × ${fmt(engine.geometry.strokeMm, 1)} mm`} />
          <Readout label="Rated power" value={fmt(engine.rated.powerKw)} unit="kW" sub={`${fmt(d.powerHp)} hp @ ${fmt(engine.rated.powerRpm)} rpm`} />
          <Readout label="Peak torque" value={fmt(engine.rated.torqueNm)} unit="N·m" tone="cyan" sub={`${fmt(engine.rated.torqueRpmFrom)}–${fmt(engine.rated.torqueRpmTo)} rpm`} />
          <Readout label="Max boost" value={fmt(engine.induction.maxBoostBar, 2)} unit="bar" sub={LABELS.turbo[engine.induction.turbo]} />
          <Readout label="Rail pressure" value={fmt(engine.fuelSystem.maxRailPressureBar)} unit="bar" sub={LABELS.injection[engine.fuelSystem.injection]} />
          <Readout label="Redline" value={fmt(engine.limits.redlineRpm)} unit="rpm" sub={`Idle ${fmt(engine.limits.idleRpm)} rpm`} />
        </div>
      </section>

      {/* ── Performance + engine ────────────────────────────────── */}
      <div className="grid gap-5 xl:grid-cols-[1fr_400px]">
        <Panel title="Engine performance overview" code="PWR" actions={<SimulatedTag label="Simulated estimate" />}>
          <FullLoadChart engine={engine} points={curve} />
          <p className="mt-4 border-t border-tl-line pt-3 text-xs leading-relaxed text-tl-dim">
            Steady-state full-load sweep from the engine simulator on the {saved ? 'active modified' : 'stock'} calibration ({calibration.name}). A
            simulated estimate, not a dyno measurement — it responds to the engine specification in the Virtual Garage.
          </p>
        </Panel>

        <Panel
          title="Selected engine"
          code="GAR"
          actions={
            <Link href="/torquelab/garage" className="text-[11px] font-semibold uppercase tracking-[0.12em] text-tl-cyan hover:underline">
              Configure
            </Link>
          }
          bodyClassName="p-0"
        >
          <div className="border-b border-tl-line bg-tl-bg/60 px-3 py-4">
            <EngineSchematic engine={engine} />
          </div>
          <div className="space-y-3 p-4">
            <div className="flex flex-wrap gap-1.5">
              <Tag>Inline {engine.geometry.cylinders}</Tag>
              <Tag>{fmt(d.displacementL, 1)} L</Tag>
              <Tag>{LABELS.fuel[engine.fuelSystem.fuel]}</Tag>
              <Tag>{LABELS.induction[engine.induction.type]}</Tag>
              <Tag>{LABELS.injection[engine.fuelSystem.injection]}</Tag>
            </div>
            <div
              className={cn(
                'flex items-start gap-2.5 border px-3 py-2.5 text-[13px]',
                worst === 'critical' && 'border-tl-red/40 bg-tl-red/[0.06] text-tl-red',
                worst === 'warning' && 'border-tl-amber/40 bg-tl-amber/[0.06] text-tl-amber',
                (worst === null || worst === 'info') && 'border-tl-green/30 bg-tl-green/[0.05] text-tl-green',
              )}
            >
              {worst === 'critical' || worst === 'warning' ? (
                <TriangleAlert size={15} className="mt-0.5 shrink-0" />
              ) : (
                <CheckCircle2 size={15} className="mt-0.5 shrink-0" />
              )}
              <span>
                {worst === 'critical' || worst === 'warning'
                  ? `${checks.filter((c) => c.severity !== 'info').length} specification check(s) need attention.`
                  : 'Specification passes all plausibility checks.'}
              </span>
            </div>
          </div>
        </Panel>
      </div>

      {/* ── Quick access / projects / modules ───────────────────── */}
      <div className="grid gap-5 lg:grid-cols-2">
        <Panel title="Simulation" code="SIM">
          <div className="flex items-center gap-4">
            <div className="relative flex h-16 w-16 shrink-0 items-center justify-center border border-tl-cyan/50 bg-tl-cyan/[0.06]">
              <Play size={22} className="text-tl-cyan" />
            </div>
            <div>
              <div className="font-tech text-xl font-bold uppercase tracking-[0.04em]">Engine Simulator</div>
              <p className="mt-0.5 text-[13px] text-tl-muted">
                Start, load and rev the {engine.code} and watch torque, boost, EGT and AFR respond.
              </p>
            </div>
          </div>
          <div className="mt-5 flex items-center gap-3">
            <ButtonLink href="/torquelab/simulator" variant="primary">
              <Play size={13} /> Open simulator
            </ButtonLink>
            <span className="truncate text-xs text-tl-dim">{saved ? saved.name : 'Stock calibration'}</span>
          </div>
        </Panel>

        <DynoCard engine={engine} />

        <DiagnosticsCard engine={engine} />

        <LearningCard />

        <Panel title="Recent projects" code="PRJ">
          <div className="flex h-full flex-col items-center justify-center py-4 text-center">
            <FolderOpen size={26} className="text-tl-dim" />
            <div className="mt-3 text-sm font-medium text-tl-fg">No calibration projects yet</div>
            <p className="mt-1 max-w-xs text-xs leading-relaxed text-tl-muted">
              Saved calibrations and version history will appear here once project storage is enabled.
            </p>
          </div>
        </Panel>

        <Panel title="Module status" code="SYS" bodyClassName="p-0">
          <ul className="divide-y divide-tl-line">
            {NAV_MODULES.filter((m) => m.id !== 'dashboard').map((m) => (
              <li key={m.id}>
                <Link href={m.href} className="flex items-center gap-3 px-4 py-2.5 text-[13px] transition-colors hover:bg-tl-raised">
                  <span className="tl-num w-5 text-[11px] text-tl-dim">{m.code}</span>
                  <span className="flex-1 text-tl-fg">{m.label}</span>
                  {m.status === 'live' ? (
                    <span className="flex items-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-[0.12em] text-tl-green">
                      <span className="tl-pulse h-1.5 w-1.5 rounded-full bg-tl-green" /> Online
                    </span>
                  ) : (
                    <span className="tl-num text-[11px] font-semibold tracking-[0.1em] text-tl-dim">MILESTONE {m.milestone}</span>
                  )}
                </Link>
              </li>
            ))}
          </ul>
        </Panel>
      </div>
    </div>
  );
}
