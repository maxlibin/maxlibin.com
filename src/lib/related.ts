import type { CollectionEntry } from "astro:content"
import { topicsForPost } from "./topics"

type Post = CollectionEntry<"blog">

// Words too common in titles to say anything about a post's topic.
const STOP = new Set(
  "about after again against also and any are because been before being best between both but can could did does doing down during each every for from further had has have having here how into its just like more most much new not now off once only other our out over own same should some such than that the their them then there these they this those through too under until very was way were what when where which while who why will with would you your why i'm i've it's here's what's vs".split(
    " "
  )
)

const words = (post: Post): Set<string> =>
  new Set(
    `${post.data.title} ${post.id.replace(/-/g, " ")}`
      .toLowerCase()
      .replace(/[^a-z0-9.\s]/g, " ")
      .split(/\s+/)
      .filter((w) => w.length > 2 && !STOP.has(w))
  )

/**
 * Up to `count` posts that share the most topics and title words with `post`,
 * newer ones first on ties. Fills any gap with the newest posts so every article links on.
 */
export const relatedPosts = (post: Post, all: Post[], count = 3): Post[] => {
  const own = words(post)
  const ownTopics = new Set(topicsForPost(post).map((t) => t.slug))
  const others = all.filter((p) => p.id !== post.id)
  const scored = others
    .map((p) => ({
      p,
      // A shared topic counts as much as two shared title words.
      score:
        [...words(p)].filter((w) => own.has(w)).length +
        2 * topicsForPost(p).filter((t) => ownTopics.has(t.slug)).length,
    }))
    .filter((x) => x.score >= 2)
    .sort(
      (a, b) =>
        b.score - a.score || b.p.data.date.getTime() - a.p.data.date.getTime()
    )
    .map((x) => x.p)
  const picked = scored.slice(0, count)
  for (const p of others) {
    if (picked.length >= count) break
    if (!picked.includes(p)) picked.push(p)
  }
  return picked
}
