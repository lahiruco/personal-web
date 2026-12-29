'use client';

import { motion } from 'framer-motion';
import { GraduationCap, Wrench } from 'lucide-react';
import { useT } from '@/i18n/client';
import { useTorqueLab } from '@/torquelab/hooks/useTorqueLab';
import type { OperatingMode } from '@/torquelab/types';
import { cn } from '@/torquelab/lib/cn';

const MODES: { id: OperatingMode; label: string; icon: typeof Wrench; hint: string }[] = [
  { id: 'beginner', label: 'Beginner', icon: GraduationCap, hint: 'Guided, simplified parameters with explanations' },
  { id: 'advanced', label: 'Advanced', icon: Wrench, hint: 'Full parameter set, map editors and limiters' },
];

export function ModeSwitch({ className, layoutId = 'tl-mode' }: { className?: string; layoutId?: string }) {
  const t = useT();
  const { mode, setMode, hydrated } = useTorqueLab();
  return (
    <div
      role="radiogroup"
      aria-label={t('Operating mode')}
      className={cn('relative inline-flex h-9 border border-tl-line2 bg-tl-bg p-[3px]', !hydrated && 'opacity-60', className)}
    >
      {MODES.map(({ id, label, icon: Icon, hint }) => {
        const active = mode === id;
        return (
          <button
            key={id}
            type="button"
            role="radio"
            aria-checked={active}
            title={t(hint)}
            onClick={() => setMode(id)}
            className={cn(
              'relative flex items-center gap-1.5 px-3 text-[11px] font-semibold uppercase tracking-[0.12em] transition-colors',
              active ? 'text-tl-bg' : 'text-tl-muted hover:text-tl-fg',
            )}
          >
            {active && (
              <motion.span
                layoutId={layoutId}
                className={cn('absolute inset-0', id === 'advanced' ? 'bg-tl-cyan' : 'bg-tl-steel')}
                transition={{ type: 'spring', stiffness: 500, damping: 38 }}
              />
            )}
            <Icon size={13} className="relative" />
            <span className="relative">{t(label)}</span>
          </button>
        );
      })}
    </div>
  );
}
