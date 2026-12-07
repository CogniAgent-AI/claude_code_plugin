// Copies the plugin to the public marketplace repo's checkout (Q6): node scripts/sync-public.mjs
// <target-dir>. Refuses while reference/cli.md is stale, so the public copy never teaches commands
// the CLI no longer has. Copies files only; the target's own Git is the owner's to commit.
import { cpSync, mkdirSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { REFERENCE_PATH, generate } from './build-reference.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const pluginRoot = join(here, '..');
const target = process.argv[2] ? resolve(process.argv[2]) : '';

if (!target) {
  console.error('usage: node scripts/sync-public.mjs <target-dir>');
  process.exit(2);
}
let current = '';
try {
  current = readFileSync(REFERENCE_PATH, 'utf8');
} catch {
  /* missing counts as stale */
}
if (current !== (await generate())) {
  console.error(
    'reference/cli.md is stale: run node scripts/build-reference.mjs, then sync again.',
  );
  process.exit(1);
}
mkdirSync(target, { recursive: true });
cpSync(pluginRoot, target, {
  recursive: true,
  filter: (source) => !source.includes('__tests__') && !source.endsWith('.test.ts'),
});
console.log(`copied the plugin to ${target}`);
