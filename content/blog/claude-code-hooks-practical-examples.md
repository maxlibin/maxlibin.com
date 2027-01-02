---
title: "Claude Code Hooks: 6 Practical Examples You Can Copy"
date: 2027-01-02T20:00:00+08:00
modified: 2027-01-02T20:00:00+08:00
excerpt: "Claude Code hooks run your own commands at fixed points, like before a tool call or after a file edit. Here are six hooks you can copy: auto-format, protect files, block pushes to main, get notified, re-inject context after compaction, and stop Claude from quitting early."
description: "Claude Code hooks explained with six copyable examples: auto-format edits, protect .env, block git push to main, notifications, compaction and Stop hooks."
cover: "./claude-code-hooks-practical-examples/cover.webp"
topics: ["ai-coding-agents"]
---

Instructions in `CLAUDE.md` are suggestions. Claude usually follows them, but nothing forces it to.

Hooks are different. A hook is a command that Claude Code itself runs at a fixed point, such as before a tool call or after a file edit. Claude doesn't decide whether it runs. That's why hooks are the right tool for anything that must happen every time.

I said this in [AGENTS.md vs CLAUDE.md](/agents-md-vs-claude-md/): an instruction can be ignored, a hook can't. This post is the practical follow-up, with six hooks you can copy.

## Where hooks live

Hooks go in a `hooks` block in a settings file:

| File | Applies to |
| :- | :- |
| `~/.claude/settings.json` | All your projects, on your machine |
| `.claude/settings.json` | One project, and can be committed for your team |
| `.claude/settings.local.json` | One project, just for you |
| A plugin's `hooks/hooks.json` | Wherever the plugin is enabled |

Each hook names an event, an optional matcher, and what to run. Type `/hooks` inside Claude Code to see every hook that's loaded.

The events you'll use most:

- `PreToolUse`: before a tool call runs. It can block the call.
- `PostToolUse`: after a tool call succeeds.
- `Notification`: when Claude is waiting for your input or a permission.
- `SessionStart`: when a session starts, resumes, or comes back from compaction.
- `Stop`: when Claude finishes responding.

## How a hook talks back

Claude Code sends the hook a JSON object on stdin. For a tool call it includes `tool_name` and `tool_input`, so a Bash call carries the command and an edit carries the file path.

The hook answers with its exit code:

- **Exit 0**: no objection. The normal permission flow still applies, so exit 0 doesn't approve anything.
- **Exit 2**: block. Whatever the script writes to stderr goes back to Claude as the reason, so it can change course.

If you need more than block or allow, exit 0 and print JSON instead. A `PreToolUse` hook can return `permissionDecision` of `deny`, `ask` or `allow` with a reason.

Now the examples.

## 1. Auto-format every file Claude edits

This `PostToolUse` hook runs Prettier on each file after Claude edits or writes it. Put it in `.claude/settings.json`:

```json
{
  "hooks": {
    "PostToolUse": [
      {
        "matcher": "Edit|Write",
        "hooks": [
          {
            "type": "command",
            "command": "f=$(jq -r '.tool_input.file_path') && npx prettier --write --ignore-unknown \"$f\""
          }
        ]
      }
    ]
  }
}
```

The matcher `Edit|Write` means it only fires for file edits, not every tool call. You need `jq` installed. Swap Prettier for `ruff format`, `gofmt` or whatever your project uses.

## 2. Protect files Claude should never edit

This `PreToolUse` hook blocks edits to `.env`, `package-lock.json` and anything in `.git/`. Save the script as `.claude/hooks/protect-files.sh`:

```bash
#!/bin/bash
INPUT=$(cat)

FILE_PATH=$(echo "$INPUT" | jq -er '.tool_input.file_path // ""') || { echo "Blocked: can't read hook input" >&2; exit 2; }
FILE_PATH="${FILE_PATH//\\//}"

PROTECTED_PATTERNS=(".env" "package-lock.json" ".git/")

for pattern in "${PROTECTED_PATTERNS[@]}"; do
  if [[ "$FILE_PATH" == *"$pattern"* ]]; then
    echo "Blocked: $FILE_PATH matches protected pattern '$pattern'" >&2
    exit 2
  fi
done

exit 0
```

Make it executable with `chmod +x .claude/hooks/protect-files.sh`, then register it:

```json
{
  "hooks": {
    "PreToolUse": [
      {
        "matcher": "Edit|Write",
        "hooks": [
          {
            "type": "command",
            "command": "\"$CLAUDE_PROJECT_DIR\"/.claude/hooks/protect-files.sh"
          }
        ]
      }
    ]
  }
}
```

