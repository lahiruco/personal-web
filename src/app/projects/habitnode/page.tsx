import { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, Github, ExternalLink, Flame, BarChart3, Bell, Sparkles } from 'lucide-react';
import { projects } from '@/data/projects';
import Badge from '@/components/ui/Badge';

const project = projects.find((p) => p.id === 'habitnode');

export const metadata: Metadata = {
  title: 'HabitNode',
  description:
    project?.description ??
    'HabitNode — a minimalist, distraction-free habit tracker built with Next.js, TypeScript, and Supabase.',
};

const features = [
  {
    icon: Flame,
    title: 'Streaks',
    description: 'Track daily consistency with clear streak counters that reward showing up.',
    color: 'text-brand-coral bg-brand-coral/10 border-brand-coral/20',
  },
  {
    icon: BarChart3,
    title: 'Analytics',
    description: 'See completion rates and trends over time to understand what sticks.',
    color: 'text-brand-green bg-brand-green/10 border-brand-green/20',
  },
  {
    icon: Bell,
    title: 'Gentle Reminders',
    description: 'Daily nudges that keep you on track without becoming noise.',
    color: 'text-amber-600 dark:text-amber-400 bg-brand-yellow/20 border-brand-yellow/30',
  },
  {
    icon: Sparkles,
    title: 'Distraction-Free UX',
    description: 'A calm, minimal interface focused on one thing: building the habit.',
    color: 'text-brand-pink bg-brand-pink/10 border-brand-pink/20',
  },
];

export default function HabitNodePage() {
  if (!project) notFound();

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-20">
      <Link
        href="/projects"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-muted dark:text-ink-muted-dark hover:text-ink-DEFAULT dark:hover:text-ink-dark transition-colors mb-8"
      >
        <ArrowLeft size={16} />
        All projects
      </Link>

      {/* Header */}
      <div className="mb-12 border-b border-surface-border dark:border-surface-border-dark pb-8">
        <div className="flex items-center gap-2 mb-2">
          <Badge variant={project.status === 'live' ? 'success' : 'warning'}>
            {project.status === 'live' ? 'Live' : 'In Progress'}
          </Badge>
          <span className="text-xs text-ink-muted dark:text-ink-muted-dark">{project.year}</span>
        </div>
        <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-ink-DEFAULT dark:text-ink-dark mb-4">
          {project.title}
        </h1>
        <p className="text-lg text-ink-muted dark:text-ink-muted-dark leading-relaxed mb-6">
          {project.description}
        </p>

        <div className="flex flex-wrap items-center gap-4">
          {project.githubUrl ? (
            <a
              href={project.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-muted dark:text-ink-muted-dark hover:text-ink-DEFAULT dark:hover:text-ink-dark transition-colors"
            >
              <Github size={16} />
              View code
            </a>
          ) : null}
          {project.liveUrl ? (
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-brand-coral hover:opacity-75 transition-opacity"
            >
              <ExternalLink size={16} />
              Live preview
            </a>
          ) : null}
        </div>
      </div>

      <div className="space-y-10">
        {/* Features */}
        <section className="gum-card p-6 md:p-8">
          <h2 className="text-2xl font-bold text-ink-DEFAULT dark:text-ink-dark mb-6">Features</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {features.map(({ icon: Icon, title, description, color }) => (
              <div
                key={title}
                className="p-4 rounded-btn border border-surface-border dark:border-surface-border-dark bg-surface-DEFAULT dark:bg-surface-dark"
              >
                <div className={`w-9 h-9 rounded-card border flex items-center justify-center mb-3 ${color}`}>
                  <Icon size={18} />
                </div>
                <p className="font-bold text-ink-DEFAULT dark:text-ink-dark text-sm mb-1">{title}</p>
                <p className="text-sm text-ink-muted dark:text-ink-muted-dark leading-relaxed">{description}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Tech stack */}
        <section className="gum-card p-6 md:p-8">
          <h2 className="text-2xl font-bold text-ink-DEFAULT dark:text-ink-dark mb-4">Tech Stack</h2>
          <div className="flex flex-wrap gap-2">
            {project.techStack.map((tech) => (
              <span
                key={tech}
                className="text-xs font-medium px-3 py-1 rounded-full bg-surface-DEFAULT dark:bg-surface-dark border border-surface-border dark:border-surface-border-dark text-ink-muted dark:text-ink-muted-dark"
              >
                {tech}
              </span>
            ))}
          </div>
        </section>

        {/* Why */}
        <section className="gum-card p-6 md:p-8">
          <h2 className="text-2xl font-bold text-ink-DEFAULT dark:text-ink-dark mb-4">Why I&apos;m Building It</h2>
          <p className="text-ink-muted dark:text-ink-muted-dark text-base leading-relaxed">
            Most habit trackers are cluttered with features that pull attention away from the habit
            itself. HabitNode strips things back to what matters — a quick daily check-in, a visible
            streak, and just enough insight to stay motivated.
          </p>
        </section>
      </div>
    </div>
  );
}
