# When a command does not go through

Find the code in the first column (it is in `error.code` or in `problems`). The server's own
sentence is in `error.message`: tell the person that, in plain words.

## Signing in and the CLI itself

| You see                                               | It means                                           | Next step                                                                                                                                                        |
| ----------------------------------------------------- | -------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Exit 3, "not signed in", `unauthorized`               | No token, or it expired or was revoked             | Run `cogni login` in the background, tell the person the code and the link it prints, wait. Or ask them to type `! cogni login`. Never read the sign-in file     |
| `client_too_old` (exit 7)                             | This `cogni` is older than the server accepts      | Tell the person to install the newest one: `npm i -g <the cogni tarball they were given>`, then run the same command again. The plugin README has the full steps |
| `rate_limited`, `busy`, `busy_retry`                  | Too many requests, or someone is saving right now  | Wait `retryAfter` seconds, then run the same command once. Do not loop                                                                                           |
| `not_found`                                           | No such agent, or the person cannot reach it       | Check the agent id or key with the person                                                                                                                        |
| `invalid_body`, `invalid_query`, `method_not_allowed` | The CLI and server disagree: a bug or an old CLI   | Update the CLI. If it persists, tell the person and stop                                                                                                         |
| `object_mismatch`                                     | The server could not read a version; support knows | Tell the person; do not retry                                                                                                                                    |

## Pulling

| You see                                                               | It means                                       | Next step                                                                                        |
| --------------------------------------------------------------------- | ---------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| `partial_view`                                                        | Parts of the agent are hidden from this person | Nothing: cogni downloads the simpler form itself. Tell the person they only see their part       |
| `no_state`                                                            | The version is still being prepared            | Wait a few seconds and pull again                                                                |
| `too_large` (exit 7)                                                  | The version was too big to record              | Not retryable. Tell the person; pulling uses the simpler download                                |
| `purged`                                                              | A file was removed from history on purpose     | Nothing to fix; the file is empty in old versions                                                |
| `not_a_parent`                                                        | That version is not in this agent's history    | Pull again (`cogni pull`)                                                                        |
| Markers `<<<<<<< local` / `=======` / `>>>>>>> remote` (pull exit 10) | Your edit and a colleague's overlap in a file  | Edit the file to the version the person wants, remove the markers, validate. Never use `--force` |

## Planning and pushing

| You see                                                                                                               | It means                                                                        | Next step                                                                                         |
| --------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| `changed_elsewhere`, `not_fast_forward` (exit 6)                                                                      | Someone saved the same part, or other changes landed, since you pulled          | `cogni pull`, resolve markers, `cogni validate --json`, `cogni plan --json`, ask the person again |
| `plan_problems`, `invalid_path`, `invalid_text`, `unsupported_mode`, `platform_path`, `path_conflict`, `unknown_blob` | A file has a problem at the path shown                                          | Fix that file (the message says where), validate, plan again                                      |
| `secret_in_logic`, `message_has_secret`                                                                               | A secret is in a file or in the message                                         | Remove it. Use a variable of type `secret`. Never keep or repeat the secret                       |
| `no_changes`                                                                                                          | Nothing differs from the version pulled                                         | Nothing to push                                                                                   |
| `staging_full`, `too_large_body`                                                                                      | Too much was sent at once                                                       | Push fewer files, or wait an hour                                                                 |
| `proposal_not_found`, `proposal_expired`, `plan_unusable`                                                             | The plan is gone or too old                                                     | `cogni plan` again, ask the person again                                                          |
| `in_progress`, `claim_lost`                                                                                           | The same push is running, or a retry took it over                               | Wait the seconds it says and run `cogni push` once more; it shows what happened                   |
| `validation_unavailable`                                                                                              | The server cannot check changes right now                                       | Wait a minute and run the same command again                                                      |
| `apply_refused`, `not_permitted`, `migration_failed`                                                                  | The change was not applied (nothing written), or the person may not change that | Tell the person the message; do not retry blind                                                   |
| `inconsistent` (exit 9)                                                                                               | Written, but a coworker file changed elsewhere meanwhile                        | `cogni pull`, check that file, push again                                                         |
| `deploy_refused` (exit 9)                                                                                             | A flow could not be published                                                   | Tell the person which flow and why; the rest was applied                                          |

## Removing data

