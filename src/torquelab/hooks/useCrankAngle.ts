'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

const wrap = (d: number) => ((((d + 360) % 720) + 720) % 720) - 360;

/**
 * Crank angle for a slow-motion animation, −360…360° (0 = firing top dead
 * centre). Turns at the engine's speed × `rate`; pauses when off screen.
 */
export function useCrankAngle(rpm: number, rate: number, playing: boolean, target: React.RefObject<HTMLElement | null>) {
  const [deg, setDeg] = useState(-60);
  const speed = useRef(0);
  speed.current = rpm * 6 * rate; // °/s
  const moving = playing && rpm > 5;

  useEffect(() => {
    if (!moving) return;
    let raf = 0;
    let last = 0;
    const frame = (now: number) => {
      const dt = last ? Math.min(0.1, (now - last) / 1000) : 0;
      last = now;
      setDeg((d) => wrap(d + speed.current * dt));
      raf = requestAnimationFrame(frame);
    };
    const start = () => {
      if (!raf) {
        last = 0;
        raf = requestAnimationFrame(frame);
      }
    };
    const stop = () => {
      cancelAnimationFrame(raf);
      raf = 0;
    };
    const el = target.current;
    if (!el) {
      start();
      return stop;
    }
    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? start() : stop()));
    io.observe(el);
    return () => {
      io.disconnect();
      stop();
    };
  }, [moving, target]);

  const scrub = useCallback((d: number) => setDeg(Math.min(360, Math.max(-360, d))), []);
  return [deg, scrub] as const;
}
