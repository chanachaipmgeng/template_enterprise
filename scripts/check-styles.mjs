// Fails when component styles gain a color literal that is not in the baseline.
// Checked: the `styles:` block of every component .ts and every .scss/.css under src/app.
// Flagged literals: hex colors (this includes #000 and #fff), rgb()/rgba()/hsl()/hsla() with numbers.
// Also checked in those files and the global styles (no baseline, keep them at zero): z-index numbers (use --z-*)
// and @media widths outside the breakpoint set (640, 900, 1100, 1280 and their 641 / 901 / 1099 / 1101 / 1281 pairs).
// Use a token from src/styles/tokens (for example var(--good), or color-mix with var(--scrim)) instead of a new literal.
// Run `node scripts/check-styles.mjs --update` only when a literal is really data (swatches, previews).
import { readdirSync, readFileSync, statSync, writeFileSync, existsSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

const root = new URL('../src/app', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const baselinePath = new URL('./style-baseline.json', import.meta.url);
const literalPattern = /#[0-9a-fA-F]{3,8}\b|\b(?:rgba?|hsla?)\(\s*\d[^)]*\)/g;

function* files(dir) {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) yield* files(path);
    else if (/\.(ts|scss|css)$/.test(name) && !name.endsWith('.spec.ts')) yield path;
  }
}

const globalRoot = new URL('../src', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const allowedWidths = new Set([640, 641, 900, 901, 1099, 1100, 1101, 1280, 1281]);

function* globalFiles(dir) {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) {
      if (path !== root) yield* globalFiles(path);
    } else if (/\.(scss|css)$/.test(name) && !path.endsWith(join('tokens', '_scale.scss'))) yield path;
  }
}

function layoutProblems(file, css) {
  const out = [];
  const clean = css.replace(/\/\*[\s\S]*?\*\//g, '');
  for (const match of clean.matchAll(/z-index:\s*(-?\d+)/g)) out.push(`z-index: ${match[1]} (use a --z-* token)`);
  for (const match of clean.matchAll(/@media[^{]*\((?:max|min)-width:\s*([0-9.]+)(px|rem|em)\)/g)) {
    const px = match[2] === 'px' ? Number(match[1]) : Number(match[1]) * 16;
    if (!allowedWidths.has(px)) out.push(`@media width ${match[1]}${match[2]} (allowed: 640, 900, 1100, 1280)`);
  }
  return out.map((message) => `${file}: ${message}`);
}

function cssOf(file, text) {
  if (!file.endsWith('.ts')) return text;
  const block = /styles: `([\s\S]*?)`,?\s*\n?\}\)/.exec(text);
  return block ? block[1] : '';
}

function literalsOf(css) {
  const withoutComments = css.replace(/\/\*[\s\S]*?\*\//g, '');
  const found = (withoutComments.match(literalPattern) ?? []).map((value) => value.toLowerCase().replace(/\s+/g, ' '));
  return [...new Set(found)].sort();
}

const found = {};
const layout = [];
for (const file of files(root)) {
  const text = readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
  const css = cssOf(file, text);
  const literals = literalsOf(css);
  const name = relative(root, file).split(sep).join('/');
  if (literals.length) found[name] = literals;
  layout.push(...layoutProblems(name, css));
}
for (const file of [join(globalRoot, 'styles.scss'), ...globalFiles(join(globalRoot, 'styles'))]) {
  layout.push(...layoutProblems(relative(globalRoot, file).split(sep).join('/'), readFileSync(file, 'utf8').replace(/\r\n/g, '\n')));
}

if (process.argv.includes('--update')) {
  writeFileSync(baselinePath, `${JSON.stringify(found, null, 2)}\n`);
  console.log(`Baseline updated for ${Object.keys(found).length} files.`);
  process.exit(0);
}

const baseline = existsSync(baselinePath) ? JSON.parse(readFileSync(baselinePath, 'utf8')) : {};
const problems = [];
for (const [file, literals] of Object.entries(found)) {
  const allowed = new Set(baseline[file] ?? []);
  const added = literals.filter((value) => !allowed.has(value));
  if (added.length) problems.push(`${file}: ${added.join(', ')}`);
}

if (problems.length) {
  console.error('New color literals (hex, rgb, rgba, hsl) in component styles. Use a token from src/styles/tokens instead:');
  for (const line of problems) console.error(`  ${line}`);
}
if (layout.length) {
  console.error('Layout literals. Use the z-index and breakpoint tokens documented in src/styles/tokens/_scale.scss:');
  for (const line of layout) console.error(`  ${line}`);
}
if (problems.length || layout.length) process.exit(1);
console.log('Component styles use no new color literals, raw z-index numbers or off-scale breakpoints.');
