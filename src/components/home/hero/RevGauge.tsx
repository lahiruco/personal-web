'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { Gauge } from 'lucide-react';
import { cn } from '@/lib/utils';

/**
 * Interactive tachometer. Hold the button (or the gauge, or Space) to open the throttle.
 * A simple engine model: torque falls off as RPM climbs, friction pulls RPM back to idle,
 * and a rev limiter cuts in at 7,000 RPM, just like an ECU cutting fuel/spark.
 */

const MAX_RPM = 8000;
const IDLE_RPM = 850;
const LIMITER_RPM = 7000;
const REDLINE_RPM = 6500;
const STROKE_M = 0.09; // 90 mm stroke, a typical petrol engine, for the piston-speed readout

// Gauge geometry (SVG units)
const CX = 130;
const CY = 130;
const R = 104;
const START_DEG = 225; // 0 RPM, bottom-left
const SWEEP_DEG = 270; // clockwise to bottom-right

function rpmToAngle(rpm: number) {
  return START_DEG - SWEEP_DEG * (rpm / MAX_RPM);
}

function polar(angleDeg: number, radius: number) {
  const a = (angleDeg * Math.PI) / 180;
  return { x: CX + radius * Math.cos(a), y: CY - radius * Math.sin(a) };
}

function arcPath(fromRpm: number, toRpm: number, radius: number) {
  const a = polar(rpmToAngle(fromRpm), radius);
  const b = polar(rpmToAngle(toRpm), radius);
  const sweep = SWEEP_DEG * ((toRpm - fromRpm) / MAX_RPM);
  const largeArc = sweep > 180 ? 1 : 0;
  return `M ${a.x} ${a.y} A ${radius} ${radius} 0 ${largeArc} 1 ${b.x} ${b.y}`;
}

function phaseText(rpm: number, limiter: boolean) {
  if (limiter) return 'Rev limiter: the ECU cuts fuel/spark to protect the engine.';
  if (rpm >= REDLINE_RPM) return 'Redline: valves and pistons are near their safe speed limit.';
  if (rpm >= 3500) return 'Torque falls as RPM climbs, so each extra rev comes slower.';
  if (rpm >= 1200) return 'Throttle open: more air in, more fuel, more power.';
  return 'Idle: just enough air and fuel to keep the engine turning.';
}

