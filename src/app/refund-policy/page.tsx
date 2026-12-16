import { Metadata } from 'next';
import LegalPage, { LegalSection } from '@/components/legal/LegalPage';
import { business } from '@/data/business';

export const metadata: Metadata = {
  title: 'Refund & Cancellation Policy',
  description: 'When you can cancel or get a refund on services, consultations and digital products, and how long refunds take.',
  alternates: { canonical: '/refund-policy' },
};

const sections: LegalSection[] = [
  {
    id: 'services',
    title: 'Services and projects',
    body: (
      <table>
        <thead><tr><th scope="col">When you cancel</th><th scope="col">What you get back</th></tr></thead>
        <tbody>
          <tr><td>Before work starts</td><td>Full refund</td></tr>
          <tr><td>After work starts</td><td>What you paid, less the value of the work already done</td></tr>
          <tr><td>After you approve the final delivery</td><td>No refund</td></tr>
        </tbody>
      </table>
    ),
  },
  {
    id: 'consultations',
    title: 'Consultations and appointments',
    body: (
      <ul>
        <li>Cancel or move it at least 24 hours before the start time: full refund or a new time, whichever you prefer.</li>
        <li>Cancel less than 24 hours before, or miss it: no refund.</li>
        <li>If I have to cancel: full refund or a new time, whichever you prefer.</li>
      </ul>
    ),
  },
  {
    id: 'digital',
    title: 'Digital products',
    body: (
      <>
        <p>You can cancel for a full refund at any time before you open or download the product. A digital product cannot be returned, so once you have opened or downloaded it there is no refund for a change of mind.</p>
        <p>You do get a refund if, within 7 days of buying, you tell me that:</p>
        <ul>
          <li>the file or link does not work and I cannot fix it;</li>
          <li>the product is materially different from its description;</li>
          <li>you were charged twice, or charged the wrong amount.</li>
        </ul>
      </>
    ),
  },
  {
    id: 'not-right',
    title: 'If something is not right',
    body: (
      <p>If a service or product does not match what was agreed, tell me first. I will correct it at no extra cost, and if I cannot, I will refund the part that was not delivered as agreed.</p>
    ),
  },
  {
    id: 'request',
    title: 'How to ask for a refund',
    body: (
      <>
        <p>Email <a href={`mailto:${business.email}`}>{business.email}</a> or message <a href={business.whatsappHref} target="_blank" rel="noopener noreferrer">{business.phone} on WhatsApp</a> with:</p>
        <ul>
          <li>your name and the email address you paid with;</li>
          <li>the payment reference or order number;</li>
          <li>what you bought and why you want a refund.</li>
        </ul>
        <p>Please never send your card number.</p>
      </>
    ),
  },
  {
    id: 'timeline',
    title: 'How long it takes',
    body: (
      <>
        <ul>
          <li><strong>Decision:</strong> within 2 business days of your request.</li>
          <li><strong>Refund:</strong> processed within 5 to 7 business days of approval, to the payment method you used.</li>
        </ul>
        <p>Your bank or card issuer may need more time to show the money in your account. Refunds are made in the currency you were charged. I do not charge a fee for refunds.</p>
      </>
    ),
  },
  {
    id: 'rights',
    title: 'Your legal rights',
    body: <p>This policy adds to your rights as a consumer under the laws of {business.jurisdiction}. It does not take any away.</p>,
  },
];

export default function RefundPolicyPage() {
  return (
    <LegalPage
      title="Refund & Cancellation Policy"
      summary="Cancel before work starts or before you open a digital product and you get all your money back. Approved refunds are processed within 5 to 7 business days."
      path="/refund-policy"
      sections={sections}
    />
  );
}
