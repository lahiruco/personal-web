import Link from 'next/link';
import { business } from '@/data/business';

/** The close: the plain way to reach me, for the work someone came to hire. */
export default function ContactClose() {
  return (
    <section className="sec--l" aria-labelledby="close-heading">
      <div className="container grid12">
        <div className="cols-1-10 stack-xl">
          <div className="head">
            <h2 id="close-heading">Let&rsquo;s work together</h2>
            <p className="lead">
              Available for freelance projects: UI/UX design, brand identity and vehicle telemetry systems.
            </p>
          </div>
          <a href={`mailto:${business.email}`} className="close__mail">
            {business.email}
          </a>
        </div>
        <dl className="facts span-all">
          <div>
            <dt>WhatsApp</dt>
            <dd><a href="https://wa.me/94786584504" target="_blank" rel="noopener noreferrer" className="link">+94 78 658 4504</a></dd>
          </div>
          <div>
            <dt>Based in</dt>
            <dd>Sri Lanka (GMT+5:30)</dd>
          </div>
          <div>
            <dt>Or write here</dt>
            <dd><Link href="/contact" className="link">Send a message</Link></dd>
          </div>
        </dl>
      </div>
    </section>
  );
}
