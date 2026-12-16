import Link from 'next/link';
import { business } from '@/data/business';

/** Who runs the business, what it sells and where to find it. */
export default function BusinessDetails() {
  return (
    <section className="sec" aria-labelledby="business-heading">
      <div className="container grid12">
        <div className="head cols-1-4">
          <h2 id="business-heading">The business</h2>
          <p>
            I trade under my own name.{' '}
            <Link href="/services" className="link">See services and pricing</Link>
          </p>
        </div>
        <dl className="rows cols-5-12 details">
          <div className="row"><dt className="row__title">Business name</dt><dd className="row__body">{business.name}</dd></div>
          <div className="row"><dt className="row__title">What I offer</dt><dd className="row__body">Automotive diagnostics, UI/UX design, embedded systems, brand identity, and digital study guides for automotive technicians.</dd></div>
          <div className="row"><dt className="row__title">Address</dt><dd className="row__body">{business.address}</dd></div>
          <div className="row"><dt className="row__title">Phone</dt><dd className="row__body"><a href={business.phoneHref} className="link num">{business.phone}</a></dd></div>
          <div className="row"><dt className="row__title">Email</dt><dd className="row__body"><a href={`mailto:${business.email}`} className="link">{business.email}</a></dd></div>
        </dl>
      </div>
    </section>
  );
}
