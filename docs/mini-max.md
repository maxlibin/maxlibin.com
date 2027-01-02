# Mini Max's journal

Use Node 24 from the project root. The journal lives on this machine at `~/.mini-max/journal.sqlite`, outside Git, Astro and Cloudflare. It's a local SQLite file, not encrypted storage. Back it up privately.

## Daily routine

```sh
node scripts/mini-max.mjs note
```

Type a private note and press Ctrl-D on a new line. Notes never go to the website, Cloudflare or DeepSeek. They aren't used to answer questions. You can also keep **separate public facts**, written so they could be published, for example:

```sh
node scripts/mini-max.mjs share 'Max built a herdr plugin to see Claude Code teammates side by side.' https://github.com/maxlibin/herdr-teammates
node scripts/mini-max.mjs preview
```

For a book, include its title and what Max thought. For a post on X, include a summary and the post's HTTPS URL. Mini Max doesn't read links or scrape X. Treat the entire public fact as publishable: the model may repeat it verbatim.

`list` shows all local entries, including private notes. `remove ID` deletes one locally. `preview` shows the newest three public entries. The site doesn't read the journal: Mini Max's greetings and answers come only from the site itself, as below.

## How the homepage works

Both routes run in `cloudflare/worker.ts`, with the shared logic in `server/`. The daily question count and the greeting cache live in one Durable Object (`MiniMaxStore`).

The first `/api/hello` request after expiry combines `/mini-max.json` (recent articles and shipped projects), recent DEV headlines and Singapore's air temperature from data.gov.sg. DeepSeek writes one batch of short greetings, cached for an hour. The browser shuffles the lines and avoids immediately repeating the last one in that tab. **Surprise me** cycles through them. `/api/ask` can use the current opening thought for follow-ups only if it matches a cached greeting.

Both routes use the Worker secret `DEEPSEEK_API_KEY`. Without it, or when a request is slow or fails, the homepage falls back to built-in stories. `yarn cf:dev` builds the site and serves it with the Worker; put `DEEPSEEK_API_KEY=...` in an ignored `.dev.vars` file to try the AI answers. Run `node --test scripts/mini-max.test.mjs` for offline checks.
