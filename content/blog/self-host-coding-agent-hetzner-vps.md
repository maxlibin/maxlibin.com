---
title: "Running a Coding Agent on a Hetzner VPS: Setup, Real Costs and the Catches"
date: 2026-12-21T21:00:00+08:00
modified: 2026-12-21T21:00:00+08:00
excerpt: "I moved my AI agent from Cloudflare to Hetzner earlier this year to stop surprise bills. Here's the setup I'd use today to run a coding agent on a small Hetzner server, what it really costs after Hetzner's 2026 price changes, and how to keep it locked down."
description: "How to run Claude Code or another coding agent on a Hetzner VPS: server size, 2026 prices, setup commands, Remote Control from your phone, and security basics."
topics: ["ai-coding-agents", "self-hosting"]
---

Earlier this year I [moved my AI agent from Cloudflare to Hetzner](https://maxlibin.com/why-i-moved-my-ai-agent-from-cloudflare-to-hetzner-and-saved-30-mo/). My "$5 a month" Cloudflare setup had turned into about $35, and a small VPS fixed that.

That post had the costs but not the actual setup.

So here it is, updated for how things look now. This version is for running a coding agent like Claude Code on a small server, so it keeps working when your laptop is closed. The same steps work for Pi or Codex.

## Why put an agent on a server at all?

A laptop sleeps. It changes networks. Sometimes you close it in the middle of a long task.

A server doesn't. It's on all the time, it has a fixed address, and you can reach it from your phone.

It's also a natural boundary. The agent works on a machine that only has the code it needs, not your whole laptop with your keys and personal files on it.

## What it costs now

Hetzner raised cloud prices twice in 2026, in April and again in June, so the old "€4 a month" numbers you'll see in older guides are out of date.

On Hetzner's own price page this month, the cheapest plans are:

| Plan | CPU / RAM / disk | Price per month |
| :- | :- | :- |
| CX23 | 2 vCPU, 4 GB, 40 GB | €5.99 |
| CAX11 (Arm) | 2 vCPU, 4 GB, 40 GB | €6.49 |
| CX33 | 4 vCPU, 8 GB, 80 GB | €8.99 |

Those prices include an IPv4 address and leave out VAT. They're for the EU locations (Falkenstein, Nuremberg, Helsinki). US and Singapore are priced differently.

One catch: when I checked, the cheap plans showed as unavailable. They come and go, so check back or pick another location.

Claude Code itself needs 4 GB of RAM, so CX23 is the floor. If the agent will also run your app, tests and a database, I'd go to CX33.

## Setting it up

I'll assume Ubuntu or Debian, and that you added your SSH key when you created the server.

### 1. Lock down the server first

Before anything else, close the doors.

In the Hetzner console, attach a Cloud Firewall that allows SSH (port 22) only from your own network. Then on the server:

```bash
apt-get update
apt-get install -y ufw
ufw allow OpenSSH
ufw enable
```

Allow SSH before you enable the firewall, or you'll lock yourself out. I'd also create a normal user for the agent instead of running everything as root.

### 2. Install Claude Code

The official installer:

```bash
curl -fsSL https://claude.ai/install.sh | bash
claude --version
```

Then run `claude` and log in. On a server with no browser, Claude Code shows a login link. Open it on your laptop, sign in, and paste the code back into the terminal.

### 3. Clone your project

Give the server only the repo it needs. A read-only deploy key or a fine-grained token scoped to one repository is much safer than your personal SSH key.

### 4. Keep it running and reach it from your phone

This is the part that makes a server worth it.

Claude Code has Remote Control: you run it on the server, and you can drive the session from claude.ai/code or the Claude mobile app. The code and the commands stay on the server.

Start it inside tmux (or Herdr) so it survives your SSH connection closing:

```bash
tmux new -s agent
cd ~/your-project
claude remote-control --spawn worktree
```

`--spawn worktree` gives each new session its own git worktree, so two tasks you start from your phone don't edit the same files. It prints a URL, and pressing space shows a QR code for your phone.

Remote Control needs a Pro, Max, Ultra, Team or Enterprise plan. It doesn't work with an API key.

## The catches

Running an agent on a server is great until something goes wrong. A few things I'd plan for:

**Logins expire.** A Remote Control session that outlives your login disconnects until you sign in again. `claude auth status --text` shows when your current sign-in ends.

**Rate limits don't care where you run.** A server fixes costs, not limits. When I moved off Cloudflare, rate limits were a separate problem, and switching models was what fixed them.

**Don't expose ports.** Nothing on this box should be open to the internet except SSH from your own address. If you need to see a dev server, use an SSH tunnel:

```bash
ssh -N -L 3000:127.0.0.1:3000 you@your-server
```

**Back it up.** Turn on Hetzner's snapshots or backups, or at least push your branches often. A server is easy to rebuild. Unpushed work isn't.

## Is it worth it?

For one task at a time while you're at your desk, probably not. Your laptop is fine.

But if you run long tasks, or several agents at once, or you want to check on work from your phone, a €6 to €9 server is one of the cheapest upgrades you can make.

## Sources

- [Hetzner cost-optimized cloud plans](https://www.hetzner.com/cloud/cost-optimized/) (prices checked 19 Dec 2026)
- [Hetzner price increase 2026](https://trackvps.com/hetzner-price-increase) (TrackVPS), for the dates of the two price rises
- [Claude Code setup](https://code.claude.com/docs/en/setup) and [authentication](https://code.claude.com/docs/en/authentication) (Claude Code docs)
- [Remote Control](https://code.claude.com/docs/en/remote-control) (Claude Code docs)
- [OpenClaw on Hetzner](https://docs.openclaw.ai/install/hetzner), for the firewall and SSH tunnel steps
