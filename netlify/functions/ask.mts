// POST /api/ask { question, greeting?, post? } -> { answer, link, emoji }
// Mini Max, the homepage avatar, answers questions about Max. DeepSeek writes the
// answers from the site's own Markdown. Daily limits keep the bill small.
// The answering logic is shared with the Cloudflare Worker in netlify/lib/ask.mts.
import { getStore } from "@netlify/blobs"
import type { Config, Context } from "@netlify/functions"
import {
  askDeepSeek,
  currentArticle,
  fetchText,
  isUsage,
  json,
  loadKnowledge,
  MAX_QUESTION_LENGTH,
  nextUsage,
  openingThought,
  parseJson,
  readQuestion,
  singaporeDay,
  visitorId,
  type GreetingCache,
} from "../lib/ask.mts"

const COUNTER_ATTEMPTS = 5

/**
 * Counts one question against today's limits. Returns false when a limit is reached.
 */
const countQuestion = async (ip: string, secret: string): Promise<boolean> => {
  const store = getStore({ name: "mini-max", consistency: "strong" })
  const day = singaporeDay()
  const visitor = visitorId(secret, day, ip)

  for (let attempt = 0; attempt < COUNTER_ATTEMPTS; attempt++) {
    const saved = await store.getWithMetadata("usage", { type: "json" })
    if (saved && !isUsage(saved.data)) {
      throw new Error(
        `The usage record is malformed: ${JSON.stringify(saved.data)}`
      )
    }
    const next = nextUsage(saved ? saved.data : null, day, visitor)
    if (!next) return false
    // Only succeeds if nobody else has counted a question in the meantime.
    const { modified } = await store.setJSON(
      "usage",
      next,
      saved?.etag ? { onlyIfMatch: saved.etag } : { onlyIfNew: true }
    )
    if (modified) return true
  }
  throw new Error(`Could not count the question in ${COUNTER_ATTEMPTS} tries`)
}

export default async (
  request: Request,
  context: Context
): Promise<Response> => {
  const { origin } = new URL(request.url)
  if (request.headers.get("origin") !== origin) {
    return json({ error: "Questions can only be asked from the site" }, 403)
  }
  const body = parseJson(await request.text())
  const question = readQuestion(body)
  if (!question) {
    return json(
      { error: `Send a question of 1 to ${MAX_QUESTION_LENGTH} characters` },
      400
    )
  }
  const apiKey = Netlify.env.get("DEEPSEEK_API_KEY")
  if (!apiKey) throw new Error("DEEPSEEK_API_KEY is not set")

  if (!(await countQuestion(context.ip, apiKey))) {
    return json({ error: "Daily question limit reached" }, 429)
  }
  try {
    const siteText = (path: string) => fetchText(origin + path)
    const cachedGreetings = async (): Promise<GreetingCache | null> =>
      getStore({ name: "mini-max", consistency: "strong" }).get("greetings", {
        type: "json",
      })
    const [knowledge, thought] = await Promise.all([
      loadKnowledge(siteText),
      openingThought(body, cachedGreetings),
    ])
    const article = await currentArticle(body, knowledge, siteText)
    return json(
      await askDeepSeek(question, knowledge + article + thought, apiKey),
      200
    )
  } catch (error) {
    // Netlify would show an uncaught error, stack trace included, to the visitor.
    console.error("Could not answer a question", error)
    return json({ error: "The AI could not answer; see the function log" }, 502)
  }
}

export const config: Config = {
  path: "/api/ask",
  method: "POST",
  // Stops bursts before they reach the function; the daily limits are counted above.
  rateLimit: { windowLimit: 5, windowSize: 60, aggregateBy: ["ip", "domain"] },
}
