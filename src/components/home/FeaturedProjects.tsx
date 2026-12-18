import Link from 'next/link';
import { Project } from '@/types';
import { statusLabel } from '@/components/projects/ProjectCard';

interface FeaturedProjectsProps {
  projects: Project[];
}

/** The work as an index: year, name, what it is, where it stands. */
export default function FeaturedProjects({ projects }: FeaturedProjectsProps) {
  return (
    <section className="sec" aria-labelledby="work-heading">
      <div className="container grid12">
        <div className="head--split">
          <h2 id="work-heading">Projects on the bench</h2>
          <p>
            Apps for drivers and technicians, software tools and brand identity work.{' '}
            <Link href="/projects" className="link">All projects</Link>
          </p>
        </div>
        <ul className="rows span-all">
          {projects.map((project) => (
            <li key={project.id}>
              <Link href={`/projects#project-card-${project.id}`} className="index-link">
                <span className="i-year meta num">{project.year}</span>
                <h3 className="i-title">{project.title}</h3>
                <span className="i-body tags">{project.techStack.join(', ')}</span>
                <span className={`i-meta status-tag${project.status === 'live' ? ' status-tag--live' : ''}`}>
                  {project.statusNote ?? statusLabel[project.status].label}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
