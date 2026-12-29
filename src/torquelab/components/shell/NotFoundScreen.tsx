'use client';

import { ArrowRight, LayoutDashboard } from 'lucide-react';
import { Link, useT } from '@/i18n/client';
import { NAV_MODULES } from '@/torquelab/lib/navigation';
import { ButtonLink } from '@/torquelab/components/ui';
import { StatusScreen } from './StatusScreen';

/** TorqueLab's own 404, inside the app shell. */
export function NotFoundScreen() {
  const t = useT();
  return (
    <>
      <title>{t('Page not found · TorqueLab')}</title>
      <StatusScreen
      code="404"
      eyebrow="Not found"
      title="No page at this address"
      actions={
        <ButtonLink href="/torquelab" variant="primary">
          <LayoutDashboard size={14} /> {t('Go to the Dashboard')}
        </ButtonLink>
      }
      footer={
        <>
          <div className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-tl-dim">{t('Or open a module')}</div>
          <ul className="mt-2 grid gap-x-4 sm:grid-cols-2">
            {NAV_MODULES.filter((m) => m.id !== 'dashboard').map((m) => (
              <li key={m.id}>
                <Link href={m.href} className="group flex items-center gap-2.5 py-1.5 text-[13px] text-tl-muted hover:text-tl-fg">
                  <span className="tl-num w-5 text-[11px] text-tl-dim">{m.code}</span>
                  <span className="flex-1">{t(m.label)}</span>
                  <ArrowRight size={12} className="text-tl-dim group-hover:text-tl-cyan" />
                </Link>
              </li>
            ))}
          </ul>
        </>
      }
    >
      <p>
        {t('The link may be mistyped, or it points to a lesson or project that doesn’t exist. Projects saved in this browser only open in this browser.')}
      </p>
      </StatusScreen>
    </>
  );
}
