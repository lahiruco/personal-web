'use client';

import { useState } from 'react';
import { Send } from 'lucide-react';
import { openMailto } from '@/lib/mailto';

export default function ContactForm() {
  const [form, setForm] = useState({ name: '', email: '', message: '' });
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // No email backend yet: open the visitor's email app with the message filled in.
    openMailto(
      `Website message from ${form.name}`,
      `${form.message}\n\n— ${form.name} (${form.email})`
    );
    setStatus('success');
    setForm({ name: '', email: '', message: '' });
  };

  if (status === 'success') {
    return (
      <div className="sent" role="status">
        <h3>Almost done</h3>
        <p>
          Your email app should now be open with your message. Press Send there to deliver it.
          If nothing opened, email{' '}
          <a href="mailto:hello@lahirukumarasinghe.com" className="link">hello@lahirukumarasinghe.com</a>{' '}
          or{' '}
          <a href="https://wa.me/94786584504" target="_blank" rel="noopener noreferrer" className="link">
            message me on WhatsApp
          </a>.
        </p>
        <div>
          <button type="button" onClick={() => setStatus('idle')} className="btn btn--line">
            Send another
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit}>
      <div className="field">
        <label htmlFor="contact-name">Your name</label>
        <input
          id="contact-name"
          name="name"
          type="text"
          autoComplete="name"
          required
          value={form.name}
          onChange={handleChange}
          placeholder="Lahiru Perera"
          className="input"
        />
      </div>

      <div className="field">
        <label htmlFor="contact-email">Email address</label>
        <input
          id="contact-email"
          name="email"
          type="email"
          autoComplete="email"
          required
          value={form.email}
          onChange={handleChange}
          placeholder="hello@example.com"
          className="input"
        />
      </div>

      <div className="field">
        <label htmlFor="contact-message">Message</label>
        <textarea
          id="contact-message"
          name="message"
          required
          rows={5}
          value={form.message}
          onChange={handleChange}
          placeholder="Tell me about your project, question, or just say hi…"
          className="input"
        />
      </div>

      <button type="submit" disabled={status === 'loading'} className="btn btn--block">
        <Send size={16} aria-hidden />
        Send message
      </button>
    </form>
  );
}
