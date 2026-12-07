import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Now',
  description:
    'A public journal of what Lahiru Kumarasinghe is currently learning, building, reading, and working on.',
};

const SNAPSHOTS = [
  'CGTTI Automotive Workshop Lab',
  'ESP32 Microcontroller Prototyping',
  'Figma UI/UX Component System',
  'OBD-II Diagnostic Testing',
  'HabitNode Code & Refactoring',
  'Sri Lanka Tech & Automotive Workshop',
];

const NOW = [
  { kind: 'Learning', title: 'Embedded Systems & CAN Bus Integration', line: 'Deepening C++ microcontroller programming on ESP32 to interface directly with vehicle sensors and OLED displays.' },
  { kind: 'Learning', title: 'Professional English Proficiency', line: 'Practicing technical documentation, video scriptwriting, and international communication skills.' },
  { kind: 'Current project', title: 'HabitNode', line: 'Developing a minimal, distraction-free habit tracking web app using Next.js 15, TypeScript, and Supabase.' },
  { kind: 'Current project', title: 'Workshop Training at CGTTI', line: 'Hands-on automotive diagnostics, engine overhaul procedures, and electronic testing modules at Ceylon German Technical Training Institute.' },
];

export default function NowPage() {
  return (
    <>
      <header className="container page-head">
        <h1>What I&rsquo;m doing now</h1>
        <p className="lead">
          Inspired by Derek Sivers&rsquo;{' '}
          <a href="https://nownownow.com" target="_blank" rel="noopener noreferrer" className="link">/now movement</a>,
          a public log of my focus right now, updated <time dateTime="2026-07">July 2026</time>.
        </p>
      </header>

      <section className="sec--top" aria-labelledby="learning-heading">
        <div className="container stack-xl">
          <h2 id="learning-heading">What I&rsquo;m learning and building</h2>
          <ul className="rows">
            {NOW.map((item) => (
              <li key={item.title} className="row row--wide">
                <h3 className="row__title">{item.title}</h3>
                <p className="row__body">{item.line}</p>
                <p className="row__meta meta">{item.kind}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="sec band" aria-label="Reading and lab notes">
        <div className="container halves">
          <div>
            <h2 id="books-heading">Books I&rsquo;m reading</h2>
            <ul className="rows">
              <li className="stack-sm now-item">
                <h3>The Design of Everyday Things</h3>
                <p>by Don Norman, on UI/UX design</p>
              </li>
              <li className="stack-sm now-item">
                <h3>Atomic Habits</h3>
                <p>by James Clear, on productivity</p>
              </li>
            </ul>
          </div>
          <div>
            <h2 id="notes-heading">Recent snapshots and lab notes</h2>
            <ol className="rows">
              {SNAPSHOTS.map((label) => (
                <li key={label} className="now-item now-item--short">{label}</li>
              ))}
            </ol>
          </div>
        </div>
      </section>
    </>
  );
}
