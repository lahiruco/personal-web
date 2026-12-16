import Link from 'next/link';
import { business, policyLinks, POLICIES_UPDATED } from '@/data/business';

export interface LegalSection {
  id: string;
  title: string;
  body: React.ReactNode;
}

interface LegalPageProps {
  title: string;
  /** One or two plain sentences: the policy in short. */
  summary: string;
  /** This page's own path, left out of the links to the other policies. */
  path: string;
  sections: LegalSection[];
}

/** The shared frame for every policy: a short summary, a contents list, the text, and who to contact. */
export default function LegalPage({ title, summary, path, sections }: LegalPageProps) {
  return (
    <>
      <header className="container page-head">
        <h1>{title}</h1>
        <p className="lead measure">{summary}</p>
        <p className="meta">
          Last updated <time dateTime={POLICIES_UPDATED.iso}>{POLICIES_UPDATED.label}</time>
        </p>
      </header>

      <div className="container grid12 sec--top page-end">
        <nav className="cols-1-4 legal__toc" aria-label="On this page">
          <p className="footer__label">On this page</p>
          <ol>
            {sections.map((s) => (
              <li key={s.id}><a href={`#${s.id}`}>{s.title}</a></li>
            ))}
            <li><a href="#contact">Contact</a></li>
          </ol>
        </nav>

        <article className="cols-5-12 article-body legal__body">
          {sections.map((s) => (
            <section key={s.id} id={s.id} aria-labelledby={`${s.id}-heading`}>
              <h2 id={`${s.id}-heading`}>{s.title}</h2>
              {s.body}
            </section>
          ))}

          <section id="contact" aria-labelledby="contact-heading">
            <h2 id="contact-heading">Contact</h2>
            <p>Questions about this policy, or a request under it, go to:</p>
            <address>
              {business.name}<br />
              {business.address}<br />
              Phone and WhatsApp: <a href={business.phoneHref}>{business.phone}</a><br />
              Email: <a href={`mailto:${business.email}`}>{business.email}</a>
            </address>
            <p>
              See also:{' '}
              {policyLinks.filter((l) => l.href !== path).map((l, i, all) => (
                <span key={l.href}>
                  <Link href={l.href}>{l.label}</Link>
                  {i < all.length - 2 ? ', ' : i === all.length - 2 ? ' and ' : '.'}
                </span>
              ))}
            </p>
          </section>
        </article>
      </div>
    </>
  );
}
