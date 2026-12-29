'use client';

import { useId, useState } from 'react';
import { T, useT } from '@/i18n/client';
import { annularArea, frictionForce, meanRadiusUniformPressure, meanRadiusUniformWear, torqueCapacity } from '@/torquelab/clutch/calc';
import { num, sig, texSig } from '@/torquelab/clutch/lib/format';
import { cn } from '@/torquelab/lib/cn';
import { Formula, M } from '../Formula';
import { Segmented } from '../workbench/fields';

function Slider({ label, sym, value, min, max, step, unit, decimals = 0, onChange }: { label: string; sym: string; value: number; min: number; max: number; step: number; unit?: string; decimals?: number; onChange: (v: number) => void }) {
  const t = useT();
  const id = useId();
  return (
    <div className="min-w-0">
      <div className="flex items-baseline justify-between gap-2">
        <label htmlFor={id} className="flex items-baseline gap-1.5 text-[12px] text-cl-muted">
          <span className="text-cl-fg">
            <M>{sym}</M>
          </span>
          {t(label)}
        </label>
        <output htmlFor={id} className="cl-num text-[14px] text-cl-fg">
          {num(value, decimals)}
          {unit && <span className="ml-1 text-[11.5px] text-cl-muted">{t(unit)}</span>}
        </output>
      </div>
      <input id={id} type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} className="mt-1.5 w-full accent-[rgb(var(--cl-accent))]" />
    </div>
  );
}

function Frame({ code, title, children }: { code: string; title: string; children: React.ReactNode }) {
  const t = useT();
  return (
    <section aria-label={t(title)} className="my-6 border border-cl-accent/35 bg-cl-panel">
      <div className="flex h-10 items-center gap-2.5 border-b border-cl-line px-4">
        <span className="cl-num text-[11.5px] font-semibold tracking-[0.14em] text-cl-accent">{t(code)}</span>
        <span className="truncate text-[11px] font-semibold uppercase tracking-[0.14em] text-cl-muted"><T>Try it · {title}</T></span>
      </div>
      <div className="p-4">{children}</div>
    </section>
  );
}

// ── Section B: F = μ·Fn ─────────────────────────────────────────────────────
export function FrictionExplorer() {
  const t = useT();
  const [mu, setMu] = useState(0.3);
  const [fn, setFn] = useState(4000);
  const F = frictionForce(mu, fn);
  const MAX = 8000;
  const band = mu < 0.05 ? 'below any clutch material' : mu <= 0.16 ? 'wet (oil-immersed) clutch range' : mu <= 0.5 ? 'dry clutch facing range' : 'above normal clutch facings';
  return (
    <Frame code="B.2" title="Friction coefficient and normal force">
      <div className="grid gap-4 sm:grid-cols-2">
        <Slider label="Coefficient of friction" sym="\mu" value={mu} min={0.05} max={0.8} step={0.01} decimals={2} onChange={setMu} />
        <Slider label="Normal force" sym="F_n" value={fn} min={0} max={MAX} step={100} unit="N" onChange={setFn} />
      </div>
      <div className="mt-4 text-cl-fg" aria-live="polite">
        <Formula tex={`F = \\mu \\times F_n = ${texSig(mu, 2)} \\times ${texSig(fn, 4)}\\ \\text{N} = ${texSig(F, 4)}\\ \\text{N}`} />
      </div>
      <div className="mt-3 space-y-2" aria-hidden>
        {[
          { label: 'Fₙ', v: fn, cls: 'bg-cl-accent' },
          { label: 'F', v: F, cls: 'bg-cl-amber' },
        ].map((b) => (
          <div key={b.label} className="flex items-center gap-3">
            <span className="w-6 text-[12px] italic text-cl-muted">{t(b.label)}</span>
            <div className="h-3 flex-1 bg-cl-raised">
              <div className={cn('h-full transition-[width] duration-150', b.cls)} style={{ width: `${(b.v / MAX) * 100}%` }} />
            </div>
          </div>
        ))}
      </div>
      <p className="mt-3 text-[12.5px] text-cl-muted">
        <T>μ = {mu.toFixed(2)} is in the {band}. Friction force is always a fraction μ of the normal force: double <M>{'F_n'}</M> and <M>F</M> doubles; double <M>\mu</M> and <M>F</M> doubles.</T>
      </p>
    </Frame>
  );
}

