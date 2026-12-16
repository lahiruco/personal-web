'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X } from 'lucide-react';

const navLinks = [
  { label: 'Home',     href: '/' },
  { label: 'About',    href: '/about' },
  { label: 'Blog',     href: '/blog' },
  { label: 'Projects', href: '/projects' },
  { label: 'Services', href: '/services' },
  { label: 'Products', href: '/products' },
  { label: 'Now',      href: '/now' },
  { label: 'Contact',  href: '/contact' },
];

/** The slab: one full-width bar, the name at one edge and the contact action at the other. */
export default function Header() {
  const pathname = usePathname() ?? '/';
  const [menuOpen, setMenuOpen] = useState(false);

  // Close mobile menu on route change
  useEffect(() => setMenuOpen(false), [pathname]);

  const isActive = (href: string) =>
    href === '/' ? pathname === '/' : pathname.startsWith(href);

  // Home is the wordmark and Contact is the action, so the bar lists the rest
  const barLinks = navLinks.filter((l) => l.href !== '/' && l.href !== '/contact');

  return (
    <header className="nav">
      <div className="container">
        <div className="nav__bar">
          <Link href="/" className="wordmark" aria-label="Lahiru Kumarasinghe, home">
            <span className="wordmark__mark" aria-hidden>LK</span>
            <span>Lahiru Kumarasinghe</span>
          </Link>

          <nav className="nav__links" aria-label="Main navigation">
            {barLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="nav__link"
                aria-current={isActive(link.href) ? 'page' : undefined}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <Link
            href="/contact"
            className="btn btn--line nav__cta"
            aria-current={isActive('/contact') ? 'page' : undefined}
          >
            Contact me
          </Link>

          <button
            type="button"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            onClick={() => setMenuOpen(!menuOpen)}
            className="nav__menu-btn"
          >
            {menuOpen ? <X size={18} aria-hidden /> : <Menu size={18} aria-hidden />}
          </button>
        </div>

        {menuOpen && (
          <nav id="mobile-menu" className="nav__panel" aria-label="Mobile navigation">
            <ul>
              {navLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    aria-current={isActive(link.href) ? 'page' : undefined}
                    onClick={() => setMenuOpen(false)}
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        )}
      </div>
    </header>
  );
}
