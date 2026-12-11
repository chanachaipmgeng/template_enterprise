import { chromium } from 'playwright-core';

const base = 'http://127.0.0.1:4408';
const samples = [
  'smart-paste',
  'datagrid',
  'ai-assistview',
  'rich-text-editor',
  'avatar',
  'charts',
  'button',
  'calendar',
  'textbox',
  'query-builder',
  'dropdown-list',
  'accordion',
  'message',
  'sparkline',
  'sankey',
  'form-builder',
  'form-renderer',
  'modern-rich-text-editor',
  'inline-ai-assist',
];

const browser = await chromium.launch({
  executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  headless: true,
});
const page = await browser.newPage();
const consoleErrors = [];
page.on('pageerror', (error) => consoleErrors.push(`pageerror: ${error.message}`));
page.on('console', (msg) => {
  if (msg.type() === 'error') consoleErrors.push(`console: ${msg.text()}`);
});

await page.goto(`${base}/login`, { waitUntil: 'networkidle' });
await page.getByRole('button', { name: 'เข้าใช้แบบเดโม' }).click();
await page.waitForURL('**/home');

await page.goto(`${base}/catalog`, { waitUntil: 'networkidle' });
await page.getByRole('heading', { name: 'แคตตาล็อกคอมโพเนนต์' }).waitFor();
const totals = await page.locator('.cat-totals dd').allTextContents();
const labels = await page.locator('.cat-totals dt').allTextContents();
const overview = Object.fromEntries(labels.map((label, index) => [label, totals[index]]));

const visits = [];
for (const id of samples) {
  const before = consoleErrors.length;
  await page.goto(`${base}/catalog/${id}`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(600);
  const heading = await page.locator('h1').first().textContent().catch(() => '');
  const status = await page.locator('.cat-status').first().textContent().catch(() => '');
  const note = await page.locator('.cat-demo-note').textContent().catch(() => '');
  const body = (await page.locator('app-catalog-demo-shell, app-catalog-demo-host').innerText().catch(() => '')).replace(/\s+/g, ' ').slice(0, 500);
  visits.push({
    id,
    heading: (heading ?? '').trim(),
    status: (status ?? '').trim(),
    note: (note ?? '').trim(),
    body,
    newErrors: consoleErrors.slice(before),
  });
}

console.log(JSON.stringify({ overview, visits, consoleErrors }, null, 2));
await browser.close();
