import { Project } from '@/types';

export const projects: Project[] = [
  {
    id: 'habitnode',
    title: 'HabitNode',
    description:
      'A minimalist habit tracker designed to build consistency with streaks, analytics, and gentle daily reminders. Built with a focus on distraction-free UX.',
    techStack: ['Next.js', 'TypeScript', 'Tailwind CSS', 'Supabase'],
    githubUrl: '',
    liveUrl: '',
    imageUrl: '',
    featured: true,
    status: 'wip',
    year: 2026,
  },
  {
    id: 'obdcam',
    title: 'OBDcam',
    description:
      'A dashcam app that reads live data from a Bluetooth OBD-II adapter and lays it over the camera view: speed, RPM, gear, coolant temperature and battery voltage. It records 1080p video with the data overlay and saves it to Photos.',
    techStack: ['Swift', 'SwiftUI', 'AVFoundation', 'CoreBluetooth', 'OBD-II'],
    githubUrl: '',
    liveUrl: '/obdcam',
    imageUrl: '',
    featured: true,
    status: 'wip',
    statusNote: 'iOS done, Android pending',
    year: 2026,
  },
  {
    id: 'torquelab',
    title: 'TorqueLab',
    description:
      'An engine calibration and learning workspace on this site, with fuel and ignition maps, a dyno, diagnostics and interactive lessons such as clutch theory.',
    techStack: ['Next.js', 'TypeScript', 'Supabase'],
    githubUrl: '',
    liveUrl: '/torquelab',
    imageUrl: '',
    featured: true,
    status: 'live',
    year: 2026,
  },
  {
    id: 'automotive-dashboard',
    title: 'Automotive Dashboard UI',
    description:
      'A real-time vehicle telemetry dashboard concept designed in Figma and prototyped in React. Displays RPM, temperature, fuel level, and diagnostics.',
    techStack: ['Figma', 'React', 'Chart.js', 'ESP32'],
    githubUrl: '',
    liveUrl: '',
    imageUrl: '',
    featured: false,
    status: 'concept',
    year: 2025,
  },
  {
    id: 'lahiru-auto-brand',
    title: 'lahiru.auto Brand Identity',
    description:
      'Complete brand identity system for my automotive services venture — logo, color system, typography guide, and marketing templates.',
    techStack: ['Figma', 'Adobe Illustrator'],
    githubUrl: '',
    liveUrl: '',
    imageUrl: '',
    featured: false,
    status: 'live',
    year: 2025,
  },
];
