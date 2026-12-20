import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import type { AddressInfo } from 'node:net';
import { chromium } from 'playwright-core';
import { CONFIG } from '../src/data/index';

const DIST_DIR = path.resolve(process.cwd(), 'dist');

const MIME_TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.jpg': 'image/jpeg',
  '.woff2': 'font/woff2',
  '.mp4': 'video/mp4',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.ico': 'image/x-icon',
};

function findChromiumExecutable(): string | undefined {
  const envPath = process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH?.trim();
  if (envPath && fs.existsSync(envPath)) return envPath;

  const msPlaywrightDir = '/ms-playwright';
  if (fs.existsSync(msPlaywrightDir)) {
    const entries = fs.readdirSync(msPlaywrightDir).sort().reverse();
    for (const entry of entries) {
      const candidates = [
        path.join(
          msPlaywrightDir,
          entry,
          'chrome-headless-shell-linux64',
          'chrome-headless-shell',
        ),
        path.join(msPlaywrightDir, entry, 'chrome-linux', 'chrome'),
      ];
      for (const candidate of candidates) {
        if (fs.existsSync(candidate)) return candidate;
      }
    }
  }

  for (const sysPath of [
    '/usr/bin/google-chrome',
    '/usr/bin/google-chrome-stable',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
  ]) {
    if (fs.existsSync(sysPath)) return sysPath;
  }

  return undefined;
}

function resolveDistFile(pathname: string): { filePath: string; status: number } {
  const normalized = path.posix.normalize(decodeURIComponent(pathname || '/'));
  const rel = normalized.replace(/^\/+/, '');
  const resolvedBase = path.resolve(DIST_DIR, rel);

  if (!resolvedBase.startsWith(DIST_DIR)) {
    return { filePath: path.join(DIST_DIR, '404.html'), status: 404 };
  }

  if (fs.existsSync(resolvedBase) && fs.statSync(resolvedBase).isFile()) {
    return { filePath: resolvedBase, status: 200 };
  }

  const nestedIndex = path.join(resolvedBase, 'index.html');
  if (fs.existsSync(nestedIndex) && fs.statSync(nestedIndex).isFile()) {
    return { filePath: nestedIndex, status: 200 };
  }

  return { filePath: path.join(DIST_DIR, '404.html'), status: 404 };
}

function startStaticDistServer(): Promise<{ server: http.Server; baseUrl: string }> {
  return new Promise((resolve, reject) => {
    const server = http.createServer((req, res) => {
      const reqUrl = new URL(req.url ?? '/', 'http://127.0.0.1');
      const { filePath, status } = resolveDistFile(reqUrl.pathname);
      const ext = path.extname(filePath).toLowerCase();
      const contentType = MIME_TYPES[ext] ?? 'application/octet-stream';

      fs.readFile(filePath, (err, data) => {
        if (err) {
          res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
          res.end('Internal server error');
          return;
        }
        res.writeHead(status, {
          'Content-Type': contentType,
          'Cache-Control': 'no-store',
        });
        res.end(data);
      });
    });

    server.on('error', reject);
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address() as AddressInfo;
      resolve({ server, baseUrl: `http://127.0.0.1:${addr.port}` });
    });
  });
}

