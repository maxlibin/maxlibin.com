---
title: "Code Review in the Age of AI-Generated PRs — What Changes, What Doesn't"
date: "2026-12-09"
modified: 2026-12-09
excerpt: "Most of what we used to call code review is being automated out of existence, and the part that remains is more important than ever. What changes with AI-generated PRs, what doesn't, and how my review workflow changed."
tags: ["code-review", "ai-coding", "developer-craft", "pull-requests", "engineering-practices", "team-workflow"]
---

Last Tuesday I reviewed a PR that added a Redis-backed rate limiter to one of my API services. 847 lines across 12 files. The diff was clean — consistent naming, no lint errors, test coverage included. The author? Claude Code, working from a four-line prompt I'd written while boarding a flight.

Six months ago this would've taken a junior dev three days. Today it took ninety seconds of prompting and twelve minutes of review.

The uncomfortable truth is that most of what we used to call "code review" is being automated out of existence — and the part that remains is more important than ever. Here's what I've learned from reviewing roughly 400 AI-generated PRs across my own projects this year.

## What Changes: The Stuff AI Actually Gets Right

**Linting and style comments are dead.** I haven't left a "nit: trailing whitespace" or "this variable should be camelCase" comment in months. AI models are better at enforcing project conventions than 95% of humans, because they've ingested every popular style guide on the internet. My CLAUDE.md file lists two style preferences. The model follows them with 100% consistency.

**Boilerplate correctness is a given.** API routes, CRUD handlers, serialization layers, test scaffolding — the AI generates these with near-zero defects. I've stopped looking for typos or missing imports. The model doesn't get tired at 4 PM and forget to handle the edge case in the `catch` block.

**Documentation and tests arrive with the code.** Not always, but often enough that I've changed my review workflow: I now scan the tests *first*, then the implementation. If the AI generated thorough tests, the implementation is almost certainly correct at the line-by-line level.

## What Doesn't Change: The Hard Stuff

Here's where it gets interesting. The AI is remarkably good at writing code. It's remarkably bad at writing the *right* code.

**Architecture decisions still need a human.** Last month an AI refactored my auth middleware from a chain of middleware functions into a single monolithic handler. The code was clean, tested, and completely wrong for my use case — I needed composable middleware because different routes require different auth strategies (API key, OAuth, session cookie). The AI optimized for "fewer files" instead of "better composability." A human reviewer caught it because they understood the *reason* the code was structured that way in the first place.

**Context outside the repo is invisible to the AI.** I once reviewed a PR that introduced a WebSocket dependency for real-time notifications. The code was fine. The problem was that I'd already decided to move notifications to a push-based system in next quarter's roadmap, and adding WebSockets now would create migration debt. The AI couldn't know this because it wasn't in any ticket, doc, or comment — it was in my head.

**Security boundaries require human judgment.** AI models are getting better at avoiding SQL injection and XSS. But they don't understand *your* threat model. I've caught AI-generated code that exposed internal admin endpoints to authenticated users (not admins) because the authorization check was placed after the data fetch instead of before it. The logic looked correct. The timing was wrong.

**Trade-offs between competing goods.** The AI will happily add a caching layer because "performance is important." It will also happily skip the cache because "simplicity is important." It has no framework for making these trade-offs in context. A human reviewer knows that this particular endpoint serves the billing dashboard, which is hit 300 times a day by internal staff — adding Redis here is premature optimization. The AI can't make that call.

## How My Review Workflow Changed

I now review AI-generated PRs in three passes:

**Pass 1: Intent check (5 minutes).** Do the tests actually test what the PR claims to do? I read the test cases before the implementation. If the tests are wrong, the code doesn't matter.

**Pass 2: Boundary audit (10 minutes).** Where does this code touch authentication, authorization, data validation, external APIs, or persistent state? These are the spots where AI consistently makes subtle mistakes — not in the logic, but in the *ordering* and *scope* of operations.

**Pass 3: Architecture fit (15 minutes).** Does this change fit the mental model of the codebase? Would a human reading this in six months understand *why* it was done this way? Does it introduce patterns that conflict with the existing architecture?

The first two passes catch almost everything. The third pass is where I actually add value as a senior engineer.

## The Meta-Skill

Here's the thing nobody tells you about reviewing AI code: you need to read code *faster* than the AI can write it. Because if you're the bottleneck on a team where everyone's using coding agents, the PR queue grows exponentially.

The real skill in 2026 isn't writing code. It's reading a diff and knowing, in thirty seconds, whether it's worth a deeper look. Pattern recognition at scale. Understanding which files are likely to have the wrong abstraction. Knowing that if the AI touched the auth layer and the database layer in the same PR, you need to pay close attention to the ordering of operations.

I got good at this by reviewing code every day — not just the PRs assigned to me, but random diffs across projects I barely know. The models keep getting better. My ability to spot the 5% of decisions that still need a human is what makes me valuable.

## What I Tell Junior Devs Now

When junior engineers ask me how to improve at code review, I tell them: don't practice writing more code. Practice reading code with intent. Read the PR, close your eyes, and describe the architecture back to yourself. If you can't, you don't understand it well enough to review it.

The AI writes the what. You still need to own the why.

That part isn't changing anytime soon.
