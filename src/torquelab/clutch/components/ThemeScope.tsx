'use client';

import { useT } from '@/i18n/client';
import { createContext, useContext, useEffect, useState } from 'react';
import { Moon, Sun } from 'lucide-react';

type LessonTheme = 'dark' | 'light';
const KEY = 'torquelab.clutch.theme';

const Ctx = createContext<{ theme: LessonTheme; toggle: () => void }>({ theme: 'dark', toggle: () => {} });

/**
 * Wraps the lesson in `.cl-root` and owns its light/dark reading mode. Only the
 * lesson changes; the TorqueLab shell and the rest of the site stay dark.
 */
export function ThemeScope({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<LessonTheme>('dark');

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(KEY);
      if (saved === 'light' || saved === 'dark') setTheme(saved);
    } catch {
      /* storage blocked: keep the default */
    }
  }, []);

  const toggle = () =>
    setTheme((t) => {
      const next = t === 'dark' ? 'light' : 'dark';
      try {
        window.localStorage.setItem(KEY, next);
      } catch {
        /* ignore */
      }
      return next;
    });

  return (
    <Ctx.Provider value={{ theme, toggle }}>
      <div data-theme={theme} className="cl-root -mx-4 px-4 py-6 sm:-mx-6 sm:px-6 lg:mx-0 lg:border lg:border-cl-line lg:px-8 lg:py-8">
        {children}
      </div>
    </Ctx.Provider>
  );
}

export function ThemeToggle() {
  const tr = useT();
  const { theme, toggle } = useContext(Ctx);
  const light = theme === 'light';
  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={light}
      className="inline-flex h-9 items-center gap-2 border border-cl-line2 px-3 text-[11px] font-semibold uppercase tracking-[0.1em] text-cl-fg transition-colors hover:border-cl-accent hover:text-cl-accent"
    >
      {light ? <Moon size={14} aria-hidden /> : <Sun size={14} aria-hidden />}
      {tr(light ? 'Dark mode' : 'Light mode')}
    </button>
  );
}
