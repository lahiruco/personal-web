"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import { Pause, Play, RotateCcw } from "lucide-react";
import { useT } from '@/i18n/client';
import { cn } from "@/torquelab/lib/cn";
import {
  MODEL_DEFAULTS,
  MODEL_LIMITS,
  clampInner,
  engagementState,
  modelReadouts,
  sectionLayout,
  type ModelControls,
} from "@/torquelab/clutch/calc/model";
import {
  PARTS,
  PART_ORDER,
  type PartId,
} from "@/torquelab/clutch/content/components";
import { num, texNum } from "@/torquelab/clutch/lib/format";
import { M } from "../Formula";
import { Segmented } from "../workbench/fields";
import { FACE_CX, FACE_CY, FaceView } from "./FaceView";
import { SectionView, type ShowFlags } from "./SectionView";

type Controls = Omit<ModelControls, "engagement">;

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  return reduced;
}

function useNarrow() {
  const [narrow, setNarrow] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 639px)");
    const update = () => setNarrow(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  return narrow;
}

function Slider({
  label,
  sym,
  value,
  min,
  max,
  step,
  unit,
  decimals = 0,
  onChange,
}: {
  label: string;
  sym: string;
  value: number;
  min: number;
  max: number;
  step: number;
  unit?: string;
  decimals?: number;
  onChange: (v: number) => void;
}) {
  const t = useT();
  return (
    <label className="block min-w-0">
      <span className="flex items-baseline justify-between gap-2">
        <span className="flex items-baseline gap-1.5 text-[12px] text-cl-muted">
          <span className="text-cl-fg">
            <M>{sym}</M>
          </span>
          {t(label)}
        </span>
        <span className="cl-num text-[14px] text-cl-fg">
          {t(num(value, decimals))}
          {unit && (
            <span className="ml-1 text-[11.5px] text-cl-muted">{t(unit)}</span>
          )}
        </span>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="mt-1.5 w-full accent-[rgb(var(--cl-accent))]"
      />
    </label>
  );
}

function Readout({
  sym,
  label,
  value,
  unit,
  strong,
}: {
  sym: string;
  label: string;
  value: string;
  unit: string;
  strong?: boolean;
}) {
  const t = useT();
  return (
    <div
      className={cn(
        "min-w-0 border px-3 py-2",
        strong
          ? "border-cl-accent/50 bg-cl-accent/[0.06]"
          : "border-cl-line bg-cl-panel",
      )}
    >
      <p className="truncate text-[11px] text-cl-dim">
        <M>{sym}</M> {t(label)}
      </p>
      <p
        className={cn(
          "cl-num leading-tight text-cl-fg",
          strong ? "text-[22px] font-semibold" : "text-[17px]",
        )}
      >
        {t(value)} <span className="text-[12px] text-cl-muted">{t(unit)}</span>
      </p>
    </div>
  );
}

