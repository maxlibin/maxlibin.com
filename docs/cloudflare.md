# Hosting maxlibin.com on Cloudflare Workers

The site is an Astro build in `dist/`, served by the Worker `maxlibin-com` (`wrangler.jsonc`, `cloudflare/worker.ts`). Cloudflare builds and deploys every push to `main`: build command `yarn build`, deploy command `yarn wrangler deploy`, build variable `NODE_VERSION` = `22`. Keep preview builds for other branches off: the config has no `previews` block, so `wrangler preview` fails on them.

## What the Worker does

- Serves `dist/` with trailing-slash URLs: `/post` answers a 301 to `/post/`, and unknown paths get `src/pages/404.astro` with a 404 status.
- Redirects `/side-project-to-glory` to `/vibe-code-to-glory/`, `www.maxlibin.com` to `maxlibin.com`, and `b.maxlibin.com` (the old WordPress blog) to the same path on `maxlibin.com` once b. is a custom domain of the Worker.
- Serves `/sitemap-index.xml` at `/sitemap.xml`, where crawlers look by default.
- Adds the `Link` (llms.txt, sitemap) and `Vary: Accept` headers to pages and other files it serves.
- Markdown for agents: a request with `Accept: text/markdown` gets the page's pre-built `index.md`.
- Serves the fish tank at `/living-room-fish-tank/` from the R2 bucket `living-room-fish-tank` (`cloudflare/fish-tank.ts`), because three of its 3D files are bigger than the 25 MiB a file that Workers static assets allow. It answers range and conditional requests, and caches models and textures for a day.
- Runs Mini Max's `/api/hello` and `/api/ask` (see `docs/mini-max.md`), with the daily caps in a Durable Object (`MiniMaxStore`) and per-IP burst limits in rate limit bindings.
- Adds `X-Robots-Tag: noindex, nofollow` on any host other than `maxlibin.com`, so a workers.dev or preview address can't be indexed as a copy. Canonical links always point at `https://maxlibin.com/`.

Files under `/_astro/`, `/og/` and `/files/` are served without running the Worker, which is free and unlimited. Pages and the API run the Worker, which counts toward the Free plan's 100,000 requests a day.

## Secrets

`DEEPSEEK_API_KEY` is a runtime secret of the Worker (**Settings > Variables and Secrets**, type Secret). A build variable of the same name doesn't reach the running Worker. Secrets stay in place across deploys.

## Try it locally

```sh
yarn cf:dev
```

This builds the site and serves it at http://localhost:8787 with the Worker, the Durable Object and the rate limits. Put `DEEPSEEK_API_KEY=...` in an ignored `.dev.vars` file to try the avatar's answers.

## DNS

The domain's nameservers are Cloudflare's. `maxlibin.com` and `www.maxlibin.com` are custom domains of the Worker. The mail records (Google Workspace MX) and the verification TXT records (Google Search Console, OpenAI) live in the Cloudflare DNS zone; keep them when editing DNS.

## Fish tank

The fish tank's code lives in github.com/maxlibin/threejs-fish-tank. To publish a new build, run this from this repo's root on your Mac, after `yarn wrangler login` once:

```sh
sh scripts/upload-fish-tank.sh
```

It clones and builds the fish tank, then uploads all its files (about 350 MB, 112 files) to the bucket. It takes a few minutes. `sh scripts/upload-fish-tank.sh --local` fills the local bucket that `yarn cf:dev` uses.

A deploy fails if the bucket doesn't exist, so create it before deploying a config that binds it. R2's free tier covers 10 GB of storage and 10 million reads a month. A first visit reads up to 112 files, about 350 MB, and downloads from R2 are free.
