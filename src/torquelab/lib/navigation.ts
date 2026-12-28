import {
  Activity,
  FolderKanban,
  Gauge,
  GraduationCap,
  LayoutDashboard,
  Radar,
  Settings,
  SlidersHorizontal,
  Stethoscope,
  Warehouse,
  type LucideIcon,
} from 'lucide-react';

export const TL_BASE = '/torquelab';

export interface NavModule {
  id: string;
  label: string;
  /** Two/three-letter channel code shown in the sidebar */
  code: string;
  href: string;
  icon: LucideIcon;
  summary: string;
}

export const NAV_MODULES: NavModule[] = [
  {
    id: 'dashboard', label: 'Dashboard', code: '01', href: TL_BASE, icon: LayoutDashboard,
    summary: 'Overview of your workspace, engine and mode.',
  },
  {
    id: 'garage', label: 'Virtual Garage', code: '02', href: `${TL_BASE}/garage`, icon: Warehouse,
    summary: 'Select and configure virtual engines.',
  },
  {
    id: 'calibration', label: 'ECU Calibration', code: '03', href: `${TL_BASE}/calibration`, icon: SlidersHorizontal,
    summary: 'Edit fuel, timing, boost, rail-pressure and limiter maps.',
  },
  {
    id: 'simulator', label: 'Engine Simulator', code: '04', href: `${TL_BASE}/simulator`, icon: Gauge,
    summary: 'Run the virtual engine and watch it respond to calibration.',
  },
  {
    id: 'dyno', label: 'Virtual Dyno', code: '05', href: `${TL_BASE}/dyno`, icon: Activity,
    summary: 'Step and inertia-ramp dyno tests: raw, corrected and wheel power, stock vs modified.',
  },
  {
    id: 'diagnostics', label: 'Diagnostics', code: '06', href: `${TL_BASE}/diagnostics`, icon: Stethoscope,
    summary: 'Simulated fault codes, live sensors and actuator status.',
  },
  {
    id: 'sensors', label: 'Sensor Lab', code: '07', href: `${TL_BASE}/sensors`, icon: Radar,
    summary: 'See how sensors and actuators work, test them and break them.',
  },
  {
    id: 'learning', label: 'Learning Centre', code: '08', href: `${TL_BASE}/learning`, icon: GraduationCap,
    summary: 'Guided lessons on ECUs, diesel systems and calibration.',
  },
  {
    id: 'projects', label: 'My Projects', code: '09', href: `${TL_BASE}/projects`, icon: FolderKanban,
    summary: 'Calibration projects with version history, comparison and optional account sync.',
  },
  {
    id: 'settings', label: 'Settings', code: '10', href: `${TL_BASE}/settings`, icon: Settings,
    summary: 'Account, operating mode and local workspace data.',
  },
];

export function getModule(id: string): NavModule {
  const m = NAV_MODULES.find((n) => n.id === id);
  if (!m) throw new Error(`Unknown TorqueLab module: ${id}`);
  return m;
}

/** The module a TorqueLab path belongs to, or null for an address that isn't one (the not-found screen). */
export function moduleForPath(pathname: string): NavModule | null {
  const path = pathname.replace(/\/+$/, '') || TL_BASE;
  if (path === TL_BASE) return NAV_MODULES[0];
  return NAV_MODULES.filter((m) => m.href !== TL_BASE).find((m) => path === m.href || path.startsWith(`${m.href}/`)) ?? null;
}

/** Dyno page with a calibration preselected (`null` = the engine's stock calibration). */
export function dynoHref(calibrationId: string | null): string {
  return `${TL_BASE}/dyno?calibration=${encodeURIComponent(calibrationId ?? 'stock')}`;
}
