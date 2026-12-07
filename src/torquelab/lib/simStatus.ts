/**
 * Tiny shared store so the shell (top bar) can show live simulator status
 * without lifting the whole simulation into app-wide state.
 */
export interface SimStatus {
  active: boolean;
  running: boolean;
  rpm: number;
}

let status: SimStatus = { active: false, running: false, rpm: 0 };
const listeners = new Set<() => void>();

export const simStatusStore = {
  get: () => status,
  getServer: () => status,
  set(next: SimStatus) {
    if (next.active === status.active && next.running === status.running && Math.abs(next.rpm - status.rpm) < 10) return;
    status = next;
    listeners.forEach((l) => l());
  },
  subscribe(l: () => void) {
    listeners.add(l);
    return () => listeners.delete(l);
  },
};
