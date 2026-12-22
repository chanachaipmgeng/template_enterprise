/**
 * Static catalog self-check.
 * Fails when a menu item lacks status, package, features, or a demo loader,
 * when a wrapped item's wrapper or demo file is missing, or when a missing
 * item is not one of the documented Syncfusion 32.2.x gaps.
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
// The registry is split per group under catalog/registry/: group files hold the items, loaders.ts the demo imports.
const registryDir = join(root, 'src/app/features/catalog/registry');
const source = readdirSync(registryDir)
  .filter((name) => name.endsWith('.ts'))
  .sort()
  .map((name) => readFileSync(join(registryDir, name), 'utf8'))
  .join('\n');

const DOCUMENTED_GAPS = new Map([
  ['sankey', { preview: false, note: 'not exported by @syncfusion/ej2-angular-charts 32.2.9' }],
  ['form-builder', { preview: true, note: 'package starts at 35.1.37' }],
  ['form-renderer', { preview: true, note: 'package starts at 34.2.2' }],
]);

const failures = [];

function fail(message) {
  failures.push(message);
}

function extractBlocks(text) {
  const blocks = [];
  let from = 0;
  while (from < text.length) {
    const start = text.indexOf('define({', from);
    if (start < 0) break;
    let depth = 0;
    let quote = null;
    let escaped = false;
    let lineComment = false;
    let blockComment = false;
    let closed = -1;
    for (let i = start + 'define('.length; i < text.length; i++) {
      const char = text[i];
      const next = text[i + 1];
      if (lineComment) {
        if (char === '\n') lineComment = false;
        continue;
      }
      if (blockComment) {
        if (char === '*' && next === '/') {
          blockComment = false;
          i += 1;
        }
        continue;
      }
      if (quote) {
        if (escaped) {
          escaped = false;
          continue;
        }
        if (char === '\\') {
          escaped = true;
          continue;
        }
        if (char === quote) quote = null;
        continue;
      }
      if (char === '/' && next === '/') {
        lineComment = true;
        i += 1;
        continue;
      }
      if (char === '/' && next === '*') {
        blockComment = true;
        i += 1;
        continue;
      }
      if (char === '"' || char === "'" || char === '`') {
        quote = char;
        continue;
      }
      if (char === '{') depth += 1;
      if (char === '}') {
        depth -= 1;
        if (depth === 0) {
          closed = i;
          break;
        }
      }
    }
    if (closed < 0) {
      fail('Unclosed define() block');
      break;
    }
    blocks.push(text.slice(start, closed + 1));
    from = closed + 1;
  }
  return blocks;
}

function field(block, name) {
  const match = block.match(new RegExp(`${name}:\\s*'([^']*)'`));
  return match ? match[1] : '';
}

function packageField(block) {
  const literal = block.match(/pkg:\s*'([^']*)'/);
  if (literal) return literal[1];
  const ref = block.match(/pkg:\s*(PKG\.\w+)/);
  return ref ? ref[1] : '';
}

function flag(block, name) {
  return new RegExp(`${name}:\\s*true`).test(block);
}

const loaders = new Map();
const loaderRe = /const (\w+): CatalogDemoLoader = \(\) =>\s*import\('([^']+)'\)\.then\(\(m\) => m\.(\w+)\)/g;
for (const match of source.matchAll(loaderRe)) {
  loaders.set(match[1], { specifier: match[2], exportName: match[3] });
}

const blocks = extractBlocks(source);
const counts = { wrapped: 0, partial: 0, missing: 0, preview: 0 };
const ids = new Set();

if (blocks.length !== 100) {
  fail(`Expected 100 define() entries, found ${blocks.length}`);
}

for (const block of blocks) {
  const id = field(block, 'id');
  const status = field(block, 'status');
  const pkg = packageField(block);
  const wrapper = field(block, 'wrapper');
  const demoName = (block.match(/demo:\s*(\w+)/) ?? [])[1] ?? '';
  const preview = flag(block, 'preview');
  const features = block.match(/features:\s*\[([\s\S]*?)\]/);
  const featureCount = features ? (features[1].match(/'[^']+'/g) ?? []).length : 0;

  if (!id) {
    fail('Entry without an id');
    continue;
  }
  if (ids.has(id)) fail(`Duplicate id ${id}`);
  ids.add(id);
  if (!['wrapped', 'partial', 'missing'].includes(status)) fail(`${id} has status "${status || 'missing field'}"`);
  if (!pkg.startsWith('PKG.') && !pkg.startsWith('@syncfusion/')) fail(`${id} has no Syncfusion package`);
  if (featureCount === 0) fail(`${id} has no features`);
  if (!demoName) fail(`${id} has no demo loader`);
  if (preview) counts.preview += 1;
  if (status === 'wrapped' || status === 'partial' || status === 'missing') counts[status] += 1;

  const loader = loaders.get(demoName);
  if (!loader) {
    fail(`${id} demo "${demoName}" is not a CatalogDemoLoader import`);
  } else {
    const demoFile = resolve(registryDir, `${loader.specifier}.ts`);
    if (!existsSync(demoFile)) {
      fail(`${id} demo file is missing: ${demoFile}`);
    } else if (!readFileSync(demoFile, 'utf8').includes(`export class ${loader.exportName}`)) {
      fail(`${id} demo does not export class ${loader.exportName}`);
    }
  }

  if (status === 'wrapped') {
    if (!wrapper.startsWith('src/app/shared/sf/')) fail(`${id} is wrapped without a shared/sf wrapper path`);
    else if (!existsSync(join(root, wrapper))) fail(`${id} wrapper file is missing: ${wrapper}`);
    if (demoName === 'placeholderDemo') fail(`${id} is wrapped but still uses the placeholder demo`);
  } else if (wrapper) {
    fail(`${id} is ${status} but still lists wrapper ${wrapper}`);
  }

  if (status === 'missing') {
    const gap = DOCUMENTED_GAPS.get(id);
    if (!gap) fail(`${id} is missing without a documented 32.2.x gap`);
    else if (gap.preview !== preview) fail(`${id} preview flag should be ${gap.preview}`);
    if (!/pkgNote:\s*'/.test(block)) fail(`${id} documented gap needs a pkgNote`);
  }
}

for (const id of DOCUMENTED_GAPS.keys()) {
  if (!ids.has(id)) fail(`Documented gap ${id} is not in the catalog`);
}

if (counts.wrapped !== 97 || counts.partial !== 0 || counts.missing !== 3 || counts.preview !== 3) {
  fail(`Status drift: wrapped ${counts.wrapped}, partial ${counts.partial}, missing ${counts.missing}, preview ${counts.preview}`);
}

// The shared/sf barrel is the documented public surface: every wrapper must stay exported from it.
const BARREL_EXEMPT = new Set(['SfPreviewGapComponent']);
const sfDir = join(root, 'src/app/shared/sf');
const barrel = readFileSync(join(sfDir, 'index.ts'), 'utf8');
function sfSources(dir) {
  const found = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) found.push(...sfSources(path));
    else if (path.endsWith('.ts') && !/\.(demo|spec)\.ts$/.test(path)) found.push(path);
  }
  return found;
}
let wrappersChecked = 0;
for (const file of sfSources(sfDir)) {
  for (const match of readFileSync(file, 'utf8').matchAll(/export class (Sf\w+)/g)) {
    wrappersChecked += 1;
    if (!BARREL_EXEMPT.has(match[1]) && !new RegExp('\\b' + match[1] + '\\b').test(barrel)) {
      fail('shared/sf/index.ts does not export ' + match[1]);
    }
  }
}

console.log(
  `catalog coverage: ${blocks.length} items, wrapped ${counts.wrapped}, partial ${counts.partial}, missing ${counts.missing}, preview ${counts.preview}`,
);
console.log(`sf barrel: ${wrappersChecked} wrapper classes checked`);
console.log('documented gaps: sankey (32.2.9 has no Sankey), form-builder (needs 35+), form-renderer (needs 34+)');
if (failures.length) {
  for (const message of failures) console.error(`- ${message}`);
  process.exit(1);
}
