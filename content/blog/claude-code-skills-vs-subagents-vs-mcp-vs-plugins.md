---
title: "Claude Code Skills vs Subagents vs MCP vs Plugins: Which One to Build"
date: 2027-01-02T19:00:00+08:00
modified: 2027-01-02T19:00:00+08:00
excerpt: "Claude Code has skills, subagents, MCP servers, hooks and plugins, and they're easy to mix up. Here's what each one is for, what it costs in context, and why memrig and file-peek ended up as what they are."
description: "Claude Code skills vs subagents vs MCP servers vs hooks vs plugins: what each is for, what it costs in context, and how to pick which one to build."
cover: "./claude-code-skills-vs-subagents-vs-mcp-vs-plugins/cover.webp"
topics: ["ai-coding-agents"]
---

Claude Code keeps growing new ways to extend it.

Skills. Subagents. MCP servers. Hooks. Plugins.

They all sound like "a thing that makes Claude do more", and it's easy to build the wrong one. I've built two of them myself: [memrig](https://github.com/RiggdAI/memrig) is an MCP server, and [file-peek](https://github.com/maxlibin/claude-file-peek) is a Claude Code plugin. Why each one ended up as what it is shows how the pieces differ.

Here's the short version first.

| You want | Build |
| :- | :- |
| Claude to always follow a rule | `CLAUDE.md` (or `AGENTS.md`) |
| A repeatable workflow or reference Claude loads when needed | A skill |
| A side task done without flooding your conversation | A subagent |
| Claude to reach an outside system or data | An MCP server |
| Something to happen every time, no matter what Claude decides | A hook |
| The same setup in another repo, or for other people | A plugin |

Now the details.

## Skills: knowledge and workflows, loaded when needed

A skill is a markdown file with instructions, knowledge or a workflow.

You can run one yourself with `/name`, or Claude loads it when your task matches its description. Claude Code ships with some, like `/code-review` and `/batch`.

The part that matters: only the skill's name and description sit in context all the time. The full content loads when it's used. So skills are cheap until you need them.

Use a skill when you keep pasting the same playbook into chat. A deploy checklist, your API style guide, a debugging routine.

One catch from the docs: if skill descriptions are vague or overlap, Claude may load the wrong one or miss the right one. Write the description like you're telling Claude exactly when to reach for it.

## Subagents: a separate worker with its own context

A subagent runs its own loop in its own context window, then hands back a summary.

That's the whole point. It can read fifty files or run a noisy search, and your main conversation only gets the result.

Use a subagent when a side task would bury your conversation in logs or file contents you'll never look at again. Research, verification, reviewing a file.

Skills and subagents also combine. A subagent can preload skills with a `skills:` field, and a skill can run in its own context with `context: fork`.

I wrote more about running work in parallel in [How I Run Several Claude Code Agents at Once](https://maxlibin.com/run-multiple-claude-code-agents-in-parallel/).

## MCP servers: a connection to something outside

MCP is the protocol for connecting Claude to external systems: a database, Slack, a browser, your own service.

An MCP server gives Claude tools. Claude calls them, the server does the work.

This is why memrig is an MCP server. memrig gives coding assistants memory that lasts between sessions, stored in SQLite files inside the project. Claude needs to save and search that memory in the middle of a task, so memrig exposes tools like `remember`, `recall` and `forget`. A skill couldn't do that. A skill is instructions, and memrig needed real reads and writes to a database.

Setup is one `.mcp.json` entry, and because it's an MCP server, other assistants that speak MCP can use it too, not only Claude Code.

On cost: MCP tool names load at the start, and the full tool schemas stay deferred until Claude needs one. Idle servers cost very little now.

A good pairing from the docs: MCP gives Claude the connection, and a skill teaches Claude how to use it well. For example, your database server plus a skill that explains your schema and query patterns.

## Hooks: guaranteed, every time

A hook runs your script (or an HTTP call, prompt or subagent) when Claude Code reaches an event, like before a tool runs or after a file is edited.

The difference from everything above: Claude doesn't decide whether a hook runs. It just runs.

That makes hooks the place for guardrails. The docs put it plainly: "never edit `.env`" in `CLAUDE.md` is a request. A `PreToolUse` hook that blocks the edit is enforcement.

Use a hook for formatting after edits, blocking dangerous commands, logging, or notifications. Hooks also cost nothing in context unless they return output.

I went into why agents need these kinds of checks in [harness engineering](https://maxlibin.com/harness-engineering-the-missing-discipline-every-solo-ai-founder-needs/).

## Plugins: the packaging

A plugin isn't a new kind of feature. It's a box.

It bundles skills, hooks, subagents and MCP servers into one thing people can install, and you can share it through a marketplace. Plugin skills get a namespace, like `/my-plugin:review`, so several plugins can live side by side.

file-peek is packaged as a plugin so other people can install it. It's a file picker for Claude Code's `@` mentions that shows a preview of the file you're about to attach (macOS only). You install it with one command:

```bash
claude plugin install file-peek --marketplace maxlibin/claude-file-peek
```

Use a plugin when a second repo needs the same setup, or when you want to share what you built.

## What each one costs in context

This is the part people skip, and it's why a setup slowly gets worse.

| Feature | Loads | Context cost |
| :- | :- | :- |
| `CLAUDE.md` | Every session | Every request |
| Skills | Descriptions at start, full content when used | Low until used |
| MCP servers | Tool names at start, schemas when needed | Low until a tool is used |
| Subagents | When spawned | Separate from your conversation |
| Hooks | When triggered | None, unless they return output |

Everything you add takes some room. Too much and Claude gets noisier, picks the wrong skill, or loses track of your rules.

## How to decide

The docs have a nice way to think about it: add each piece when its trigger shows up, not before.

- Claude gets a rule wrong twice: put it in `CLAUDE.md`. I covered which file to use in [AGENTS.md vs CLAUDE.md](https://maxlibin.com/agents-md-vs-claude-md/).
- You paste the same procedure a third time: make it a skill.
- You keep copying data from somewhere Claude can't see: connect it with an MCP server.
- A side task floods the conversation: send it to a subagent.
- Something must happen every time: write a hook.
- Another repo needs the same setup: package it as a plugin.

Start with the smallest thing that works. Most problems are a line in `CLAUDE.md` or one skill, not a new server.

## Sources

- [Extend Claude Code](https://code.claude.com/docs/en/features-overview) (Claude Code docs)
- [memrig on GitHub](https://github.com/RiggdAI/memrig)
- [file-peek on GitHub](https://github.com/maxlibin/claude-file-peek)
