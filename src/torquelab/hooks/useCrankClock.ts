'use client';

import { useCallback, useEffect, useRef } from 'react';

export interface CrankClock {
  /** Current crank angle, ° (0–360) */
  deg: React.RefObject<number>;
  /** Run `draw` now and on every frame while the clock is running. Returns an unsubscribe function. */
  onFrame: (draw: (deg: number, now: number) => void) => () => void;
  /** Turn the crank by hand */
  nudge: (deg: number) => void;
  redraw: () => void;
}

/**
 * One physics clock for the drawing and the scope. Lives outside React state,
 * so frames never re-render components. Stops when the tab is hidden or no
 * `[data-live]` element inside `stage` is on screen.
 */
export function useCrankClock(degPerSecond: number, playing: boolean, stage: React.RefObject<HTMLElement | null>): CrankClock {
  const deg = useRef(20);
  const speed = useRef(degPerSecond);
  speed.current = degPerSecond;
  const draws = useRef(new Set<(deg: number, now: number) => void>());

  const redraw = useCallback(() => draws.current.forEach((d) => d(deg.current, performance.now())), []);
  const onFrame = useCallback((draw: (deg: number, now: number) => void) => {
    draws.current.add(draw);
    draw(deg.current, performance.now());
    return () => void draws.current.delete(draw);
  }, []);
  const nudge = useCallback(
    (by: number) => {
      deg.current = (((deg.current + by) % 360) + 360) % 360;
      redraw();
    },
    [redraw],
  );

  const moving = playing && degPerSecond > 0;
  useEffect(() => {
    if (!moving) return;
    let raf = 0;
    let last = 0;
    const frame = (now: number) => {
      if (last) deg.current = (deg.current + speed.current * Math.min(0.1, (now - last) / 1000)) % 360;
      last = now;
      redraw();
      raf = requestAnimationFrame(frame);
    };
    const start = () => {
      if (raf || document.hidden) return;
      last = 0;
      raf = requestAnimationFrame(frame);
    };
    const stop = () => {
      cancelAnimationFrame(raf);
      raf = 0;
    };
    const visible = new Set<Element>();
    const sync = () => (visible.size > 0 && !document.hidden ? start() : stop());
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => (e.isIntersecting ? visible.add(e.target) : visible.delete(e.target)));
      sync();
    });
    stage.current?.querySelectorAll('[data-live]').forEach((el) => io.observe(el));
    document.addEventListener('visibilitychange', sync);
    return () => {
      io.disconnect();
      document.removeEventListener('visibilitychange', sync);
      stop();
    };
  }, [moving, redraw, stage]);

  return { deg, onFrame, nudge, redraw };
}
