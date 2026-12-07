// PreToolUse hook of the CogniAgent plugin. A convenience, not the guard (P5 G19): it asks before
// a command that changes the live agent, and refuses the ways a model could read the token.
// Data removals are guarded by the server (G12), never by this file. It never blocks anything
// because of its own failure: on any error, or with no Node at all (the hook's shell `|| exit 0`),
// it stays silent and the normal permission flow runs.

const ASK_TOOLS = /(^|__)(apply_agent_changes|undo_agent_apply|restore_agent_commit)$/;
const MCP_REASONS = {
  apply_agent_changes:
    'apply_agent_changes changes the live agent. Allow it only after you have seen the plan.',
  undo_agent_apply: 'undo_agent_apply reverts the latest change on the live agent.',
  restore_agent_commit:
    'restore_agent_commit plans going back to an earlier version of the agent. Allow it only if you asked for that.',
};
const CLI_REASONS = {
  push: 'cogni push sends your edits to the live agent. Allow it only after you have seen the plan.',
  undo: 'cogni undo reverts the last push on the live agent.',
  'pull --force': 'cogni pull --force throws away your local edits.',
};
const FLAGS_WITH_VALUE = new Set(['-C', '--host']);
const DENY_TOKEN_REASON =
  'Reading the CogniAgent sign-in token is not allowed. Use the cogni commands instead.';

/** Paths and commands compared in one form: forward slashes, lower case. */
const normal = (text) =>
  String(text ?? '')
    .replace(/\\/g, '/')
    .toLowerCase();

/** The sign-in file, or the folder that holds it, by any spelling (globs, either slash). */
const SECRET_PATH = [
  /credentials\.json|credentials\*/,
  /(^|[^a-z0-9_])cogni\/(cred|\*|\?)/, // .../cogni/cred*, .../cogni/*
  /(\.config|appdata\/local|localappdata|xdg_config_home)\/cogni($|[^a-z0-9_-])/, // the folder
];
const touchesSecret = (text) => SECRET_PATH.some((pattern) => pattern.test(normal(text)));

/** Splits a shell line into words. Quotes inside a word are dropped, so `pu''sh` reads as `push`. */
function words(segment) {
  return segment.replace(/["']/g, '').split(/\s+/).filter(Boolean);
}

/** Each `cogni` call in a command line: its first two non-flag words and every word after it. */
export function cogniCalls(command) {
  const calls = [];
  for (const segment of String(command).split(/[;&|\n()`]+|\$\(/)) {
    const tokens = words(segment);
    for (let i = 0; i < tokens.length; i += 1) {
      const base = (tokens[i].replace(/\\/g, '/').split('/').pop() ?? '').toLowerCase();
      if (!/^cogni(\.exe|\.cmd|\.ps1|\.mjs)?$/.test(base)) continue;
      const rest = [];
      const all = [];
      for (let j = i + 1; j < tokens.length; j += 1) {
        const token = tokens[j];
        all.push(token);
        if (token.startsWith('-')) {
          if (FLAGS_WITH_VALUE.has(token)) j += 1;
          continue;
        }
        if (rest.length < 2) rest.push(token);
      }
      calls.push({ rest, all });
    }
  }
  return calls;
}

/** The decision for one command line, or null. Deny comes before ask. */
function decideCommand(command) {
  if (touchesSecret(command)) return { decision: 'deny', reason: DENY_TOKEN_REASON };
  const calls = cogniCalls(command);
  if (calls.some(({ rest }) => rest[0] === 'auth' && rest[1] === 'header')) {
    return { decision: 'deny', reason: DENY_TOKEN_REASON };
  }
  for (const key of ['push', 'undo']) {
    if (calls.some(({ rest }) => rest[0] === key)) {
      return { decision: 'ask', reason: CLI_REASONS[key] };
    }
  }
  if (calls.some(({ rest, all }) => rest[0] === 'pull' && all.includes('--force'))) {
    return { decision: 'ask', reason: CLI_REASONS['pull --force'] };
  }
  return null;
}

/** The decision for one tool call: { decision, reason } or null (no opinion). */
export function decide(input) {
  const tool = String(input?.tool_name ?? '');
  const args = input?.tool_input ?? {};
  if (tool === 'Bash' || tool === 'PowerShell') return decideCommand(args.command ?? '');
  if (tool === 'Read') {
    return touchesSecret(args.file_path) ? { decision: 'deny', reason: DENY_TOKEN_REASON } : null;
  }
  if (tool === 'Grep' || tool === 'Glob') {
    const place = [args.path, args.glob, args.pattern].filter(Boolean).join(' ');
    // A Grep pattern is a search text, not a place: only path and glob count there.
    const looked = tool === 'Grep' ? [args.path, args.glob].filter(Boolean).join(' ') : place;
    return touchesSecret(looked) ? { decision: 'deny', reason: DENY_TOKEN_REASON } : null;
  }
  if (tool.startsWith('mcp__') && ASK_TOOLS.test(tool)) {
    const name = tool.split('__').pop() ?? '';
    return { decision: 'ask', reason: MCP_REASONS[name] ?? 'This changes the live agent.' };
  }
  return null;
}

export function output(result) {
  return JSON.stringify({
    hookSpecificOutput: {
      hookEventName: 'PreToolUse',
      permissionDecision: result.decision,
      permissionDecisionReason: result.reason,
    },
  });
}

async function main() {
  let text = '';
  for await (const chunk of process.stdin) text += chunk;
  const result = decide(JSON.parse(text));
  if (result) process.stdout.write(`${output(result)}\n`);
}

if (process.argv[1]?.endsWith('ask-before-apply.mjs')) {
  main().catch(() => {});
}
