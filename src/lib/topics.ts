import type { CollectionEntry } from "astro:content"

type Post = CollectionEntry<"blog">

export type Topic = {
  slug: string
  /** Short name for chips and breadcrumbs. */
  name: string
  /** Page <title> and H1 of the hub page. */
  title: string
  /** Meta description (max ~155 chars). Edit freely. */
  description: string
  /** Intro paragraph at the top of the hub page. Edit freely. */
  intro: string
  /** Matched against the lowercased title and slug of each post. */
  match: RegExp
}

// Order matters only for display. A post can sit in several topics.
// A post can also pin its topics with a `topics:` list in its frontmatter,
// which replaces the keyword match for that post.
export const topics: Topic[] = [
  {
    slug: "ai-coding-agents",
    name: "AI coding agents",
    title: "AI Coding Agents: Claude Code, Cursor, Copilot and More",
    description:
      "Hands-on notes on AI coding agents: Claude Code, Cursor, Copilot, Devin, Antigravity, MCP, sandboxes and worktrees, from daily use shipping apps.",
    intro:
      "Everything I've written about AI coding agents and the tools around them: Claude Code, Cursor, GitHub Copilot, Windsurf and Devin, Google's Antigravity and Jules, plus the plumbing that makes agents safe to run, like sandboxes, git worktrees and MCP.",
    match:
      /claude code|cursor|copilot|windsurf|devin|antigravity|jules|coding agent|coding assistant|agent host|worktree|sandbox|\bmcp\b|ralph|\bpi\b|code mode|spec-driven|harness engineering|bolt\.?new|marblism|vs code|code wars/,
  },
  {
    slug: "vibe-coding",
    name: "Vibe coding",
    title: "Vibe Coding and Shipping AI Apps Solo",
    description:
      "How I build and ship AI apps solo with vibe coding: launches, revenue, testing AI-generated code and the maintenance that comes after shipping.",
    intro:
      "Notes from building and shipping apps on my own with AI doing much of the typing: what I launched, what broke in production, how I test AI-generated code, and the upkeep that comes after.",
    match:
      /vibe|shipped|shipping|apps? in|launch|maintenance tax|zero qa|selling an ai|itinerary|homeworkai|tulsk|zhouyi|research canvas|from blank screens|web app in 5 minutes/,
  },
  {
    slug: "ai-models",
    name: "AI models",
    title: "AI Model Comparisons: Gemini, Claude, GPT and Open Models",
    description:
      "Hands-on comparisons of frontier and open AI models for coding: Gemini, Claude Opus, GPT, Kimi, DeepSeek and laptop-sized coding models.",
    intro:
      "Hands-on looks at the models behind the tools: frontier model showdowns, new releases topping coding benchmarks, and small models you can run on a laptop.",
    match:
      /gemini|opus|gpt-|chatgpt|openai|deepseek|kimi|flint|frontier model|copilot fusion/,
  },
  {
    slug: "self-hosting",
    name: "Self-hosting",
    title: "Self-Hosting AI Agents: Cloudflare, Hetzner and Tunnels",
    description:
      "Running your own AI agent and side projects cheaply: Cloudflare Workers, Hetzner servers, Cloudflared tunnels and when edge computing is worth it.",
    intro:
      "How I run my own AI agents and side projects without a big cloud bill: Cloudflare, Hetzner, tunnels instead of ngrok, and when edge computing is and isn't worth it.",
    match:
      /cloudflare|cloudflared|hetzner|ngrok|edge computing|openclaw|your own ai agent|24\/7 ai agent/,
  },
  {
    slug: "react-javascript",
    name: "React and JavaScript",
    title: "React, Next.js and JavaScript Tips",
    description:
      "Practical React, Next.js and JavaScript tips from 12 years of frontend work: hooks, signals, React 19, fetch cancellation, SVG and more.",
    intro:
      "Frontend notes from twelve years of building web apps: React and Next.js patterns, React 19, signals, and small JavaScript and CSS tricks worth remembering.",
    match:
      /\breact\b|next\.?js|javascript(?! tool)|usesignal|optional chaining|abortcontroller|currentcolor|svg|go lang/,
  },
  {
    slug: "reasonml-ocaml",
    name: "ReasonML and OCaml",
    title: "ReasonML, ReasonReact and OCaml Guides",
    description:
      "Guides to ReasonML, ReasonReact and OCaml: decoding JSON, styling, higher-order components, fast piping and building type-safe full-stack apps.",
    intro:
      "My ReasonML and OCaml writing from the years I spent building with them: ReasonReact components, JSON decoding, styling, pipes and type-safe full-stack apps.",
    match: /reason|ocaml|bs-emotion|let%/,
  },
  {
    slug: "terminal-git-vim",
    name: "Terminal, Git and Vim",
    title: "Terminal, Git and Vim Tips for Developers",
    description:
      "Terminal, Git and Vim tips for developers: essential commands, git aliases, commit amend, Neovim setup, Vim mode in Claude Code and tmux alternatives.",
    intro:
      "Small tools that save time every day: terminal commands, Git habits, Neovim setup and using Vim keys everywhere, including in AI coding tools.",
    match: /\bgit\b|vim|nvim|neovim|terminal|tmux|herdr/,
  },
]

const topicBySlug = new Map(topics.map((t) => [t.slug, t]))

export const getTopic = (slug: string): Topic | undefined =>
  topicBySlug.get(slug)

/** Topics a post belongs to, in the order of `topics`. */
export const topicsForPost = (post: Post): Topic[] => {
  const pinned = post.data.topics
  if (pinned && pinned.length > 0) {
    return topics.filter((t) => pinned.includes(t.slug))
  }
  const text = `${post.data.title} ${post.id.replace(/-/g, " ")}`.toLowerCase()
  return topics.filter((t) => t.match.test(text))
}

/** Posts in a topic, keeping the order of `posts` (pass newest first). */
export const postsForTopic = (topic: Topic, posts: Post[]): Post[] =>
  posts.filter((p) => topicsForPost(p).some((t) => t.slug === topic.slug))
