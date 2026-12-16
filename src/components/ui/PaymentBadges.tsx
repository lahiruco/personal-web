import { Lock } from 'lucide-react';

/**
 * Payment methods and security, in one ink. Add the gateway's own badge here
 * (PayHere and the banks each supply theirs) once the merchant account is approved.
 */
export default function PaymentBadges({ note = true }: { note?: boolean }) {
  return (
    <div className="pay">
      <ul className="pay__list" aria-label="Payment methods and security">
        <li className="pay__badge pay__badge--visa">VISA</li>
        <li className="pay__badge">
          <svg width="26" height="16" viewBox="0 0 26 16" aria-hidden focusable="false">
            <circle cx="8" cy="8" r="7" fill="none" stroke="currentColor" strokeWidth="1.5" />
            <circle cx="18" cy="8" r="7" fill="none" stroke="currentColor" strokeWidth="1.5" />
          </svg>
          Mastercard
        </li>
        <li className="pay__badge">LankaQR</li>
        <li className="pay__badge"><Lock size={14} aria-hidden />SSL secured</li>
      </ul>
      {note && (
        <p className="meta">Payments are processed by a secure third-party gateway. Card details are never stored on this website.</p>
      )}
    </div>
  );
}
