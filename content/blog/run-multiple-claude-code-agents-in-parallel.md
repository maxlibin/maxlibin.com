---
title: "How I Run Several Claude Code Agents at Once (Without Them Stepping on Each Other)"
date: 2026-12-21T19:00:00+08:00
modified: 2026-12-21T19:00:00+08:00
excerpt: "Running one coding agent at a time is the slowest part of my day now. Here's how I run several Claude Code agents in parallel: worktrees so they don't share files, a way to see which one needs me, and the built-in options Claude Code now has for this."
description: "How to run several Claude Code agents in parallel: worktrees, subagents, agent view and agent teams, plus how to keep them on task and merge their work."
topics: ["ai-coding-agents"]
---

These days the slowest part of my workflow isn't the agent.

It's me, waiting for one agent to finish before I start the next thing.

So for a while now I've been running several coding agents at the same time. Claude Code on one task, Pi on another, sometimes Codex trying a different approach. I wrote about the terminal side of that in my [Herdr post](https://maxlibin.com/im-using-herdr-instead-of-tmux-now/).

This post is the bigger picture. If you want to run more than one Claude Code agent at once, these are the pieces that matter, in the order I'd add them.

## First, give each agent its own copy of the code

This is the part people skip, and it's the part that hurts.

Two agents in the same folder will edit the same files. One is halfway through a refactor while the other runs the tests. Later you have no idea which change belongs to which task.

The fix is a git worktree per agent. Each worktree is a separate folder with its own branch, sharing the same repository history.

Claude Code has this built in now:

```bash
claude --worktree fix-login
```

That creates a worktree under `.claude/worktrees/fix-login/` on a new branch called `worktree-fix-login`, and starts Claude in it. Open another terminal, run it again with a different name, and you have a second agent that can't touch the first one's files.

Two small things save a lot of confusion:

- Add `.claude/worktrees/` to your `.gitignore`.
- A worktree is a fresh checkout, so your `.env` isn't there. Put the gitignored files you need in a `.worktreeinclude` file and Claude Code copies them in for you.

I went deeper on worktrees, including what the running apps still share, like ports and the development database, in [Running Multiple AI Coding Agents? Give Them Separate Git Worktrees](https://maxlibin.com/git-worktrees-for-ai-coding-agents/).

## Then pick who does the coordinating

Claude Code now has several ways to run work in parallel, and the docs are pretty clear that they solve different problems. The question that sorts them is: who is coordinating?

**You coordinate, one task per terminal.** This is what I do most. Each agent gets a worktree and a clear task, and I move between them. Simple, and I always know what each one is doing.

**Claude delegates inside one session: subagents.** A subagent does a side task in its own context and comes back with a summary. Good for research or a noisy search that would otherwise flood the main conversation. A custom subagent can even get its own worktree with `isolation: worktree` in its frontmatter.

**You hand off and check back later: agent view.** `claude agents` opens one screen that shows every background session, its state, and which ones need you. It's a research preview, but it's the closest thing to a dashboard for a pile of agents.

**Claude plans and supervises a group: agent teams.** A lead splits the work, assigns it to teammates, and they share a task list and message each other. It's experimental and off by default. One catch worth knowing: teammates are not isolated in worktrees, so you have to split the work so each one owns different files.

My honest take: start with the first option. Add the others when you feel the pain they solve, not before.

## Make it obvious which agent needs you

With three or four agents running, the real problem becomes attention.

One is working. One is waiting for a yes. One finished ten minutes ago and you didn't notice.

That's why I moved from tmux to Herdr. It shows at a glance which agent is busy and which one is waiting. Agent view does the same job inside Claude Code. Whatever you use, you want to look at one screen and know where to go next, without opening every terminal.

## Give every agent a boundary before it starts

Parallel agents are only fast if you don't have to babysit them.

What helps most:

- **A short spec per task.** What done looks like, which files are in scope, what not to touch. I wrote about this in [Spec-Driven Development](https://maxlibin.com/spec-driven-development-maybe-developers-are-not-coders-anymore/).
- **Checks the agent can run itself.** Tests, a type check, a build. If the agent can prove its own work, I review less. This is the idea behind [harness engineering](https://maxlibin.com/harness-engineering-the-missing-discipline-every-solo-ai-founder-needs/).
- **One task, one branch.** If a task grows, stop it and split it rather than let one agent wander across the codebase.

## Merge one at a time

The last step is the boring one, and it matters.

Review each agent's branch on its own, then merge them one by one, rerunning the tests after each. If two branches touched the same area, rebase the second one and check it again before it goes in.

Don't merge three agents' work at once and hope. That's how you end up debugging a change nobody can explain.

## Watch the bill

One thing the docs say plainly: running several sessions or subagents at once multiplies token usage.

Three agents means roughly three times the usage, and you'll hit rate limits sooner. Worth it for independent tasks. Not worth it for one task split into pieces that keep waiting on each other.

## Where I'd start

If you've never done this:

1. Run `claude --worktree` with two names in two terminals.
2. Give each one a small, separate task with a clear definition of done.
3. Review and merge them one at a time.

Once that feels normal, try agent view for background work, or subagents for research inside a session.

Running agents in parallel feels less like coding and more like managing a small team. The tools are getting good at the coding part. The managing part is still on you.

## Sources

- [Run agents in parallel](https://code.claude.com/docs/en/agents) (Claude Code docs)
- [Run parallel sessions with worktrees](https://code.claude.com/docs/en/worktrees) (Claude Code docs)
