interface SkillCategory {
  title: string;
  skills: string[];
  description: string;
}

const skillCategories: SkillCategory[] = [
  {
    title: 'Automotive Diagnostics',
    skills: ['OBD-II Scanning', 'Engine Tuning', 'CAN Bus Protocol', 'Sensor Analysis', 'Vehicle Electricals'],
    description: 'Advanced diagnostic troubleshooting and electrical system repairs for modern automobiles.',
  },
  {
    title: 'UI/UX Design',
    skills: ['Figma', 'Wireframing', 'Prototyping', 'Design Systems', 'User Research'],
    description: 'Crafting clean, accessible, and intuitive interfaces for web applications and mobile dashboards.',
  },
  {
    title: 'Embedded Systems',
    skills: ['ESP32 / ESP8266', 'C++', 'Arduino Framework', 'WebSockets', 'Telemetry Display'],
    description: 'Programming hardware microcontrollers to connect sensors with real-time web displays.',
  },
  {
    title: 'Brand Identity',
    skills: ['Logo Design', 'Typography', 'Color Systems', 'Brand Guidelines', 'Social Assets'],
    description: 'Developing complete, cohesive visual brand identities for automotive & tech ventures.',
  },
];

export default function SkillsGrid() {
  return (
    <section className="sec" aria-labelledby="skills-heading">
      <div className="container grid12">
        <h2 id="skills-heading" className="span-all">Skills and technical expertise</h2>
        <ul className="rows span-all">
          {skillCategories.map((cat) => (
            <li key={cat.title} className="row row--wide">
              <h3 className="row__title">{cat.title}</h3>
              <div className="row__body">
                <p>{cat.description}</p>
                <p className="tags">{cat.skills.join(', ')}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