export default function RevGauge() {
  const [rpm, setRpm] = useState(IDLE_RPM);
  const [limiter, setLimiter] = useState(false);
  const [throttle, setThrottle] = useState(false);

  const rpmRef = useRef(IDLE_RPM);
  const throttleRef = useRef(false);
  const limiterUntil = useRef(0);

  useEffect(() => {
    throttleRef.current = throttle;
  }, [throttle]);

  useEffect(() => {
    let raf = 0;
    let last = performance.now();

    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      let r = rpmRef.current;

      if (throttleRef.current && now > limiterUntil.current) {
        // Acceleration shrinks as RPM rises (torque curve falling off)
        const accel = 5200 * (1 - 0.6 * (r / LIMITER_RPM));
        r += accel * dt;
        if (r >= LIMITER_RPM) {
          r = LIMITER_RPM - 250; // fuel cut: RPM dips, then climbs again
          limiterUntil.current = now + 70;
        }
      } else {
        // Pumping losses and friction pull RPM back down toward idle
        const decel = 900 + 1.1 * (r - IDLE_RPM);
        r = Math.max(IDLE_RPM, r - decel * dt);
      }

      // Small idle wobble so the engine feels alive
      const wobble = r <= IDLE_RPM + 5 ? Math.sin(now / 180) * 12 : 0;

      rpmRef.current = r;
      setRpm(r + wobble);
      setLimiter(throttleRef.current && now < limiterUntil.current + 250);
      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  const press = useCallback(() => setThrottle(true), []);
  const release = useCallback(() => setThrottle(false), []);

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      press();
    }
  };
  const onKeyUp = (e: React.KeyboardEvent) => {
    if (e.key === ' ' || e.key === 'Enter') release();
  };

  const needleEnd = polar(rpmToAngle(rpm), R - 18);
  const needleTail = polar(rpmToAngle(rpm) + 180, 14);
  const pistonSpeed = (2 * STROKE_M * rpm) / 60;
  const shiftLight = rpm >= 6000;
  const displayRpm = Math.round(rpm / 50) * 50;

  const ticks = [];
  for (let v = 0; v <= MAX_RPM; v += 500) {
    const major = v % 1000 === 0;
    const a = rpmToAngle(v);
    const outer = polar(a, R);
    const inner = polar(a, R - (major ? 14 : 7));
    const label = polar(a, R - 28);
    const red = v >= REDLINE_RPM;
    ticks.push(
      <g key={v}>
        <line
          x1={outer.x}
          y1={outer.y}
          x2={inner.x}
          y2={inner.y}
          strokeWidth={major ? 2.5 : 1.5}
          className={red ? 'stroke-blue-600 dark:stroke-blue-400' : 'stroke-ink-muted dark:stroke-ink-muted-dark'}
        />
        {major && (
          <text
            x={label.x}
            y={label.y}
            textAnchor="middle"
            dominantBaseline="central"
            className={cn('text-[13px] font-bold', red ? 'fill-blue-600 dark:fill-blue-400' : 'fill-ink-DEFAULT dark:fill-ink-dark')}
          >
            {v / 1000}
          </text>
        )}
      </g>
    );
  }

  return (
    <div className="flex flex-col items-center gap-4 select-none">
      <div
        className={cn(
          'relative w-[260px] h-[260px] sm:w-[300px] sm:h-[300px] rounded-full border bg-surface-card/80 dark:bg-surface-card-dark/80 backdrop-blur-sm transition-shadow duration-150 cursor-pointer touch-none',
          'border-surface-border dark:border-surface-border-dark',
          limiter ? 'shadow-[0_0_48px_rgba(37,99,235,0.55)]' : shiftLight ? 'shadow-[0_0_32px_rgba(37,99,235,0.3)]' : 'shadow-card dark:shadow-card-dark'
        )}
        onPointerDown={press}
        onPointerUp={release}
        onPointerLeave={release}
        onPointerCancel={release}
        aria-hidden
      >
        <svg viewBox="0 0 260 260" className="w-full h-full">
          {/* Track and redline */}
          <path d={arcPath(0, MAX_RPM, R + 6)} fill="none" strokeWidth={3} className="stroke-surface-border dark:stroke-surface-border-dark" />
          <path d={arcPath(REDLINE_RPM, MAX_RPM, R + 6)} fill="none" strokeWidth={6} strokeLinecap="round" className="stroke-blue-600 dark:stroke-blue-400" />
          {/* Live sweep */}
          <path d={arcPath(0, Math.max(rpm, 1), R + 6)} fill="none" strokeWidth={3} strokeLinecap="round" className="stroke-sky-400" />

          {ticks}

          <text x={CX} y={CY + 30} textAnchor="middle" className="text-[10px] font-semibold tracking-widest fill-ink-muted dark:fill-ink-muted-dark">
            × 1000 RPM
          </text>

          {/* Needle */}
          <line
            x1={needleTail.x}
            y1={needleTail.y}
            x2={needleEnd.x}
            y2={needleEnd.y}
            strokeWidth={3.5}
            strokeLinecap="round"
            className="stroke-blue-600 dark:stroke-blue-400"
          />
          <circle cx={CX} cy={CY} r={9} className="fill-ink-DEFAULT dark:fill-ink-dark" />
          <circle cx={CX} cy={CY} r={3.5} className="fill-blue-600 dark:fill-blue-400" />

          {/* Shift light */}
          <circle
            cx={CX}
            cy={CY - 52}
            r={6}
            className={cn('transition-all duration-100', shiftLight ? 'fill-blue-600 dark:fill-blue-400' : 'fill-surface-border dark:fill-surface-border-dark')}
            style={shiftLight ? { filter: 'drop-shadow(0 0 6px #2563eb)' } : undefined}
          />
        </svg>

        {/* Digital readout */}
        <div className="absolute left-1/2 -translate-x-1/2 bottom-8 sm:bottom-10 text-center pointer-events-none">
          <div className="text-2xl sm:text-3xl font-black tabular-nums text-ink-DEFAULT dark:text-ink-dark leading-none">
            {displayRpm.toLocaleString('en-US')}
          </div>
          <div className="text-[10px] font-semibold tracking-widest text-ink-muted dark:text-ink-muted-dark mt-1">RPM</div>
        </div>
      </div>

      <button
        type="button"
        onPointerDown={press}
        onPointerUp={release}
        onPointerLeave={release}
        onPointerCancel={release}
        onKeyDown={onKeyDown}
        onKeyUp={onKeyUp}
        onBlur={release}
        aria-pressed={throttle}
        className={cn(
          'inline-flex items-center gap-2 px-5 py-2.5 rounded-btn text-sm font-bold transition-all duration-150 touch-none select-none',
          throttle
            ? 'bg-blue-600 text-white scale-95 shadow-[0_0_24px_rgba(37,99,235,0.35)]'
            : 'bg-ink-DEFAULT dark:bg-ink-dark text-surface-DEFAULT dark:text-ink-DEFAULT hover:opacity-85'
        )}
      >
        <Gauge size={16} />
        {throttle ? 'Revving…' : 'Hold to rev'}
      </button>

      {/* The physics behind it */}
      <div className="max-w-[300px] text-center min-h-[64px]">
        <p aria-live="polite" className={cn('text-xs font-semibold leading-snug', limiter ? 'text-blue-600 dark:text-blue-400' : 'text-ink-DEFAULT dark:text-ink-dark')}>
          {phaseText(rpm, limiter)}
        </p>
        <p className="text-[11px] text-ink-muted dark:text-ink-muted-dark mt-1 tabular-nums">
          Average piston speed: {pistonSpeed.toFixed(1)} m/s (90 mm stroke)
        </p>
      </div>
    </div>
  );
}
