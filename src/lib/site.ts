export const site = {
  url: "https://maxlibin.com",
  title: "Max Li Bin: AI Engineer Building AI Apps Solo",
  description:
    "Ex-Ahrefs frontend engineer (12 years) building 24 AI apps in 12 months. Hands-on notes on AI coding agents, sandboxes and shipping AI products.",
  keywords: "web development, ai, react, astro, singapore, frontend",
  author: "Max Li Bin",
  twitterUsername: "@maxlibin",
  image: "/og/default.png",
  jobTitle: "AI Engineer and Founder",
  gaTrackingId: "G-G0B3GHYF90",
} as const

export const socials = [
  { label: "Twitter", href: "https://twitter.com/maxlibin" },
  { label: "Github", href: "https://github.com/maxlibin" },
  { label: "LinkedIn", href: "https://linkedin.com/in/maxlibin" },
] as const

export const formatDate = (date: Date, month: "short" | "long"): string =>
  new Intl.DateTimeFormat("en-US", {
    month,
    day: "2-digit",
    year: "numeric",
    timeZone: "Asia/Singapore",
  }).format(date)
