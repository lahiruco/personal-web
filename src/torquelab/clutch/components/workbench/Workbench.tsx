'use client';

import { useMemo, useState } from 'react';
import { AlertTriangle, ChevronDown, Lock, RotateCcw } from 'lucide-react';
import { T as Tr, useT } from '@/i18n/client';
import { cn } from '@/torquelab/lib/cn';
import { AREA_TO_M2, FORCE_TO_N, LENGTH_TO_M, PRESSURE_TO_PA, STIFFNESS_TO_N_PER_M, TORQUE_TO_NM } from '@/torquelab/clutch/calc/units';
import { DEFAULT_INPUTS, solveWorkbench, switchGeometryMode, type FieldId, type QuantityId, type WorkbenchInputs } from '@/torquelab/clutch/calc/workbench';
import { slipCondition } from '@/torquelab/clutch/calc/clutch';
import { sig } from '@/torquelab/clutch/lib/format';
import { M } from '../Formula';
import { Group, NumberField, Segmented, UnitSelect } from './fields';
import { SolutionSteps } from './SolutionSteps';

const keys = <T extends object>(o: T) => Object.keys(o) as (keyof T & string)[];
const FORCE_UNITS = keys(FORCE_TO_N);
const LENGTH_UNITS = keys(LENGTH_TO_M);
const STIFF_UNITS = keys(STIFFNESS_TO_N_PER_M);
const TORQUE_UNITS = keys(TORQUE_TO_NM);
const AREA_UNITS = keys(AREA_TO_M2);
const PRESSURE_UNITS = keys(PRESSURE_TO_PA);

const GROUPS: { title: string; ids: { id: QuantityId; sym: string; label: string }[] }[] = [
  {
    title: 'Friction and springs',
    ids: [
      { id: 'frictionCoefficient', sym: '\\mu', label: 'Coefficient of friction (from the test)' },
      { id: 'springForce', sym: 'F_s', label: 'Individual spring force' },
      { id: 'totalSpringForce', sym: 'F_{\\text{total}}', label: 'Total spring force' },
      { id: 'limitingFriction', sym: 'F_{\\text{limit}}', label: 'Limiting friction force' },
    ],
  },
  {
    title: 'Friction face',
    ids: [
      { id: 'area', sym: 'A_f', label: 'Annular friction area (one face)' },
      { id: 'meanRadius', sym: 'R_m', label: 'Mean effective radius' },
      { id: 'pressure', sym: 'p', label: 'Average surface pressure' },
    ],
  },
  {
    title: 'Torque capacity',
    ids: [
      { id: 'torque', sym: 'T', label: 'Clutch torque capacity' },
      { id: 'safetyFactor', sym: 'SF', label: 'Torque safety factor' },
    ],
  },
  {
    title: 'Design: what is required?',
    ids: [
      { id: 'requiredClampForce', sym: 'W', label: 'Required clamping force' },
      { id: 'requiredMu', sym: '\\mu', label: 'Required coefficient of friction' },
      { id: 'requiredInterfaces', sym: 'n', label: 'Required friction interfaces' },
    ],
  },
  { title: 'Slipping (advanced)', ids: [{ id: 'slipPower', sym: 'P', label: 'Slip power (heat generation rate)' }] },
];

