// maxlibin.com on Cloudflare Workers. Static files come from dist/ (see
// wrangler.jsonc). This script runs first for pages and the API: redirects, the
// Link and Vary headers, Markdown for agents, the fish tank proxy, and Mini Max's
// /api/hello and /api/ask. The shared Mini Max logic lives in server/.
import { DurableObject } from "cloudflare:workers"
import {
  askDeepSeek,
  currentArticle,
  isUsage,
  json,
  loadKnowledge,
  MAX_QUESTION_LENGTH,
  nextUsage,
  openingThought,
  parseJson,
  readQuestion,
  singaporeDay,
  SITE,
  visitorId,
  type GreetingCache,
  type Reply,
} from "../server/ask.mts"
import { claimGreetings, finishedGreetings } from "../server/greetings.mts"
import { compose, topics } from "../server/muse.mts"

type RateLimit = { limit(options: { key: string }): Promise<{ success: boolean }> }

interface Env {
  ASSETS: { fetch(input: Request | string | URL): Promise<Response> }
  MINI_MAX: DurableObjectNamespace<MiniMaxStore>
  ASK_LIMIT?: RateLimit
  HELLO_LIMIT?: RateLimit
  DEEPSEEK_API_KEY?: string
}

const HOST = "maxlibin.com"
const FISH_TANK = "https://living-room-fish-tank.netlify.app"
const LINK_HEADER =
  '</llms.txt>; rel="describedby"; type="text/markdown", </sitemap-index.xml>; rel="sitemap"'

// Paths the Markdown negotiation leaves alone: files that aren't pages.
const NOT_PAGES =
  /\.(md|xml|txt|json|js|css|map|png|jpe?g|gif|svg|webp|ico|webmanifest|woff2?)$/i

// One object holds Mini Max's daily question count and the hourly greetings.
// A Durable Object handles one request at a time, so no compare-and-swap is needed.
export class MiniMaxStore extends DurableObject {
  async count(day: string, visitor: string): Promise<boolean> {
    const saved = await this.ctx.storage.get("usage")
    if (saved !== undefined && !isUsage(saved)) {
      throw new Error(`The usage record is malformed: ${JSON.stringify(saved)}`)
    }
    const next = nextUsage(saved ?? null, day, visitor)
    if (!next) return false
    await this.ctx.storage.put("usage", next)
    return true
  }

  async greetings(): Promise<GreetingCache | null> {
    return (await this.ctx.storage.get<GreetingCache>("greetings")) ?? null
  }

  // See server/greetings.mts: fresh lines, or a reservation for this request.
  async claimGreetings(now: number): Promise<{ lines: Reply[] } | { claimed: true }> {
    const claim = claimGreetings(
      await this.ctx.storage.get<GreetingCache>("greetings"),
      now
    )
    if ("lines" in claim) return claim
    await this.ctx.storage.put("greetings", claim.reserve)
    return { claimed: true }
  }

  async saveGreetings(lines: Reply[], now: number) {
    await this.ctx.storage.put("greetings", finishedGreetings(lines, now))
  }
}

const store = (env: Env) => env.MINI_MAX.get(env.MINI_MAX.idFromName("mini-max"))

const assetUrl = (path: string) => new URL(path, "https://assets.local")

const siteText = (env: Env) => async (path: string) => {
  const response = await env.ASSETS.fetch(assetUrl(path))
  if (!response.ok) throw new Error(`${path} answered ${response.status}`)
  return response.text()
}

const limited = async (limit: RateLimit | undefined, ip: string) =>
  limit ? !(await limit.limit({ key: ip })).success : false

async function hello(request: Request, env: Env, ip: string): Promise<Response> {
  if (request.method !== "GET") return json({ error: "Use GET" }, 405)
  if (await limited(env.HELLO_LIMIT, ip)) return json({ error: "Slow down" }, 429)
  const apiKey = env.DEEPSEEK_API_KEY
  if (!apiKey) return Response.json([])

  const now = Date.now()
  const claim = await store(env).claimGreetings(now)
  const noStore = { headers: { "cache-control": "no-store" } }
  if ("lines" in claim) return Response.json(claim.lines, noStore)

  let lines: Reply[] = []
  try {
    // Greetings come from the site's own recent posts and projects, the weather and
    // DEV headlines.
    const sources = await topics(SITE, [], async () =>
      JSON.parse(await siteText(env)("/mini-max.json"))
    )
    lines = await compose(sources, apiKey)
  } catch {
    console.warn("Mini Max couldn't generate greetings; using site stories")
  }
  await store(env).saveGreetings(lines, now)
  return Response.json(lines, noStore)
}

