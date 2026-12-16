import { business } from '@/data/business';

// The site has no email backend yet, so forms hand the message to the
// visitor's own email or WhatsApp app. Replace with Resend / Formspree when ready.
export const CONTACT_EMAIL = business.email;

export function openMailto(subject: string, body: string) {
  const url = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  window.location.href = url;
}

export function openNewsletterSignup(email: string) {
  openMailto(
    'Newsletter signup',
    `Hi Lahiru,\n\nPlease add me to your newsletter.\n\nEmail: ${email}`
  );
}
