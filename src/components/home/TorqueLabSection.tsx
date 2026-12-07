'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowRight, ShieldCheck } from 'lucide-react';
import { getModule, TL_BASE } from '@/torquelab/lib/navigation';

/** The TorqueLab modules shown on the landing page, in the order someone would use them. */
const FEATURED = ['garage', 'calibration', 'simulator', 'dyno', 'diagnostics', 'learning'].map(getModule);

const STEPS = ['Understand', 'Calibrate', 'Simulate', 'Optimise'];

/* A small, made-up fuel map for the preview: injection quantity rises with load and peaks in the mid-range. */
const RPM_AXIS = [800, 1200, 1600, 2000, 2400, 2800, 3200, 3600];
const LOAD_AXIS = [100, 80, 60, 40, 20];
const FUEL_MAP = LOAD_AXIS.map((load) =>
  RPM_AXIS.map((rpm) => {
    const mid = 1 - Math.abs(rpm - 2200) / 2200;
    return Math.round(6 + (load / 100) * 42 * (0.7 + 0.3 * mid));
  }),
);
const MAX_FUEL = Math.max(...FUEL_MAP.flat());
const ACTIVE = { row: 1, col: 4 };

/** Cold-to-hot colour for a map cell, matching TorqueLab's map editor (cyan → amber). */
function cellColor(value: number) {
  const t = value / MAX_FUEL;
  const hue = 190 - t * 152;
  return `hsla(${hue}, 95%, ${48 + t * 6}%, ${0.18 + t * 0.5})`;
}

function MapPreview() {
  return (
    <figure className="rounded-lg border border-tl-line2 bg-tl-panel p-4 sm:p-5 font-mono">
      <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.18em] text-tl-dim">
        <span>
          <span className="text-tl-cyan">MAP</span> · Main injection quantity
        </span>
        <span>mg/stroke</span>
      </div>

      <div aria-hidden className="mt-4 grid grid-cols-[auto_1fr] gap-x-2">
        <div className="grid grid-rows-5 gap-1 text-[10px] text-tl-dim">
          {LOAD_AXIS.map((load) => (
            <span key={load} className="flex items-center justify-end">{load}%</span>
          ))}
        </div>
        <div className="grid grid-rows-5 gap-1">
          {FUEL_MAP.map((row, r) => (
            <div key={r} className="grid grid-cols-8 gap-1">
              {row.map((value, c) => {
                const active = r === ACTIVE.row && c === ACTIVE.col;
                return (
                  <span
                    key={c}
                    className={`flex h-7 sm:h-8 items-center justify-center rounded-sm text-[10px] sm:text-[11px] tabular-nums text-tl-fg ${
                      active ? 'ring-2 ring-tl-cyan ring-offset-1 ring-offset-tl-panel' : ''
                    }`}
                    style={{ backgroundColor: cellColor(value) }}
                  >
                    {value}
                  </span>
                );
              })}
            </div>
          ))}
        </div>
        <span />
        <div className="mt-1.5 grid grid-cols-8 gap-1 text-center text-[10px] text-tl-dim">
          {RPM_AXIS.map((rpm) => (
            <span key={rpm}>{rpm >= 1000 ? `${rpm / 1000}k` : rpm}</span>
          ))}
        </div>
      </div>

      <figcaption className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-tl-line pt-3 text-[11px] text-tl-muted">
        <span>Engine speed (rpm) × load</span>
        <span>
          Live cell: <span className="text-tl-cyan">2400 rpm · 80%</span>
        </span>
      </figcaption>
    </figure>
  );
}

export default function TorqueLabSection() {
  return (
    <section
      aria-labelledby="torquelab-heading"
      className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16 border-t border-surface-border dark:border-surface-border-dark"
    >
      <p className="section-label mb-2">Flagship project</p>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-40px' }}
        transition={{ duration: 0.5 }}
        className="relative overflow-hidden rounded-2xl border border-tl-line2 bg-tl-bg text-tl-fg"
      >
        <div aria-hidden className="absolute inset-x-0 top-0 h-[3px] bg-tl-cyan" />
        <div
          aria-hidden
          className="pointer-events-none absolute -top-32 -right-32 h-96 w-96 rounded-full blur-3xl"
          style={{ background: 'radial-gradient(circle, rgba(46,230,255,0.12), transparent 70%)' }}
        />

        <div className="relative grid grid-cols-1 gap-10 p-6 sm:p-10 lg:grid-cols-[1.1fr_1fr] lg:items-center">
          <div>
            <div className="font-mono text-lg font-bold tracking-[0.25em]">
              TORQUE<span className="text-tl-cyan">LAB</span>
            </div>
            <div className="mt-1 font-mono text-[10px] font-semibold tracking-[0.3em] text-tl-dim">
              ECU · CALIBRATION · SIM
            </div>

            <h2 id="torquelab-heading" className="mt-6 text-3xl md:text-4xl font-extrabold tracking-tight leading-tight">
              Learn ECU calibration on a virtual diesel engine
            </h2>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-tl-steel">
              A free, browser-based lab I built: edit the fuel, timing and boost maps of a simulated common-rail
              diesel, run it, put it on a dyno and track down faults — and see exactly why each change matters.
            </p>

            <ol className="mt-6 flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-xs uppercase tracking-widest text-tl-cyan">
              {STEPS.map((step, i) => (
                <li key={step} className="flex items-center gap-2">
                  {step}
                  {i < STEPS.length - 1 && <span aria-hidden className="text-tl-dim">→</span>}
                </li>
              ))}
            </ol>

            <ul className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {FEATURED.map((m) => (
                <li key={m.id}>
                  <Link
                    href={m.href}
                    className="group flex h-full gap-3 rounded-lg border border-tl-line bg-tl-panel p-3 transition-colors hover:border-tl-cyan-dim hover:bg-tl-raised focus-visible:outline focus-visible:outline-2 focus-visible:outline-tl-cyan"
                  >
                    <m.icon size={18} className="mt-0.5 shrink-0 text-tl-cyan" aria-hidden />
                    <span>
                      <span className="block text-sm font-semibold text-tl-fg">{m.label}</span>
                      <span className="mt-0.5 block text-xs leading-snug text-tl-muted">{m.summary}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Link
                href={TL_BASE}
                className="group inline-flex items-center justify-center gap-2 rounded-btn bg-tl-cyan px-6 py-3 text-sm font-bold text-tl-bg transition-opacity hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-tl-cyan"
              >
                Open TorqueLab
                <ArrowRight size={16} className="transition-transform group-hover:translate-x-0.5" />
              </Link>
              <Link
                href={`${TL_BASE}/learning`}
                className="inline-flex items-center justify-center gap-2 rounded-btn border border-tl-line2 px-6 py-3 text-sm font-semibold text-tl-fg transition-colors hover:bg-tl-raised focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-tl-cyan"
              >
                Start with a lesson
              </Link>
            </div>

            <p className="mt-6 flex items-start gap-2 text-xs text-tl-muted">
              <ShieldCheck size={14} className="mt-0.5 shrink-0 text-tl-green" aria-hidden />
              Free and runs in your browser. It&rsquo;s a simulator for learning — it never connects to or writes to a
              real vehicle.
            </p>
          </div>

          <MapPreview />
        </div>
      </motion.div>
    </section>
  );
}
