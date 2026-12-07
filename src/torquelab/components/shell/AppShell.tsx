'use client';

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { TorqueLabProvider } from '@/torquelab/hooks/useTorqueLab';
import { AccountProvider } from '@/torquelab/hooks/useAccount';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';
import { ModeSwitch } from './ModeSwitch';

export function AppShell({ children }: { children: React.ReactNode }) {
  const [drawer, setDrawer] = useState(false);
  const pathname = usePathname();

  useEffect(() => setDrawer(false), [pathname]);

  useEffect(() => {
    if (!drawer) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setDrawer(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [drawer]);

  return (
    <AccountProvider>
      <TorqueLabProvider>
      <div className="tl-root fixed inset-0 flex font-sans antialiased">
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
                key="drawer"
                className="fixed inset-y-0 left-0 z-50 w-[272px] max-w-[85vw] lg:hidden"
                initial={{ x: '-100%' }}
                animate={{ x: 0 }}
                exit={{ x: '-100%' }}
                transition={{ type: 'spring', stiffness: 380, damping: 40 }}
                aria-label="Navigation"
              >
                <button
                  type="button"
                  onClick={() => setDrawer(false)}
                  aria-label="Close navigation"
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
          <Topbar onMenu={() => setDrawer(true)} />
          <main className="tl-grid-bg flex-1 overflow-y-auto">
            <div className="border-b border-tl-line bg-tl-panel/60 px-4 py-2 sm:hidden">
              <ModeSwitch layoutId="tl-mode-mobile" className="w-full [&>button]:flex-1 [&>button]:justify-center" />
            </div>
            <div className="mx-auto w-full max-w-[1480px] px-4 py-6 md:px-6 md:py-8">{children}</div>
          </main>
        </div>
      </div>
      </TorqueLabProvider>
    </AccountProvider>
  );
}
