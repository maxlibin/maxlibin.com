# Repository Guidelines

## Project Structure & Module Organization
This repository is an Astro-based personal site. Content is file-based; there is no external CMS.

- `content/blog/<slug>.md`: blog posts (frontmatter: `title`, `date`, `modified`, `excerpt`, optional `description` (meta description, max 160 chars; defaults to the trimmed excerpt), optional `topics` (list of topic hub slugs; overrides the keyword match), optional `cover`). Images for a post sit in `content/blog/<slug>/` and are referenced relatively.
- `public/og/<slug>.png`: 1200x630 share images, made by `python3 scripts/og-images.py` (needs Pillow and the Inter font). Run it after adding or retitling a post; a post without one falls back to `public/og/default.png`.
- `content/projects.json`, `content/challenges.json`: data for the homepage Projects section and the Vibe Code to Glory page; their images live in `content/projects/` and `content/challenges/`.
- `src/content.config.ts`: collection schemas (zod) for the three collections above.
- `src/pages/`: routes (`index.astro`, `blog.astro`, `[slug].astro` for posts at the site root, `vibe-code-to-glory.astro`, `forward-deployed-engineer.astro`, `homeworkai/*`). `*.md.ts` endpoints emit the Markdown-for-Agents variants.
- `src/layouts/Base.astro`: `<head>` (SEO meta + JSON-LD, theme/favicon bootstrap scripts, GA), header and main column.
- `src/components/`: `.astro` UI components; client behaviour is plain `<script>` blocks. The one exception is the command menu (`CommandMenu.tsx`), which uses React and [cmdk](https://github.com/dip/cmdk), loaded only when it opens (⌘K, `/` or the header button). Add commands in `src/lib/commands.ts`.
- `src/lib/`: site metadata, SEO helpers, collection queries, Markdown-for-Agents text.
- `src/styles/global.css`: Tailwind v4 entry, design tokens, `.post` prose styles.
- `src/components/Avatar.astro` + `src/lib/avatar3d.ts`: the homepage avatar, a 3D cartoon Max (three.js) with a speech bubble. Its model, `public/avatar.glb`, is built by `scripts/avatar.py`: edit that script and run `yarn avatar` (needs Blender), never the `.glb`. `public/avatar-3d.webp` is a still of it, shown until it loads and for reduced motion; retake it when the look changes. `avatar.jpg` is the real photo, used for structured data and share images.
- `netlify/functions/hello.mts`: Mini Max's hourly opening thoughts from public sources. See `docs/mini-max.md` for the local SQLite journal, explicit public summaries and sync. Never include private notes in site content or AI prompts.
- `cloudflare/worker.ts` + `wrangler.jsonc`: the same site on Cloudflare Workers, ready for the move off Netlify. The Worker does the redirects, headers, Markdown negotiation and both Mini Max routes; the shared answer logic is in `netlify/lib/ask.mts`. Keep netlify.toml and the Worker in step until Netlify is retired. `yarn cf:dev` serves it locally. See `docs/cloudflare.md`.
- `netlify/functions/ask.mts`: `POST /api/ask`, the AI answers for questions typed to the avatar (DeepSeek, daily limits kept in Netlify Blobs). It needs `DEEPSEEK_API_KEY` in Netlify and in a local `.env`. Its knowledge is `src/pages/mini-max.md.ts` plus `public/llms.txt`. To try it locally: `yarn build && yarn dlx -p netlify-cli netlify dev --offline --dir dist --no-open`.
- `public/`: static files copied as-is (icons, `avatar.jpg`, `robots.txt`, `llms.txt`, `files/` attachments).
- `netlify/edge-functions/markdown.ts`, `netlify.toml`: serves `index.md` on `Accept: text/markdown`, redirects, headers.
- `src/pages/rss.xml.ts`: RSS feed of all posts, linked from the `<head>`.
- `src/lib/topics.ts`: topic hubs (name, title, description, intro, keyword match). Posts join a topic when their title or slug matches; `src/pages/topics/` renders `/topics/` and `/topics/<slug>/`, and posts link to their topics. Add a keyword or a `topics:` frontmatter list when a new post lands in no topic.
- `scripts/import-wordpress.mjs`: the one-off importer that produced `content/blog/` from the old WordPress site.
- `.github/workflows/indexnow.yml` + `scripts/indexnow.mjs`: after each push to `master`, wait for the deploy, check the live site sends no noindex, and submit changed post URLs (or the whole sitemap when SEO code changes) to IndexNow. The key file is `public/<key>.txt`; run the workflow by hand with "all" to resubmit everything.
- `.github/workflows/build.yml`: CI that runs `yarn install --immutable`, `yarn astro check` and `yarn build` on PRs and pushes to `master`.
- `dist/`: generated build output (do not edit manually).

## Build, Test, and Development Commands
Use Yarn (the repo declares `yarn@4.12.0`). Node 22+ is required.

- `yarn`: install dependencies.
- `yarn dev`: run local dev server with hot reload.
- `yarn build`: create a production build in `dist/`.
- `yarn preview`: serve the production build locally.
- `yarn astro check`: type-check `.astro` and `.ts` files.
- `yarn format`: format `src/**/*.{astro,ts,tsx,css}` with Prettier.

## Coding Style & Naming Conventions
- Formatting is controlled by `.prettierrc`: 2-space tabs, no semicolons, double quotes, trailing commas (`es5`), LF line endings.
- Components and layouts are PascalCase `.astro` files; pages are kebab-case; `src/lib` modules are camelCase.
- Keep Tailwind utility usage readable and grouped logically in `class`.
- Astro 7 uses JSX-style whitespace: add `{" "}` where a space between inline elements matters.

## Testing Guidelines
There is no automated test framework configured.

- Before opening a PR, run `yarn astro check` and `yarn build` to catch type and build issues.
- Manually verify key routes in `yarn dev` (home, blog, a post with a ToC, Vibe Code to Glory, homeworkai pages).

## Commit & Pull Request Guidelines
- Keep commit messages short, imperative, and specific, matching existing history: `Add ...`, `Update ...`, `Improve ...`, `Remove ...`.
- PRs should include:
  - concise description of what changed and why,
  - linked issue (if applicable),
  - screenshots or short recordings for visible UI/content changes,
  - confirmation that `yarn build` succeeds locally.