export function ClutchModel() {
  const t = useT();
  const [c, setC] = useState<Controls>(MODEL_DEFAULTS);
  const [e, setE] = useState(1);
  const [target, setTarget] = useState<1 | 0>(1);
  const [selected, setSelected] = useState<PartId | null>(null);
  const [show, setShow] = useState<ShowFlags>({
    forces: true,
    radii: true,
    surfaces: false,
  });
  const [spin, setSpin] = useState(true);
  const reduced = usePrefersReducedMotion();
  const narrow = useNarrow();

  const proxy = useRef({ e: 1 });
  const engageTween = useRef<gsap.core.Tween | null>(null);
  const flyRef = useRef<SVGGElement>(null);
  const discRef = useRef<SVGGElement>(null);
  const flySpin = useRef<gsap.core.Tween | null>(null);
  const discSpin = useRef<gsap.core.Tween | null>(null);

  const r = useMemo(() => modelReadouts({ ...c, engagement: e }), [c, e]);
  const layout = useMemo(
    () => sectionLayout(c.doMm, c.diMm, e),
    [c.doMm, c.diMm, e],
  );
  const state = engagementState(e);
  const set = <K extends keyof Controls>(k: K, v: Controls[K]) =>
    setC((p) => ({ ...p, [k]: v }));

  // Continuous rotation: the flywheel turns with the engine; the disc turns at a fraction e of that speed.
  useEffect(() => {
    if (!flyRef.current || !discRef.current) return;
    const origin = `${FACE_CX} ${FACE_CY}`;
    flySpin.current = gsap.to(flyRef.current, {
      rotation: -360,
      svgOrigin: origin,
      duration: 2.4,
      repeat: -1,
      ease: "none",
    });
    discSpin.current = gsap.to(discRef.current, {
      rotation: -360,
      svgOrigin: origin,
      duration: 2.4,
      repeat: -1,
      ease: "none",
    });
    return () => {
      flySpin.current?.kill();
      discSpin.current?.kill();
    };
  }, []);

  useEffect(() => {
    const run = spin && !reduced;
    flySpin.current?.paused(!run);
    discSpin.current?.paused(!run);
  }, [spin, reduced]);

  useEffect(() => {
    // Disc speed follows engagement; a slipping clutch drives the disc slower than the flywheel.
    discSpin.current?.timeScale(Math.max(e, 0.0001));
  }, [e]);

  const animateTo = (to: number) => {
    engageTween.current?.kill();
    engageTween.current = gsap.to(proxy.current, {
      e: to,
      duration: reduced ? 0 : 1.4,
      ease: "power2.inOut",
      onUpdate: () => setE(proxy.current.e),
    });
  };

  useEffect(
    () => () => {
      engageTween.current?.kill();
    },
    [],
  );

  const engage = (on: boolean) => {
    setTarget(on ? 1 : 0);
    animateTo(on ? 1 : 0);
  };

  const setManual = (v: number) => {
    engageTween.current?.kill();
    proxy.current.e = v;
    setE(v);
    setTarget(v >= 0.5 ? 1 : 0);
  };

  const reset = () => {
    setC(MODEL_DEFAULTS);
    setSelected(null);
    setShow({ forces: true, radii: true, surfaces: false });
    engage(true);
  };

  const info = selected ? PARTS[selected] : null;
  const di = clampInner(c.doMm, c.diMm);

  return (
    <div className="space-y-4">
      {/* Pedal / engagement */}
      <div className="grid gap-3 border border-cl-line bg-cl-panel p-3.5 md:grid-cols-[auto_minmax(0,1fr)_auto] md:items-center">
        <div className="flex gap-2" role="group" aria-label={t('Clutch pedal')}>
          <button
            type="button"
            onClick={() => engage(true)}
            aria-pressed={target === 1}
            className={cn(
              "h-9 border px-3.5 text-[11px] font-semibold uppercase tracking-[0.1em] transition-colors",
              target === 1
                ? "border-cl-accent bg-cl-accent/15 text-cl-accent"
                : "border-cl-line2 text-cl-muted hover:text-cl-fg",
            )}
          >
            {t('Engage (pedal up)')}
          </button>
          <button
            type="button"
            onClick={() => engage(false)}
            aria-pressed={target === 0}
            className={cn(
              "h-9 border px-3.5 text-[11px] font-semibold uppercase tracking-[0.1em] transition-colors",
              target === 0
                ? "border-cl-accent bg-cl-accent/15 text-cl-accent"
                : "border-cl-line2 text-cl-muted hover:text-cl-fg",
            )}
          >
            {t('Disengage (pedal down)')}
          </button>
        </div>
        <label className="block min-w-0">
          <span className="flex items-baseline justify-between text-[12px] text-cl-muted">
            <span>{t('Engagement (clamping force applied)')}</span>
            <span className="cl-num text-[14px] text-cl-fg">
              {Math.round(e * 100)} %
            </span>
          </span>
          <input
            type="range"
            min={0}
            max={1}
            step={0.01}
            value={e}
            onChange={(ev) => setManual(Number(ev.target.value))}
            className="mt-1 w-full accent-[rgb(var(--cl-accent))]"
          />
        </label>
        <div className="flex items-center gap-2">
          <span
            aria-live="polite"
            className={cn(
              "inline-flex h-7 items-center border px-2.5 text-[10.5px] font-semibold uppercase tracking-[0.1em]",
              state === "engaged"
                ? "border-cl-green/50 text-cl-green"
                : state === "slipping"
                  ? "border-cl-amber/50 text-cl-amber"
                  : "border-cl-line2 text-cl-dim",
            )}
          >
            {t(state)}
          </span>
          <button
            type="button"
            onClick={() => setSpin((s) => !s)}
            disabled={reduced}
            title={
              t(reduced
                ? "Rotation is off because your system asks for reduced motion"
                : undefined)
            }
            className="inline-flex h-9 items-center gap-1.5 border border-cl-line2 px-3 text-[11px] font-semibold uppercase tracking-[0.1em] text-cl-muted hover:text-cl-fg disabled:opacity-40"
          >
            {spin && !reduced ? (
              <Pause size={13} aria-hidden />
            ) : (
              <Play size={13} aria-hidden />
            )}
            {t(spin && !reduced ? "Pause" : "Rotate")}
          </button>
        </div>
      </div>

      {/* Views */}
      <div className="grid gap-4 xl:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
        <div className="min-w-0 border border-cl-line bg-cl-panel p-2 sm:p-3">
          <div className="mx-auto max-w-[620px]">
            <SectionView
              l={layout}
              r={r}
              e={e}
              show={show}
              selected={selected}
              onSelect={setSelected}
              W={c.W}
              narrow={narrow}
            />
          </div>
        </div>
        <div className="min-w-0 border border-cl-line bg-cl-panel p-2 sm:p-3">
          <div className="mx-auto max-w-[400px]">
            <FaceView
              r={r}
              show={show}
              selected={selected}
              onSelect={setSelected}
              flyRef={flyRef}
              discRef={discRef}
            />
          </div>
        </div>
      </div>

      {/* Explanation of the selected part */}
      <div aria-live="polite" className="border border-cl-line bg-cl-panel">
        <div
          className="flex flex-wrap gap-1.5 border-b border-cl-line p-3"
          role="group"
          aria-label={t('Select a part')}
        >
          {PART_ORDER.map((id) => (
            <button
              key={id}
              type="button"
              onClick={() => setSelected(id)}
              aria-pressed={selected === id}
              className={cn(
                "border px-2 py-1 text-[11.5px] transition-colors",
                selected === id
                  ? "border-cl-accent bg-cl-accent/15 text-cl-accent"
                  : PARTS[id].kind === "quantity"
                    ? "border-cl-violet/40 text-cl-violet hover:bg-cl-raised"
                    : "border-cl-line2 text-cl-muted hover:bg-cl-raised hover:text-cl-fg",
              )}
            >
              {t(PARTS[id].name)}
            </button>
          ))}
        </div>
        <div className="p-4">
          {info ? (
            <div className="grid gap-3 md:grid-cols-2">
              <div>
                <h3 className="text-[16px] font-semibold text-cl-fg">
                  {t(info.name)}
                </h3>
                {info.turnsWith && (
                  <p className="mt-0.5 text-[12px] text-cl-dim">
                    {t(info.kind === "part"
                      ? `Turns with: ${info.turnsWith}`
                      : info.turnsWith)}
                  </p>
                )}
                <p className="mt-2 text-[13.5px] leading-relaxed text-cl-muted">
                  {t(info.what)}
                </p>
              </div>
              <div className="border-l-2 border-cl-accent bg-cl-accent/[0.05] px-3.5 py-2.5">
                <p className="text-[10.5px] font-semibold uppercase tracking-[0.12em] text-cl-accent">
                  {t('In the calculations')}
                </p>
                <p className="mt-1 text-[13.5px] leading-relaxed text-cl-fg">
                  {t(info.inCalculation)}
                </p>
              </div>
            </div>
          ) : (
            <p className="text-[13px] text-cl-muted">
              {t('Click or tap any part in either drawing — or choose one above — to see what it does and where it appears in the calculations. Parts are also reachable with the Tab key.')}
            </p>
          )}
        </div>
      </div>

      {/* Controls and live readouts */}
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div className="space-y-4 border border-cl-line bg-cl-panel p-4">
          <Slider
            label="Outer diameter"
            sym="D_o"
            value={c.doMm}
            min={MODEL_LIMITS.doMm.min}
            max={MODEL_LIMITS.doMm.max}
            step={MODEL_LIMITS.doMm.step}
            unit="mm"
            onChange={(v) =>
              setC((p) => ({ ...p, doMm: v, diMm: clampInner(v, p.diMm) }))
            }
          />
          <Slider
            label="Inner diameter"
            sym="D_i"
            value={di}
            min={MODEL_LIMITS.diMm.min}
            max={c.doMm - MODEL_LIMITS.diMm.gap}
            step={MODEL_LIMITS.diMm.step}
            unit="mm"
            onChange={(v) => set("diMm", v)}
          />
          <Slider
            label="Spring clamping force (engaged)"
            sym="W"
            value={c.W}
            min={MODEL_LIMITS.W.min}
            max={MODEL_LIMITS.W.max}
            step={MODEL_LIMITS.W.step}
            unit="N"
            onChange={(v) => set("W", v)}
          />
          <Slider
            label="Coefficient of friction"
            sym="\mu"
            value={c.mu}
            min={MODEL_LIMITS.mu.min}
            max={MODEL_LIMITS.mu.max}
            step={MODEL_LIMITS.mu.step}
            decimals={2}
            onChange={(v) => set("mu", v)}
          />
          <Segmented
            label="Mean radius theory"
            value={c.theory}
            onChange={(v) => set("theory", v)}
            options={[
              { value: "uniformWear", label: "Uniform wear" },
              { value: "uniformPressure", label: "Uniform pressure" },
            ]}
          />
          <fieldset>
            <legend className="mb-1 text-[10.5px] font-semibold uppercase tracking-[0.12em] text-cl-dim">
              {t('Show')}
            </legend>
            <div className="flex flex-wrap gap-x-4 gap-y-1.5">
              {(
                [
                  ["forces", "Force arrows"],
                  ["radii", "Radius measurements"],
                  ["surfaces", "Friction surfaces"],
                ] as const
              ).map(([k, label]) => (
                <label
                  key={k}
                  className="flex cursor-pointer items-center gap-2 text-[12.5px] text-cl-muted"
                >
                  <input
                    type="checkbox"
                    checked={show[k]}
                    onChange={(ev) =>
                      setShow((s) => ({ ...s, [k]: ev.target.checked }))
                    }
                    className="accent-[rgb(var(--cl-accent))]"
                  />
                  {t(label)}
                </label>
              ))}
            </div>
          </fieldset>
          <button
            type="button"
            onClick={reset}
            className="inline-flex h-9 items-center gap-2 border border-cl-line2 px-3.5 text-[11px] font-semibold uppercase tracking-[0.1em] text-cl-muted hover:border-cl-accent hover:text-cl-accent"
          >
            <RotateCcw size={13} aria-hidden /> {t('Reset model')}
          </button>
        </div>

        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            <Readout
              sym="R_o"
              label="outer radius"
              value={num(r.ro * 1000, 1)}
              unit="mm"
            />
            <Readout
              sym="R_i"
              label="inner radius"
              value={num(r.ri * 1000, 1)}
              unit="mm"
            />
            <Readout
              sym="R_m"
              label={
                c.theory === "uniformWear" ? "uniform wear" : "uniform pressure"
              }
              value={num(r.rm * 1000, 1)}
              unit="mm"
            />
            <Readout
              sym="A_f"
              label="one face"
              value={num(r.area * 1e6, 0)}
              unit="mm²"
            />
            <Readout
              sym="W"
              label="applied"
              value={num(r.wApplied, 0)}
              unit="N"
            />
            <Readout
              sym="p"
              label="average"
              value={num(r.pressure / 1e6, 3)}
              unit="N/mm²"
            />
            <Readout
              sym="F_{\text{limit}}"
              label="per interface"
              value={num(r.fLimit, 0)}
              unit="N"
            />
            <Readout sym="n" label="single plate" value={String(r.n)} unit="" />
          </div>
          <Readout
            sym="T"
            label="torque capacity = n·μ·W·Rm"
            value={num(r.torque, 1)}
            unit="N·m"
            strong
          />
          <p className="text-[12.5px] leading-relaxed text-cl-muted">
            <M>{`T = ${r.n} \\times ${texNum(c.mu, 2)} \\times ${texNum(r.wApplied, 0)}\\ \\text{N} \\times ${texNum(r.rm, 4)}\\ \\text{m} = ${texNum(r.torque, 1)}\\ \\text{N}\\cdot\\text{m}`}</M>
          </p>
          <p className="text-[11.5px] leading-relaxed text-cl-dim">
            {t("Educational model: a single-plate clutch (n = 2); clamping force is taken as proportional to engagement, and the drawing's release movement is exaggerated. Example values, not a manufacturer specification.")}
          </p>
        </div>
      </div>
    </div>
  );
}
