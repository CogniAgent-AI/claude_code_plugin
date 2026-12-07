// Writes reference/cli.md from the CLI's command table. `--check` only compares (exit 1 when stale).
// The table is TypeScript with no imports, so esbuild strips its types and Node imports the result.
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { renderCliReference } from './render-cli-reference.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const pluginRoot = join(here, '..');
export const REFERENCE_PATH = join(pluginRoot, 'skills/cogniagent-agent-files/reference/cli.md');
const TABLE_PATH = join(pluginRoot, '../src/table.ts');

export async function generate() {
  const { transform } = await import('esbuild');
  const { code } = await transform(readFileSync(TABLE_PATH, 'utf8'), {
    loader: 'ts',
    format: 'esm',
  });
  const table = await import(`data:text/javascript;base64,${Buffer.from(code).toString('base64')}`);
  // Formatted as the repo's `format:check` wants it, so the generated file is also prettier-clean.
  const prettier = await import('prettier');
  const options = (await prettier.resolveConfig(REFERENCE_PATH)) ?? {};
  return prettier.format(renderCliReference(table), { ...options, filepath: REFERENCE_PATH });
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const text = await generate();
  if (process.argv.includes('--check')) {
    let current = '';
    try {
      current = readFileSync(REFERENCE_PATH, 'utf8');
    } catch {
      /* missing counts as stale */
    }
    if (current !== text) {
      console.error('reference/cli.md is stale: run node scripts/build-reference.mjs');
      process.exit(1);
    }
  } else {
    writeFileSync(REFERENCE_PATH, text);
    console.log(`wrote ${REFERENCE_PATH}`);
  }
}
