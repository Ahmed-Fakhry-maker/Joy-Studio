import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { preview } from 'astro';
import { chromium } from 'playwright';

const approved = JSON.parse(readFileSync('dist/catalog/discovery.json', 'utf8'));
const example = approved.find(game => game.genres.length) ?? approved[0];
const server = await preview({ server: { host: '127.0.0.1', port: 0 }, logLevel: 'silent' });
const origin = 'http://127.0.0.1:' + server.port;
const savedKey = 'joy-studio-favorites-v1';
let browser;
try {
  browser = await chromium.launch();
  const context = await browser.newContext({ reducedMotion: 'reduce' });
  context.setDefaultTimeout(8000);
  const errors = [];
  const frames = [];
  let feeds = 0;
  let failure = 'offline';
  context.on('page', tab => tab.on('pageerror', error => errors.push(error.message)));
  const handle = route => {
    const request = route.request();
    const url = new URL(request.url());
    if (url.origin === origin && !url.pathname.startsWith('/api/')) {
      if (url.pathname.startsWith('/catalog/')) {
        feeds++;
        if (failure === 'offline') return route.abort();
        if (failure === 'stale') return route.fulfill({ json: [{ ...example, title: 'Outdated' }] });
      }
      return route.continue();
    }
    if (url.origin === 'https://www.gamearter.com') {
      if (request.resourceType() === 'image') return route.abort();
      if (request.resourceType() === 'document') {
        frames.push(url.pathname);
        return route.fulfill({ contentType: 'text/html', body: '<button>Test game</button>' });
      }
    }
    errors.push(request.url());
    return route.abort();
  };
  await context.route('**/*', handle);
  const plain = await browser.newContext({ javaScriptEnabled: false });
  await plain.route('**/*', handle);
  const browse = await plain.newPage();
  await browse.goto(origin);
  await browse.locator('header a[href="/games/"]').click();
  const reached = [];
  for (;;) {
    const cards = browse.locator('#directory-grid .game-card');
    reached.push(...await cards.evaluateAll(links => links.map(link => link.pathname.split('/')[2])));
    const next = browse.locator('a[rel="next"]');
    if (!(await next.count())) break;
    assert.ok(reached.length < approved.length);
    await next.click();
  }
  assert.deepEqual(reached.sort(), approved.map(game => game.slug).sort());
  assert.equal(feeds, 0);
  await plain.close();
  const page = await context.newPage();
  const imports = JSON.parse(readFileSync('src/data/gamearter-games.json', 'utf8'));
  const unknown = imports.find(game => game.provider_metadata.min_age == null);
  const missing = ['/games/page/9999/'];
  if (unknown) missing.push('/games/' + unknown.slug + '/');
  for (const path of missing) {
    assert.equal((await page.goto(origin + path)).status(), 404);
    assert.equal(await page.locator('iframe').count(), 0);
    assert.ok(await page.locator('a[href="/games/"]').first().isVisible());
  }
  await page.goto(origin + '/games/' + example.slug + '/');
  assert.match(await page.locator('#start-title').textContent(), new RegExp('Ages ' + example.age + '\\+'));
  assert.ok(await page.locator('#player-instructions').isVisible());
  assert.equal(frames.length, 0);
  await page.goto(origin + '/games/');
  const query = page.getByRole('searchbox');
  const html = page.locator('#directory-grid .game-card');
  const found = page.locator('#search-results .game-card');
  const status = page.locator('#search-status');
  const initial = await html.allTextContents();
  assert.equal(initial.length, Math.min(12, approved.length));
  // A failed or stale feed cannot replace the usable HTML or enter the cache.
  await query.fill(example.title);
  await page.locator('#search-retry').waitFor();
  assert.ok(await html.first().isVisible());
  failure = 'stale';
  await page.locator('#search-retry').press('Enter');
  await page.locator('#search-retry').waitFor();
  assert.deepEqual(await html.allTextContents(), initial);
  failure = '';
  await page.locator('#search-retry').press('Enter');
  await found.first().waitFor();
  assert.equal(await query.evaluate(el => el === document.activeElement), true);
  await query.fill('unmatched_query_xyz');
  await status.getByText(/No games found/).waitFor();
  assert.equal(await found.count(), 0);
  await page.locator('#search-clear').press('Enter');
  await html.first().waitFor();
  assert.deepEqual(await html.allTextContents(), initial);
  assert.equal(await query.evaluate(el => el === document.activeElement), true);
  const term = ((example.genres[0] ?? '') + '   ' + example.title.slice(0, -1)).toUpperCase();
  await page.keyboard.insertText(term);
  const match = page.locator(`#search-results a[href="/games/${example.slug}"]`);
  await match.waitFor();
  assert.equal(feeds, 3, 'successful index should be reused');
  assert.equal(await status.getAttribute('role'), 'status');
  const home = await context.newPage();
  await home.goto(origin);
  const save = page.locator(`#search-results [data-favorite-slug="${example.slug}"]`);
  await save.press('Enter');
  await home.locator('#favorites-grid a').waitFor();
  assert.equal(await save.getAttribute('aria-pressed'), 'true');
  await home.locator('#favorites-grid button').press('Enter');
  await page.locator('#search-results [aria-pressed="false"]').first().waitFor();
  assert.equal(await save.getAttribute('aria-pressed'), 'false');
  assert.equal(frames.length, 0);
  await match.press('Enter');
  await page.locator('#player-start').waitFor();
  assert.equal(frames.length, 0);
  await page.locator('#player-start').press('Enter');
  await page.frameLocator('#game-frame').getByText('Test game').waitFor();
  assert.equal(frames.length, 1);
  await page.goBack();
  await match.waitFor();
  assert.equal(await query.inputValue(), term);
  assert.ok(await match.evaluate(el => el === document.activeElement));
  await page.locator('#search-clear').press('Enter');
  await page.reload();
  await query.waitFor();
  assert.equal(await query.inputValue(), '');

  if (approved.length > 12) {
    await page.locator('.pagination [rel="next"]').press('Enter');
    await page.locator('.pagination [aria-current="page"]').getByText('2').waitFor();
    const last = html.last();
    await last.focus();
    const top = (await last.boundingBox()).y;
    const href = await last.getAttribute('href');
    await last.press('Enter');
    await page.locator('#player-start').waitFor();
    await page.locator('#player-start').press('Enter');
    await page.frameLocator('#game-frame').getByText('Test game').waitFor();
    await page.goBack();
    await page.locator('#directory-grid a:focus').waitFor();
    assert.equal(await page.locator('#directory-grid a:focus').getAttribute('href'), href);
    assert.ok(Math.abs((await last.boundingBox()).y - top) < 3);
  }
  if (example.genres.length) {
    await page.getByRole('link', { name: example.genres[0], exact: true }).press('Enter');
    await query.waitFor();
    const genrePath = new URL(page.url()).pathname;
    const genreCards = await html.allTextContents();
    await query.fill('private query');
    await page.evaluate(() => {
      Object.defineProperty(navigator, 'clipboard', { value: undefined, configurable: true });
    });
    await page.locator('#copy-page').press('Enter');
    const fallback = page.locator('#page-link');
    await fallback.waitFor();
    const url = new URL(await fallback.inputValue());
    assert.equal(url.pathname, genrePath);
    assert.equal(url.search + url.hash, '');
    assert.ok(await fallback.evaluate(el => el.selectionStart === 0 && el.selectionEnd === el.value.length));
    await page.evaluate(() => {
      Object.defineProperty(navigator, 'clipboard', { value: { writeText: async text => { window.copied = text; } } });
    });
    await page.locator('#copy-page').press('Enter');
    assert.equal(await page.evaluate(() => window.copied), url.href);
    const clean = await browser.newContext();
    await clean.route('**/*', handle);
    const fresh = await clean.newPage();
    await fresh.goto(origin + url.pathname);
    assert.deepEqual(await fresh.locator('#directory-grid .game-card').allTextContents(), genreCards);
    assert.equal(await fresh.locator('#game-query').inputValue(), '');
    await clean.close();
  }

  // Seed an older list, simulate a failed refresh, then prune only on request.
  failure = 'offline';
  await home.evaluate(([key, slug]) => localStorage.setItem(key, JSON.stringify([slug, 'old-unavailable-game'])),
    [savedKey, example.slug]);
  await home.reload();
  await home.locator('#favorites-retry').waitFor();
  const saved = () => home.evaluate(key => JSON.parse(localStorage.getItem(key)), savedKey);
  assert.deepEqual(await saved(), [example.slug, 'old-unavailable-game']);
  assert.equal(await home.locator('#favorites-clear-unavailable').isVisible(), false);
  failure = '';
  await home.locator('#favorites-retry').press('Enter');
  await home.locator('#favorites-clear-unavailable').waitFor();
  assert.equal(await home.locator('#favorites-count').innerText(), '1 saved game');
  assert.equal(await home.locator('#favorites-grid a').count(), 1);
  await home.locator('#favorites-clear-unavailable').press('Enter');
  assert.deepEqual(await saved(), [example.slug]);
  await home.close();
  await page.goto(origin + '/games/');
  await page.evaluate(() => {
    history.replaceState({ selection: {
      path: location.pathname, query: '', game: '/games/removed-game', index: 499, offset: 24,
    } }, '');
  });
  await page.reload();
  await page.locator('#directory-grid a:focus').waitFor();
  assert.ok(await html.last().evaluate(link => link === document.activeElement));
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', {
      get() { throw new DOMException('Blocked', 'SecurityError'); },
    });
  });
  await page.goto(origin);
  await page.locator('#discovery-grid button').first().press('Enter');
  await page.locator('#favorites-grid a').waitFor();
  assert.match(await page.locator('#favorites-status').innerText(), /only last on this page/);
  for (const width of [320, 390, 768, 1440]) {
    await page.setViewportSize({ width, height: 850 });
    await page.goto(origin + '/games/');
    await query.waitFor();
    assert.ok(await page.locator('[data-storage-notice]').isVisible());
    await html.first().locator('h3').evaluate(el => { el.textContent = 'W'.repeat(200); });
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width);
    if (width === 768) {
      await page.evaluate(() => { document.documentElement.style.fontSize = '200%'; });
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width);
      await page.evaluate(() => { document.body.style.zoom = '200%'; });
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width);
      await page.evaluate(() => { document.body.style.zoom = ''; });
    }
    await query.fill(term);
    await match.waitFor();
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width);
  }
  assert.deepEqual(errors, []);
  console.log('Directory, keyboard search, cross-tab saves, stale feeds, recovery and responsive checks passed.');
} finally {
  await browser?.close();
  await server.stop();
}
