// Renders `reference/cli.md` from the CLI's command table (src/table.ts). Pure: the same table
// gives the same text. build-reference.mjs writes it; a test fails while the file is stale (G14).

const flagCell = (flag) => {
  if (flag.short && flag.short === flag.name) return `\`-${flag.name} <${flag.type}>\``;
  const short = flag.short ? `-${flag.short}, ` : '';
  const value = flag.type === 'boolean' ? '' : ` <${flag.type}>`;
  return `\`${short}--${flag.name}${value}\``;
};

const flagTable = (flags) => [
  '| Flag | What it does |',
  '|---|---|',
  ...flags.map((f) => `| ${flagCell(f)} | ${f.description} |`),
];

export function renderCliReference({ COMMANDS, EXIT_CODES, GLOBAL_FLAGS }) {
  const lines = [
    '# cogni command reference',
    '',
    '<!-- Generated from packages/cogni-cli/src/table.ts by scripts/build-reference.mjs. Do not edit. -->',
    '',
    'Always add `--json` when you run a command. It prints one object:',
    '`{ ok, command, exitCode, data?, problems?, error?: { code, message, retryAfter?, url? } }`.',
    '',
    '## Global flags',
    '',
    ...flagTable(GLOBAL_FLAGS),
    '',
    '## Commands',
  ];
  for (const command of COMMANDS.filter((c) => !c.hidden)) {
    const usage = ['cogni', command.name, command.usage].filter(Boolean).join(' ');
    lines.push('', `### \`${usage}\``, '', command.summary, '');
    if (command.flags.length > 0) lines.push(...flagTable(command.flags), '');
    lines.push(`Exit codes: ${command.exitCodes.join(', ')}.`, '');
    lines.push(`\`data\` in \`--json\`: \`${command.jsonData}\``);
  }
  lines.push('', '## Exit codes', '', '| Code | Meaning |', '|---|---|');
  for (const { code, meaning } of EXIT_CODES) lines.push(`| ${code} | ${meaning} |`);
  return `${lines.join('\n')}\n`;
}
