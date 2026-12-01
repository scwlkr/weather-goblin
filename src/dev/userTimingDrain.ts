/**
 * Development-only drain for the User Timing buffer.
 *
 * React's development renderer reports every component render to the
 * Performance panel with `performance.measure(...)`. React Native keeps each
 * mark and measure in an unbounded native buffer until `clearMeasures()` /
 * `clearMarks()` is called, so a scene that re-renders every animation frame
 * grows the app process by tens of megabytes a minute in development. The
 * DevTools timeline receives entries as they
 * happen, not from this buffer, so draining it loses nothing the app uses.
 *
 * Production bundles never log component renders, so this does nothing there.
 */
export interface UserTimingLike {
  clearMarks?: (name?: string) => void;
  clearMeasures?: (name?: string) => void;
  getEntriesByType?: (type: string) => readonly unknown[];
}

export interface UserTimingDrainOptions {
  timeline?: UserTimingLike;
  everyMs?: number;
  setInterval?: typeof globalThis.setInterval;
  clearInterval?: typeof globalThis.clearInterval;
}

export const USER_TIMING_DRAIN_MS = 10_000;

/** Clears marks and measures now and on an interval; returns a stop function. */
export function installUserTimingDrain(options: UserTimingDrainOptions = {}): () => void {
  const timeline = options.timeline ?? (globalThis.performance as UserTimingLike | undefined);
  const every = options.everyMs ?? USER_TIMING_DRAIN_MS;
  const start = options.setInterval ?? globalThis.setInterval;
  const stop = options.clearInterval ?? globalThis.clearInterval;
  if (!timeline || (typeof timeline.clearMeasures !== 'function' && typeof timeline.clearMarks !== 'function')) {
    return () => {};
  }
  const drain = () => {
    timeline.clearMeasures?.();
    timeline.clearMarks?.();
  };
  drain();
  const handle = start(drain, every);
  return () => stop(handle);
}

/** Entries currently held, for diagnostics and tests. */
export function userTimingEntryCount(timeline: UserTimingLike | undefined = globalThis.performance as UserTimingLike | undefined): number {
  if (!timeline?.getEntriesByType) return 0;
  return timeline.getEntriesByType('mark').length + timeline.getEntriesByType('measure').length;
}
