import type { APIRoute } from "astro"
import { getPostsNewestFirst } from "../lib/posts"
import { markdownResponse, miniMaxMarkdown } from "../lib/agentMarkdown"

export const GET: APIRoute = async () =>
  markdownResponse(miniMaxMarkdown(await getPostsNewestFirst()))
