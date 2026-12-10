/**
 * Builds lean Syncfusion Tailwind3 light and dark theme bundles
 * under public/assets/themes/ from the packages this template uses.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const nm = join(root, 'node_modules', '@syncfusion');
const outDir = join(root, 'public', 'assets', 'themes');

const LIGHT_THEME_ENTRY = join(nm, 'ej2-tailwind3-theme', 'styles', 'tailwind3-lite.css');
const DARK_THEME_ENTRY = join(nm, 'ej2-tailwind3-dark-theme', 'styles', 'tailwind3-dark-lite.css');

const USED_COMPONENT_STYLES = [
  'ej2-icons/styles/tailwind3.css',
  'ej2-base/styles/tailwind3-lite.css',
  'ej2-buttons/styles/tailwind3-lite.css',
  'ej2-inputs/styles/tailwind3-lite.css',
  'ej2-popups/styles/tailwind3-lite.css',
  'ej2-lists/styles/tailwind3-lite.css',
  'ej2-splitbuttons/styles/tailwind3-lite.css',
  'ej2-dropdowns/styles/tailwind3-lite.css',
  'ej2-calendars/styles/tailwind3-lite.css',
  'ej2-navigations/styles/tailwind3-lite.css',
  'ej2-notifications/styles/tailwind3-lite.css',
  'ej2-layouts/styles/tailwind3-lite.css',
  'ej2-grids/styles/tailwind3-lite.css',
  'ej2-kanban/styles/tailwind3-lite.css',
  'ej2-schedule/styles/tailwind3-lite.css',
  'ej2-treegrid/styles/tailwind3-lite.css',
  'ej2-gantt/styles/tailwind3-lite.css',
  'ej2-pivotview/styles/tailwind3-lite.css',
  'ej2-interactive-chat/styles/tailwind3-lite.css',
  'ej2-inplace-editor/styles/tailwind3-lite.css',
  'ej2-richtexteditor/styles/tailwind3-lite.css',
  'ej2-image-editor/styles/tailwind3-lite.css',
  'ej2-blockeditor/styles/tailwind3-lite.css',
  'ej2-diagrams/styles/tailwind3-lite.css',
  'ej2-barcode-generator/styles/tailwind3-lite.css',
  'ej2-querybuilder/styles/tailwind3-lite.css',
  'ej2-multicolumn-combobox/styles/tailwind3-lite.css',
  'ej2-ribbon/styles/tailwind3-lite.css',
  'ej2-filemanager/styles/tailwind3-lite.css',
];

// These 32.2.x packages ship no styles/tailwind3-lite.css. They are canvas or SVG
// and take color from the token header: charts (including stock, bullet, smith,
// sparkline, and range navigator), circulargauge, lineargauge, heatmap, maps,
// treemap, and progressbar.

function stripCommentsAndExternalImports(css) {
  return css
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/@import\s*(?:url\([^)]*\)|"[^"]*"|'[^']*')\s*;?/gi, (m) =>
      m.includes('fonts.googleapis.com') ? '' : m,
    );
}

function compactWhitespace(css) {
  return css.replace(/\s+/g, ' ').replace(/\s*([{};])\s*/g, '$1').replace(/;\}/g, '}').trim();
}

function extractThemeTokenHeader(filePath) {
  const raw = readFileSync(filePath, 'utf8');
  const marker = raw.indexOf('.e-control,.e-css');
  const slice = marker > 0 ? raw.slice(0, marker) : raw.slice(0, 40_000);
  return compactWhitespace(stripCommentsAndExternalImports(slice));
}

if (!existsSync(LIGHT_THEME_ENTRY) || !existsSync(DARK_THEME_ENTRY)) {
  console.error('[build-sf-themes] Syncfusion theme packages not found; aborting theme build.');
  process.exit(1);
}

const lightTokens = extractThemeTokenHeader(LIGHT_THEME_ENTRY);
const darkTokens = extractThemeTokenHeader(DARK_THEME_ENTRY);
const chunks = [];

for (const rel of USED_COMPONENT_STYLES) {
  const fullPath = join(nm, rel);
  if (!existsSync(fullPath)) {
    console.error(`[build-sf-themes] Missing ${rel}`);
    process.exit(1);
  }
  chunks.push(compactWhitespace(stripCommentsAndExternalImports(readFileSync(fullPath, 'utf8'))));
}

mkdirSync(outDir, { recursive: true });
const shared = chunks.join('\n');
const lightCss = `${lightTokens}\n${shared}\n`;
const darkCss = `${darkTokens}\n${shared}\n`;
writeFileSync(join(outDir, 'tailwind3.css'), lightCss, 'utf8');
writeFileSync(join(outDir, 'tailwind3-dark.css'), darkCss, 'utf8');
console.log(
  `[build-sf-themes] built tailwind3.css (${Math.round(Buffer.byteLength(lightCss) / 1024)} KB) & tailwind3-dark.css (${Math.round(Buffer.byteLength(darkCss) / 1024)} KB)`,
);
