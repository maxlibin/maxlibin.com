// Public site content only. Mini Max's journal is never part of the Astro build.
import type { APIRoute } from "astro"
import { getCollection } from "astro:content"
import { getPostsNewestFirst } from "../lib/posts"

export const GET: APIRoute = async () => {
  const posts = (await getPostsNewestFirst()).slice(0, 3)
  const shipped = (await getCollection("challenges"))
    .filter(({ data }) => data.status === "Shipped")
    .sort((a, b) => b.data.number - a.data.number)
    .slice(0, 3)
  return Response.json([
    ...posts.map(({ id, data }) => ({
      fact: `Max's article (${data.date.toISOString().slice(0, 10)}): ${data.title}. ${data.description ?? data.excerpt}`,
      link: `/${id}/`,
    })),
    ...shipped.map(({ data }) => ({
      fact: `Max built ${data.title}: ${data.description}`,
      link: data.url,
    })),
  ])
}
