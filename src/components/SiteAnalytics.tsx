'use client';

import { Analytics } from '@vercel/analytics/next';
import { analyticsUrl } from '@/lib/analyticsUrl';

export default function SiteAnalytics() {
  return <Analytics beforeSend={(event) => ({ ...event, url: analyticsUrl(event.url) })} />;
}
