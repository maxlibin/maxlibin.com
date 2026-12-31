---
title: "How I Use Claude Code Agent Teams on Tulsk"
date: 2026-12-31T13:25:00+08:00
modified: 2026-12-31T13:25:00+08:00
excerpt: "I talk to the team lead and let the other Claude Code agents talk to each other. Here's how I set that up on Tulsk and why I built a herdr plugin."
cover: "../challenges/herdr-teammates.png"
topics: ["ai-coding-agents"]
---

If the frontend developer needs to know what the backend developer is returning from an API, why am I the one copying the answer from one terminal to another?

That's the part I like most about [Claude Code agent teams](https://code.claude.com/docs/en/agent-teams). When I'm working on [Tulsk](https://tulsk.io), I talk to the team lead. The teammates can ask each other directly.

## How I start the team

I created a few agents in Tulsk's `.claude/agents/` directory. Each one has a Markdown file describing its job. Here are four I can put on a feature together:

```text
.claude/agents/
  senior-backend-developer.md
  senior-frontend-developer.md
  e2e-tester.md
  senior-reviewer.md
```

Agent teams are experimental. To try them for one session, start Claude Code like this:

```sh
CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS=1 claude
```

That enables the feature. It doesn't start everyone in the directory. When I open Claude Code, I ask the lead to bring in the teammates I need and assign the work. For example, if I wanted to add a filter to Tulsk's task list, I'd start with something like this:

> Create an agent team using my frontend, backend, E2E and reviewer agents. I want to filter tasks by assignee and keep the filter when I refresh the page.
>
> Split up the work and assign the tasks. Have frontend and backend agree on the query parameter before they start. Talk to each other directly. If a test fails, send the steps to whoever owns the fix and test it again. Have the reviewer check the final diff. Come back to me if you need a product decision.

The bit about talking to each other is important. Say the tester picks an assignee, refreshes the page and the filter disappears. I don't need to read that report, paste it into the frontend session, wait for a fix and then tell the tester to try again. They can keep going through that whole cycle while I work on something else.

Now, should a link I send to a colleague open with *my* filter applied? That's a question I want the lead to bring back to me.

## It uses a lot of tokens

Each teammate has its own Claude session. Even if I only send one message to the lead, several sessions are reading code, running tools and exchanging messages. The quieter my terminal gets, the easier it is to forget how much work is still going on.

**If you're watching your token usage, I'd skip agent teams.** For a small fix, I'd stick with one Claude Code session.

## Seeing the team in herdr

I use [herdr](https://herdr.dev) and wanted to see who was working on what without switching between sessions. Claude Code supports split panes in tmux and iTerm2, so I built [herdr-teammates](https://github.com/maxlibin/herdr-teammates) to get that layout in herdr without running tmux.

![Claude Code team lead on the left and three named teammate panes stacked on the right in herdr](../challenges/herdr-teammates.png)

I stay in the big pane on the left. If I want to check on a teammate or ask them something directly, their pane is right there on the right. Claude Code handles the messages. The plugin just puts everyone where I can see them.

```sh
herdr plugin install maxlibin/herdr-teammates
```

After setting up the [key binding in the README](https://github.com/maxlibin/herdr-teammates#install), I press `prefix+t` in the project folder. That opens a new tab with the lead and enables agent teams for that session, so I can skip the environment variable above and go straight to telling the lead what I want to build.
