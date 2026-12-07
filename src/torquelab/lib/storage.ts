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

/** Read a separate stored record (e.g. learning progress), or null. */
export function loadRecord<T>(key: string): T | null {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

export function saveRecord<T>(key: string, data: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(data));
  } catch {
    /* storage unavailable — progress lasts for this visit only */
  }
}

export function clearRecord(key: string): void {
  try {
    window.localStorage.removeItem(key);
  } catch {
    /* ignore */
  }
}
