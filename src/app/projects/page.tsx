import { Metadata } from 'next';
import { projects } from '@/data/projects';
import ProjectCard from '@/components/projects/ProjectCard';

export const metadata: Metadata = {
  title: 'Projects',
  description:
    'Explore projects built by Lahiru Kumarasinghe — OBDcam, TorqueLab, HabitNode, an automotive dashboard UI concept and the lahiru.auto brand identity.',
};

export default function ProjectsPage() {
  return (
    <>
      <header className="container page-head">
        <h1>Featured work and side projects</h1>
        <p className="lead">
          Apps for drivers and technicians, software tools, automotive dashboard concepts and brand identity projects, built with a focus on utility and craft.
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
