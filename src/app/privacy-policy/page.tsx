import { Metadata } from 'next';
import LegalPage, { LegalSection } from '@/components/legal/LegalPage';
import { business } from '@/data/business';

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description: 'What personal data Lahiru Kumarasinghe collects, why, who handles it, and how card details are kept off this website.',
  alternates: { canonical: '/privacy-policy' },
};

const sections: LegalSection[] = [
  {
    id: 'who',
    title: 'Who is responsible',
    body: (
      <p>
        {business.name}, based in {business.address}, runs {business.domain} and decides how your personal data is used. “I”, “me” and “my” in this policy mean {business.name}.
      </p>
    ),
  },
  {
    id: 'data',
    title: 'What I collect',
    body: (
      <>
        <ul>
          <li><strong>When you contact me:</strong> your name, email address, phone number if you give it, and your message.</li>
          <li><strong>When you buy:</strong> your name, email address, phone number, billing address, what you bought, the amount, and the payment reference and status.</li>
          <li><strong>When you book a service:</strong> the details needed to do the work, such as a project brief or your vehicle’s make, model and fault.</li>
          <li><strong>When you join the newsletter:</strong> your email address.</li>
          <li><strong>When you sign in to TorqueLab:</strong> your email address and the projects you save to your account.</li>
          <li><strong>When you visit:</strong> basic technical records kept by the hosting provider, such as IP address, browser type and the pages requested. I also use Vercel Web Analytics to count visits. It records the page, the site you came from, your approximate location, and your browser and device type, and I see only totals.</li>
        </ul>
        <p>The contact form does not store anything on this website. It opens WhatsApp with your message filled in, and you choose whether to send it.</p>
      </>
    ),
  },
  {
    id: 'cards',
    title: 'Card and payment details',
    body: (
      <>
        <p>Online card payments are processed by a third-party payment gateway on its own secure page. You enter your card number, expiry date and security code there, not on this website.</p>
        <p><strong>I never see, receive or store your card details.</strong> The gateway only tells me whether the payment succeeded, the amount, a reference number and the billing details you entered. The gateway’s own privacy policy covers the data it handles.</p>
      </>
    ),
  },
  {
    id: 'use',
    title: 'How I use your data',
    body: (
      <>
        <ul>
          <li>To reply to you and prepare quotes.</li>
          <li>To take payment, deliver what you bought and give support.</li>
          <li>To handle cancellations, refunds and disputes.</li>
          <li>To keep the records that tax and accounting law requires.</li>
          <li>To keep the website secure and prevent fraud.</li>
          <li>To send the newsletter, only if you asked for it.</li>
        </ul>
        <p>I do not sell or rent your personal data, and I do not use it for advertising.</p>
      </>
    ),
  },
  {
    id: 'sharing',
    title: 'Who else handles it',
    body: (
      <>
        <p>I share only what each provider needs to do its job:</p>
        <ul>
          <li>the payment gateway and banks, to process payments and refunds;</li>
          <li>Vercel, which hosts this website and counts visits;</li>
          <li>Supabase, which stores TorqueLab accounts and saved projects;</li>
          <li>WhatsApp and email providers, when you message me through them;</li>
          <li>Notion, when you open a digital product hosted there;</li>
          <li>authorities, when the law requires it.</li>
        </ul>
        <p>Some of these providers keep data on servers outside Sri Lanka.</p>
      </>
    ),
  },
  {
    id: 'storage',
    title: 'Cookies and browser storage',
    body: (
      <p>This website has no advertising or analytics cookies. The visit counter, Vercel Web Analytics, works without cookies. TorqueLab saves your work and sign-in in your own browser’s storage so it is there when you return. You can clear it in your browser settings at any time. The payment gateway may set its own cookies on its payment page.</p>
    ),
  },
  {
    id: 'security',
    title: 'Security and how long I keep it',
    body: (
      <>
        <p>All traffic to this website is encrypted with SSL/TLS (HTTPS), and access to customer records is limited to me and the providers listed above. No system is completely secure. If a breach puts your data at risk, I will tell you and take the steps the law requires.</p>
        <p>I keep messages for as long as needed to deal with your enquiry, order records for as long as tax and accounting law requires, and newsletter addresses until you unsubscribe.</p>
      </>
    ),
  },
  {
    id: 'rights',
    title: 'Your rights',
    body: (
      <>
        <p>You can ask me to show you the data I hold about you, correct it, delete it, or stop using it. You can also withdraw consent at any time, including for the newsletter. I handle these requests in line with Sri Lanka’s Personal Data Protection Act, No. 9 of 2022. Some records, such as invoices, may have to be kept by law.</p>
        <p>This website is not aimed at children under 18, and they should use it to buy something only with a parent or guardian.</p>
      </>
    ),
  },
  {
    id: 'changes',
    title: 'Changes to this policy',
    body: <p>If this policy changes, the new version appears on this page with a new date at the top.</p>,
  },
];

export default function PrivacyPolicyPage() {
  return (
    <LegalPage
      title="Privacy Policy"
      summary="I collect only what I need to answer you, take payment and deliver your order. Card details go straight to the payment gateway and are never stored here."
      path="/privacy-policy"
      sections={sections}
    />
  );
}
