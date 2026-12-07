'use client';

import { useEffect, useRef, useState } from 'react';

/**
 * Vantage signature: a car drawn as a cloud of measured-looking points on the
 * blue-black ground. Points only, no lines and no glow; colour by height from
 * --point-lo to --point-hi, size and fade by distance. The car turns once every
 * seventy seconds and a sweep passes along it every seven, lifting the points it
 * touches toward white. Pauses off screen, on request, and under reduced motion
 * (one still frame with the sweep stopped mid-car).
 */

type Pt = { x: number; y: number; z: number };

const TURN_MS = 70000;
const SWEEP_MS = 7000;
const LEVELS = 14;

// Small seeded generator so the model is the same on every load
function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Points on a superellipsoid surface (a rounded box), centred at c with radii r. */
function shell(rand: () => number, n: number, c: Pt, r: Pt, p: number, keep: (q: Pt) => boolean, out: Pt[]) {
  let made = 0;
  let guard = 0;
  while (made < n && guard < n * 20) {
    guard++;
    // a random direction
    const u = rand() * 2 - 1;
    const a = rand() * Math.PI * 2;
    const s = Math.sqrt(1 - u * u);
    const d = { x: s * Math.cos(a), y: u, z: s * Math.sin(a) };
    const k = Math.pow(Math.pow(Math.abs(d.x), p) + Math.pow(Math.abs(d.y), p) + Math.pow(Math.abs(d.z), p), 1 / p);
    const q = { x: c.x + (d.x / k) * r.x, y: c.y + (d.y / k) * r.y, z: c.z + (d.z / k) * r.z };
    if (!keep(q)) continue;
    out.push(q);
    made++;
  }
}

const WHEELS: Pt[] = [
  { x: 1.42, y: 0.34, z: 0.8 }, { x: 1.42, y: 0.34, z: -0.8 },
  { x: -1.38, y: 0.34, z: 0.8 }, { x: -1.38, y: 0.34, z: -0.8 },
];
const WHEEL_R = 0.34;

function inArch(q: Pt) {
  return WHEELS.some((w) => Math.abs(q.z) > 0.45 && Math.hypot(q.x - w.x, q.y - w.y) < WHEEL_R + 0.07);
}

function buildCar(): Pt[] {
  const rand = rng(1907);
  const pts: Pt[] = [];

  // Lower body: long, low, boxy with soft corners; wheel arches cut out
  shell(rand, 8200, { x: 0, y: 0.6, z: 0 }, { x: 2.3, y: 0.28, z: 0.88 }, 7, (q) => !inArch(q) && q.y > 0.3, pts);

  // Cabin: a narrower rounded box set back, its front raked for the windscreen
  const cabin: Pt[] = [];
  shell(rand, 4000, { x: -0.3, y: 0.86, z: 0 }, { x: 1.2, y: 0.36, z: 0.74 }, 4.5, (q) => q.y > 0.88, cabin);
  for (const q of cabin) {
    const h = q.y - 0.88;
    if (q.x > -0.3) q.x -= h * 1.6;
    else q.x += h * 0.9;
    q.z *= 1 - h * 0.5;
    pts.push(q);
  }

  // Wheels: tread and outer sidewall
  for (const w of WHEELS) {
    const side = Math.sign(w.z);
    for (let i = 0; i < 700; i++) {
      const a = rand() * Math.PI * 2;
      if (rand() < 0.55) {
        const off = (rand() - 0.5) * 0.24;
        pts.push({ x: w.x + Math.cos(a) * WHEEL_R, y: w.y + Math.sin(a) * WHEEL_R, z: w.z + off });
      } else {
        const rr = WHEEL_R * Math.sqrt(0.15 + rand() * 0.85);
        pts.push({ x: w.x + Math.cos(a) * rr, y: w.y + Math.sin(a) * rr, z: w.z + side * 0.12 });
      }
    }
  }

  // Ground: a sparse survey of the floor around it, thinning with distance
  for (let i = 0; i < 3000; i++) {
    const a = rand() * Math.PI * 2;
    const rr = 3.6 * Math.sqrt(rand());
    pts.push({ x: Math.cos(a) * rr * 1.1, y: 0, z: Math.sin(a) * rr * 0.9 });
  }

  return pts;
}

/** Resolve CSS colours (tokens, color-mix) to RGB through a 1px canvas. */
function makeResolver() {
  const c = document.createElement('canvas');
  c.width = c.height = 1;
  const g = c.getContext('2d', { willReadFrequently: true });
  return (css: string): [number, number, number] => {
    if (!g) return [160, 170, 180];
    g.clearRect(0, 0, 1, 1);
    g.fillStyle = css;
    g.fillRect(0, 0, 1, 1);
    const d = g.getImageData(0, 0, 1, 1).data;
    return [d[0], d[1], d[2]];
  };
}

