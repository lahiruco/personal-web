import Link from 'next/link';
import { ArrowRight, LayoutDashboard } from 'lucide-react';
import { NAV_MODULES } from '@/torquelab/lib/navigation';
import { ButtonLink } from '@/torquelab/components/ui';
import { StatusScreen } from '@/torquelab/components/shell/StatusScreen';

export default function TorqueLabNotFound() {
  return (
    <>
      <title>Page not found · TorqueLab</title>
      <StatusScreen
      code="404"
      eyebrow="Not found"
      title="No page at this address"
      actions={
        <ButtonLink href="/torquelab" variant="primary">
          <LayoutDashboard size={14} /> Go to the Dashboard
        </ButtonLink>
      }
      footer={
        <>
          <div className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-tl-dim">Or open a module</div>
          <ul className="mt-2 grid gap-x-4 sm:grid-cols-2">
            {NAV_MODULES.filter((m) => m.id !== 'dashboard').map((m) => (
              <li key={m.id}>
                <Link href={m.href} className="group flex items-center gap-2.5 py-1.5 text-[13px] text-tl-muted hover:text-tl-fg">
                  <span className="tl-num w-5 text-[11px] text-tl-dim">{m.code}</span>
                  <span className="flex-1">{m.label}</span>
                  <ArrowRight size={12} className="text-tl-dim group-hover:text-tl-cyan" />
                </Link>
              </li>
            ))}
          </ul>
        </>
      }
    >
      <p>
        The link may be mistyped, or it points to a lesson or project that doesn’t exist. Projects saved in this browser only open in this
        browser.
      </p>
      </StatusScreen>
    </>
  );
}
