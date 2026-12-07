# cogni command reference

<!-- Generated from packages/cogni-cli/src/table.ts by scripts/build-reference.mjs. Do not edit. -->

Always add `--json` when you run a command. It prints one object:
`{ ok, command, exitCode, data?, problems?, error?: { code, message, retryAfter?, url? } }`.

## Global flags

| Flag              | What it does                                   |
| ----------------- | ---------------------------------------------- |
| `--json`          | Print one JSON object on stdout; never prompt. |
| `--quiet`         | Print only errors and the result.              |
| `--no-color`      | No colors in the output.                       |
| `--host <string>` | The CogniAgent app to talk to (https URL).     |
| `-C <string>`     | Run as if started in this folder.              |
| `--version`       | Print the cogni version.                       |
| `-h, --help`      | Print help.                                    |

## Commands

### `cogni login`

Sign in: a device login in the browser (BROWSER=none prints the address only), or a pasted personal token.

| Flag                   | What it does                                                      |
| ---------------------- | ----------------------------------------------------------------- |
| `--token <string>`     | Store this personal token (cpt\_...) instead of the device login. |
| `--workspace <string>` | Preselect this workspace on the approval page.                    |
| `--days <number>`      | Token lifetime to ask for: 30, 90 or 365.                         |

Exit codes: 0, 2, 3, 7, 8.

`data` in `--json`: `{ host, user: { id, name }, workspaceId, expiresAt, mcpUrl? }`

### `cogni logout`

Revoke the stored token and delete it from this computer.

Exit codes: 0, 8.

`data` in `--json`: `{ host, revoked: boolean }`

### `cogni pull [<agent> [<dir>]]`

Download the agent as files, or bring a pulled folder up to date (a local three-way merge).

| Flag                   | What it does                                                                   |
| ---------------------- | ------------------------------------------------------------------------------ |
| `--force`              | Discard local changes and take the remote files.                               |
| `--no-wait`            | Do not wait for recent editor changes to be recorded.                          |
| `--workspace <string>` | The workspace to look the agent up in (needed when the token reaches several). |

Exit codes: 0, 2, 3, 4, 8, 10.

`data` in `--json`: `{ agentId, agentKey, dir, transport, commit, updated: string[], deleted: string[], conflicts: string[], upToDate: boolean }`

### `cogni status`

Show local changes against the last pull, and whether the agent moved.

| Flag        | What it does           |
| ----------- | ---------------------- |
| `--offline` | Do not ask the server. |

Exit codes: 0, 3, 8.

`data` in `--json`: `{ agentKey, base, remote?, changes: [{ status, path, owner }], notAgentFiles, conflictFiles, pendingPlan, pendingConfirmation, unlandedPush }`

### `cogni diff [<paths>...]`

Unified diff of the working files against the last pull (or main with --remote).

| Flag          | What it does                                   |
| ------------- | ---------------------------------------------- |
| `--remote`    | Diff the last pull against main on the server. |
| `--stat`      | Only a summary of lines changed per file.      |
| `--name-only` | Only the names of changed files.               |
| `--exit-code` | Exit 1 when there are differences.             |

Exit codes: 0, 1, 3, 8.

`data` in `--json`: `{ files: [{ path, status, patch? }] }`

### `cogni validate`

Check the files offline: syntax, paths, schemas, conflict markers, secrets.

Exit codes: 0, 5.

`data` in `--json`: `{ checked: number, errors: number, warnings: number }`

### `cogni plan`

Ask the server what pushing would change, without changing anything.

| Flag                     | What it does                           |
| ------------------------ | -------------------------------------- |
| `-m, --message <string>` | The commit message for the later push. |
| `--no-validate`          | Skip the offline validate first.       |

Exit codes: 0, 3, 5, 6, 8.

`data` in `--json`: `the plan: { summary, items, removals, requiresConfirm, problems, expiresAt, commentFiles }`

### `cogni push`

Apply the local changes to the live agent.

| Flag                     | What it does                                      |
| ------------------------ | ------------------------------------------------- |
| `-m, --message <string>` | The commit message.                               |
| `--yes`                  | Apply without asking (required with no terminal). |
| `--deploy`               | Publish the touched flows after the write.        |

Exit codes: 0, 2, 3, 5, 6, 7, 8, 9.

`data` in `--json`: `the apply result: { applyId, proposal?, items, problems, undoable, landed, replayed, rewritten }; at exit 7 for a data removal: error.url holds the app link`

### `cogni undo`

Undo the last push (or a named apply).

| Flag               | What it does                                     |
| ------------------ | ------------------------------------------------ |
| `--apply <string>` | The apply id to undo (default: the last push).   |
| `--yes`            | Undo without asking (required with no terminal). |

Exit codes: 0, 2, 3, 7, 8.

`data` in `--json`: `{ applyId, items, problems }`

## Exit codes

| Code | Meaning                                                                                                                           |
| ---- | --------------------------------------------------------------------------------------------------------------------------------- |
| 0    | done, or nothing to do                                                                                                            |
| 1    | unexpected failure                                                                                                                |
| 2    | usage: a bad flag, or a question needed with no terminal or in --json mode                                                        |
| 3    | not signed in                                                                                                                     |
| 4    | not found (an agent, a confirmation, or a part hidden from you)                                                                   |
| 5    | invalid files (validate or plan errors, a secret in the files or message)                                                         |
| 6    | the agent moved: run cogni pull, then push again                                                                                  |
| 7    | refused, or waiting for the person (confirmation_pending, confirm_in_app, not_permitted, too_large, client_too_old: update cogni) |
| 8    | unavailable and worth retrying (server error, no network, rate limit, the last push not yet recorded)                             |
| 9    | partly applied (an item inconsistent, or a deploy refused)                                                                        |
| 10   | merge conflicts left in the folder                                                                                                |
