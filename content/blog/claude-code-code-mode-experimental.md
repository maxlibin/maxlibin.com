---
title: "Claude Code's Experimental Code Mode: JavaScript Tool Chaining, Benchmarked"
date: "2026-12-02"
modified: 2026-12-02
excerpt: "Claude Code v2.1.323 adds an experimental Code Mode where Claude writes JavaScript to chain tool calls in one step. I dug into how it works, the real token savings, when it's faster, and the security gotchas."
cover: "./claude-code-code-mode-experimental/cover.webp"
tags: ["claude-code", "ai-coding-tools", "experimental", "terminal", "developer-tools", "benchmarks"]
---

Claude Code v2.1.323, released on November 12, 2026, ships an experimental feature called **Code Mode** — and it changes how Claude talks to its tools.

Normally Claude asks for one tool call at a time: run a command, read a file, edit a line, read the result, then decide the next move. Every intermediate result piles into the context window, filling it with search hits, file contents, and build logs that the model has to wade through before getting to the actual work.

Code Mode flips this. Claude writes a short JavaScript script that chains several tool calls together, runs the whole thing in your session, and returns only what the model actually needs to see.

## How it works

Enable it with an environment variable:

```bash
CLAUDE_CODE_EXPERIMENTAL_CODE_MODE=1 claude
```

Confirm the prompt on first launch, and you're in. You'll see `Code Mode (experimental) is on · this session can be resumed only with Code Mode on` near the top of the startup banner.

Under the hood, Claude gets two new tools — `REPL` (runs JavaScript) and `Poll` (collects results from still-running code). The familiar Bash, Read, and Edit tools are described inside `REPL` as JavaScript functions. Variables persist across scripts, so a file list built in one block can be reused in the next.

Anthropic's example shows the pattern. To raise a retry limit across your codebase:

```javascript
const files = await $`rg -l "function retryPolicy" src`.text();
const target = files.trim().split("\n")[0];
await edit(target, "maxAttempts: 3", "maxAttempts: 5");
({ edited: target, tests: $`npm test -- retryPolicy`.nothrow() });
```

That's a search, an edit, and a test run in one step. The last line returns only the edited path and the test output. The intermediate search hits and file contents never appear in context.

You don't see the JavaScript in the chat — you see the familiar tool calls and diffs. Press `Ctrl+O` to open the transcript viewer and expand a Code row to read the script.

## What the benchmarks actually show

Two developers have published side-by-side runs. Both are single runs on their own projects, and both authors are transparent about that, but the numbers are worth reading together.

**wmedia.es (Opus 5.5, 40 JSON files):**
- Total input tokens: **94,659** (Code Mode) vs **150,364** (normal) — **~37% less**
- System tool context: **11.1k** vs **24.6k** tokens
- Same 4 requests, but wall time: **37s** vs **15s** — *slower*

**Flavio Copes (Markdown link audit):**
- Wall time: **15s** (Code Mode) vs **35s** (normal) — *faster*
- Three parallel build checks: **14s** vs **17s** — roughly flat

The token saving is consistent: smaller tool descriptions in context. But speed is workload-dependent. Code Mode shines when you need to filter search results before the model reads them, or run independent commands in parallel. It can hurt on tightly-coupled sequential steps where the JavaScript overhead outweighs the round-trip savings.

## Where it works (and doesn't)

| Works | Doesn't work |
|---|---|
| Interactive terminal session | `claude -p` (one-shot mode) |
| Direct Anthropic API | Gateways, Bedrock, Google Cloud, Foundry |
| Native build v2.1.323+ | VS Code panel, Desktop app, cloud sessions |
| Opus 5.5, Sonnet 5.5, Haiku 5.5, Fable 5.2 | HIPAA and zero-data-retention orgs |

It's strictly an interactive terminal feature. The Agent SDK doesn't support it. And critically — sessions started in Code Mode **cannot be resumed without Code Mode on**.

## The security wrinkle

In auto mode, the safety classifier reviews the JavaScript script once before it runs, not each individual tool call. This means values computed at runtime (say, a file path pulled from a search) don't get their own review. Anthropic's docs are clear: deny rules, `PreToolUse` hooks, and sandboxing are where you put your hard limits.

If you write a hook to guard `git push`, split the command on `&&` and `|` and check each segment — otherwise a `cd /repo && git push origin main` inside JavaScript will slip past a simple `git push` matcher.

## Should you turn it on today?

**For repetitive cross-file changes**, yes. If you have "find all files matching X, apply transformation Y, run tests" — that's exactly the use case.

**For one-off bug fixes on a single file**, no measurable difference. The context savings are real but the overhead isn't worth it for three tool calls.

**For anything that touches security boundaries**, proceed with caution and test your hooks against generated scripts first.

The streaming asynchronous execution is also worth noting: Claude can answer you while long-running commands execute in the background. In practice this means you can ask "what's the progress?" mid-test-suite and get a real answer.

## The bottom line

Code Mode is genuinely useful for a specific class of multi-step task. The 37% input token savings are real and can stretch your context limit further on long sessions. But the 10-minute script timeout, the terminal-only restriction, and the resume limitation mean it's not a default-on feature yet.

Try it on one project with a cross-file refactor. See if your hooks survive script execution. Then decide whether to add `CLAUDE_CODE_EXPERIMENTAL_CODE_MODE=1` to your `~/.claude/settings.json`.

It's experimental. It might change or disappear. But it's the most interesting Claude Code update this quarter.