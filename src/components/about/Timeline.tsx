import { TimelineItem } from '@/types';

const journey: TimelineItem[] = [
  {
    year: '2026',
    title: 'Launching Digital Products & HabitNode',
    description: 'Developed HabitNode and automotive Figma UI kits, establishing an online digital creator presence.',
    type: 'project',
  },
  {
    year: '2025',
    title: 'ESP32 Automotive Telemetry Integration',
    description: 'Designed and prototyped real-time ESP32 HUD displays communicating with React web clients.',
    type: 'milestone',
  },
  {
    year: '2024',
    title: 'Freelance UI/UX & Brand Design',
    description: 'Started freelancing as a brand identity and UI/UX designer for automotive and tech startups.',
    type: 'work',
  },
  {
    year: '2023',
    title: 'Automotive Studies at CGTTI',
    description: 'Enrolled in Ceylon German Technical Training Institute for specialized hands-on vehicle engineering.',
    type: 'education',
  },
];

export default function Timeline() {
  return (
    <section className="sec band" aria-labelledby="journey-heading">
      <div className="container grid12">
        <h2 id="journey-heading" className="cols-1-4">My journey</h2>
        <ol className="rows years cols-5-12">
          {journey.map((item) => (
            <li key={item.year + item.title} className="row">
              <div className="row__title">
                <span className="year">{item.year}</span>
              </div>
              <div className="row__body">
                <h3>{item.title}</h3>
                <p>{item.description}</p>
              </div>
              <p className="row__meta meta">{item.type}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
