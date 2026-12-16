import { Metadata } from 'next';
import Link from 'next/link';
import LegalPage, { LegalSection } from '@/components/legal/LegalPage';
import { business } from '@/data/business';

export const metadata: Metadata = {
  title: 'Service Delivery Policy',
  description: 'How and when digital products, consultations and services are delivered after payment is confirmed.',
  alternates: { canonical: '/delivery-policy' },
};

const sections: LegalSection[] = [
  {
    id: 'times',
    title: 'Delivery times',
    body: (
      <>
        <p>Times start when the payment gateway or bank confirms your payment.</p>
        <table>
          <thead><tr><th scope="col">What you bought</th><th scope="col">How it arrives</th><th scope="col">When</th></tr></thead>
          <tbody>
            <tr><td>Digital products</td><td>Access link by email or WhatsApp</td><td>Within 24 hours</td></tr>
            <tr><td>Consultations</td><td>Phone, WhatsApp or video call</td><td>Time agreed within 2 business days</td></tr>
            <tr><td>Design and embedded projects</td><td>Files or links by email</td><td>On the date in your quote</td></tr>
            <tr><td>Vehicle diagnostics</td><td>In person</td><td>At the time and place we agree</td></tr>
          </tbody>
        </table>
      </>
    ),
  },
  {
    id: 'free',
    title: 'Free products',
    body: <p>Free products on the <Link href="/products">Products page</Link> open straight away. No payment or account is needed.</p>,
  },
  {
    id: 'shipping',
    title: 'Physical shipping',
    body: <p>I do not ship physical goods, so there are no shipping charges. Everything sold on this website is either delivered online or carried out as a service.</p>,
  },
  {
    id: 'need',
    title: 'What I need from you',
    body: <p>Please give a correct email address and phone number when you pay. For projects, the timeline starts once I have the brief, files or vehicle details listed in your quote.</p>,
  },
  {
    id: 'late',
    title: 'Late or missing deliveries',
    body: (
      <>
        <p>If your access link has not arrived after 24 hours, check your spam folder, then contact me with your payment reference and I will send it again.</p>
        <p>If I expect a delay, I will tell you and agree a new date. If the new date does not suit you, you can cancel under the <Link href="/refund-policy">Refund Policy</Link>.</p>
      </>
    ),
  },
  {
    id: 'where',
    title: 'Where I deliver',
    body: <p>Digital products, consultations and online projects are available worldwide. In-person work is available in {business.jurisdiction} only.</p>,
  },
];

export default function DeliveryPolicyPage() {
  return (
    <LegalPage
      title="Service Delivery Policy"
      summary="Digital products arrive within 24 hours of confirmed payment. Services are delivered on the date agreed in your quote. Nothing is shipped by post."
      path="/delivery-policy"
      sections={sections}
    />
  );
}
