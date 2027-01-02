// Mini Max's hourly greeting cache, kept in the Worker's Durable Object
// (cloudflare/worker.ts). Pure functions so the rules can be tested in Node.
import type { GreetingCache, Reply } from "./ask.mts"

export const HOUR = 3_600_000
// A failed generation backs off for ten minutes.
export const RETRY_AFTER = 600_000

export type Claim =
  | { lines: Reply[] }
  | { reserve: GreetingCache }

/**
 * Returns the cached lines while they're fresh. Otherwise returns a record that
 * reserves the hour, so only one request calls the model; requests that arrive
 * meanwhile get [] and the homepage uses its own stories.
 */
export const claimGreetings = (
  saved: GreetingCache | undefined,
  now: number
): Claim =>
  saved && saved.until > now
    ? { lines: saved.lines }
    : { reserve: { until: now + HOUR, lines: [] } }

export const finishedGreetings = (lines: Reply[], now: number): GreetingCache => ({
  until: now + (lines.length ? HOUR : RETRY_AFTER),
  lines,
})
