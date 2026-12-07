import {
  Activity,
  FolderKanban,
  Gauge,
  GraduationCap,
  LayoutDashboard,
  Settings,
  SlidersHorizontal,
  Stethoscope,
  Warehouse,
  type LucideIcon,
} from 'lucide-react';

export const TL_BASE = '/torquelab';

export type ModuleStatus = 'live' | 'planned';

export interface NavModule {
  id: string;
  label: string;
  /** Two/three-letter channel code shown in the sidebar */
  code: string;
  href: string;
  icon: LucideIcon;
  status: ModuleStatus;
  summary: string;
  /** Milestone in which the module is scheduled to go live */
  milestone?: number;
  planned?: string[];
}

export const NAV_MODULES: NavModule[] = [
  {
    id: 'dashboard', label: 'Dashboard', code: '01', href: TL_BASE, icon: LayoutDashboard, status: 'live',
    summary: 'Overview of your workspace, engine and mode.',
  },
  {
    id: 'garage', label: 'Virtual Garage', code: '02', href: `${TL_BASE}/garage`, icon: Warehouse, status: 'live',
    summary: 'Select and configure virtual engines.',
  },
  {
    id: 'calibration', label: 'ECU Calibration', code: '03', href: `${TL_BASE}/calibration`, icon: SlidersHorizontal, status: 'live', milestone: 3,
    summary: 'Edit fuel, timing, boost, rail-pressure and limiter maps.',
    planned: [
      'Injection quantity, injection timing, boost target and rail pressure maps',
      'Torque and smoke limiters',
      'RPM × load tables with modified-cell highlighting',
      '3D surface view of each map',
      'Undo / redo and restore-to-stock',
    ],
  },
  {
    id: 'simulator', label: 'Engine Simulator', code: '04', href: `${TL_BASE}/simulator`, icon: Gauge, status: 'live',
    summary: 'Run the virtual engine and watch it respond to calibration.',
    planned: [
      'Start, stop and throttle control',
      'RPM, torque, power, boost, fuel flow, EGT, coolant and AFR readouts',
      'Air-mass, smoke and thermal-stress constraints',
      'All outputs labelled as simulated estimates',
    ],
  },
  {
    id: 'dyno', label: 'Virtual Dyno', code: '05', href: `${TL_BASE}/dyno`, icon: Activity, status: 'live', milestone: 4,
    summary: 'Step and inertia-ramp dyno tests: raw, corrected and wheel power, stock vs modified.',
    planned: ['Power & torque vs RPM', 'Stock vs modified overlay', 'Performance summary'],
  },
  {
    id: 'diagnostics', label: 'Diagnostics', code: '06', href: `${TL_BASE}/diagnostics`, icon: Stethoscope, status: 'planned', milestone: 5,
    summary: 'Simulated fault codes, live sensors and actuator status.',
    planned: ['Virtual DTCs', 'Sensor monitoring', 'Actuator status', 'ECU operating information'],
  },
  {
    id: 'learning', label: 'Learning Centre', code: '07', href: `${TL_BASE}/learning`, icon: GraduationCap, status: 'planned', milestone: 5,
    summary: 'Guided lessons on ECUs, diesel systems and calibration.',
    planned: [
      'ECU architecture',
      'EFI fundamentals',
      'Common-rail diesel systems',
      'Turbocharger operation',
      'Fuel injection & ignition timing',
      'ECU calibration fundamentals',
    ],
  },
  {
    id: 'projects', label: 'My Projects', code: '08', href: `${TL_BASE}/projects`, icon: FolderKanban, status: 'planned', milestone: 6,
    summary: 'Saved calibrations and version history.',
    planned: ['Save and reopen calibration projects', 'Calibration version management', 'Sign-in and cloud storage via Supabase'],
  },
  {
    id: 'settings', label: 'Settings', code: '09', href: `${TL_BASE}/settings`, icon: Settings, status: 'live',
    summary: 'Operating mode and local workspace data.',
  },
];

export function getModule(id: string): NavModule {
  const m = NAV_MODULES.find((n) => n.id === id);
  if (!m) throw new Error(`Unknown TorqueLab module: ${id}`);
  return m;
}

export function moduleForPath(pathname: string): NavModule {
  const match = [...NAV_MODULES]
    .filter((m) => m.href !== TL_BASE)
    .find((m) => pathname === m.href || pathname.startsWith(`${m.href}/`));
  return match ?? NAV_MODULES[0];
}

/** Dyno page with a calibration preselected (`null` = the engine's stock calibration). */
export function dynoHref(calibrationId: string | null): string {
  return `${TL_BASE}/dyno?calibration=${encodeURIComponent(calibrationId ?? 'stock')}`;
}
