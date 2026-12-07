'use client';

import { useEffect, useRef, useState } from 'react';

/**
 * Vantage signature: a Porsche 911 GT3 RS drawn as a cloud of measured-looking points on the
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

/*
 * The model: a Porsche 911 GT3 RS (992), roughly to scale in metres with the
 * nose toward +x. Length 4.57, width 1.90, height 1.32, wheelbase 2.46.
 * The body is an extruded cross-section whose top follows the side profile,
 * whose width follows the plan view and whose greenhouse narrows above the
 * waist. Glass is sampled sparsely, so the windows read as gaps.
 */

/** Piecewise-linear lookup with smoothed joins, over [x, value] pairs sorted by x. */
function curve(pairs: [number, number][]) {
  return (x: number) => {
    if (x <= pairs[0][0]) return pairs[0][1];
    for (let i = 1; i < pairs.length; i++) {
      const [x1, v1] = pairs[i];
      if (x <= x1) {
        const [x0, v0] = pairs[i - 1];
        const t = (x - x0) / (x1 - x0);
        const e = t * t * (3 - 2 * t);
        return v0 + (v1 - v0) * e;
      }
    }
    return pairs[pairs.length - 1][1];
  };
}

const X_REAR = -2.28;
const X_FRONT = 2.29;

// Side profile: the top of the car, rear to front
const top = curve([
  [-2.28, 0.62], [-2.22, 0.86], [-2.05, 0.93], [-1.7, 0.96], [-1.2, 1.06],
  [-0.6, 1.24], [-0.15, 1.31], [0.2, 1.29], [0.55, 1.08], [0.85, 0.86],
  [1.4, 0.8], [1.95, 0.74], [2.18, 0.6], [2.29, 0.42],
]);
// The underside, a little higher at the ends
const bottom = curve([[-2.28, 0.3], [-2.0, 0.15], [1.95, 0.13], [2.29, 0.2]]);
// Half-width of the body below the waist: narrow nose, wide rear haunches
const halfWidth = curve([
  [-2.28, 0.8], [-2.05, 0.9], [-1.25, 0.96], [-0.6, 0.9], [0.4, 0.88],
  [1.3, 0.92], [1.95, 0.86], [2.29, 0.66],
]);
// The waist, where the greenhouse starts to narrow
const WAIST = 0.9;
// Cabin extent along x
const CABIN_REAR = -1.55;
const CABIN_FRONT = 0.82;

/** Is (x, y, z) on a side window or the rear quarter glass? */
function isGlass(x: number, y: number, z: number, hw: number) {
  if (x < -1.25 || x > 0.62) return false;
  const roof = top(x);
  const side = Math.abs(z) > hw * 0.82;
  return side && y > WAIST + 0.06 && y < roof - 0.07;
}

const WHEELS: (Pt & { r: number; w: number })[] = [
  { x: 1.25, y: 0.34, z: 0.79, r: 0.34, w: 0.26 }, { x: 1.25, y: 0.34, z: -0.79, r: 0.34, w: 0.26 },
  { x: -1.21, y: 0.36, z: 0.84, r: 0.36, w: 0.32 }, { x: -1.21, y: 0.36, z: -0.84, r: 0.36, w: 0.32 },
];

function inArch(q: Pt) {
  return WHEELS.some((w) => Math.abs(q.z) > 0.42 && Math.hypot(q.x - w.x, q.y - w.y) < w.r + 0.06);
}

/** One point on the body's cross-section at x, by angle a around it. */
function bodyPoint(x: number, a: number): Pt {
  const b = bottom(x);
  const h = top(x);
  const hw = halfWidth(x);
  const inCabin = x > CABIN_REAR && x < CABIN_FRONT;
  // a rounded-rectangle section: superellipse, exponent 4
  const c = Math.cos(a), s = Math.sin(a);
  const k = Math.pow(Math.pow(Math.abs(c), 4) + Math.pow(Math.abs(s), 4), 0.25);
  const ux = c / k, uy = s / k;
  const y = (b + h) / 2 + uy * (h - b) / 2;
  let w = hw;
  if (inCabin && y > WAIST) {
    // the greenhouse tumbles home toward the roof
    const t = Math.min(1, (y - WAIST) / Math.max(0.01, h - WAIST));
    w = hw - (hw - 0.6) * Math.pow(t, 1.2);
  } else if (!inCabin && y > WAIST - 0.05 && x > 0) {
    // the bonnet sits low between the raised front wings
    const edge = Math.pow(Math.abs(ux), 6);
    return { x, y: y - 0.06 * (1 - edge), z: ux * w };
  }
  return { x, y, z: ux * w };
}

