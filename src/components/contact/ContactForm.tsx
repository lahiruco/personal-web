'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Send } from 'lucide-react';
import { business } from '@/data/business';
import { services } from '@/data/services';
import { ContactErrors, ContactValues, validateContact, whatsappMessageUrl } from '@/lib/contactForm';

const EMPTY: ContactValues = { name: '', email: '', phone: '', message: '' };
const ORDER: (keyof ContactValues)[] = ['name', 'email', 'phone', 'message'];

export default function ContactForm() {
  const [form, setForm] = useState<ContactValues>(EMPTY);
  const [errors, setErrors] = useState<ContactErrors>({});
  const [sentUrl, setSentUrl] = useState<string | null>(null);
  const formRef = useRef<HTMLFormElement>(null);

  // "Request a quote" on /services links here with the service named
  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get('service');
    const service = services.find((s) => s.id === id);
    if (service) {
      setForm((prev) => (prev.message ? prev : { ...prev, message: `I would like a quote for ${service.title}.\n\n` }));
    }
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const next = { ...form, [e.target.name]: e.target.value };
    setForm(next);
    // Once a field has been flagged, clear its message as soon as it is fixed
    if (Object.keys(errors).length > 0) {
      const now = validateContact(next);
      setErrors((prev) => Object.fromEntries(ORDER.filter((k) => prev[k] && now[k]).map((k) => [k, now[k]])));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const found = validateContact(form);
    setErrors(found);
    const first = ORDER.find((k) => found[k]);
    if (first) {
      formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    // No message backend: WhatsApp opens with the message filled in
    const url = whatsappMessageUrl(form);
    window.open(url, '_blank', 'noopener,noreferrer');
    setSentUrl(url);
  };

  if (sentUrl) {
    return (
      <div className="sent" role="status">
        <h3>One more step</h3>
        <p>
          WhatsApp should now be open with your message. Press Send there to deliver it.
          If nothing opened,{' '}
          <a href={sentUrl} target="_blank" rel="noopener noreferrer" className="link">open WhatsApp</a>{' '}
          or call <a href={business.phoneHref} className="link num">{business.phone}</a>.
        </p>
        <div className="cluster">
          <button type="button" onClick={() => setSentUrl(null)} className="btn btn--line">
            Edit message
          </button>
          <button type="button" onClick={() => { setForm(EMPTY); setSentUrl(null); }} className="btn btn--line">
            Write another
          </button>
        </div>
      </div>
    );
  }

  const aria = (k: keyof ContactValues) => ({
    'aria-invalid': errors[k] ? true : undefined,
    'aria-describedby': errors[k] ? `contact-${k}-error` : undefined,
  });
  const error = (k: keyof ContactValues) =>
    errors[k] ? <p id={`contact-${k}-error`} className="field__error">{errors[k]}</p> : null;

  return (
    <form ref={formRef} onSubmit={handleSubmit} noValidate>
      <div className="field">
        <label htmlFor="contact-name">Your name</label>
        <input id="contact-name" name="name" type="text" autoComplete="name" required maxLength={100}
          value={form.name} onChange={handleChange} className="input" {...aria('name')} />
        {error('name')}
      </div>

      <div className="field">
        <label htmlFor="contact-email">Email address</label>
        <input id="contact-email" name="email" type="email" autoComplete="email" required maxLength={254}
          value={form.email} onChange={handleChange} className="input" {...aria('email')} />
        {error('email')}
      </div>

      <div className="field">
        <label htmlFor="contact-phone">Phone number (optional)</label>
        <input id="contact-phone" name="phone" type="tel" autoComplete="tel" maxLength={25}
          value={form.phone} onChange={handleChange} className="input" {...aria('phone')} />
        {error('phone')}
      </div>

      <div className="field">
        <label htmlFor="contact-message">Message</label>
        <textarea id="contact-message" name="message" required rows={5}
          value={form.message} onChange={handleChange} className="input" {...aria('message')} />
        {error('message')}
      </div>

      <button type="submit" className="btn btn--block">
        <Send size={16} aria-hidden />
        Send on WhatsApp
      </button>
      <p className="meta">
        Your details are used only to reply to you. See the <Link href="/privacy-policy" className="link">Privacy Policy</Link>.
      </p>
    </form>
  );
}