One catch: this only guards the `Edit` and `Write` tools. Claude can still change a file with a shell command. Add deny rules like `Edit(/.env)` under `permissions.deny`, and turn on the sandbox if you need to limit what shell commands can write.

## 3. Block pushes to main

The same pattern works for Bash commands. This script blocks any `git push` that names `main` or `master`:

```bash
#!/bin/bash
INPUT=$(cat)

COMMAND=$(echo "$INPUT" | jq -er '.tool_input.command // ""') || { echo "Blocked: can't read hook input" >&2; exit 2; }

if echo "$COMMAND" | grep -Eq 'git push.*(main|master)'; then
  echo "Blocked: push to a feature branch and open a pull request instead" >&2
  exit 2
fi

exit 0
```

Register it with the matcher `Bash`. It's a simple check, so it won't catch a bare `git push` while you're on main. Treat it as a guardrail, not a wall, and keep branch protection on GitHub too.

If you try [Claude Code's experimental code mode](/claude-code-code-mode-experimental/), test this kind of hook against generated scripts. Commands chained with `&&` or `|` need each part checked.

## 4. Get a desktop notification when Claude needs you

When agents run for a while, you stop watching the terminal. This `Notification` hook pops up a macOS notification whenever Claude is waiting for input. It goes in `~/.claude/settings.json` so it works in every project:

```json
{
  "hooks": {
    "Notification": [
      {
        "matcher": "",
        "hooks": [
          {
            "type": "command",
            "command": "osascript -e 'display notification \"Claude Code needs your attention\" with title \"Claude Code\"'"
          }
        ]
      }
    ]
  }
}
```

If nothing appears, macOS may be blocking Script Editor's notifications. Run `osascript -e 'display notification "test"'` once, then turn on notifications for Script Editor in System Settings.

This one pairs well with [running several Claude Code agents in parallel](/run-multiple-claude-code-agents-in-parallel/), where you're never looking at the right terminal.

## 5. Re-inject key context after compaction

When the context window fills up, Claude Code compacts the conversation into a summary, and details can get lost. A `SessionStart` hook with the matcher `compact` runs right after compaction, and whatever it prints goes back into Claude's context:

```json
{
  "hooks": {
    "SessionStart": [
      {
        "matcher": "compact",
        "hooks": [
          {
            "type": "command",
            "command": "echo 'Reminder: use Bun, not npm. Run bun test before committing.' && git log --oneline -5"
          }
        ]
      }
    ]
  }
}
```

For context that every session needs from the start, `CLAUDE.md` is still the better place. This hook is for the reminders that tend to fall out after a long session.

## 6. Stop Claude from finishing early

A `Stop` hook runs when Claude is about to end its turn. Use `"type": "prompt"` and Claude Code asks a model to judge whether the work is really done:

```json
{
  "hooks": {
    "Stop": [
      {
        "hooks": [
          {
            "type": "prompt",
            "prompt": "Check if all tasks are complete. If not, respond with {\"ok\": false, \"reason\": \"what remains to be done\"}."
          }
        ]
      }
    ]
  }
}
```

If the answer is `"ok": false`, the reason goes back to Claude and it keeps working.

If you write a command-type `Stop` hook instead, check the `stop_hook_active` field in the input and exit 0 when it's `true`. Otherwise the hook can keep Claude going in a loop. Claude Code overrides a `Stop` hook after it blocks eight times in a row.

## Things to know before you rely on hooks

- **`PostToolUse` can't undo anything.** The tool already ran. Use `PreToolUse` to prevent, and `PostToolUse` to clean up.
- **A hook's deny holds in every mode.** `PreToolUse` runs before the permission mode is checked, so a deny still blocks with `--dangerously-skip-permissions`. An allow can't override your deny rules.
- **Hooks have timeouts.** Command hooks get 10 minutes by default and prompt hooks 30 seconds. Set `timeout` on a hook to change it.
- **Matchers only see the tool.** An `Edit|Write` hook never sees a file that a Bash command changes. If you need every change, scan the working tree in a `Stop` hook as well.

## Hooks vs skills vs MCP

Hooks are one of several ways to extend Claude Code. If you're not sure a hook is what you need, [Claude Code skills vs subagents vs MCP vs plugins](/claude-code-skills-vs-subagents-vs-mcp-vs-plugins/) covers when to pick each one.

The short rule: if it's a workflow Claude should know, write a skill. If it must happen every time, whatever Claude decides, write a hook. That's also the core idea behind [harness engineering](/harness-engineering-the-missing-discipline-every-solo-ai-founder-needs/): put the rules that matter into the system around the model, not only into the prompt.

## Sources

- [Automate actions with hooks](https://code.claude.com/docs/en/hooks-guide), Claude Code docs
- [Hooks reference](https://code.claude.com/docs/en/hooks), Claude Code docs
