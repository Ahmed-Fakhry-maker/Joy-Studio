import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { preview } from 'astro';
import { chromium } from 'playwright';

const server = await preview({ server: { host: '127.0.0.1', port: 0 }, logLevel: 'silent' });
const origin = 'http://127.0.0.1:' + server.port;
const rows = JSON.parse(readFileSync('src/data/section-listings.json', 'utf8'));
const held = new Set(JSON.parse(readFileSync('src/data/withdrawn-games.json', 'utf8')));
const imports = JSON.parse(readFileSync('src/data/gamearter-games.json', 'utf8'));
const errors = [];
const frames = [];
const images = [];
let browser;
try {
  browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
  page.setDefaultTimeout(10000);
  page.on('pageerror', error => errors.push(error.message));
  await page.route('**/*', route => {
    const req = route.request();
    const url = new URL(req.url());
    if (url.origin === origin && req.method() === 'GET') return route.continue();
    if (url.origin === 'https://www.gamearter.com' && req.method() === 'GET') {
      if (req.resourceType() === 'image') {
        images.push(url.pathname);
        return route.fulfill({ contentType: 'image/svg+xml',
          body: '<svg xmlns="http://www.w3.org/2000/svg" width="32" height="16"><rect width="32" height="16"/></svg>' });
      }
      if (req.resourceType() === 'document') {
        frames.push(url.pathname);
        return route.fulfill({ contentType: 'text/html', body: '<button>Provider fixture</button>' });
      }
    }
    errors.push(req.url());
    return route.abort();
  });

  const find = selector => page.locator(selector);
  const enter = async selector => {
    await find(selector).waitFor();
    await find(selector).press('Enter');
  };
  const layout = async () => assert.ok(await page.evaluate(() =>
    document.documentElement.scrollWidth <= innerWidth), 'Overflow on ' + page.url());
  const saved = key => page.evaluate(k => JSON.parse(localStorage.getItem(k)), key);
  async function checkLogos() {
    await page.waitForFunction(() => {
      const icons = [...document.querySelectorAll('.category-logo use')];
      return icons.length > 3 && icons.every(icon => {
        const box = icon.getBBox();
        return box.x >= 0 && box.y >= 0 && box.width > 35 && box.height > 35 &&
          box.x + box.width <= 64 && box.y + box.height <= 64;
      });
    });
  }
  await page.goto(origin + '/games/');
  await checkLogos();
  for (const section of ['unrated', 'adults']) {
    const games = imports.filter(g => rows[g.slug]?.section === section && g.is_published && !held.has(g.slug));
    if (!games.length) continue;
    const url = origin + '/' + section + '/';
    const sample = games[0];
    // Start on an image-free Family page so late lazy loads from the
    // directory cannot be mistaken for requests from the gated section.
    await page.goto(origin + '/families/');
    for (const path of [url + sample.slug + '/', url]) {
      const before = [images.length, frames.length];
      await page.goto(path);
      await find('#section-accept').waitFor();
      assert.ok(await find('#section-content').isHidden());
      assert.deepEqual([images.length, frames.length], before, 'Provider contacted before section choice');
      await layout();
    }
    await enter('#section-accept');
    await find('#game-query').waitFor();
    await checkLogos();
    const cover = find('#directory-grid .game-art img').first();
    await cover.scrollIntoViewIfNeeded();
    await cover.evaluate(img => img.decode());
    assert.ok(await cover.isVisible(), 'Cover stayed hidden after section acknowledgement');
    await layout();
    const guide = JSON.parse(await find('.directory').getAttribute('data-guide'));
    assert.deepEqual(new Set(Object.keys(guide)), new Set(games.map(g => g.slug)));
    await find('#game-query').fill(sample.title);
    await find('#search-results a[href="/' + section + '/' + sample.slug + '"]').waitFor();
    await enter('#search-results [data-favorite-slug="' + sample.slug + '"]');
    await find('#favorites-grid a').first().waitFor();
    await find('.library-tools summary').last().click();
    await find('#remember-games').check();
    await enter('#surprise');
    await find('#pick-play').waitFor();
    assert.equal(await find('#pick-play').getAttribute('href'), '/' + section + '/' + sample.slug + '/');
    assert.doesNotMatch(await find('#pick-guidance').innerText(), /undefined|null/);
    await enter('#pick-close');
    for (const { slug, title, provider_metadata } of games) {
      const count = frames.length;
      await page.goto(url + slug + '/');
      await find('#player-start').waitFor();
      await find('.player-cover img').evaluate(img => img.decode());
      assert.ok(await find('.player-cover img').isVisible(), slug);
      assert.equal(await find('h1:visible').innerText(), title, slug);
      assert.equal(await find('#game-frame').getAttribute('src'), null, slug);
      assert.equal(await find('#start-title').innerText(), provider_metadata.min_age == null
        ? 'No provider age rating' : 'GameArter guidance · Ages ' + provider_metadata.min_age + '+', slug);
      assert.equal(await find('.tested').count(), guide[slug].test ? 1 : 0, slug);
      assert.ok((await find('#report-summary').inputValue()).startsWith(title + '\n'), slug);
      await layout();
      await enter('#language');
      assert.equal(await find('.arabic-help').innerText(), rows[slug].arabic, slug);
      await layout();
      await enter('#language');
      assert.equal(frames.length, count, slug);
      await enter('#player-start');
      await page.frameLocator('#game-frame').getByText('Provider fixture').waitFor();
      assert.deepEqual(frames.slice(count), ['/game/' + slug + '/'], slug);
    }
    assert.deepEqual(await saved('joy-studio-favorites-v1-' + section), [sample.slug]);
    assert.deepEqual(await saved('joy-studio-recent-v1-' + section), games.slice(-10).reverse().map(g => g.slug));
    await page.goto(origin);
    assert.equal(await saved('joy-studio-favorites-v1'), null);
    assert.equal(await saved('joy-studio-recent-v1'), null);
    await page.goto(url + sample.slug + '/');
    await find('#section-accept').waitFor();
    assert.ok(await find('#player-start').isHidden());
    console.log(section + ' passed for ' + games.length + ' pages, including scoped storage and simulated launches.');
  }
  assert.deepEqual(errors, []);
} finally {
  await browser?.close();
  await server.stop();
}
