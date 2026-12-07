/**
 * After a deploy, a tab that was opened earlier can ask for script chunks that
 * no longer exist. Reloading once fetches the new build; the workspace is
 * already saved in localStorage, so nothing is lost.
 */
const KEY = 'torquelab:chunk-reload';
/** Don't reload again within this window: the problem isn't a stale build. */
const WINDOW_MS = 60_000;

export function isChunkLoadError(error: unknown): boolean {
  if (!(error instanceof Error)) return false;
  return (
    error.name === 'ChunkLoadError' ||
    /Loading (CSS )?chunk [\w-]+ failed|Failed to fetch dynamically imported module|Importing a module script failed|error loading dynamically imported module/i.test(
      error.message,
    )
  );
}

/** Reloads the page unless it already did so very recently. Returns whether it is reloading. */
export function reloadForNewBuild(): boolean {
  try {
    const last = Number(window.sessionStorage.getItem(KEY) ?? 0);
    if (Date.now() - last < WINDOW_MS) return false;
    window.sessionStorage.setItem(KEY, String(Date.now()));
  } catch {
    return false; // no sessionStorage: can't guard against a reload loop, so don't start one
  }
  window.location.reload();
  return true;
}
