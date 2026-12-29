'use client';

import { X } from 'lucide-react';
import { useT } from '@/i18n/client';
import { cn } from '@/torquelab/lib/cn';

export type NoticeState = { tone: 'green' | 'amber' | 'red' | 'cyan'; text: string } | null;

const TONE = {
  green: 'border-tl-green/40 bg-tl-green/[0.06] text-tl-green',
  amber: 'border-tl-amber/40 bg-tl-amber/[0.06] text-tl-amber',
  red: 'border-tl-red/40 bg-tl-red/[0.06] text-tl-red',
  cyan: 'border-tl-cyan/40 bg-tl-cyan/[0.06] text-tl-cyan',
} as const;

export function Notice({ notice, onClose }: { notice: NoticeState; onClose?: () => void }) {
  const t = useT();
  if (!notice) return null;
  return (
    <div role="status" className={cn('flex items-start gap-3 border px-3.5 py-2.5 text-[12.5px]', TONE[notice.tone])}>
      <span className="flex-1">{t(notice.text)}</span>
      {onClose && (
        <button type="button" onClick={onClose} aria-label={t('Dismiss')} className="opacity-70 hover:opacity-100">
          <X size={14} />
        </button>
      )}
    </div>
  );
}

export function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  const t = useT();
  return (
    <label className="block min-w-0">
      <span className="block text-[10.5px] font-semibold uppercase tracking-[0.1em] text-tl-dim">{t(label)}</span>
      <span className="mt-1 block">{children}</span>
      {hint && <span className="mt-1 block text-[11px] text-tl-dim">{t(hint)}</span>}
    </label>
  );
}
