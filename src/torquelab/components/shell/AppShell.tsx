'use client';

import { useEffect, useRef, useState } from 'react';
import { usePath, useT } from '@/i18n/client';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { TorqueLabProvider } from '@/torquelab/hooks/useTorqueLab';
import { AccountProvider } from '@/torquelab/hooks/useAccount';
import { recordStartVisit } from '@/torquelab/hooks/useStartChecklist';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';
import { ModeSwitch } from './ModeSwitch';

export function AppShell({ children }: { children: React.ReactNode }) {
  const tr = useT();
  const [drawer, setDrawer] = useState(false);
  const pathname = usePath();
  const drawerRef = useRef<HTMLElement>(null);
  /** Where focus was before the drawer opened (the menu button); it goes back there on close. */
  const returnFocus = useRef<HTMLElement | null>(null);

  const openDrawer = () => {
    returnFocus.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    setDrawer(true);
  };

  useEffect(() => {
    setDrawer(false);
    recordStartVisit(pathname);
  }, [pathname]);

  // The open drawer is a modal: focus moves in, Tab stays inside, Escape closes, focus returns.
  useEffect(() => {
    if (!drawer) return;
    const focusables = () =>
      [...(drawerRef.current?.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), input, select, [tabindex]:not([tabindex="-1"])') ?? [])];
    const t = window.setTimeout(() => focusables()[0]?.focus(), 0);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDrawer(false);
      if (e.key !== 'Tab') return;
      const els = focusables();
      if (!els.length) return;
      const first = els[0];
      const last = els[els.length - 1];
      const inside = drawerRef.current?.contains(document.activeElement);
      if (e.shiftKey && (document.activeElement === first || !inside)) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && (document.activeElement === last || !inside)) {
        e.preventDefault();
        first.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener('keydown', onKey);
      const back = returnFocus.current;
      returnFocus.current = null;
      if (back?.isConnected) back.focus();
    };
  }, [drawer]);

  return (
    <AccountProvider>
      <TorqueLabProvider>
      <MotionConfig reducedMotion="user">
      <div className="tl-root fixed inset-0 flex font-sans antialiased">
        <a
          href="#tl-main"
          className="sr-only z-[60] border border-tl-cyan bg-tl-panel text-[13px] font-semibold text-tl-fg focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:px-4 focus:py-2.5"
        >
          {tr('Skip to content')}
        </a>
        <aside className="hidden w-[248px] shrink-0 lg:block">
          <Sidebar />
        </aside>

        <AnimatePresence>
          {drawer && (
            <>
              <motion.div
                key="scrim"
                className="fixed inset-0 z-40 bg-black/60 lg:hidden"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setDrawer(false)}
              />
              <motion.aside
                ref={drawerRef}
                key="drawer"
                role="dialog"
                aria-modal="true"
                className="fixed inset-y-0 left-0 z-50 w-[272px] max-w-[85vw] lg:hidden"
                initial={{ x: '-100%' }}
                animate={{ x: 0 }}
                exit={{ x: '-100%' }}
                transition={{ type: 'spring', stiffness: 380, damping: 40 }}
                aria-label={tr('Navigation')}
              >
                <button
                  type="button"
                  onClick={() => setDrawer(false)}
                  aria-label={tr('Close navigation')}
                  className="absolute right-3 top-3 z-10 flex h-8 w-8 items-center justify-center text-tl-muted hover:text-tl-fg"
                >
                  <X size={16} />
                </button>
                <Sidebar onNavigate={() => setDrawer(false)} />
              </motion.aside>
            </>
          )}
        </AnimatePresence>

        <div className="flex min-w-0 flex-1 flex-col">
          <Topbar onMenu={openDrawer} />
          <main id="tl-main" tabIndex={-1} className="tl-grid-bg flex-1 overflow-y-auto">
            <div className="border-b border-tl-line bg-tl-panel/60 px-4 py-2 sm:hidden">
              <ModeSwitch layoutId="tl-mode-mobile" className="w-full [&>button]:flex-1 [&>button]:justify-center" />
            </div>
            <div className="mx-auto w-full max-w-[1480px] px-4 py-6 md:px-6 md:py-8">{children}</div>
          </main>
        </div>
      </div>
      </MotionConfig>
      </TorqueLabProvider>
    </AccountProvider>
  );
}