// ── Section E: annular area ─────────────────────────────────────────────────
export function AnnulusExplorer() {
  const t = useT();
  const [mode, setMode] = useState<'diameter' | 'radius'>('diameter');
  const [Do, setDo] = useState(250);
  const [Di, setDi] = useState(150);
  const di = Math.min(Di, Do - 20);
  const A = annularArea(Do / 2000, di / 2000); // m²
  const scale = 120 / 215; // px per mm of radius, 430 mm max diameter
  const ro = (Do / 2) * scale;
  const ri = (di / 2) * scale;
  const dia = mode === 'diameter';
  return (
    <Frame code="E.2" title="Resize the friction face">
      <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_260px] md:items-center">
        <div className="space-y-4">
          <Segmented
            label="Enter as"
            value={mode}
            onChange={setMode}
            options={[
              { value: 'diameter', label: 'Diameters' },
              { value: 'radius', label: 'Radii' },
            ]}
          />
          {dia ? (
            <>
              <Slider label="Outer diameter" sym="D_o" value={Do} min={150} max={430} step={5} unit="mm" onChange={setDo} />
              <Slider label="Inner diameter" sym="D_i" value={di} min={40} max={Do - 20} step={5} unit="mm" onChange={setDi} />
            </>
          ) : (
            <>
              <Slider label="Outer radius" sym="R_o" value={Do / 2} min={75} max={215} step={2.5} decimals={1} unit="mm" onChange={(v) => setDo(v * 2)} />
              <Slider label="Inner radius" sym="R_i" value={di / 2} min={20} max={Do / 2 - 10} step={2.5} decimals={1} unit="mm" onChange={(v) => setDi(v * 2)} />
            </>
          )}
          <div className="text-cl-fg" aria-live="polite">
            <Formula
              tex={
                dia
                  ? `A_f = \\tfrac{\\pi}{4}\\left(${Do}^2 - ${di}^2\\right) = ${texSig(A * 1e6, 5)}\\ \\text{mm}^2`
                  : `A_f = \\pi\\left(${num(Do / 2, 1)}^2 - ${num(di / 2, 1)}^2\\right) = ${texSig(A * 1e6, 5)}\\ \\text{mm}^2`
              }
            />
            <p className="mt-1 text-[12.5px] text-cl-muted">
              = {sig(A, 4)} m² · R<sub>o</sub> = {num(Do / 2, 1)} mm, R<sub>i</sub> = {num(di / 2, 1)} mm · D<sub>o</sub> = {Do} mm, D<sub>i</sub> = {di} mm
            </p>
          </div>
        </div>
        <svg viewBox="0 0 260 260" className="cl-svg mx-auto h-auto w-full max-w-[260px]" role="img" aria-label={t(`Annulus with outer diameter ${Do} millimetres and inner diameter ${di} millimetres`)}>
          <circle cx={130} cy={130} r={120} className="fill-none stroke-cl-line" strokeDasharray="3 4" />
          <path
            d={`M${130 + ro},130 A${ro},${ro} 0 1,0 ${130 - ro},130 A${ro},${ro} 0 1,0 ${130 + ro},130 Z M${130 + ri},130 A${ri},${ri} 0 1,1 ${130 - ri},130 A${ri},${ri} 0 1,1 ${130 + ri},130 Z`}
            fillRule="evenodd"
            className="fill-cl-facing/40 stroke-cl-facing"
            strokeWidth={1.5}
          />
          {dia ? (
            <>
              <line x1={130 - ro} x2={130 + ro} y1={130 + ro + 0} y2={130 + ro} className="stroke-cl-accent" strokeWidth={1.5} />
              <line x1={130 - ri} x2={130 + ri} y1={130} y2={130} className="stroke-cl-violet" strokeWidth={1.5} />
            </>
          ) : (
            <>
              <line x1={130} x2={130 + ro * 0.707} y1={130} y2={130 - ro * 0.707} className="stroke-cl-accent" strokeWidth={1.5} />
              <line x1={130} x2={130 - ri} y1={130} y2={130} className="stroke-cl-violet" strokeWidth={1.5} />
            </>
          )}
          <circle cx={130} cy={130} r={2.5} className="fill-cl-fg" />
        </svg>
      </div>
    </Frame>
  );
}

