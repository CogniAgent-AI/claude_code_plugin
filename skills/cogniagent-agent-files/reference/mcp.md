# CogniAgent MCP tools for agent files

The server is `cogniagent`. These are the tools that read or change an agent's files and history.
`agentId` comes from `list_agents`.

| Tool                   | What it does                                                               | Changes the live agent?                 |
| ---------------------- | -------------------------------------------------------------------------- | --------------------------------------- |
| `export_agent_files`   | Download the agent as files                                                | No                                      |
| `plan_agent_changes`   | Preview a change; returns a `planId` (valid 15 minutes)                    | No                                      |
| `apply_agent_changes`  | Apply a plan. Ask the person first. `confirm` is refused                   | **Yes**                                 |
| `undo_agent_apply`     | Undo the latest apply. Ask the person first                                | **Yes**                                 |
| `agent_history`        | Read the agent's versions                                                  | No                                      |
| `restore_agent_commit` | Plan going back to an earlier version; apply it with `apply_agent_changes` | No (a plan), but the plugin asks anyway |

A data removal (`requiresConfirm`) cannot be confirmed here. Tell the person to finish it in the
app: Agent files, the plan dialog.
