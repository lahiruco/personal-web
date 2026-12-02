'use client';

import { useRef } from 'react';
import Link from 'next/link';
import { motion, useMotionValue, useSpring, useTransform, useReducedMotion } from 'framer-motion';
import { ArrowRight, MessageCircle, Zap } from 'lucide-react';
import ParticleField from '@/components/home/hero/ParticleField';
import TypingRoles from '@/components/home/hero/TypingRoles';
import RevGauge from '@/components/home/hero/RevGauge';

const FIRST_NAME = 'Lahiru';
const LAST_NAME = 'Kumarasinghe';
const ROLES = ['an Automotive Technician', 'a UI/UX Designer', 'a Creator', 'an Entrepreneur'];

const fadeUp = {
  hidden: { opacity: 0, y: 16 },
  show: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: 0.2 + i * 0.1, duration: 0.5 },
  }),
};

export default function Hero() {
  const sectionRef = useRef<HTMLElement>(null);
  const reduceMotion = useReducedMotion();

  // Cursor position inside the hero, from -0.5 to 0.5 on each axis
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const smoothX = useSpring(mx, { stiffness: 120, damping: 20 });
  const smoothY = useSpring(my, { stiffness: 120, damping: 20 });

  // 3D tilt for the name, opposite drift for the gauge (parallax)
  const rotateX = useTransform(smoothY, [-0.5, 0.5], [10, -10]);
  const rotateY = useTransform(smoothX, [-0.5, 0.5], [-12, 12]);
  const gaugeX = useTransform(smoothX, [-0.5, 0.5], [-10, 10]);
  const gaugeY = useTransform(smoothY, [-0.5, 0.5], [-10, 10]);

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    const el = sectionRef.current;
    if (!el || e.pointerType === 'touch') return;
    const rect = el.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    // Spotlight follows the cursor through CSS variables
    el.style.setProperty('--spot-x', `${x}px`);
    el.style.setProperty('--spot-y', `${y}px`);
    if (!reduceMotion) {
      mx.set(x / rect.width - 0.5);
      my.set(y / rect.height - 0.5);
    }
  };

  const handlePointerLeave = () => {
    mx.set(0);
    my.set(0);
  };

  return (
    <section
      ref={sectionRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="group/hero relative min-h-[88vh] flex items-center overflow-hidden"
      style={{ '--spot-x': '50%', '--spot-y': '40%' } as React.CSSProperties}
    >
      {/* Background: particle network + cursor spotlight + soft blobs */}
      <div aria-hidden className="absolute inset-0 -z-10 overflow-hidden pointer-events-none">
        <ParticleField />
        <div
          className="absolute inset-0 opacity-0 group-hover/hero:opacity-100 transition-opacity duration-500"
          style={{
            background:
              'radial-gradient(420px circle at var(--spot-x) var(--spot-y), rgba(96,165,250,0.18), transparent 70%)',
          }}
        />
        <div className="absolute -top-40 -left-40 w-[600px] h-[600px] rounded-full bg-blue-500/10 dark:bg-blue-500/5 blur-3xl" />
        <div className="absolute -bottom-40 -right-40 w-[500px] h-[500px] rounded-full bg-sky-400/10 dark:bg-sky-400/5 blur-3xl" />
      </div>

      <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-20 grid grid-cols-1 lg:grid-cols-[1.25fr_1fr] gap-12 lg:gap-8 items-center">
        {/* Left: text */}
        <div className="text-center lg:text-left">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4 }}
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-brand-green/30 bg-brand-green/8 dark:bg-brand-green/12 text-brand-green text-xs font-semibold mb-8"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-brand-green animate-pulse-slow" />
            Available for freelance projects
          </motion.div>

          {/* Name with 3D tilt */}
          <div style={{ perspective: 900 }}>
            <motion.h1
              style={reduceMotion ? undefined : { rotateX, rotateY, transformStyle: 'preserve-3d' }}
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ type: 'spring', stiffness: 200, damping: 20 }}
              className="text-5xl sm:text-7xl lg:text-[5.25rem] font-extrabold tracking-tight text-ink-DEFAULT dark:text-ink-dark leading-[0.95] mb-6"
            >
              <span className="block" style={{ transform: 'translateZ(40px)' }}>
                {FIRST_NAME}{' '}
              </span>
              <span
                className="block bg-gradient-to-r from-blue-600 to-sky-400 bg-clip-text text-transparent"
                style={{ transform: 'translateZ(20px)' }}
              >
                {LAST_NAME}
              </span>
            </motion.h1>
          </div>

          <motion.div custom={0} variants={fadeUp} initial="hidden" animate="show" className="mb-6">
            <TypingRoles roles={ROLES} />
          </motion.div>

          <motion.p
            custom={1}
            variants={fadeUp}
            initial="hidden"
            animate="show"
            className="max-w-xl mx-auto lg:mx-0 text-base sm:text-lg text-ink-muted dark:text-ink-muted-dark leading-relaxed mb-10"
          >
            I blend <strong className="text-ink-DEFAULT dark:text-ink-dark font-semibold">hands-on automotive expertise</strong> with
            digital product thinking — designing interfaces, building embedded systems, and crafting the brand of the modern vehicle technician.
          </motion.p>

          <motion.div
            custom={2}
            variants={fadeUp}
            initial="hidden"
            animate="show"
            className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3"
          >
            <Link href="/projects" id="hero-cta-projects" className="btn-primary group">
              View Projects
              <ArrowRight size={16} className="transition-transform group-hover:translate-x-0.5" />
            </Link>
            <Link href="/contact" id="hero-cta-contact" className="btn-secondary">
              <MessageCircle size={16} />
              Contact Me
            </Link>
          </motion.div>

          <motion.div
            custom={3}
            variants={fadeUp}
            initial="hidden"
            animate="show"
            className="mt-12 flex flex-wrap items-center justify-center lg:justify-start gap-x-6 gap-y-2 text-xs text-ink-muted dark:text-ink-muted-dark"
          >
            {['3+ Years Automotive', 'ESP32 & Embedded', 'UI/UX Figma'].map((label) => (
              <span key={label} className="flex items-center gap-1.5">
                <span className="text-blue-600 dark:text-blue-400">
                  <Zap size={12} />
                </span>
                {label}
              </span>
            ))}
          </motion.div>
        </div>

        {/* Right: interactive rev gauge with parallax */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.3, duration: 0.6 }}
          style={reduceMotion ? undefined : { x: gaugeX, y: gaugeY }}
          className="flex justify-center"
        >
          <RevGauge />
        </motion.div>
      </div>
    </section>
  );
}