// ── Section F: uniform pressure vs uniform wear ─────────────────────────────
export function TheoryExplorer() {
  const t = useT();
  const [Do, setDo] = useState(250);
  const [Di, setDi] = useState(150);
  const di = Math.min(Di, Do - 10);
  const ro = Do / 2000;
  const ri = di / 2000;
  const rp = meanRadiusUniformPressure(ro, ri);
  const rw = meanRadiusUniformWear(ro, ri);
  const W = 4000;
  const mu = 0.3;
  const n = 2;
  const Tp = torqueCapacity(n, mu, W, rp);
  const Tw = torqueCapacity(n, mu, W, rw);
  const X = (r: number) => 10 + (r / 0.215) * 580; // 0…215 mm → px
  return (
    <Frame code="F.2" title="Compare the two theories">
      <div className="grid gap-4 sm:grid-cols-2">
        <Slider label="Outer diameter" sym="D_o" value={Do} min={150} max={430} step={5} unit="mm" onChange={setDo} />
        <Slider label="Inner diameter" sym="D_i" value={di} min={0} max={Do - 10} step={5} unit="mm" onChange={setDi} />
      </div>
      <svg viewBox="0 0 600 92" className="cl-svg mt-4 h-auto w-full" role="img" aria-label={t(`Radius scale: uniform pressure mean radius ${num(rp * 1000, 1)} millimetres, uniform wear ${num(rw * 1000, 1)} millimetres`)}>
        <rect x={X(ri)} y={34} width={X(ro) - X(ri)} height={18} className="fill-cl-facing/40 stroke-cl-facing" />
        <line x1={X(0)} x2={X(0.215)} y1={60} y2={60} className="stroke-cl-line2" />
        {[0, 50, 100, 150, 200].map((mm) => (
          <g key={mm}>
            <line x1={X(mm / 1000)} x2={X(mm / 1000)} y1={60} y2={65} className="stroke-cl-dim" />
            <text x={X(mm / 1000)} y={78} textAnchor="middle" className="fill-cl-dim" fontSize={10}>
              {mm} mm
            </text>
          </g>
        ))}
        <line x1={X(rp)} x2={X(rp)} y1={20} y2={56} className="stroke-cl-accent" strokeWidth={2} />
        <line x1={X(rw)} x2={X(rw)} y1={28} y2={56} className="stroke-cl-green" strokeWidth={2} />
        <text x={X(rp) + 4} y={16} className="fill-cl-accent" fontSize={10.5} fontWeight={600}>
          <T>pressure {num(rp * 1000, 1)}</T>
        </text>
        <text x={X(rw) - 4} y={26} textAnchor="end" className="fill-cl-green" fontSize={10.5} fontWeight={600}>
          <T>wear {num(rw * 1000, 1)}</T>
        </text>
      </svg>
      <div className="mt-3 overflow-x-auto">
        <table className="cl-table min-w-[420px]" aria-live="polite">
          <thead>
            <tr>
              <th scope="col">{t('Theory')}</th>
              <th scope="col">
                R<sub>m</sub> (mm)
              </th>
              <th scope="col">T (N·m), n = 2, μ = 0.3, W = 4000 N</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>{t('Uniform pressure (new)')}</td>
              <td className="cl-num">{num(rp * 1000, 2)}</td>
              <td className="cl-num">{num(Tp, 1)}</td>
            </tr>
            <tr>
              <td>{t('Uniform wear (bedded in)')}</td>
              <td className="cl-num">{num(rw * 1000, 2)}</td>
              <td className="cl-num">{num(Tw, 1)}</td>
            </tr>
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-[12.5px] text-cl-muted">
        <T>Uniform pressure is {num(((rp - rw) / rw) * 100, 2)} % higher here. Make the ring narrow (Dᵢ close to Dₒ) and the theories agree; make it wide (Dᵢ → 0) and they differ by up to a third — at Dᵢ = 0, uniform pressure gives ⅔Rₒ and uniform wear ½Rₒ.</T>
      </p>
    </Frame>
  );
}
