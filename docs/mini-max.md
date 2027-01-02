# Mini Max's journal

Use Node 24 from the project root. The journal lives on this machine at `~/.mini-max/journal.sqlite`, outside Git, Astro and Netlify. It's a local SQLite file, not encrypted storage. Back it up privately.

## Daily routine

```sh
node scripts/mini-max.mjs note
```

Type a private note and press Ctrl-D on a new line. Notes never go to the website, Netlify or DeepSeek. They aren't used to answer questions. To give Mini Max something to talk about, write a **separate public fact**. For example:

```sh
node scripts/mini-max.mjs share 'Max built a herdr plugin to see Claude Code teammates side by side.' https://github.com/maxlibin/herdr-teammates
node scripts/mini-max.mjs preview
```

For a book, include its title and what Max thought. For a post on X, include a summary and the post's HTTPS URL. Mini Max doesn't read links or scrape X. Treat the entire public fact as publishable: the model may repeat it verbatim.

`list` shows all local entries, including private notes. `remove ID` deletes one locally. `preview` shows exactly which facts are selected: the newest three public entries. Removing one may bring an older entry back into the selection.

## Publish without deploying

Set `NETLIFY_SITE_ID` and `NETLIFY_AUTH_TOKEN` in your local shell, or in the ignored `.env` file. Use the project ID for maxlibin.com and a Netlify personal access token with access to that project. Don't put the token in the frontend or the production environment.

```sh
node --env-file-if-exists=.env scripts/mini-max.mjs sync
```

This replaces the site's `approved` blob with the selection and clears the `greetings` cache. Sync again after removals. It can't retract text already delivered. Use one journal as the source of truth; syncing an empty selection clears the live facts.

### On Cloudflare

When the site runs on Cloudflare Workers (`wrangler.jsonc`), the public selection is the `MINI_MAX_APPROVED` secret. Log in once with `yarn wrangler login`, then:

```sh
node scripts/mini-max.mjs json | yarn wrangler secret put MINI_MAX_APPROVED
```

Setting the secret publishes it at once, with no rebuild. The Worker treats a changed selection as a new batch, so the next visit writes fresh greetings. No website route accepts writes here either.

## How the homepage works

On Cloudflare the same code runs in `cloudflare/worker.ts`, and the daily question count and the greeting cache live in one Durable Object (`MiniMaxStore`) instead of Netlify Blobs. `yarn cf:dev` builds the site and serves it with the Worker; put `DEEPSEEK_API_KEY=...` in an ignored `.dev.vars` file to try the AI answers.

The first `/api/hello` request after expiry combines the public selection with `/mini-max.json` (recent articles and shipped projects), recent DEV headlines and Singapore's air temperature from data.gov.sg. DeepSeek writes one batch of short greetings, cached in Netlify Blobs for an hour. The browser shuffles the lines and avoids immediately repeating the last one in that tab. **Surprise me** cycles through them. `/api/ask` can use the current opening thought for follow-ups only if it matches a cached greeting.

No sync is required to use the public sources. The site uses the same `DEEPSEEK_API_KEY` as `/api/ask`. Static previews and slow or failed requests fall back to built-in stories. Use `yarn build && yarn dlx -p netlify-cli netlify dev --offline --dir dist --no-open` to test with functions and local blobs. Run `node --test scripts/mini-max.test.mjs` for offline checks.
