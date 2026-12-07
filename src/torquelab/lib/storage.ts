/**
 * Local persistence for the TorqueLab workspace. Wrapped so it can later be
 * swapped for Supabase-backed storage without touching components.
 */
const KEY = 'torquelab:workspace:v1';

export function loadWorkspace<T>(): T | null {
  try {
    const raw = window.localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

export function saveWorkspace<T>(data: T): void {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(data));
  } catch {
    /* storage unavailable (private mode, quota) — run in-memory */
  }
}

export function clearWorkspace(): void {
  try {
    window.localStorage.removeItem(KEY);
  } catch {
    /* ignore */
  }
}
