'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import SocialLinks from './SocialLinks';
import PaymentBadges from '@/components/ui/PaymentBadges';
import { openNewsletterSignup } from '@/lib/mailto';
import { business, policyLinks } from '@/data/business';

const currentYear = new Date().getFullYear();

const footerLinks = [
  { label: 'About',     href: '/about' },
  { label: 'Blog',      href: '/blog' },
  { label: 'Projects',  href: '/projects' },
  { label: 'Services',  href: '/services' },
  { label: 'Products',  href: '/products' },
  { label: 'Now',       href: '/now' },
  { label: 'Resources', href: '/resources' },
  { label: 'Contact',   href: '/contact' },
];

/** The mast: the name set large over the pages, the contact line and the newsletter. */
export default function Footer() {
  const [email, setEmail]   = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    // No mailing-list service yet: send the signup request by email.
    openNewsletterSignup(email);
    setStatus('success');
    setEmail('');
  };

  return (
    <footer className="footer">
      <div className="container">
        <p className="footer__mast" aria-hidden>Lahiru Kumarasinghe</p>

        <div className="footer__cols">
          <div className="footer__about">
            <p>
              Automotive technician, UI/UX designer and creator, building at the intersection of machines and software.
            </p>
            <address className="footer__address">
              <span>{business.address}</span>
              <a href={business.phoneHref} className="link num">{business.phone}</a>
              <a href={`mailto:${business.email}`} className="link">{business.email}</a>
            </address>
            <SocialLinks size="sm" />
          </div>

          <nav className="footer__pages" aria-label="Footer navigation">
            <p className="footer__label">Pages</p>
            <ul>
              {footerLinks.map((link) => (
                <li key={link.href}>
                  <Link href={link.href}>{link.label}</Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav className="footer__pages footer__policies" aria-label="Policies">
            <p className="footer__label">Policies</p>
            <ul>
              {policyLinks.map((link) => (
                <li key={link.href}>
                  <Link href={link.href}>{link.label}</Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="footer__news">
            <p className="footer__label">Newsletter</p>
            <p>Occasional essays on design, automotive tech, and building things.</p>
            {status === 'success' ? (
              <p className="status" role="status">
                Your email app should now be open. Press Send to finish signing up.
              </p>
            ) : (
              <form onSubmit={handleSubscribe} className="footer__form">
                <label htmlFor="footer-newsletter-email" className="visually-hidden">Email address</label>
                <input
                  id="footer-newsletter-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="your@email.com"
                  required
                  className="input"
                />
                <button
                  type="submit"
                  aria-label="Subscribe to newsletter"
                  disabled={status === 'loading'}
                  className="btn btn--line"
                >
                  <ArrowRight size={16} aria-hidden />
                </button>
              </form>
            )}
          </div>
        </div>

        <div className="footer__pay">
          <PaymentBadges />
        </div>

        <div className="footer__legal">
          <small>© {currentYear} {business.name}</small>
          <small>Built with Next.js</small>
        </div>
      </div>
    </footer>
  );
}
