---
title: "Google Dropped a Claude Code Competitor Called 'agy' — I Dug Into the SDK"
date: "2026-11-30"
modified: 2026-11-30
excerpt: "Google's Antigravity CLI ('agy') is a terminal-native AI coding agent that shares an engine with their full Antigravity 2.0 IDE. It's got MCP support, local Gemma 4 models, a Python SDK with hooks and policies — and a quota model that's already drawing fire on HN."
tags: ["google", "antigravity", "agy", "cli", "coding-agents", "ai-coding", "developer-tools", "gemini"]
---

Google quietly released **Antigravity CLI** (codenamed `agy`) — a terminal-native AI coding agent that directly competes with Claude Code, Cursor's terminal mode, and the new wave of keyboard-first coding assistants.

It hit 3.7k GitHub stars in its first week and was the #14 post on Hacker News yesterday with 590 points, mostly because of a brewing argument about how Google measures and bills for agent usage.

I spent the morning reading the SDK and CLI READMEs. Here's what's actually interesting (and what's not).

## What Is `agy`?

`agy` is a TUI (terminal user interface) agent that shares a core engine with Antigravity 2.0, Google's full GUI agent platform. Install is a one-liner:

```bash
curl -fsSL https://antigravity.google/cli/install.sh | bash
```

Then you just run `agy` and it authenticates via Google Sign-In, opens a TUI, and starts reasoning about your codebase.

It handles multi-step reasoning, multi-file editing, tool calling, and persistent conversation history — the same stack Claude Code and Cursor's agent mode offer. The differentiator is that it shares settings, preferences, and session state with the Antigravity 2.0 GUI, so you can start work in the terminal and later export the session to the full GUI for visual orchestration.

| Feature | Antigravity CLI | Claude Code |
|---|---|---|
| Interface | TUI (keyboard-first) | TUI (keyboard-first) |
| Agent Engine | Shared with Antigravity 2.0 | Shared with Claude.ai |
| Models | Gemini 4, Claude Sonnet/Opus, GPT-OSS | Claude Sonnet/Opus |
| Local models | Gemma 4 via LiteRT | No |
| MCP support | Yes | Yes |
| Pricing | Free tier, then Pro/Ultra | $20/mo Pro, usage-based |

## The SDK Is the Real Story

What makes Antigravity different from Claude Code isn't the CLI — it's the **Python SDK** (`pip install google-antigravity`). Google published a surprisingly well-designed Python framework for building custom AI agents powered by the same Antigravity runtime and Gemini models.

Here's the "hello world":

```python
import asyncio
from google.antigravity import Agent, LocalAgentConfig

async def main():
    config = LocalAgentConfig(
        system_instructions="You are an expert assistant for codebase navigation.",
    )
    async with Agent(config) as agent:
        response = await agent.chat("What files are in the current directory?")
        print(await response.text())

asyncio.run(main())
```

What caught my attention is the **hooks and policies** system — a declarative permission model for agent tools:

```python
from google.antigravity import LocalAgentConfig
from google.antigravity.hooks.policy import deny, allow, ask_user

policies = [
    deny("*"),                          # Block all tools by default
    allow("view_file"),                 # Allow reading files
    ask_user("run_command"),            # Ask before running commands
]

config = LocalAgentConfig(policies=policies)
```

This is genuinely useful. Claude Code has approval modes, but `agy`'s policy system is more granular — you can allow specific tools, deny others, and wire custom approval handlers for the dangerous ones. It also supports MCP servers out of the box and has a trigger system for running background tasks on intervals.

## The Offline Angle Is Underrated

Antigravity SDK supports running agents entirely offline using **Gemma 4 26B** via LiteRT-LM. No cloud API calls, no data leaving your machine:

```python
from google.antigravity import Agent, LiteRTAgentConfig

config = LiteRTAgentConfig(
    model_path="~/.litert-lm/models/gemma4-26b/model.litertlm"
).lightweight()

async with Agent(config) as agent:
    response = await agent.chat("What files are in the current directory?")
```

This needs about 24GB of VRAM, so it's not for everyone. But for sensitive codebases or offline dev environments, having a local-only agent option that shares the same SDK surface as the cloud-powered version is a meaningful differentiator.

## The Pricing Problem

Here's where it gets contentious. The Antigravity pricing page shows three consumer tiers:

- **Individual** (free): Baseline agent quota refreshed weekly, access to Gemini 4 Hydrogen and some Claude models
- **Google AI Pro**: Higher quota refreshed every 5 hours, access to Gemini 4 Neon/Carbon/Argon, optional AI credit overages
- **Google AI Ultra**: Highest quotas, flagship models, maximum weekly limits

The HN complaint that hit #14 was titled *"Google Antigravity ACP using 'custom-agent' consumes 4x quota per token"* — suggesting that custom agents built with the SDK consume significantly more quota than the first-party CLI or GUI. If that's accurate, it means Google is effectively penalizing developers who build custom agent workflows on their platform, which would be a strange move for a developer tool.

I couldn't verify this directly (I don't have a billing-enabled account), but the discussion thread had people running the numbers on their own usage. If you're building on the SDK, factor quota costs into your evaluation before you commit.

## Verdict for Builders

**Should you use `agy` over Claude Code?** It depends on your stack.

If you're already in the Google Cloud ecosystem (Vertex AI, GCP projects), the enterprise tier with consumption-based pricing and GCP admin controls is compelling. The local Gemma 4 support is also a genuine advantage for security-conscious teams.

If you're a solo dev on a Mac, Claude Code is still simpler — one flat subscription, no quota math, no Google Cloud project setup. And Claude Code has been iterating on terminal UX for over a year while `agy` just launched.

Where Antigravity SDK really shines is **custom automation**. The policy system, MCP integration, and trigger framework make it a viable alternative to LangGraph or CrewAI if you want Google-native agent infrastructure. The SDK is well-documented and the async Python API feels modern and clean.

But watch the quota costs if you build custom agents — that HN thread suggests the real expense may not be visible until you're in production.

*Source: [Google Antigravity CLI GitHub](https://github.com/google-antigravity/antigravity-cli), [Antigravity SDK Python](https://github.com/google-antigravity/antigravity-sdk-python), [Antigravity Pricing](https://antigravity.google/pricing), Hacker News.*
