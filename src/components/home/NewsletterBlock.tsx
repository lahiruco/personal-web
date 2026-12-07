'use client';

import { useState } from 'react';
import { openNewsletterSignup } from '@/lib/mailto';

/** The newsletter: one field, one action, opened in the visitor's email app. */
export default function NewsletterBlock() {
  const [email, setEmail]   = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    // No mailing-list service yet: send the signup request by email.
    openNewsletterSignup(email);
    setStatus('success');
    setEmail('');
  };

  return (
    <div className="subscribe">
      <h3>Stay in the loop</h3>
      <p>Occasional essays on automotive design, embedded tech, and the creator journey.</p>

      {status === 'success' ? (
        <p className="status" role="status">
          Your email app should now be open. Press Send to finish signing up.
        </p>
      ) : (
        <form onSubmit={handleSubmit}>
          <div className="field">
            <label htmlFor="hero-newsletter-email">Email address</label>
            <input
              id="hero-newsletter-email"
              name="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="input"
            />
          </div>
          <button type="submit" disabled={status === 'loading'} className="btn btn--line btn--block">
            Subscribe
          </button>
        </form>
      )}

      <p className="meta">No spam. Unsubscribe anytime.</p>
    </div>
  );
}
