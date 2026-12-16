import Link from 'next/link';

/** What I do: the four trades as a ruled list, the head beside it. */
const TRADES = [
  {
    title: 'Automotive diagnostics',
    line: 'Advanced diagnostic troubleshooting and electrical system repairs for modern automobiles.',
    meta: '3+ years automotive',
  },
  {
    title: 'UI/UX design',
    line: 'Clean, accessible and intuitive interfaces for web applications and mobile dashboards.',
    meta: 'Figma',
  },
  {
    title: 'Embedded systems',
    line: 'Programming microcontrollers to connect sensors with real-time web displays.',
    meta: 'ESP32 and C++',
  },
  {
    title: 'Brand identity',
    line: 'Complete, cohesive visual identities for automotive and tech ventures.',
    meta: 'Logo, type, colour',
  },
];

export default function Trades() {
  return (
    <section className="sec" aria-labelledby="trades-heading">
      <div className="container grid12">
        <div className="head cols-1-4">
          <h2 id="trades-heading">Machines and the software around them</h2>
          <p>
            Hands-on automotive expertise with digital product thinking.{' '}
            <Link href="/services" className="link">Services and pricing</Link>
          </p>
        </div>
        <ul className="rows cols-5-12">
          {TRADES.map((t) => (
            <li key={t.title} className="row">
              <h3 className="row__title">{t.title}</h3>
              <p className="row__body">{t.line}</p>
              <p className="row__meta meta">{t.meta}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