function buildCar(): Pt[] {
  const rand = rng(911);
  const pts: Pt[] = [];

  // Body shell
  let made = 0;
  for (let guard = 0; made < 11500 && guard < 60000; guard++) {
    const x = X_REAR + rand() * (X_FRONT - X_REAR);
    const q = bodyPoint(x, rand() * Math.PI * 2);
    if (q.y < 0.12 || inArch(q)) continue;
    if (isGlass(q.x, q.y, q.z, halfWidth(q.x)) && rand() > 0.18) continue;
    pts.push(q);
    made++;
  }

  // Round headlights on the front wings
  for (const side of [1, -1]) {
    for (let i = 0; i < 160; i++) {
      const a = rand() * Math.PI * 2;
      const r = 0.1 + (rand() - 0.5) * 0.012;
      pts.push({ x: 1.98 + Math.sin(a) * 0.035, y: 0.71 + Math.sin(a) * r, z: side * (0.6 + Math.cos(a) * r * 0.8) });
    }
  }

  // Full-width rear light bar
  for (let i = 0; i < 260; i++) {
    pts.push({ x: -2.24, y: 0.84 + (rand() - 0.5) * 0.02, z: (rand() * 2 - 1) * 0.82 });
  }

  // Front splitter
  for (let i = 0; i < 420; i++) {
    const z = (rand() * 2 - 1) * 0.86;
    pts.push({ x: 2.2 + rand() * 0.14 - Math.abs(z) * 0.08, y: 0.12, z });
  }

  // Swan-neck rear wing: two stacked planes, end plates and the uprights
  const WING_X = -2.08;
  for (let i = 0; i < 900; i++) {
    const z = (rand() * 2 - 1) * 0.86;
    const chord = rand();
    const upper = rand() < 0.45;
    const cx = WING_X - 0.22 + chord * (upper ? 0.24 : 0.42);
    const cy = (upper ? 1.47 : 1.4) + (chord - 0.5) * (upper ? 0.07 : 0.04) + Math.sin(chord * Math.PI) * 0.015;
    pts.push({ x: cx, y: cy, z });
  }
  for (const side of [1, -1]) {
    for (let i = 0; i < 70; i++) {
      pts.push({ x: WING_X - 0.26 + rand() * 0.5, y: 1.32 + rand() * 0.22, z: side * 0.875 });
    }
    // the upright rises from the deck, arcs over and hangs the wing from above
    for (let i = 0; i < 160; i++) {
      const t = rand();
      const a = t * Math.PI * 0.9;
      pts.push({ x: WING_X + 0.05 - Math.sin(a) * 0.12, y: 0.95 + t * 0.55, z: side * 0.42 });
    }
  }

  // Wheels: tread, rim lip and spokes on the outer face
  for (const w of WHEELS) {
    const side = Math.sign(w.z);
    for (let i = 0; i < 760; i++) {
      const a = rand() * Math.PI * 2;
      const pick = rand();
      if (pick < 0.5) {
        pts.push({ x: w.x + Math.cos(a) * w.r, y: w.y + Math.sin(a) * w.r, z: w.z + (rand() - 0.5) * w.w });
      } else if (pick < 0.75) {
        const rr = w.r * 0.72;
        pts.push({ x: w.x + Math.cos(a) * rr, y: w.y + Math.sin(a) * rr, z: w.z + side * w.w * 0.45 });
      } else {
        // ten spokes and a centre lock
        const spoke = Math.round((a / (Math.PI * 2)) * 10) * ((Math.PI * 2) / 10);
        const rr = w.r * 0.7 * rand();
        pts.push({ x: w.x + Math.cos(spoke) * rr, y: w.y + Math.sin(spoke) * rr, z: w.z + side * w.w * 0.42 });
      }
    }
  }

  // Ground: a sparse survey of the floor around it, thinning with distance
  for (let i = 0; i < 2600; i++) {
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
      const scale = Math.min(width / 5.6, height / 3.1);
      const camDist = 7.5;
      const ox = width / 2;
      const oy = height * 0.66;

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
        // camera above the car looking down: far points rise on screen
        const y2 = ry * cp + rz * sp;
        const z2 = rz * cp - ry * sp;
        const persp = camDist / (camDist + z2);
        sx[i] = ox + rx * scale * persp;
        sy[i] = oy - y2 * scale * persp;
        sz[i] = persp;

        let level = Math.round(Math.min(1, p.y / 1.45) * (LEVELS - 1) * 0.8 + (persp - 0.8) * 6);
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