async function runSmokeTests() {
  if (!fs.existsSync(path.join(DIST_DIR, 'index.html'))) {
    throw new Error('dist/index.html not found. Run `npm run build` before `npm run test:e2e`.');
  }

  const executablePath = findChromiumExecutable();
  const { server, baseUrl } = await startStaticDistServer();
  const browser = await chromium.launch({
    headless: true,
    ...(executablePath ? { executablePath } : {}),
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage'],
  });

  const errors: string[] = [];

  try {
    // ── 1. Desktop (1280x800) full journey ───────────────────────────────────
    const desktopCtx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    const page = await desktopCtx.newPage();

    let allowExpected404Log = false;

    page.on('pageerror', (err) => errors.push(`[desktop pageerror] ${err.message}`));
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        const text = msg.text();
        if (allowExpected404Log && text.includes('404 (Not Found)')) return;
        errors.push(`[desktop console.error] ${text}`);
      }
    });
    page.on('requestfailed', (req) => {
      const url = req.url();
      // Ignore canceled media/navigation aborts; flag broken local assets
      if (url.startsWith(baseUrl) && req.failure()?.errorText !== 'net::ERR_ABORTED') {
        errors.push(`[desktop requestfailed] ${url}: ${req.failure()?.errorText}`);
      }
    });

    // Home render + hydration + zero horizontal overflow
    await page.goto(`${baseUrl}/`, { waitUntil: 'networkidle' });
    await page.waitForSelector('h1');

    const homeH1 = await page.locator('h1').textContent();
    assert.match(homeH1 ?? '', /Move better in the real world\./);
    assert.equal(await page.locator('img[src*="apexlogo.png"]').count(), 0);
    assert.ok((await page.locator('header svg').count()) > 0, 'Inline SVG logo should render');

    const homeOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    );
    assert.equal(homeOverflow, false, 'Desktop / must have zero horizontal overflow');

    const coachPillVisible = await page
      .getByText(CONFIG.cohort.heroPillLabel, { exact: false })
      .first()
      .isVisible();
    assert.equal(
      coachPillVisible,
      true,
      `Home should display cohort pill "${CONFIG.cohort.heroPillLabel}"`,
    );

    // 4-app switcher keyboard open, ArrowDown, Escape focus restoration
    const switcherTrigger = page.getByRole('button', { name: 'Switch Apex Ecosystem app' });
    await switcherTrigger.click();
    const switcherMenu = page.getByRole('menu', { name: 'Apex Apps' });
    await switcherMenu.waitFor({ state: 'visible' });
    assert.equal(await switcherMenu.locator('[role="menuitem"]').count(), 4);

    await page.keyboard.press('ArrowDown');
    const focusedRole = await page.evaluate(() => document.activeElement?.getAttribute('role'));
    assert.equal(focusedRole, 'menuitem', 'ArrowDown should focus first menuitem');

    await page.keyboard.press('Escape');
    await switcherMenu.waitFor({ state: 'hidden' });
    const triggerFocusedAfterEsc = await page.evaluate(
      () => document.activeElement?.getAttribute('aria-label') === 'Switch Apex Ecosystem app',
    );
    assert.equal(triggerFocusedAfterEsc, true, 'Escape should return focus to switcher trigger');

    // Theme toggle + persistence across reload
    const initialIsDark = await page.evaluate(() =>
      document.documentElement.classList.contains('dark'),
    );
    await page.getByRole('button', { name: /Switch to (light|dark) theme/i }).click();
    const toggledIsDark = await page.evaluate(() =>
      document.documentElement.classList.contains('dark'),
    );
    assert.notEqual(toggledIsDark, initialIsDark, 'Theme toggle should flip html.dark class');

    await page.reload({ waitUntil: 'networkidle' });
    const persistedIsDark = await page.evaluate(() =>
      document.documentElement.classList.contains('dark'),
    );
    assert.equal(persistedIsDark, toggledIsDark, 'Toggled theme should persist across reload');

    // ?theme=light URL handoff strips ?theme and sets light mode cleanly
    await page.evaluate(() => localStorage.clear());
    await page.goto(`${baseUrl}/?theme=light`, { waitUntil: 'networkidle' });
    const themeHandoffState = await page.evaluate(() => ({
      search: window.location.search,
      isDark: document.documentElement.classList.contains('dark'),
      datasetTheme: document.documentElement.dataset.hqTheme,
    }));
    assert.equal(themeHandoffState.search, '', '?theme=light should be stripped from URL');
    assert.equal(themeHandoffState.isDark, false, '?theme=light should apply light theme');
    assert.equal(themeHandoffState.datasetTheme, 'light');

    // Direct cold-load ?modal=inquiries opens dialog & closes cleanly without exiting origin
    await page.goto(`${baseUrl}/?modal=inquiries`, { waitUntil: 'networkidle' });
    const dialog = page.getByRole('dialog');
    await dialog.waitFor({ state: 'visible' });
    assert.match((await dialog.textContent()) ?? '', /Inquiries/i);
    await page.getByRole('button', { name: /Close Projects, Media, & Inquiries/i }).click();
    await dialog.waitFor({ state: 'hidden' });
    assert.equal(
      new URL(page.url()).origin,
      baseUrl,
      'Closing cold-loaded ?modal=inquiries must remain on origin',
    );
    assert.equal(new URL(page.url()).search, '', 'Closing modal must clear ?modal=inquiries');

    // SPA navigation / -> /coach updates title, canonical, JSON-LD (Course + FAQPage), and cohort copy
    await page.getByRole('navigation', { name: 'Primary Navigation' }).getByRole('link', { name: 'Coach' }).click();
    await page.waitForURL(`${baseUrl}/coach`);
    await page.getByRole('heading', { level: 1, name: /Turn your parkour skills/i }).waitFor();
    await page.waitForFunction(() => /Coach Mentorship/i.test(document.title));

    const coachTitle = await page.title();
    assert.match(coachTitle, /Coach Mentorship/i);

    const coachJsonLdTypes = await page.evaluate(() =>
      Array.from(document.head.querySelectorAll('script[type="application/ld+json"]')).map(
        (el) => (JSON.parse(el.textContent || '{}') as { '@type'?: string })['@type'],
      ),
    );
    assert.ok(coachJsonLdTypes.includes('Course'), 'Coach SPA route must inject Course JSON-LD');
    assert.ok(coachJsonLdTypes.includes('FAQPage'), 'Coach SPA route must inject FAQPage JSON-LD');

    const coachBody = (await page.locator('main').textContent()) ?? '';
    assert.ok(
      coachBody.includes(CONFIG.cohort.fullDate),
      `Coach page must render cohort date "${CONFIG.cohort.fullDate}"`,
    );
    assert.ok(
      coachBody.includes(`${CONFIG.cohort.totalSpots}-Coach Cap`),
      `Coach page must render "${CONFIG.cohort.totalSpots}-Coach Cap"`,
    );

    const coachDesktopOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    );
    assert.equal(coachDesktopOverflow, false, 'Desktop /coach must have zero horizontal overflow');

    // Alumni wall expand toggle (8 -> 32 -> 8)
    const alumniToggle = page.getByRole('button', { name: /Show all 32 featured alumni/i });
    await alumniToggle.click();
    await page.getByRole('button', { name: /Show fewer alumni/i }).waitFor({ state: 'visible' });

    // FAQ accordion toggle
    const faqButtons = page.locator('#faq button[aria-expanded]');
    assert.ok((await faqButtons.count()) >= 10, 'Coach page should render >= 10 FAQs');
    const secondFaq = faqButtons.nth(1);
    assert.equal(await secondFaq.getAttribute('aria-expanded'), 'false');
    await secondFaq.click();
    assert.equal(await secondFaq.getAttribute('aria-expanded'), 'true');

    // Static redirect stub /apply -> /coach
    await page.goto(`${baseUrl}/apply`, { waitUntil: 'networkidle' });
    await page.waitForURL(`${baseUrl}/coach`);

    // 404 route renders NotFound with noindex + zero JSON-LD scripts
    allowExpected404Log = true;
    await page.goto(`${baseUrl}/this-route-does-not-exist`, { waitUntil: 'networkidle' });
    allowExpected404Log = false;
    assert.match((await page.locator('h1').textContent()) ?? '', /Page not found\./);
    const notFoundMeta = await page.evaluate(() => ({
      robots: document.querySelector('meta[name="robots"]')?.getAttribute('content'),
      jsonLdCount: document.head.querySelectorAll('script[type="application/ld+json"]').length,
    }));
    assert.equal(notFoundMeta.robots, 'noindex, nofollow');
    assert.equal(notFoundMeta.jsonLdCount, 0, '404 route must strip all JSON-LD scripts');

    await desktopCtx.close();

    // ── 2. Mobile (390x844) layout, drawer & sticky CTA footer-overlap test ──
    const mobileCtx = await browser.newContext({
      viewport: { width: 390, height: 844 },
      hasTouch: true,
      isMobile: true,
    });
    const mPage = await mobileCtx.newPage();

    mPage.on('pageerror', (err) => errors.push(`[mobile pageerror] ${err.message}`));
    mPage.on('console', (msg) => {
      if (msg.type() === 'error') {
        errors.push(`[mobile console.error] ${msg.text()}`);
      }
    });

    await mPage.goto(`${baseUrl}/`, { waitUntil: 'networkidle' });
    const mobileHomeOverflow = await mPage.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    );
    assert.equal(mobileHomeOverflow, false, 'Mobile / must have zero horizontal overflow');

    // Mobile drawer open -> Inquiries modal transition
    await mPage.getByRole('button', { name: 'Open menu' }).click();
    const mobileDrawer = mPage.getByRole('dialog', { name: 'Mobile Navigation' });
    await mobileDrawer.waitFor({ state: 'visible' });
    await mobileDrawer.getByRole('button', { name: 'Inquiries' }).click();
    const mobileInquiries = mPage.getByRole('dialog', { name: /Projects, Media, & Inquiries/i });
    await mobileInquiries.waitFor({ state: 'visible' });
    await mPage.getByRole('button', { name: /Close Projects, Media, & Inquiries/i }).click();
    await mobileInquiries.waitFor({ state: 'hidden' });

    // Mobile /coach zero overflow + sticky CTA visibility lifecycle
    await mPage.goto(`${baseUrl}/coach`, { waitUntil: 'networkidle' });
    const mobileCoachOverflow = await mPage.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    );
    assert.equal(mobileCoachOverflow, false, 'Mobile /coach must have zero horizontal overflow');

    const stickyBar = mPage.locator('div.fixed.bottom-0').filter({ hasText: '3-Month USPK Mentorship' });
    assert.equal(
      await stickyBar.getAttribute('aria-hidden'),
      'true',
      'Mobile sticky CTA must be hidden at y=0',
    );

    // Scroll mid-page past Hero CTA -> sticky CTA should appear
    await mPage.evaluate(() => window.scrollTo(0, 1400));
    await mPage.waitForFunction(() => {
      const el = Array.from(document.querySelectorAll('div.fixed.bottom-0')).find((n) =>
        n.textContent?.includes('3-Month USPK Mentorship'),
      );
      return el?.getAttribute('aria-hidden') === 'false';
    });

    // Scroll to page bottom over Footer -> sticky CTA must hide again so footer is never covered
    await mPage.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    await mPage.waitForFunction(() => {
      const el = Array.from(document.querySelectorAll('div.fixed.bottom-0')).find((n) =>
        n.textContent?.includes('3-Month USPK Mentorship'),
      );
      return el?.getAttribute('aria-hidden') === 'true';
    });

    await mobileCtx.close();

    if (errors.length > 0) {
      throw new Error(`Browser runtime errors detected:\n${errors.join('\n')}`);
    }

    console.log(
      `[smoke-e2e] PASS: desktop (1280x800) & mobile (390x844) verified across /, /coach, /apply, /404, modals, theme handoff, switcher keyboard nav, & sticky CTA lifecycle.`,
    );
  } finally {
    await browser.close();
    await new Promise<void>((resolve) => server.close(() => resolve()));
  }
}

runSmokeTests().catch((err: unknown) => {
  console.error('[smoke-e2e] FAIL:', err);
  process.exit(1);
});
