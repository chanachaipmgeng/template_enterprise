// Fails when a component `styles:` block gains a hex color that is not in the baseline.
// Use a token from src/styles/tokens (for example var(--good)) instead of a new literal.
// Run `node scripts/check-styles.mjs --update` only when a literal is really data (swatches, previews).
import { readdirSync, readFileSync, statSync, writeFileSync, existsSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

const root = new URL('../src/app', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const baselinePath = new URL('./style-hex-baseline.json', import.meta.url);
const hexPattern = /#[0-9a-fA-F]{3,8}\b/g;

function* files(dir) {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) yield* files(path);
    else if (name.endsWith('.ts') && !name.endsWith('.spec.ts')) yield path;
  }
}

const found = {};
for (const file of files(root)) {
  const text = readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
  const block = /styles: `([\s\S]*?)`,?\s*\n?\}\)/.exec(text);
  if (!block) continue;
  const hexes = [...new Set((block[1].match(hexPattern) ?? []).map((value) => value.toLowerCase()))].sort();
  if (hexes.length) found[relative(root, file).split(sep).join('/')] = hexes;
}

if (process.argv.includes('--update')) {
  writeFileSync(baselinePath, `${JSON.stringify(found, null, 2)}\n`);
  console.log(`Baseline updated for ${Object.keys(found).length} files.`);
  process.exit(0);
}

const baseline = existsSync(baselinePath) ? JSON.parse(readFileSync(baselinePath, 'utf8')) : {};
const problems = [];
for (const [file, hexes] of Object.entries(found)) {
  const allowed = new Set(baseline[file] ?? []);
  const added = hexes.filter((hex) => !allowed.has(hex));
  if (added.length) problems.push(`${file}: ${added.join(', ')}`);
}

if (problems.length) {
  console.error('New hex colors in component styles. Use a token from src/styles/tokens instead:');
  for (const line of problems) console.error(`  ${line}`);
  process.exit(1);
}
console.log('Component styles use no new hex colors.');
