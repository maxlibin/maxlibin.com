import type { APIRoute } from "astro"
import { getPostsNewestFirst } from "../lib/posts"
import { site } from "../lib/site"
import { toMetaDescription } from "../lib/seo"

const escape = (text: string): string =>
  text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;")

export const GET: APIRoute = async () => {
  const posts = await getPostsNewestFirst()
  const items = posts
    .map((post) => {
      const url = `${site.url}/${post.id}/`
      const description =
        post.data.description ?? toMetaDescription(post.data.excerpt, 300)
      return `    <item>
      <title>${escape(post.data.title)}</title>
      <link>${url}</link>
      <guid isPermaLink="true">${url}</guid>
      <pubDate>${post.data.date.toUTCString()}</pubDate>
      <description>${escape(description)}</description>
    </item>`
    })
    .join("\n")

  const body = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escape(site.title)}</title>
    <link>${site.url}/</link>
    <description>${escape(site.description)}</description>
    <language>en</language>
    <atom:link href="${site.url}/rss.xml" rel="self" type="application/rss+xml" />
    <lastBuildDate>${(posts[0]?.data.modified ?? new Date()).toUTCString()}</lastBuildDate>
${items}
  </channel>
</rss>
`
  return new Response(body, {
    headers: { "Content-Type": "application/rss+xml; charset=utf-8" },
  })
}
