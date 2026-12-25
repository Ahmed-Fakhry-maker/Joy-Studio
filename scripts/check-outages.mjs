import assert from 'node:assert/strict';
import { preview } from 'astro';
import { chromium } from 'playwright';

const server = await preview({ server: { host: '127.0.0.1', port: 0 }, logLevel: 'silent' });
const origin = 'http://127.0.0.1:' + server.port;
const provider = 'https://www.gamearter.com';
let browser;
try {
  browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, reducedMotion: 'reduce' });
  page.setDefaultTimeout(6000);
  const errors = [];
  const traffic = { site: new Set(), game: new Set() };
  const attempts = new Map();
  let failedImage = '';
  let outage = false;
  let frames = 0;
  page.on('pageerror', error => errors.push(error.message));
  await page.route('**/*', route => {
    const req = route.request();
    const url = new URL(req.url());
    const kind = req.resourceType();
    const context = req.frame() === page.mainFrame() ? 'site' : 'game';
    traffic[context].add((url.origin === origin ? 'self' : url.origin) + ' ' + kind);
    if (url.origin === origin && !url.pathname.startsWith('/api/') &&
        (['document', 'script', 'stylesheet', 'image'].includes(kind) ||
         url.pathname === '/favicon.svg' || url.pathname === '/categories.svg' ||
         (kind === 'fetch' && /^\/catalog\/[a-f0-9]{16}\.json$/.test(url.pathname)))) {
      return route.continue();
    }
    if (url.origin === provider && kind === 'image' && context === 'site') {
      attempts.set(req.url(), (attempts.get(req.url()) ?? 0) + 1);
      if (outage || req.url() === failedImage) return route.abort();
      return route.fulfill({ contentType: 'image/svg+xml', body: '<svg xmlns="http://www.w3.org/2000/svg"/>' });
    }
    if (url.origin === provider && kind === 'document' && context === 'game') {
      frames++;
      if (!outage) return route.fulfill({ contentType: 'text/html', body: '<button>Recovered game</button>' });
      return route.abort();
    }
    errors.push(req.url());
    return route.abort();
  });

  const first = page.locator('#discovery-grid .game-card-shell').first();
  const cover = first.locator('.game-art');
  const link = first.locator('a');
  await page.goto(origin);
  await cover.scrollIntoViewIfNeeded();
  const box = await cover.boundingBox();
  const href = await link.getAttribute('href');
  const title = await first.locator('h3').innerText();
  failedImage = await first.locator('img').getAttribute('src');
  assert.ok(failedImage);
  attempts.clear();
  await page.reload();
  await cover.scrollIntoViewIfNeeded();
  await first.locator('.missing-art').waitFor();
  assert.equal(await page.locator('#discovery-grid .missing-art').count(), 1);
  assert.equal(attempts.get(failedImage), 1);
  assert.deepEqual(await cover.boundingBox(), box);
  assert.equal(await link.getAttribute('href'), href);
  assert.equal(await first.locator('h3').innerText(), title);
  await first.getByRole('button', { name: 'Add ' + title + ' to favorites', exact: true }).click();
  await page.locator('#favorites-grid .missing-art').waitFor();
  assert.equal(await page.locator('#favorites-grid a').getAttribute('href'), href);

  outage = true;
  await page.reload();
  async function checkImages() {
    const cards = page.locator('.game-card-shell');
    const count = await cards.count();
    assert.ok(count > 0);
    for (const card of await cards.all()) {
      await card.scrollIntoViewIfNeeded();
      await card.locator('.missing-art').waitFor();
      assert.ok(await card.locator('.favorite-button').isVisible());
      assert.ok(await card.locator('h3').innerText());
    }
    assert.equal(await page.locator('.game-card-shell .missing-art').count(), count);
  }
  await page.locator('#favorites-grid .missing-art').waitFor();
  await checkImages();
  const discover = page.locator('#discover-games');
  if (await discover.isVisible()) {
    await Promise.all([page.waitForEvent('load'), discover.click()]);
    await page.locator('#discovery-status').getByText(/12 different games/).waitFor();
    assert.notEqual(await link.getAttribute('href'), href);
    await checkImages();
    console.log('Discovery rendered a new batch during the outage.');
  }
  await page.locator('#favorites-grid a').click();
  await page.locator('.player-cover.missing-art').waitFor();
  const failedFrame = page.waitForEvent('requestfailed', r => r.resourceType() === 'document');
  await page.locator('#player-start').click();
  await failedFrame;
  assert.equal(frames, 1);
  assert.ok(await page.locator('#player-instructions').isVisible());
  assert.ok(await page.locator('#player-reload').isVisible());
  assert.ok(await page.locator('.related-games .game-card').first().isVisible());
  await page.locator('.play-heading a').click();
  await page.locator('#directory-grid a').first().waitFor();
  await checkImages();
  await page.locator('#game-query').fill(title);
  await page.locator('#search-results .missing-art').first().waitFor();
  assert.equal(await page.locator('#search-results a').first().getAttribute('href'), href);
  await page.locator('#search-clear').click();
  await page.locator('#directory-grid a').first().waitFor();
  // Recheck artwork and play independently after a simulated transient
  // failure. A frame load event alone is insufficient evidence of recovery.
  failedImage = '';
  outage = false;
  await page.goto(origin + href);
  await page.waitForFunction(() => document.querySelector('.player-cover img')?.naturalWidth > 0);
  assert.equal(await page.locator('.player-cover.missing-art').count(), 0);
  assert.equal(frames, 1);
  await page.locator('#player-start').click();
  await page.frameLocator('#game-frame').getByText('Recovered game').waitFor();
  assert.equal(frames, 2);
  assert.deepEqual(errors, []);
  console.log('Outage checks passed.', { site: [...traffic.site], frame: [...traffic.game] });
} finally {
  await browser?.close();
  await server.stop();
}
