'use client';

import { usePathname } from 'next/navigation';

/**
 * Wraps pages in the personal-site header and footer. Self-contained apps
 * hosted under the site (currently TorqueLab at /torquelab) render their own
 * full-screen shell, so the site chrome is left out for those paths.
 */
const STANDALONE_APP_PREFIXES = ['/torquelab'];

export default function SiteChrome({
  header,
  footer,
  children,
}: {
  header: React.ReactNode;
  footer: React.ReactNode;
  children: React.ReactNode;
}) {
  const pathname = usePathname() ?? '/';
  const standalone = STANDALONE_APP_PREFIXES.some((p) => pathname === p || pathname.startsWith(`${p}/`));

  if (standalone) return <>{children}</>;

  return (
    <div className="flex flex-col min-h-screen">
      {header}
      <main className="flex-1">{children}</main>
      {footer}
    </div>
  );
}
