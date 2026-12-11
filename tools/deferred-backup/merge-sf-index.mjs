import { execFileSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';

const repo = process.argv[2];
const outFile = process.argv[3];
const branches = process.argv.slice(4);

function show(branch) {
  return execFileSync('git', ['show', `${branch}:src/app/shared/sf/index.ts`], {
    cwd: repo,
    encoding: 'utf8',
  });
}

function parse(text, label) {
  const re = /export\s+(?:type\s+)?\{([\s\S]*?)\}\s+from\s+['"]([^'"]+)['"]\s*;/g;
  const blocks = [];
  let match;
  while ((match = re.exec(text))) {
    const names = match[1]
      .split(',')
      .map((part) => part.trim())
      .filter(Boolean);
    blocks.push({ from: match[2], names });
  }
  const fromCount = (text.match(/\bfrom\s+['"]/g) ?? []).length;
  if (blocks.length !== fromCount) {
    throw new Error(`${label}: parsed ${blocks.length} export blocks, found ${fromCount} from-clauses`);
  }
  return blocks;
}

function bare(name) {
  return name.replace(/^type\s+/, '');
}

const order = [];
const byPath = new Map();

for (const branch of branches) {
  for (const block of parse(show(branch), branch)) {
    if (!byPath.has(block.from)) {
      order.push(block.from);
      byPath.set(block.from, []);
    }
    const list = byPath.get(block.from);
    for (const name of block.names) {
      const key = bare(name);
      const index = list.findIndex((existing) => bare(existing) === key);
      if (index === -1) {
        list.push(name);
        continue;
      }
      const existing = list[index];
      if (existing.startsWith('type ') && !name.startsWith('type ')) {
        list[index] = name;
      }
    }
  }
}

function formatBlock(from, names) {
  if (names.length <= 3 && names.join(', ').length < 88) {
    return `export { ${names.join(', ')} } from '${from}';`;
  }
  return `export {\n  ${names.join(',\n  ')},\n} from '${from}';`;
}

const body = `${order.map((from) => formatBlock(from, byPath.get(from))).join('\n')}\n`;
writeFileSync(outFile, body);
console.log(`wrote ${order.length} modules, ${[...byPath.values()].reduce((sum, names) => sum + names.length, 0)} names`);
