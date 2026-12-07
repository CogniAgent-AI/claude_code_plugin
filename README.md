# CogniAgent plugin for Claude Code

Change a CogniAgent agent by editing its files with Claude Code. Claude pulls the agent as a
folder, edits, checks, plans, and pushes only after you say yes. A change that deletes data
(a store, a knowledge base) always waits for your click in the CogniAgent app.

## Install the plugin

```
/plugin marketplace add CogniAgent-AI/claude_code_plugin
/plugin install cogniagent@cogniagent
```

From a checkout of the app repo, add this folder instead: `/plugin marketplace add <path to it>`.

## Set up, with a terminal (recommended)

1. Install Node 20.14 or newer: https://nodejs.org
2. Install the CLI: `npm i -g @cogniagent/cli`. A tarball you were given installs the same way:
   `npm i -g ./cogniagent-cli-<version>.tgz`
3. Sign in: `cogni login`. Your browser opens; check the code and press Approve.
   On a preview or other host: `cogni login --host <that app's address>`. It prints a line
   `export COGNI_MCP_URL=...`; run it before you start Claude Code, or the plugin talks to
   production.

## Set up, without a terminal (MCP only)

No Node, no CLI. Create a personal token in CogniAgent: workspace menu, MCP & API tokens. Then start
Claude Code with `COGNI_TOKEN` set to it. Claude uses the CogniAgent tools instead of the CLI. Big
agents are easier with the CLI.

## What the plugin does

- A skill that teaches Claude the loop: pull, edit, validate, plan, push.
- The CogniAgent MCP server, signed in with your token (`cogni auth header`, else `COGNI_TOKEN`).
- A hook that asks you before `cogni push`, `cogni undo` and the MCP tools that change the live
  agent, and refuses commands that would read your sign-in token. The hook is a convenience: it
  needs Node, and when Node is missing it stays out of the way. The server is what guards data
  removals.

## For maintainers

- `reference/cli.md` is generated: `node scripts/build-reference.mjs` (`--check` only compares).
- `node scripts/sync-public.mjs <dir>` copies the plugin to the public repo's checkout; it refuses
  while the reference is stale.
- The plugin's version is the CLI's version.
