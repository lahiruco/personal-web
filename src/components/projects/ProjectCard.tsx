import { Github, ExternalLink } from 'lucide-react';
import { Project } from '@/types';

interface ProjectCardProps {
  project: Project;
}

export const statusLabel: Record<Project['status'], { label: string; variant: 'success' | 'warning' | 'outline' }> = {
  live:     { label: 'Live',        variant: 'success' },
  wip:      { label: 'In progress', variant: 'warning' },
  concept:  { label: 'Concept',     variant: 'outline' },
  archived: { label: 'Archived',    variant: 'outline' },
};

/** One project as a ruled row: year and name, what it is, its stack, its links. */
export default function ProjectCard({ project }: ProjectCardProps) {
  const status = statusLabel[project.status];

  return (
    <article className="row row--wide" id={`project-card-${project.id}`}>
      <div className="row__title stack-sm">
        <span className="meta num">{project.year}</span>
        <h3>{project.title}</h3>
      </div>
      <div className="row__body">
        <p>{project.description}</p>
        <p className="tags">{project.techStack.join(', ')}</p>
        {(project.githubUrl || project.liveUrl) && (
          <div className="inline-links">
            {project.githubUrl ? (
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`GitHub: ${project.title}`}
                className="link"
              >
                <Github size={14} aria-hidden />
                Code
              </a>
            ) : null}
            {project.liveUrl ? (
              <a
                href={project.liveUrl}
                {...(project.liveUrl.startsWith('/') ? {} : { target: '_blank', rel: 'noopener noreferrer' })}
                aria-label={`Live preview: ${project.title}`}
                className="link"
              >
                <ExternalLink size={14} aria-hidden />
                Live preview
              </a>
            ) : null}
          </div>
        )}
      </div>
      <p className={`row__meta status-tag${project.status === 'live' ? ' status-tag--live' : ''}`}>
        {project.statusNote ?? status.label}
      </p>
    </article>
  );
}
