---
title: "AGENTS.md vs CLAUDE.md: Which One Do You Need in 2026?"
date: 2026-12-21T20:00:00+08:00
modified: 2026-12-21T20:00:00+08:00
excerpt: "Claude Code reads AGENTS.md now, so do you still need a CLAUDE.md? Short answer: usually one file is enough. Here's exactly what Claude Code reads when you have one, the other or both, and how I set it up."
description: "AGENTS.md vs CLAUDE.md in 2026: what Claude Code reads when you have one or both, when to keep a CLAUDE.md, and what to put in the file."
topics: ["ai-coding-agents"]
---

For a long time, every coding agent wanted its own instruction file.

`CLAUDE.md` for Claude Code. `AGENTS.md` for Codex and a lot of the others. Some repos ended up with three files saying almost the same thing, slowly drifting apart.

That changed in September, when Claude Code started reading `AGENTS.md` too (from version 2.1.277).

So the question I keep seeing is: do I still need a `CLAUDE.md`?

Usually, no. But the details matter, because the rules for what Claude reads are a bit surprising.

## What Claude Code actually reads

This is straight from the Claude Code docs. By default:

| Your repo has | Claude Code reads |
| :- | :- |
| `AGENTS.md`, no `CLAUDE.md` | Your `AGENTS.md` |
| `AGENTS.md` and a `CLAUDE.md` | Your `CLAUDE.md` only |
| A `CLAUDE.md` that imports `AGENTS.md` | Both, through the import |

Read the second row again.

If you have both files, Claude Code ignores `AGENTS.md` by default. It's a fallback, not a merge.

The same goes for `CLAUDE.local.md`. Add one for your personal notes in a repo that relies on `AGENTS.md`, and Claude stops reading the `AGENTS.md` for you.

You can change this. Run `/config` and set **Project instructions** to read both files, only `CLAUDE.md`, or the default "one or the other".

## What I do: one AGENTS.md

My own site, the one you're reading, has a single `AGENTS.md` and no `CLAUDE.md`.

It covers:

- where things live (content, pages, components, config)
- the commands: install, dev, build, type check
- the formatting rules
- how to write commits and what a PR should include

That's it. Any agent pointed at the repo reads the same file, and there's only one thing to keep up to date.

## When a CLAUDE.md still makes sense

There are two good reasons to keep one.

**You have Claude-specific instructions.** Things like "use plan mode for changes under `src/billing/`" only mean something to Claude Code. Put them in a `CLAUDE.md` that imports the shared file:

```markdown
@AGENTS.md

## Claude Code

Use plan mode for changes under `src/billing/`.
```

Claude reads both, and the other agents still read only `AGENTS.md`.

**Your setup can't read AGENTS.md.** Older Claude Code versions, or if you turned off the built-in plugin that reads it. The same `@AGENTS.md` import fixes that too.

If you don't need anything Claude-specific, a symlink also works:

```bash
ln -s AGENTS.md CLAUDE.md
```

Two catches, both from the docs: Claude's edit tools won't write through a symlink (it edits `AGENTS.md` instead), and symlinks are a pain on Windows. If anyone on your team uses Windows, use the import.

## What to put in the file

The docs have one line I agree with completely: the more specific and concise your instructions, the more consistently Claude follows them.

What that means in practice:

- **Write instructions you could check.** "Run `yarn build` before opening a PR" beats "make sure it works".
- **Point to places.** "API handlers live in `src/api/handlers/`" beats "keep files organised".
- **Keep it short.** The docs suggest under 200 lines per file. Longer files use more context and get followed less.
- **Don't repeat what the code already says.** If the linter enforces it, the agent will find out.
- **Remove conflicts.** If two lines disagree, the agent may pick either one.

And remember these files are context, not rules. If something must never happen, like pushing to `main`, use a hook or a permission setting. An instruction can be ignored. A hook can't.

## The short version

- Start with one `AGENTS.md`. Claude Code, Codex and many other agents read it now.
- Add a `CLAUDE.md` only for Claude-specific instructions, and have it import `AGENTS.md`.
- If you have both and want Claude to read both, either import or change **Project instructions** in `/config`.
- Keep it short and specific, and check it now and then. Claude Code even has `/doctor prompt-audit` to find outdated or conflicting lines for you.

One file. Less drift. That's the whole point.

## Sources

- [How Claude remembers your project](https://code.claude.com/docs/en/memory) (Claude Code docs)
- [Claude Code now also accepts instructions in OpenAI's AGENTS.md format](https://infoworld.com/article/4224410/claude-code-now-also-accepts-instructions-in-openais-agents-md-format.html) (InfoWorld, 21 Sep 2026)
