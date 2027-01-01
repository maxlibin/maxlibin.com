// GET /api/hello — one shared batch per hour, shuffled in each browser.
import { getStore, type Store } from "@netlify/blobs"
import type { Config } from "@netlify/functions"
import { compose, topics, type Greeting, type Topic } from "../lib/muse.mts"

const HOUR = 3_600_000

export async function batch(store: Store, generate: () => Promise<Greeting[]>) {
  const saved = await store.getWithMetadata("greetings", { type: "json" })
  const now = Date.now()
  if (saved && saved.data.until > now) return saved.data.lines as Greeting[]

  // Reserve the hour before calling the model. Concurrent requests use the
  // homepage's local stories. A failed generation backs off for ten minutes.
  const lock = await store.setJSON(
    "greetings",
    { until: now + HOUR, lines: [] },
    saved ? { onlyIfMatch: saved.etag } : { onlyIfNew: true }
  )
  if (!lock.modified || !lock.etag) return []
  let lines: Greeting[] = []
  try {
    lines = await generate()
  } catch {
    console.warn("Mini Max couldn't generate greetings; using site stories")
  }
  const until = now + (lines.length ? HOUR : 600_000)
  const written = await store.setJSON(
    "greetings",
    { until, lines },
    { onlyIfMatch: lock.etag }
  )
  return written.modified ? lines : []
}

export default async (request: Request) => {
  const apiKey = Netlify.env.get("DEEPSEEK_API_KEY")
  if (!apiKey) return Response.json([])
  const store = getStore({ name: "mini-max", consistency: "strong" })
  const origin =
    Netlify.env.get("CONTEXT") === "dev"
      ? new URL(request.url).origin
      : "https://maxlibin.com"
  const lines = await batch(store, async () => {
    const approved: Topic[] | null = await store.get("approved", {
      type: "json",
    })
    return compose(await topics(origin, approved ?? []), apiKey)
  })
  return Response.json(lines, { headers: { "cache-control": "no-store" } })
}

export const config: Config = {
  path: "/api/hello",
  method: "GET",
  rateLimit: { windowLimit: 30, windowSize: 60, aggregateBy: ["ip", "domain"] },
}
