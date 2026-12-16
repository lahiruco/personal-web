import { Metadata } from 'next';
import Link from 'next/link';
import { services } from '@/data/services';
import { products } from '@/data/products';
import { formatPrice } from '@/lib/price';
import PaymentBadges from '@/components/ui/PaymentBadges';

export const metadata: Metadata = {
  title: 'Services & Pricing',
  description:
    'Automotive diagnostics, UI/UX design, embedded systems and brand identity by Lahiru Kumarasinghe, priced in Sri Lankan rupees.',
  alternates: { canonical: '/services' },
};

const STEPS = [
  { title: 'Ask for a quote', line: 'Tell me what you need. I reply within 24 hours.' },
  { title: 'Agree the price', line: 'You get a written quote in LKR with the work included, the timeline and the number of revisions.' },
  { title: 'Pay and start', line: 'Work starts once your payment is confirmed. Nothing is charged before you accept the quote.' },
];

export default function ServicesPage() {
  return (
    <>
      <header className="container page-head">
        <h1>Services and pricing</h1>
        <p className="lead">Starting prices in Sri Lankan rupees (LKR). You get the exact amount in a written quote before you pay.</p>
      </header>

      <section className="sec--top" aria-labelledby="services-heading">
        <div className="container stack-xl">
          <h2 id="services-heading">Services</h2>
          <ul className="rows">
            {services.map((s) => (
              <li key={s.id} id={s.id} className="row service">
                <h3 className="service__title">{s.title}</h3>
                <div className="service__body">
                  <p>{s.description}</p>
                  <p className="meta">
                    Starting price covers {new Intl.ListFormat('en-GB', { type: 'conjunction' }).format(s.includes)}.
                    {s.extra && ` ${s.extra}`}
                  </p>
                </div>
                <div className="service__buy">
                  <p className="service__price num">
                    {s.priceLkr === null ? 'Quoted in LKR' : `From ${formatPrice(s.priceLkr, 'LKR')}`}
                    {s.priceUsd !== undefined && <span className="meta"> or {formatPrice(s.priceUsd, 'USD')}</span>}
                  </p>
                  <Link href={`/contact?service=${s.id}`} className="btn btn--line" aria-label={`Request a quote for ${s.title}`}>
                    Request a quote
                  </Link>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="sec" aria-labelledby="digital-heading">
        <div className="container stack-xl">
          <h2 id="digital-heading">Digital products</h2>
          <ul className="rows">
            {products.map((p) => (
              <li key={p.id} className="row service">
                <h3 className="service__title">{p.title}</h3>
                <p className="service__body">{p.description}</p>
                <div className="service__buy">
                  <p className="service__price num">{p.price === 0 ? 'Free' : formatPrice(p.price, p.currency)}</p>
                  <Link href="/products" className="btn btn--line" aria-label={`View ${p.title}`}>View product</Link>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="sec band" aria-labelledby="how-heading">
        <div className="container stack-xl">
          <h2 id="how-heading">How ordering works</h2>
          <ol className="three">
            {STEPS.map((s) => (
              <li key={s.title}><h3>{s.title}</h3><p>{s.line}</p></li>
            ))}
          </ol>
          <PaymentBadges />
          <p className="meta">
            Before you order, read the <Link href="/terms-and-conditions" className="link">Terms &amp; Conditions</Link>,{' '}
            <Link href="/refund-policy" className="link">Refund Policy</Link> and{' '}
            <Link href="/delivery-policy" className="link">Delivery Policy</Link>.
          </p>
        </div>
      </section>
    </>
  );
}