export function Workbench() {
  const tr = useT();
  const [inp, setInp] = useState<WorkbenchInputs>(DEFAULT_INPUTS);
  const [open, setOpen] = useState<Set<QuantityId>>(() => new Set(['torque']));
  const r = useMemo(() => solveWorkbench(inp), [inp]);

  const set = <K extends keyof WorkbenchInputs>(k: K, v: WorkbenchInputs[K]) => setInp((p) => ({ ...p, [k]: v }));
  const setVal = <K extends keyof WorkbenchInputs>(k: K) => (value: string) =>
    setInp((p) => ({ ...p, [k]: typeof p[k] === 'object' ? { ...(p[k] as object), value } : value }));
  const setUnit = <K extends keyof WorkbenchInputs>(k: K) => (unit: string) => setInp((p) => ({ ...p, [k]: { ...(p[k] as object), unit } }));
  const warn = (t: FieldId | QuantityId) => r.warnings.find((w) => w.target === t)?.message;
  const toggle = (id: QuantityId) =>
    setOpen((s) => {
      const n = new Set(s);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });

  const diameter = inp.geometryMode === 'diameter';
  const T = r.solutions.torque?.answer.value;
  const Te = r.values.engineTorque;
  const state = T !== undefined && Te !== undefined ? slipCondition(Te, T) : null;
  const errorCount = Object.keys(r.fieldErrors).length;

  return (
    <div className="space-y-4">
      {/* Mode bar */}
      <div className="grid gap-3 border border-cl-line bg-cl-panel p-3.5 sm:grid-cols-2 xl:grid-cols-[1fr_1fr_1fr_auto] xl:items-end">
        <Segmented
          label="Geometry input"
          value={inp.geometryMode}
          onChange={(v) => setInp((p) => switchGeometryMode(p, v))}
          options={[
            { value: 'diameter', label: 'Diameters' },
            { value: 'radius', label: 'Radii' },
          ]}
        />
        <Segmented
          label="Pressure theory"
          value={inp.theory}
          onChange={(v) => set('theory', v)}
          options={[
            { value: 'uniformWear', label: 'Uniform wear' },
            { value: 'uniformPressure', label: 'Uniform pressure' },
          ]}
        />
        <Segmented
          label="Clamping force W"
          value={inp.clampSource}
          onChange={(v) => set('clampSource', v)}
          options={[
            { value: 'springs', label: 'From springs' },
            { value: 'direct', label: 'Enter W' },
          ]}
        />
        <button
          type="button"
          onClick={() => {
            setInp(DEFAULT_INPUTS);
            setOpen(new Set(['torque']));
          }}
          className="inline-flex h-9 items-center justify-center gap-2 border border-cl-line2 px-3.5 text-[11px] font-semibold uppercase tracking-[0.1em] text-cl-muted transition-colors hover:border-cl-accent hover:text-cl-accent"
        >
          <RotateCcw size={13} aria-hidden /> {tr('Reset example')}
        </button>
      </div>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,380px)_minmax(0,1fr)]">
        {/* Inputs */}
        <form className="space-y-4" onSubmit={(e) => e.preventDefault()} aria-label={tr('Workbench inputs')} noValidate>
          <Group step="1" title="Friction test (find the coefficient)">
            <NumberField label="Friction force at slip" sym="F" value={inp.testFriction.value} onChange={setVal('testFriction')} unit={inp.testFriction.unit} units={FORCE_UNITS} onUnit={setUnit('testFriction')} error={r.fieldErrors.testFriction} />
            <NumberField label="Normal force" sym="F_n" value={inp.testNormal.value} onChange={setVal('testNormal')} unit={inp.testNormal.unit} units={FORCE_UNITS} onUnit={setUnit('testNormal')} error={r.fieldErrors.testNormal} />
          </Group>

          <Group step="2" title="Springs and clamping force">
            <NumberField label="Number of springs" sym="N" value={inp.springCount} onChange={setVal('springCount')} unitText="" error={r.fieldErrors.springCount} />
            <NumberField label="Stiffness of one spring" sym="k" value={inp.stiffness.value} onChange={setVal('stiffness')} unit={inp.stiffness.unit} units={STIFF_UNITS} onUnit={setUnit('stiffness')} error={r.fieldErrors.stiffness} />
            <NumberField
              label="Compression of each spring"
              sym="x"
              value={inp.compression.value}
              onChange={setVal('compression')}
              unit={inp.compression.unit}
              units={LENGTH_UNITS}
              onUnit={setUnit('compression')}
              error={r.fieldErrors.compression}
              warning={warn('compression')}
            />
            {inp.clampSource === 'direct' ? (
              <NumberField label="Axial clamping force" sym="W" value={inp.clampForce.value} onChange={setVal('clampForce')} unit={inp.clampForce.unit} units={FORCE_UNITS} onUnit={setUnit('clampForce')} error={r.fieldErrors.clampForce} />
            ) : (
              <p className="flex items-start gap-1.5 self-end text-[11.5px] leading-snug text-cl-dim">
                <Lock size={12} className="mt-0.5 shrink-0" aria-hidden />
                <span>
                  <Tr><M>{'W = F_{\\text{total}}'}</M> is taken from the springs. Choose &quot;Enter W&quot; to type a clamping force instead (e.g. for a diaphragm spring).</Tr>
                </span>
              </p>
            )}
          </Group>

          <Group step="3" title="Friction and construction">
            <NumberField label="Coefficient of friction" sym="\mu" value={inp.mu} onChange={setVal('mu')} unitText="" error={r.fieldErrors.mu} warning={warn('mu')} />
            <div className="min-w-0">
              <NumberField label="Friction interfaces" sym="n" value={inp.interfaces} onChange={setVal('interfaces')} unitText="" error={r.fieldErrors.interfaces} warning={warn('interfaces')} />
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {[
                  { n: '2', label: 'Single-plate' },
                  { n: '4', label: 'Twin-plate' },
                ].map((p) => (
                  <button
                    key={p.n}
                    type="button"
                    onClick={() => set('interfaces', p.n)}
                    aria-pressed={inp.interfaces === p.n}
                    className={cn('border px-2 py-1 text-[11px] transition-colors', inp.interfaces === p.n ? 'border-cl-accent/60 text-cl-accent' : 'border-cl-line2 text-cl-muted hover:text-cl-fg')}
                  >
                    {tr(p.label)} (n = {tr(p.n)})
                  </button>
                ))}
              </div>
            </div>
          </Group>

          <Group step="4" title={diameter ? 'Facing diameters' : 'Facing radii'}>
            <NumberField
              label={diameter ? 'Outer diameter' : 'Outer radius'}
              sym={diameter ? 'D_o' : 'R_o'}
              value={inp.outer.value}
              onChange={setVal('outer')}
              unit={inp.outer.unit}
              units={LENGTH_UNITS}
              onUnit={setUnit('outer')}
              error={r.fieldErrors.outer}
              warning={warn('outer')}
            />
            <NumberField
              label={diameter ? 'Inner diameter' : 'Inner radius'}
              sym={diameter ? 'D_i' : 'R_i'}
              value={inp.inner.value}
              onChange={setVal('inner')}
              unit={inp.inner.unit}
              units={LENGTH_UNITS}
              onUnit={setUnit('inner')}
              error={r.fieldErrors.inner}
              warning={warn('inner')}
              hint={diameter && r.values.outer !== undefined && r.values.inner !== undefined ? `Radii: Ro = ${sig(r.values.outer * 1000)} mm, Ri = ${sig(r.values.inner * 1000)} mm` : undefined}
            />
          </Group>

          <Group step="5" title="Engine and design target">
            <NumberField label="Maximum engine torque" sym="T_{\text{engine}}" value={inp.engineTorque.value} onChange={setVal('engineTorque')} unit={inp.engineTorque.unit} units={TORQUE_UNITS} onUnit={setUnit('engineTorque')} error={r.fieldErrors.engineTorque} />
            <NumberField
              label="Design safety factor"
              sym="SF"
              value={inp.designFactor}
              onChange={setVal('designFactor')}
              unitText=""
              error={r.fieldErrors.designFactor}
              warning={warn('designFactor')}
              hint="Used by the “required” calculations: T = SF × engine torque."
            />
          </Group>

          <Group step="6" title="Slip speeds (advanced)">
            <NumberField label="Engine speed" sym="N_e" value={inp.engineRpm} onChange={setVal('engineRpm')} unitText="rev/min" error={r.fieldErrors.engineRpm} />
            <NumberField label="Gearbox input speed" sym="N_g" value={inp.gearboxRpm} onChange={setVal('gearboxRpm')} unitText="rev/min" error={r.fieldErrors.gearboxRpm} />
          </Group>

          <Group step="7" title="Show results in">
            <UnitSelect label="Area unit" value={inp.areaUnit} units={AREA_UNITS} onChange={(u) => set('areaUnit', u)} />
            <UnitSelect label="Pressure unit" value={inp.pressureUnit} units={PRESSURE_UNITS} onChange={(u) => set('pressureUnit', u)} />
          </Group>
        </form>

        {/* Results */}
        <div className="min-w-0 space-y-4">
          <div aria-live="polite" className={cn('border p-4', state === 'slips' ? 'border-cl-red/60 bg-cl-red/[0.06]' : state ? 'border-cl-green/50 bg-cl-green/[0.05]' : 'border-cl-line bg-cl-panel')}>
            <p className="text-[10.5px] font-semibold uppercase tracking-[0.12em] text-cl-dim">{tr('Result at a glance')}</p>
            {T !== undefined && Te !== undefined ? (
              <div className="mt-1.5 flex flex-wrap items-baseline gap-x-6 gap-y-1">
                <span className="cl-num text-[28px] font-semibold text-cl-fg">
                  {sig(T)} <span className="text-[15px] text-cl-muted">{tr('N·m capacity')}</span>
                </span>
                <span className="cl-num text-[18px] text-cl-muted"><Tr>vs {sig(Te)} N·m engine</Tr></span>
                <span className={cn('text-[13px] font-semibold', state === 'slips' ? 'text-cl-red' : 'text-cl-green')}>
                  {tr(state === 'slips' ? 'Slips at full torque' : state === 'limit' ? 'On the limit of slipping' : `Holds — SF ${sig(T / Te, 3)}`)}
                </span>
              </div>
            ) : (
              <p className="mt-1.5 text-[13px] text-cl-muted">{tr('Correct the highlighted inputs to see the torque capacity.')}</p>
            )}
            {errorCount > 0 && (
              <p className="mt-2 flex items-center gap-1.5 text-[12px] text-cl-red">
                <AlertTriangle size={13} aria-hidden /> <Tr>{errorCount} input{errorCount > 1 ? 's need' : ' needs'} attention.</Tr>
              </p>
            )}
          </div>

          {GROUPS.map((g) => (
            <section key={g.title} aria-label={tr(g.title)} className="space-y-2">
              <h3 className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-cl-dim">{tr(g.title)}</h3>
              {g.ids.map(({ id, sym, label }) => {
                const s = r.solutions[id];
                const isOpen = open.has(id) && !!s;
                const w = warn(id);
                return (
                  <div key={id} className={cn('border bg-cl-panel', isOpen ? 'border-cl-accent/40' : 'border-cl-line')}>
                    <button
                      type="button"
                      disabled={!s}
                      onClick={() => toggle(id)}
                      aria-expanded={isOpen}
                      className="flex w-full min-w-0 items-center gap-3 px-4 py-2.5 text-left transition-colors enabled:hover:bg-cl-raised disabled:cursor-not-allowed"
                    >
                      <span className="w-10 shrink-0 text-cl-accent">
                        <M>{sym}</M>
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-[12.5px] text-cl-muted">{tr(label)}</span>
                        {s ? (
                          <span className="block overflow-x-auto overflow-y-hidden py-0.5 text-[14px] text-cl-fg">
                            <M>{s.answer.tex}</M>
                          </span>
                        ) : (
                          <span className="block text-[12px] text-cl-amber">{tr(r.blocked[id])}</span>
                        )}
                        {w && <span className="mt-0.5 block text-[11.5px] text-cl-amber">{tr(w)}</span>}
                      </span>
                      {s && (
                        <span className="flex shrink-0 items-center gap-1 text-[10.5px] font-semibold uppercase tracking-[0.1em] text-cl-dim">
                          <span className="hidden sm:inline">{tr(isOpen ? 'Hide' : 'Steps')}</span>
                          <ChevronDown size={14} className={cn('transition-transform', isOpen && 'rotate-180')} aria-hidden />
                        </span>
                      )}
                    </button>
                    {isOpen && s && (
                      <div className="border-t border-cl-line">
                        <SolutionSteps s={s} t={tr} />
                      </div>
                    )}
                  </div>
                );
              })}
            </section>
          ))}
          <p className="text-[11.5px] leading-relaxed text-cl-dim">
            {tr('Inputs are converted to SI once (mm → m, mm² → m², kN → N, N/mm → N/m, rev/min → rad/s); all formulas run in SI and results are rounded only for display. Starting values are an educational example, not a manufacturer specification.')}
          </p>
        </div>
      </div>
    </div>
  );
}
