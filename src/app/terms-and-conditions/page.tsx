import { Metadata } from 'next';
import Link from 'next/link';
import LegalPage, { LegalSection } from '@/components/legal/LegalPage';
import { business } from '@/data/business';

export const metadata: Metadata = {
  title: 'Terms & Conditions',
  description: 'The terms for using lahirukumarasinghe.com and for buying services and digital products from Lahiru Kumarasinghe.',
  alternates: { canonical: '/terms-and-conditions' },
};

const sections: LegalSection[] = [
  {
    id: 'agreement',
    title: 'Agreement',
    body: (
      <>
        <p>These terms are between you and {business.name}, of {business.address} (“I”, “me”). They cover your use of {business.domain} and anything you buy through it.</p>
        <p>By using the website or placing an order you accept them. If you do not, please do not use the website. You must be at least 18 to place an order, or have a parent or guardian place it for you.</p>
      </>
    ),
  },
  {
    id: 'use',
    title: 'Using the website',
    body: (
      <>
        <p>You may browse the website and use its free tools for personal, educational or business purposes. You must not:</p>
        <ul>
          <li>break the law or infringe anyone’s rights with it;</li>
          <li>try to gain access to accounts, systems or data that are not yours;</li>
          <li>upload harmful code, or overload or disrupt the website;</li>
          <li>give false details when you contact me or pay.</li>
        </ul>
      </>
    ),
  },
  {
    id: 'services',
    title: 'Services',
    body: (
      <>
        <p>Each service starts with a written quote that states the work included, the price, the timeline and the number of revisions. The agreement begins when you accept the quote and pay the amount it asks for.</p>
        <p>Work outside the quote is priced separately and starts only once you approve it. You agree to supply the information, files or vehicle access the work needs. Delays in supplying them extend the timeline.</p>
      </>
    ),
  },
  {
    id: 'products',
    title: 'Digital products',
    body: (
      <p>Buying or downloading a digital product gives you a personal, non-transferable licence to use it. You may not resell, share or republish it, or put it into a product that competes with it, unless I agree in writing.</p>
    ),
  },
  {
    id: 'payment',
    title: 'Prices and payment',
    body: (
      <>
        <p>Prices are in Sri Lankan rupees (LKR). Where a US dollar price is also shown, it is for clients outside Sri Lanka. You always see the full amount before you pay.</p>
        <p>Online payments go through a third-party payment gateway, whose own terms also apply. Your card details are never stored on this website. If a price is clearly wrong, I will contact you before going ahead, and you may cancel for a full refund.</p>
      </>
    ),
  },
  {
    id: 'delivery-refunds',
    title: 'Delivery, cancellation and refunds',
    body: (
      <p>The <Link href="/delivery-policy">Delivery Policy</Link> explains how and when you receive your order. The <Link href="/refund-policy">Refund Policy</Link> explains cancellations and refunds. Both form part of these terms.</p>
    ),
  },
  {
    id: 'ip',
    title: 'Intellectual property',
    body: (
      <>
        <p>The text, designs, code, graphics and tools on this website belong to me or my licensors. You may not copy or republish them without permission.</p>
        <p>For custom work, you own the final agreed deliverables once you have paid in full. I keep ownership of earlier drafts, unused concepts and any general tools or code I bring to the project. Third-party items such as fonts stay under their own licences.</p>
      </>
    ),
  },
  {
    id: 'technical',
    title: 'Educational and technical content',
    body: (
      <p>Articles, study guides, calculators and simulations, including TorqueLab, are for learning. They do not replace the vehicle manufacturer’s service information or an inspection by a qualified technician. Check every figure against the manufacturer’s data before you work on a real vehicle.</p>
    ),
  },
  {
    id: 'liability',
    title: 'Limitation of liability',
    body: (
      <>
        <p>I provide services with reasonable skill and care. The website and its free content are provided as they are, and I do not promise they will always be available or free of errors.</p>
        <p>As far as the law allows, I am not liable for indirect losses such as lost profit, lost data or lost business, and my total liability for an order is limited to the amount you paid for it.</p>
        <p>Nothing in these terms limits liability that cannot be limited by law, or your rights as a consumer under Sri Lankan law, including the Consumer Affairs Authority Act, No. 9 of 2003.</p>
      </>
    ),
  },
  {
    id: 'links',
    title: 'Other websites',
    body: <p>This website links to others that I do not control. I am not responsible for their content or how they handle your data.</p>,
  },
  {
    id: 'law',
    title: 'Governing law and disputes',
    body: (
      <p>These terms are governed by the laws of {business.jurisdiction}. Please contact me first so we can try to settle any problem directly. If we cannot, the courts of {business.jurisdiction} have jurisdiction.</p>
    ),
  },
  {
    id: 'changes',
    title: 'Changes to these terms',
    body: <p>I may update these terms. The version on this page on the day you order is the one that applies to that order.</p>,
  },
];

export default function TermsPage() {
  return (
    <LegalPage
      title="Terms & Conditions"
      summary="The rules for using this website, and what you and I each agree to when you buy a service or a digital product."
      path="/terms-and-conditions"
      sections={sections}
    />
  );
}
