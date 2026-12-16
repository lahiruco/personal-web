import { Metadata } from 'next';
import ContactForm from '@/components/contact/ContactForm';
import SocialLinks from '@/components/layout/SocialLinks';
import { business } from '@/data/business';

export const metadata: Metadata = {
  title: 'Contact',
  description:
    'Get in touch with Lahiru Kumarasinghe for automotive diagnostic inquiries, UI/UX design projects, or hardware collaborations.',
};

export default function ContactPage() {
  return (
    <>
      <header className="container page-head">
        <h1>Let&rsquo;s work together</h1>
        <p className="lead">
          Have a project in mind, need custom UI/UX design, or want to discuss vehicle telemetry systems? Send me a message below, call, or reach out directly via WhatsApp.
        </p>
      </header>

      <section className="sec--top page-end" aria-label="Contact">
        <div className="container contact">
          <div className="contact__form">
            <h2>Send a message</h2>
            <ContactForm />
          </div>

          <div className="contact__side">
            <div>
              <a href={business.phoneHref} className="channel">
                <span className="meta">Phone</span>
                <span className="channel__value num">{business.phone}</span>
                <span className="meta">From outside Sri Lanka: +94 78 658 4504.</span>
              </a>
              <a href={business.whatsappHref} target="_blank" rel="noopener noreferrer" className="channel">
                <span className="meta">WhatsApp direct</span>
                <span className="channel__value num">+94 78 658 4504</span>
                <span className="meta">Fastest response for urgent inquiries or quick chat.</span>
              </a>
              <a href={`mailto:${business.email}`} className="channel">
                <span className="meta">Email</span>
                <span className="channel__value">{business.email}</span>
                <span className="meta">For detailed project briefs and client estimates.</span>
              </a>
              <address className="channel">
                <span className="meta">Address</span>
                <span className="channel__value channel__value--plain">{business.address}</span>
              </address>
            </div>

            <dl className="stack-md">
              <div>
                <dt className="meta">Business name</dt>
                <dd>{business.name}</dd>
              </div>
              <div>
                <dt className="meta">Time zone</dt>
                <dd className="num">GMT+5:30</dd>
              </div>
              <div>
                <dt className="meta">Typical response time</dt>
                <dd className="num">24 hours</dd>
              </div>
              <div>
                <dt className="meta">Connect on social</dt>
                <dd><SocialLinks size="md" /></dd>
              </div>
            </dl>
          </div>
        </div>
      </section>
    </>
  );
}