| You see                                    | It means                                                      | Next step                                                                                                     |
| ------------------------------------------ | ------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| `confirmation_pending` (exit 7)            | The change deletes data and waits for the person in the app   | Give the person `error.url`. When they say they allowed it, run `cogni push` again. Never confirm it yourself |
| `confirmation_refused`                     | The person pressed "Don't allow"                              | Do not push the removal again. Ask what they want instead                                                     |
| `confirmation_expired`                     | The link was not used in time                                 | `cogni plan` again, push, and give the person the new link                                                    |
| `confirm_in_app`, `confirmations_full`     | It must be finished in the app, or too many links are waiting | Tell the person what the message says                                                                         |
| `no_removals`, `confirmation_not_found`    | The plan removes nothing, or the link is not theirs           | Plan again                                                                                                    |
| `force_not_supported`, `ref_not_supported` | Going back to an earlier version is a restore                 | Tell the person to open History in the app                                                                    |

## Undoing

| You see            | It means                                                | Next step                                    |
| ------------------ | ------------------------------------------------------- | -------------------------------------------- |
| `undo_unavailable` | Not the latest push, or its items changed since         | Tell the person to use History in the app    |
| `undo_install`     | The latest apply was an install, which cannot be undone | An install is reverted by deleting the agent |

## Signing in (cogni login)

| You see                        | It means                                                                     | Next step                                                                                                     |
| ------------------------------ | ---------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| `two_factor_required` (exit 7) | The account must have two-factor sign-in before a token can be made, or used | Tell the person: "Set up two-factor authentication in the app, then try again." Then run `cogni login` again  |
| `access_denied`                | The sign-in was not allowed; its reason is one of the next four              | See the reasons below                                                                                         |
| `denied`                       | The person pressed Deny in the app                                           | Do not start another login unless they ask                                                                    |
| `token_limit`                  | The person has too many active tokens                                        | Tell them to revoke one in Settings, then run `cogni login` again                                             |
| `mint_failed`                  | The token could not be made                                                  | Run `cogni login` again                                                                                       |
| `already_issued`               | This sign-in was already used; a token was made                              | Run `cogni login` again. The old token is in Settings, under the name shown, if the person wants to revoke it |
| `expired_token`                | The code was not approved in time                                            | Run `cogni login` again and ask the person to approve sooner                                                  |

## Which agent, which host

| You see                       | It means                                                 | Next step                                                                    |
| ----------------------------- | -------------------------------------------------------- | ---------------------------------------------------------------------------- |
| `workspace_required` (exit 2) | The token reaches several workspaces and none was chosen | Ask the person which workspace, then add `--workspace <id>`                  |
| `ambiguous_agent` (exit 2)    | More than one agent has that name                        | Ask the person which one; pull by its id, or add `--workspace <id>`          |
| `host_required` (exit 2)      | `COGNI_TOKEN` is set without `COGNI_HOST` or `--host`    | Set `COGNI_HOST` to the app address beside it. Never print the token         |
| `host_mismatch`               | The folder came from one app, and another was asked for  | Drop `--host` and `COGNI_HOST`, or pull from the other app into a new folder |
| `not_signed_in` (exit 3)      | No stored token for this app                             | Run `cogni login` (see the first table)                                      |

## Problems in the folder or the run

| You see                                               | It means                                                           | Next step                                                                                                         |
| ----------------------------------------------------- | ------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------- |
| `not_a_cogni_folder`, `no_base`, `no_state_file`      | This is not a pulled agent folder, or its record is damaged        | Run `cogni pull <agent>` into a new folder. Never edit `.cogni/state.json`                                        |
| `no_plan`                                             | `push` found no plan to confirm                                    | Run `cogni plan`, show the person, then push                                                                      |
| `invalid_files`                                       | `validate` or the plan found errors in the files                   | Fix the problems listed (file and line), then run the command again                                               |
| `merge_conflicts`                                     | Overlapping edits are left in the folder (exit 10)                 | Resolve the markers, validate, plan again                                                                         |
| `unsafe_path`, `symlink_in_path`                      | A path or link is not safe to read or write                        | Remove or rename it; the message names it                                                                         |
| `locked`                                              | Another cogni is working in this folder                            | Wait for it to finish, then run the command again. If none runs, ask the person before removing `.cogni/cli/lock` |
| `push_not_recorded` (exit 8)                          | The last push is still being written down                          | Wait a minute and run the command again                                                                           |
| `timeout`, `network`, `fetch_incomplete` (exit 8)     | The server did not answer, no network, or a download was cut short | Run the same command again once; if it repeats, tell the person                                                   |
| `object_missing`, `bad_answer`, `unexpected`, `usage` | A bug, a damaged answer, or a bad flag                             | `usage`: check the flags in `cli.md`. The others: tell the person; do not retry blind                             |
