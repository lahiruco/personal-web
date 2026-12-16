import { business } from '@/data/business';

export interface ContactValues {
  name: string;
  email: string;
  phone: string;
  message: string;
}

export type ContactErrors = Partial<Record<keyof ContactValues, string>>;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** One plain message per field that needs fixing; an empty object means the form can be sent. */
export function validateContact(v: ContactValues): ContactErrors {
  const errors: ContactErrors = {};
  if (v.name.trim().length < 2) errors.name = 'Enter your name.';
  if (!v.email.trim()) errors.email = 'Enter your email address.';
  else if (!EMAIL.test(v.email.trim())) errors.email = 'Enter a full email address, like name@example.com.';
  if (v.phone.trim()) {
    const digits = v.phone.replace(/\D/g, '');
    if (!/^[+\d][\d\s()-]*$/.test(v.phone.trim()) || digits.length < 9 || digits.length > 15) {
      errors.phone = 'Enter a valid phone number, like 077 123 4567, or leave this empty.';
    }
  }
  const message = v.message.trim();
  if (message.length < 10) errors.message = 'Write a few words about what you need (at least 10 characters).';
  else if (message.length > 1500) errors.message = 'Keep your message under 1,500 characters.';
  return errors;
}

/** A WhatsApp link with the whole message filled in. */
export function whatsappMessageUrl(v: ContactValues): string {
  const lines = [
    v.message.trim(),
    '',
    `Name: ${v.name.trim()}`,
    `Email: ${v.email.trim()}`,
    ...(v.phone.trim() ? [`Phone: ${v.phone.trim()}`] : []),
  ];
  return `${business.whatsappHref}?text=${encodeURIComponent(lines.join('\n'))}`;
}
