import { Metadata } from 'next';
import { projects } from '@/data/projects';
import ProjectCard from '@/components/projects/ProjectCard';

export const metadata: Metadata = {
  title: 'Projects',
  description:
    'Explore projects built by Lahiru Kumarasinghe — HabitNode, Smart Calendar, an automotive dashboard UI concept, and brand identity work.',
};

export default function ProjectsPage() {
  return (
    <>
      <header className="container page-head">
        <h1>Featured work and side projects</h1>
        <p className="lead">
          A collection of software tools, automotive dashboard concepts, and brand identity projects built with focus on utility and craft.
        </p>
      </header>

      <section className="sec--top page-end" aria-label="All projects">
        <div className="container rows">
          {projects.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>
      </section>
    </>
  );
}
