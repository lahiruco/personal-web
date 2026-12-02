'use client';

import { useEffect, useState } from 'react';

interface TypingRolesProps {
  roles: string[];
}

/** Types each role, pauses, deletes it, then moves to the next. */
export default function TypingRoles({ roles }: TypingRolesProps) {
  const [index, setIndex] = useState(0);
  const [text, setText] = useState('');
  const [deleting, setDeleting] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);

  useEffect(() => {
    setReduceMotion(window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }, []);

  useEffect(() => {
    if (reduceMotion) return;
    const full = roles[index];
    let delay = deleting ? 40 : 85;

    if (!deleting && text === full) delay = 1600; // hold the finished word
    if (deleting && text === '') delay = 300;

    const timer = setTimeout(() => {
      if (!deleting && text === full) {
        setDeleting(true);
      } else if (deleting && text === '') {
        setDeleting(false);
        setIndex((i) => (i + 1) % roles.length);
      } else {
        setText(full.slice(0, text.length + (deleting ? -1 : 1)));
      }
    }, delay);

    return () => clearTimeout(timer);
  }, [text, deleting, index, roles, reduceMotion]);

  return (
    <p className="text-xl sm:text-2xl font-semibold text-ink-muted dark:text-ink-muted-dark h-8 sm:h-9">
      {/* Screen readers get the full list instead of the animation */}
      <span className="sr-only">{roles.join(', ')}</span>
      <span aria-hidden>
        I&apos;m{' '}
        {reduceMotion ? (
          <span className="text-blue-600 dark:text-blue-400">{roles.join(' · ')}</span>
        ) : (
          <>
            <span className="text-blue-600 dark:text-blue-400">{text}</span>
            <span className="inline-block w-[2px] h-[1em] -mb-[0.15em] ml-0.5 bg-blue-600 animate-pulse" />
          </>
        )}
      </span>
    </p>
  );
}
