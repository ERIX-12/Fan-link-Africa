import { chromium } from 'playwright-core';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '../../..');
const output = path.join(root, 'screenshots');
const baseUrl = process.env.BASE_URL ?? 'http://127.0.0.1:3000';
const executablePath = process.env.CHROMIUM_PATH ?? '/ms-playwright/chromium-1243/chrome-linux64/chrome';
const routes = [
  ['home', '/'], ['discover', '/discover'], ['login', '/login'],
  ['register', '/register'], ['supporter-dashboard', '/dashboard'],
  ['business-portal', '/business'], ['business-registration', '/business/register'],
  ['admin-preview', '/admin'], ['help-centre', '/help'],
];
const viewports = [
  ['desktop', { width: 1440, height: 1000 }, false],
  ['mobile', { width: 390, height: 844 }, true],
];

await mkdir(output, { recursive: true });
const browser = await chromium.launch({ headless: true, executablePath, args: ['--no-sandbox'] });
const results = [];
try {
  for (const [screen, route] of routes) {
    for (const [viewportName, viewport, isMobile] of viewports) {
      const context = await browser.newContext({ viewport, isMobile, deviceScaleFactor: 1 });
      const page = await context.newPage();
      await page.route('**/api/catalog/listings*', (requestRoute) => requestRoute.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ page: 1, limit: 20, total: 0, items: [] }),
      }));
      const response = await page.goto(new URL(route, baseUrl).toString(), { waitUntil: 'networkidle', timeout: 30000 });
      if (!response || response.status() !== 200) throw new Error(`${route} returned ${response?.status() ?? 'no response'}`);
      await page.screenshot({ path: path.join(output, `${screen}-${viewportName}.png`), fullPage: true, animations: 'disabled' });
      results.push({ screen, route, viewport: viewportName, status: response.status(), title: await page.title(), file: `${screen}-${viewportName}.png` });
      await context.close();
    }
  }
} finally {
  await browser.close();
}
await writeFile(path.join(output, 'screenshots-manifest.json'), JSON.stringify({ baseUrl, generatedAt: new Date().toISOString(), results }, null, 2));
console.log(`Captured ${results.length} screenshots across ${routes.length} routes.`);
for (const item of results) console.log(`${item.status} ${item.route} (${item.viewport}) -> ${item.file}`);
