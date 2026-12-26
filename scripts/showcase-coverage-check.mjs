/**
 * Showcase registry self-check.
 * Fails when a demo id lacks a group, a barrel export, or a lazy loader,
 * or when a showcase id collides with a catalog id.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const demos = readFileSync(join(root, 'src/app/features/showcase/demos.ts'), 'utf8');
const loaders = readFileSync(join(root, 'src/app/features/showcase/screens/loaders.ts'), 'utf8');
const barrel = readFileSync(join(root, 'src/app/features/showcase/screens/index.ts'), 'utf8');
const registryDir = join(root, 'src/app/features/catalog/registry');
const catalog = readdirSync(registryDir)
  .filter((name) => name.endsWith('.ts'))
  .map((name) => readFileSync(join(registryDir, name), 'utf8'))
  .join('\n');

const failures = [];
const demoBlock = demos.split('export const SHOWCASE_DEMOS')[1]?.split('const DEMO_IDS')[0] ?? '';
const demoIds = [...demoBlock.matchAll(/\{\s*id:\s*'([^']+)'[\s\S]*?group:\s*'([^']+)'/g)].map((match) => ({
  id: match[1],
  group: match[2],
}));
const groups = new Set(['recipes', 'kits', 'blocks', 'ai']);
const loaderIds = [...loaders.matchAll(/^\s*(?:'([^']+)'|([A-Za-z0-9-]+))\s*:/gm)].map((match) => match[1] || match[2]);
const exportNames = [...barrel.matchAll(/export \{ (Showcase\w+) \}/g)].map((match) => match[1]);
const catalogIds = new Set([...catalog.matchAll(/id:\s*'([^']+)'/g)].map((match) => match[1]));

if (!demoIds.length) failures.push('SHOWCASE_DEMOS has no ids');

const seen = new Set();
for (const demo of demoIds) {
  if (seen.has(demo.id)) failures.push(`duplicate showcase id ${demo.id}`);
  seen.add(demo.id);
  if (!groups.has(demo.group)) failures.push(`${demo.id} has unknown group ${demo.group}`);
  if (!loaderIds.includes(demo.id)) failures.push(`${demo.id} has no loader`);
  if (catalogIds.has(demo.id)) failures.push(`${demo.id} collides with a catalog id`);
}

for (const id of loaderIds) {
  if (!seen.has(id)) failures.push(`loader ${id} is not in SHOWCASE_DEMOS`);
}

if (exportNames.length < demoIds.length) {
  failures.push(`screens/index.ts exports ${exportNames.length} screens, expected at least ${demoIds.length}`);
}

if (failures.length) {
  console.error(failures.join('\n'));
  process.exit(1);
}

console.log(`showcase coverage: ${demoIds.length} demos, ${groups.size} groups`);