export default function PointCloud({ label }: { label: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [paused, setPaused] = useState(false);
  const [reduced, setReduced] = useState(false);
  const pausedRef = useRef(false);

  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    setReduced(reduceMotion);

    const pts = buildCar();
    const n = pts.length;
    const sx = new Float32Array(n);
    const sy = new Float32Array(n);
    const sz = new Float32Array(n);
    const lv = new Uint8Array(n);

    // Colour ramp from the tokens: low → mid → high, then a lit step toward white
    const root = getComputedStyle(document.documentElement);
    const lo = root.getPropertyValue('--point-lo').trim();
    const mid = root.getPropertyValue('--point-mid').trim();
    const hi = root.getPropertyValue('--point-hi').trim();
    const resolve = makeResolver();
    const ramp: string[] = [];
    for (let i = 0; i < LEVELS; i++) {
      const t = i / (LEVELS - 1);
      const css = t < 0.5
        ? `color-mix(in oklab, ${mid} ${Math.round(t * 200)}%, ${lo})`
        : `color-mix(in oklab, ${hi} ${Math.round((t - 0.5) * 200)}%, ${mid})`;
      const [r, g, b] = resolve(css);
      ramp.push(`rgb(${r} ${g} ${b})`);
    }
    const lit = (() => { const [r, g, b] = resolve(hi); return `rgb(${r} ${g} ${b})`; })();

    let width = 0;
    let height = 0;
    let dpr = 1;
    let raf = 0;
    let visible = true;
    let tiltX = 0;
    let tiltY = 0;
    let targetX = 0;
    let targetY = 0;
    let angle = 0.6;
    let last = performance.now();
    let sweepClock = SWEEP_MS * 0.45;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    // bucketed draw lists: [level][depth band]
    const BANDS = 3;
    const buckets: number[][] = Array.from({ length: (LEVELS + 1) * BANDS }, () => []);

    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      for (const b of buckets) b.length = 0;

      const yaw = angle + tiltY;
      const pitch = 0.36 + tiltX;
      const cy = Math.cos(yaw), syw = Math.sin(yaw);
      const cp = Math.cos(pitch), sp = Math.sin(pitch);
      const scale = Math.min(width / 6.2, height / 3.1);
      const camDist = 7.5;
      const ox = width / 2;
      const oy = height * 0.6;

      // sweep position along the car's length, eased in and out
      const st = (sweepClock % SWEEP_MS) / SWEEP_MS;
      const travel = st < 0.7 ? st / 0.7 : -1;
      const eased = travel < 0 ? -9 : travel < 0.5 ? 2 * travel * travel : 1 - Math.pow(-2 * travel + 2, 2) / 2;
      const sweepX = travel < 0 ? -99 : -3 + eased * 6;

      for (let i = 0; i < n; i++) {
        const p = pts[i];
        // rotate about the vertical axis, then pitch the camera down
        const rx = p.x * cy - p.z * syw;
        const rz = p.x * syw + p.z * cy;
        const ry = p.y - 0.5;
        const y2 = ry * cp - rz * sp;
        const z2 = ry * sp + rz * cp;
        const persp = camDist / (camDist + z2);
        sx[i] = ox + rx * scale * persp;
        sy[i] = oy - y2 * scale * persp;
        sz[i] = persp;

        let level = Math.round(Math.min(1, p.y / 1.3) * (LEVELS - 1) * 0.8 + (persp - 0.8) * 6);
        level = Math.max(0, Math.min(LEVELS - 1, level));
        const dist = Math.abs(p.x - sweepX);
        if (dist < 0.06) level = LEVELS; // lit
        else if (dist < 0.4) level = Math.min(LEVELS - 1, level + Math.round((1 - dist / 0.4) * 6));
        lv[i] = level;

        const band = persp > 1.04 ? 2 : persp > 0.94 ? 1 : 0;
        buckets[level * BANDS + band].push(i);
      }

      for (let l = 0; l <= LEVELS; l++) {
        ctx.fillStyle = l === LEVELS ? lit : ramp[l];
        for (let b = 0; b < BANDS; b++) {
          const list = buckets[l * BANDS + b];
          if (!list.length) continue;
          ctx.globalAlpha = b === 2 ? 0.95 : b === 1 ? 0.75 : 0.5;
          const size = (b === 2 ? 1.7 : b === 1 ? 1.35 : 1.05) * (width < 600 ? 0.85 : 1);
          for (const i of list) ctx.fillRect(sx[i], sy[i], size, size);
        }
      }
      ctx.globalAlpha = 1;
    };

    const loop = (now: number) => {
      const dt = Math.min(64, now - last);
      last = now;
      if (!pausedRef.current) {
        angle += (dt / TURN_MS) * Math.PI * 2;
        sweepClock += dt;
      }
      tiltX += (targetX - tiltX) * 0.05;
      tiltY += (targetY - tiltY) * 0.05;
      draw();
      if (visible && !document.hidden) raf = requestAnimationFrame(loop);
    };

    const start = () => {
      cancelAnimationFrame(raf);
      if (reduceMotion) {
        draw();
        return;
      }
      last = performance.now();
      raf = requestAnimationFrame(loop);
    };

    const onMove = (e: PointerEvent) => {
      if (reduceMotion || e.pointerType === 'touch') return;
      targetY = (e.clientX / window.innerWidth - 0.5) * 0.08;
      targetX = (e.clientY / window.innerHeight - 0.5) * 0.05;
    };

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) start();
      else cancelAnimationFrame(raf);
    });

    const onVisibility = () => {
      if (!document.hidden) start();
    };

    const onResize = () => {
      resize();
      if (reduceMotion) draw();
    };

    resize();
    observer.observe(canvas);
    start();
    window.addEventListener('resize', onResize);
    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
      window.removeEventListener('resize', onResize);
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  return (
    <>
      <canvas ref={canvasRef} role="img" aria-label={label} />
      {!reduced && (
        <button
          type="button"
          className="chip hero__pause"
          aria-pressed={paused}
          onClick={() => setPaused((p) => !p)}
        >
          {paused ? 'Play' : 'Pause'}
        </button>
      )}
    </>
  );
}
