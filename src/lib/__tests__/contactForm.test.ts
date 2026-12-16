import { describe, expect, it } from 'vitest';
import { validateContact, whatsappMessageUrl } from '../contactForm';

const ok = { name: 'Nimal Perera', email: 'nimal@example.com', phone: '', message: 'I need a dashboard design.' };

describe('validateContact', () => {
  it('accepts a complete form, with or without a phone number', () => {
    expect(validateContact(ok)).toEqual({});
    expect(validateContact({ ...ok, phone: '077 123 4567' })).toEqual({});
    expect(validateContact({ ...ok, phone: '+94 77 123 4567' })).toEqual({});
  });
  it('flags every empty required field', () => {
    expect(Object.keys(validateContact({ name: ' ', email: '', phone: '', message: '' }))).toEqual(['name', 'email', 'message']);
  });
  it('rejects malformed emails and phone numbers', () => {
    expect(validateContact({ ...ok, email: 'nimal@example' }).email).toBeTruthy();
    expect(validateContact({ ...ok, phone: '12345' }).phone).toBeTruthy();
    expect(validateContact({ ...ok, phone: 'call me maybe 0771234567' }).phone).toBeTruthy();
  });
});

describe('whatsappMessageUrl', () => {
  it('encodes the message so & and line breaks survive', () => {
    const url = new URL(whatsappMessageUrl({ ...ok, message: 'Logo & brand\nplease' }));
    expect(url.pathname).toBe('/94786584504');
    expect(url.searchParams.get('text')).toBe('Logo & brand\nplease\n\nName: Nimal Perera\nEmail: nimal@example.com');
  });
});
