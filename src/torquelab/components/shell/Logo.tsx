import { cn } from '@/torquelab/lib/cn';

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={cn('h-8 w-8', className)} aria-hidden>
      <rect x="0.5" y="0.5" width="31" height="31" className="fill-tl-raised stroke-tl-line2" />
      {/* torque curve */}
      <path
        d="M5 24 C 9 24, 10 11, 15 10 L 20 10 C 24 10, 25 16, 27 19"
        fill="none"
        strokeWidth="2"
        className="stroke-tl-cyan"
        strokeLinecap="square"
      />
      <path d="M5 27 H27" className="stroke-tl-line2" strokeWidth="1" />
      <circle cx="20" cy="10" r="2" className="fill-tl-fg" />
    </svg>
  );
}

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <div lang="en" className="flex items-center gap-2.5">
      <LogoMark />
      {!compact && (
        <div className="leading-none">
          <div className="font-tech text-[19px] font-bold uppercase tracking-[0.12em] text-tl-fg">
            Torque<span className="text-tl-cyan">Lab</span>
          </div>
          <div className="mt-1 text-[9px] font-medium uppercase tracking-[0.22em] text-tl-dim">
            ECU · Calibration · Sim
          </div>
        </div>
      )}
    </div>
  );
}
