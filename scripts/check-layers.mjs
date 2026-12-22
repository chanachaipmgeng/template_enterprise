// Keeps the import direction of src/app: features and layout -> shared -> core.
//   core    may import nothing from shared, layout or features
//   shared  may import nothing from layout or features
// layout (the shell) composes the menu from feature data, so layout -> features is allowed.
// A shared piece that needs data owned by a feature takes it through an InjectionToken (see COMMAND_SOURCES in
// shared/ui/command-palette), and the shell provides it.
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve('src/app');
const FORBIDDEN = {
  core: ['shared', 'layout', 'features'],
  shared: ['layout', 'features'],
};

function walk(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else if (e.name.endsWith('.ts')) out.push(p);
  }
  return out;
}

const bad = [];
for (const file of walk(ROOT)) {
  const rel = path.relative(ROOT, file).replace(/\\/g, '/');
  const layer = rel.split('/')[0];
  const banned = FORBIDDEN[layer];
  if (!banned) continue;
  const text = fs.readFileSync(file, 'utf8');
  for (const m of text.matchAll(/(?:from|import)\s*\(?\s*'(\.[^']*)'/g)) {
    const target = path.relative(ROOT, path.resolve(path.dirname(file), m[1])).replace(/\\/g, '/');
    const top = target.split('/')[0];
    if (banned.includes(top)) bad.push(`${rel}: ${layer} must not import ${top} (${m[1]})`);
  }
}

if (bad.length) {
  console.error(`Layer check failed (${bad.length}):\n  ${bad.join('\n  ')}`);
  process.exit(1);
}
console.log('layers: core, shared and layout import only downward');
