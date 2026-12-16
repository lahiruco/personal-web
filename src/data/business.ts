/**
 * The one place for business details. The footer, contact page, About page and
 * every legal page read from here, so a change lands everywhere at once.
 */
export const business = {
  name: 'Lahiru Kumarasinghe',
  nature: 'Digital products, automotive diagnostics and design services',
  /** The address the site is served from; payment gateways check this one. */
  domain: 'www.lahirukumarasinghe.com',
  url: 'https://www.lahirukumarasinghe.com',
  email: 'hello@lahirukumarasinghe.com',
  phone: '078 658 4504',
  phoneHref: 'tel:+94786584504',
  whatsappHref: 'https://wa.me/94786584504',
  address: 'Kishara, Divithotawela, Welimada, Sri Lanka',
  jurisdiction: 'Sri Lanka',
} as const;

export const policyLinks = [
  { label: 'Privacy Policy',     href: '/privacy-policy' },
  { label: 'Terms & Conditions', href: '/terms-and-conditions' },
  { label: 'Refund Policy',      href: '/refund-policy' },
  { label: 'Delivery Policy',    href: '/delivery-policy' },
] as const;

/** Shown as the "last updated" date on all four policies. */
export const POLICIES_UPDATED = { iso: '2026-12-17', label: '17 December 2026' };
