# Moving maxlibin.com from Netlify to Cloudflare Workers

The site runs on either host. `netlify.toml` and `netlify/` stay as they are, so Netlify keeps working until the DNS moves, and for a while after as a way back.

## What moved where

| Netlify | Cloudflare |
| :- | :- |
| `netlify.toml` build, publish `dist` | `wrangler.jsonc`, assets from `dist` |
| `/side-project-to-glory` 301, `/sitemap.xml` rewrite, fish tank proxy | `cloudflare/worker.ts` |
| `b.maxlibin.com/*` 301 to the same path (needs b. pointed at the host) | the Worker, once b. is added as a custom domain |
| `Link` and `Vary: Accept` headers | the Worker, on pages and other files it serves |
| Markdown for agents (`netlify/edge-functions/markdown.ts`) | the Worker |
| `/api/ask`, `/api/hello` with Netlify Blobs and `rateLimit` | the Worker, a Durable Object (`MiniMaxStore`) and rate limit bindings |
| Pretty URLs: `/post` 301 to `/post/` | `html_handling: auto-trailing-slash`, with the Worker turning Cloudflare's 307 into a 301 |
| Netlify's default 404 page | `src/pages/404.astro`, served with a 404 status |
| `DEEPSEEK_API_KEY` env var | Worker secret `DEEPSEEK_API_KEY` |
| `approved` blob (`mini-max.mjs sync`) | Worker secret `MINI_MAX_APPROVED` (see `docs/mini-max.md`) |

Any host other than `maxlibin.com` (the workers.dev and preview addresses) gets `X-Robots-Tag: noindex, nofollow`, and every page's canonical link already points at `https://maxlibin.com/`, so the preview can't be indexed as a copy.

Files under `/_astro/`, `/og/` and `/files/` are served without running the Worker, which is free and unlimited. Pages and the API run the Worker, which counts toward the Free plan's 100,000 requests a day.

## Try it locally

```sh
yarn cf:dev
```

This builds the site and serves it at http://localhost:8787 with the Worker, the Durable Object and the rate limits. Put `DEEPSEEK_API_KEY=...` in an ignored `.dev.vars` file to try the avatar's answers.

## Steps in Cloudflare and DNS (Max)

### 1. Connect the repo

1. In the Cloudflare dashboard: **Workers & Pages > Create > Import a repository**, then pick `maxlibin/maxlibin.com`.
2. Project name: `maxlibin` (it must match `name` in `wrangler.jsonc`).
3. Build command: `yarn build`. Deploy command: `yarn wrangler deploy`. Root directory: leave empty.
4. Build variable: `NODE_VERSION` = `22`.
5. Production branch: `master`.

### 2. Add the secrets

In the Worker: **Settings > Variables and Secrets**, add `DEEPSEEK_API_KEY` as a secret, with the same value as in Netlify. Check Netlify's **Environment variables** for anything else.

From your Mac, publish Mini Max's public facts once:

```sh
yarn wrangler login
node scripts/mini-max.mjs json | yarn wrangler secret put MINI_MAX_APPROVED
```

### 3. Check the workers.dev address

Open `https://maxlibin.<your-subdomain>.workers.dev/` and check the homepage, a post, `/how-i-use-claude-code-agent-teams/`, a wrong address (should show "Page not found"), and a question to the avatar.

### 4. Copy every DNS record first

The domain's DNS is hosted by Netlify today (nameservers `dns1` to `dns4.p06.nsone.net`). In Netlify, open **Domains > maxlibin.com** and copy every record: type, name, value, priority and TTL. Pay most attention to:

- the MX records (mail, Google Workspace),
- the TXT records, including `google-site-verification` (Search Console) and `openai-domain-verification`,
- any subdomain, such as `b`.

A public lookup can't see every record, so Netlify's list is the one to trust.

### 5. Add the domain to Cloudflare

1. **Add a domain**, `maxlibin.com`, Free plan.
2. Compare the records Cloudflare imported with your copy, and add anything missing.
3. For now, set the `maxlibin.com` and `www` records to **DNS only** (grey cloud), so they still reach Netlify.
4. If DNSSEC is on where the domain is registered, turn it off before the next step.

### 6. Change the nameservers

Where the domain is registered (in Netlify if you bought it there), replace the four `nsone.net` nameservers with the two Cloudflare shows. Wait until Cloudflare says the domain is **Active**. That can take from minutes to a day.

### 7. Point the site at the Worker

1. In Cloudflare DNS, delete the `A` records for `maxlibin.com` and `www`.
2. In the Worker: **Settings > Domains & Routes > Add > Custom domain**: `maxlibin.com`, then `www.maxlibin.com`. Optionally add `b.maxlibin.com` too, so old WordPress links redirect to the site (delete the `b` record first).

The site is unavailable between deleting the records and adding the custom domains, usually under a minute.

### 8. Check after the switch

- `https://maxlibin.com/how-i-use-claude-code-agent-teams/` loads, and the page has no `x-robots-tag` header.
- `https://maxlibin.com/agents-md-vs-claude-md` redirects to the address with a trailing slash.
- Send an email to your domain address and reply to it.
- Search Console still shows the property as verified.
- Then turn off **workers.dev** and **Preview URLs** in the Worker's **Domains & Routes**, and stop builds in Netlify so they don't use credits.

### Going back

Remove the Worker's custom domains and add `A` records for `maxlibin.com` and `www` with the values you copied from Netlify. Or change the nameservers back to Netlify's four. Either way, Netlify only shows new posts again once it can publish.
