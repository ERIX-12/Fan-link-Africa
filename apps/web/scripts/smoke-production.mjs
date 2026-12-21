import { chromium } from 'playwright-core';

const frontendUrl = (process.env.FANLINK_PRODUCTION_URL ?? 'https://fanlink-africa-7kqu.onrender.com').replace(/\/$/, '');
const apiUrl = (process.env.FANLINK_PRODUCTION_API_URL ?? 'https://fanlink-africa-api-7kqu.onrender.com').replace(/\/$/, '');
const routes = ['/', '/login', '/register', '/business/register', '/help'];

async function requestWithRetry(url) {
  let lastError;
  for (let attempt = 1; attempt <= 3; attempt += 1) {
    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(45000), headers: { accept: 'application/json' } });
      if (response.ok) return response;
      lastError = new Error(url + ' returned HTTP ' + response.status);
      if (response.status < 500) break;
    } catch (error) {
      lastError = error;
    }
    if (attempt < 3) await new Promise(resolve => setTimeout(resolve, attempt * 4000));
  }
  throw lastError ?? new Error('Request failed: ' + url);
}

const live = await requestWithRetry(apiUrl + '/api/health');
const liveData = await live.json();
if (liveData.status !== 'ok' || liveData.service !== 'fanlink-api') {
  throw new Error('API liveness response was invalid: ' + JSON.stringify(liveData));
}

const ready = await requestWithRetry(apiUrl + '/api/health/ready');
const readyData = await ready.json();
if (readyData.status !== 'ready' || readyData.dependencies?.postgres !== 'ok') {
  throw new Error('API/database readiness failed: ' + JSON.stringify(readyData));
}
console.log('Production API and PostgreSQL readiness: PASS');

const browser = await chromium.launch({ headless: true, args: ['--no-sandbox'] });
const failures = [];
try {
  for (const route of routes) {
    const page = await browser.newPage({ viewport: { width: 1365, height: 900 } });
    const pageErrors = [];
    page.on('pageerror', error => pageErrors.push(error.message));
    try {
      const response = await page.goto(frontendUrl + route, { waitUntil: 'domcontentloaded', timeout: 45000 });
      const status = response?.status() ?? 0;
      const title = await page.title();
      const bodyLength = await page.locator('body').innerText().then(value => value.trim().length);
      if (!response || status >= 400) throw new Error('HTTP ' + status);
      if (!title.trim() || bodyLength < 20) throw new Error('Page rendered without a usable title or body');
      if (pageErrors.length) throw new Error(pageErrors.join(' | '));
      console.log('PASS ' + route + ' HTTP ' + status + ' — ' + title);
    } catch (error) {
      failures.push(route + ': ' + (error instanceof Error ? error.message : String(error)));
    } finally {
      await page.close();
    }
  }
} finally {
  await browser.close();
}
if (failures.length) {
  for (const failure of failures) console.error('FAIL ' + failure);
  process.exitCode = 1;
} else {
  console.log('Production browser smoke test: ' + routes.length + '/' + routes.length + ' routes passed');
}