async function ask(request: Request, env: Env, ip: string): Promise<Response> {
  if (request.method !== "POST") return json({ error: "Use POST" }, 405)
  const { origin } = new URL(request.url)
  if (request.headers.get("origin") !== origin) {
    return json({ error: "Questions can only be asked from the site" }, 403)
  }
  // Stops bursts before they reach DeepSeek; the daily limits are counted below.
  if (await limited(env.ASK_LIMIT, ip)) {
    return json({ error: "Too many questions, try again in a minute" }, 429)
  }
  const body = parseJson(await request.text())
  const question = readQuestion(body)
  if (!question) {
    return json(
      { error: `Send a question of 1 to ${MAX_QUESTION_LENGTH} characters` },
      400
    )
  }
  const apiKey = env.DEEPSEEK_API_KEY
  if (!apiKey) {
    console.error("DEEPSEEK_API_KEY is not set")
    return json({ error: "The AI isn't set up" }, 500)
  }
  const day = singaporeDay()
  if (!(await store(env).count(day, visitorId(apiKey, day, ip)))) {
    return json({ error: "Daily question limit reached" }, 429)
  }
  try {
    const text = siteText(env)
    const [knowledge, thought] = await Promise.all([
      loadKnowledge(text),
      openingThought(body, () => store(env).greetings()),
    ])
    const article = await currentArticle(body, knowledge, text)
    return json(
      await askDeepSeek(question, knowledge + article + thought, apiKey),
      200
    )
  } catch (error) {
    console.error("Could not answer a question", error)
    return json({ error: "The AI could not answer; see the Worker log" }, 502)
  }
}

// Markdown for Agents: a request that prefers text/markdown gets the page's
// pre-built index.md. Browsers never send text/markdown, so they get HTML.
async function markdown(url: URL, env: Env): Promise<Response | null> {
  let path = url.pathname
  if (!path.endsWith("/")) path += "/" // the site uses trailingSlash: always
  const response = await env.ASSETS.fetch(assetUrl(path + "index.md"))
  if (!response.ok) return null
  const body = await response.text()
  return new Response(body, {
    status: 200,
    headers: {
      "content-type": "text/markdown; charset=utf-8",
      "x-markdown-tokens": String(Math.ceil(body.length / 4)),
      "cache-control": "public, max-age=0, must-revalidate",
    },
  })
}

async function route(request: Request, env: Env, url: URL): Promise<Response> {
  const ip = request.headers.get("cf-connecting-ip") ?? ""
  const path = url.pathname

  if (path === "/api/hello") return hello(request, env, ip)
  if (path === "/api/ask") return ask(request, env, ip)
  if (path.startsWith("/api/")) return json({ error: "Not found" }, 404)

  if (path === "/side-project-to-glory" || path === "/side-project-to-glory/") {
    return Response.redirect(`${url.origin}/vibe-code-to-glory/`, 301)
  }
  // The fish tank is built from github.com/maxlibin/threejs-fish-tank with base
  // "/living-room-fish-tank/" and hosted on its own, because its 3D models are too
  // large for Workers static assets (25 MiB a file).
  if (path === "/living-room-fish-tank") {
    return Response.redirect(`${url.origin}/living-room-fish-tank/`, 301)
  }
  if (path.startsWith("/living-room-fish-tank/")) {
    const target = FISH_TANK + path.slice("/living-room-fish-tank".length) + url.search
    try {
      const upstream = await fetch(target, {
        method: request.method,
        headers: { accept: request.headers.get("accept") ?? "*/*" },
        redirect: "manual",
      })
      return new Response(upstream.body, upstream)
    } catch (error) {
      console.error("The fish tank host didn't answer", error)
      return new Response("The fish tank is unavailable right now.", { status: 502 })
    }
  }
  // Crawlers try /sitemap.xml by default; serve the index there.
  if (path === "/sitemap.xml") return env.ASSETS.fetch(assetUrl("/sitemap-index.xml"))

  const wantsMarkdown = (request.headers.get("accept") ?? "").includes("text/markdown")
  if (wantsMarkdown && !NOT_PAGES.test(path)) {
    const response = await markdown(url, env)
    if (response) return response
  }

  const response = await env.ASSETS.fetch(request)
  // Cloudflare adds the trailing slash with a temporary 307. The site has always
  // answered with a permanent 301, which is what search engines should keep seeing.
  if (response.status === 307) {
    const location = response.headers.get("location")
    if (location) return Response.redirect(new URL(location, url).href, 301)
  }
  return response
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url)

    // The old WordPress blog and the www name go to the same path on the site.
    if (url.hostname === `b.${HOST}`) {
      const target = url.pathname.startsWith("/feed/")
        ? `https://${HOST}/rss.xml`
        : `https://${HOST}${url.pathname}${url.search}`
      return Response.redirect(target, 301)
    }
    if (url.hostname === `www.${HOST}`) {
      return Response.redirect(`https://${HOST}${url.pathname}${url.search}`, 301)
    }

    const routed = await route(request, env, url)
    // Redirect responses have immutable headers, so copy before adding any.
    const response = new Response(routed.body, routed)
    if (!url.pathname.startsWith("/api/")) {
      response.headers.set("link", LINK_HEADER)
      response.headers.append("vary", "Accept")
    }
    // The workers.dev and preview addresses must never compete with maxlibin.com.
    if (url.hostname !== HOST) {
      response.headers.set("x-robots-tag", "noindex, nofollow")
    }
    return response
  },
}
