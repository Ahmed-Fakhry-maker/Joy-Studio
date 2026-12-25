import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { preview } from 'astro';
import { chromium } from 'playwright';

const games = JSON.parse(readFileSync('dist/catalog/discovery.json', 'utf8'));
const approved = new Set(games.map(g => g.slug));
const recentKey = 'joy-studio-recent-v1';
const favoritesKey = 'joy-studio-favorites-v1';
const server = await preview({ server: { host: '127.0.0.1', port: 0 }, logLevel: 'silent' });
const origin = 'http://127.0.0.1:' + server.port;
const errors = [];
const frames = [];
let browser;

async function profile(options = {}) {
  const context = await browser.newContext({ reducedMotion: 'reduce', ...options });
  context.setDefaultTimeout(8000);
  context.on('page', page => page.on('pageerror', error => errors.push(error.message)));
  await context.route('**/*', route => {
    const req = route.request();
    const url = new URL(req.url());
    if (req.method() === 'GET' && url.origin === origin && !url.pathname.startsWith('/api/')) return route.continue();
    if (req.method() === 'GET' && url.origin === 'https://www.gamearter.com') {
      if (req.resourceType() === 'image') return route.abort();
      if (req.resourceType() === 'document') {
        frames.push(url.pathname);
        return route.fulfill({ contentType: 'text/html', body: '<button>Game</button>' });
      }
    }
    errors.push(req.method() + ' ' + req.url());
    return route.abort();
  });
  return context.newPage();
}

const read = (page, key) => page.evaluate(k => JSON.parse(localStorage.getItem(k)), key);
async function checkWidth(page) {
  const excess = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  assert.equal(excess, 0, 'Horizontal overflow at ' + page.url() + ' by ' + excess);
}

try {
  browser = await chromium.launch();
  const page = await profile();
  const find = selector => page.locator(selector);
  const enter = selector => find(selector).press('Enter');
  await page.goto(origin + '/games/');
  const guide = JSON.parse(await find('.directory').getAttribute('data-guide'));
  assert.deepEqual(new Set(Object.keys(guide)), approved);
  const evidence = JSON.parse(readFileSync('src/data/play-tests.json', 'utf8'));
  for (const { slug } of games) {
    assert.ok(guide[slug].test, 'Missing current test for ' + slug);
    const { fingerprint, ...record } = evidence[slug];
    assert.deepEqual(guide[slug].test, record, slug);
    assert.ok(Object.values(record.inputs).includes(true), slug);
  }
  const tested = games.filter(game => guide[game.slug].test?.inputs.keyboard === true);
  const sample = tested.find(game => guide[game.slug].test.firstRoundSeconds <= 120);
  const input = find('#input-filter');
  async function checkMatches(method, quick) {
    await input.selectOption(method);
    await find('#quick-rounds').setChecked(quick);
    await page.waitForFunction(() => !document.querySelector('#search-status').textContent.includes('Searching'));
    const links = await find('#search-results a').evaluateAll(els => els.map(el => el.pathname.split('/')[2]));
    const expected = games.filter(({ slug }) =>
      (!method || evidence[slug].inputs[method] === true) && (!quick || evidence[slug].firstRoundSeconds <= 120));
    assert.deepEqual(links.sort(), expected.map(g => g.slug).sort(), `${method} quick=${quick}`);
  }
  for (const method of ['touch', 'keyboard', 'gamepad', 'mouse']) {
    await checkMatches(method, false);
    await checkMatches(method, true);
  }
  await checkMatches('', true);
  await checkMatches('keyboard', true);
  if (sample) {
    const collection = find('#search-results a[href="/games/' + sample.slug + '"]');
    await collection.press('Enter');
    await find('#player-start').waitFor();
    assert.match(await find('.tested').textContent(), /First round/);
    await page.goBack();
    await find('#search-results a:focus').waitFor();
    assert.equal(await input.inputValue(), 'keyboard');
    assert.ok(await find('#quick-rounds').isChecked());
  }
  await enter('#search-clear');
  const query = find('#game-query');
  await query.fill('no_such_title_xyz');
  await find('#search-status').getByText(/No games found/).waitFor();
  assert.match(await find('#search-status').ariaSnapshot(), /status.*No games found/s);
  assert.ok(await query.evaluate(el => el === document.activeElement));
  await enter('#surprise');
  await find('#pick-status').getByText(/No matching/).waitFor();
  assert.equal(await find('#pick-play').isVisible(), false);
  await page.keyboard.press('Escape');
  await find('#surprise:focus').waitFor();
  assert.equal(await query.inputValue(), 'no_such_title_xyz');
  await query.fill(games[0].title);
  await enter('#surprise');
  await find('#pick-status').getByText(/only match/).waitFor();
  assert.equal(await find('#pick-again').isVisible(), false);
  assert.equal(await find('#pick-title').innerText(), games[0].title);
  await enter('#pick-close');
  await enter('#search-clear');
  await page.evaluate(() => sessionStorage.setItem('joy-studio-discovery-v1', 'sentinel'));
  await enter('#surprise');
  await find('#pick-again').waitFor();
  assert.match(await find('#suggestion').ariaSnapshot(), /dialog "Surprise me"/);
  for (let i = 0; i < 5; i++) {
    const pick = await find('#pick-play').getAttribute('href');
    assert.ok(approved.has(pick.split('/')[2]));
    assert.match(await find('#pick-guidance').innerText(), /Ages/);
    assert.match(await find('#pick-controls').innerText(), /GameArter/);
    await enter('#pick-again');
    assert.notEqual(await find('#pick-play').getAttribute('href'), pick);
  }
  assert.equal(await page.evaluate(() => sessionStorage.getItem('joy-studio-discovery-v1')), 'sentinel');
  assert.equal(await find('iframe').count(), 0);
  assert.equal(frames.length, 0);
  await enter('#pick-play');
  await find('#player-start').waitFor();
  assert.equal(frames.length, 0);
  assert.match(await find('#player-start').ariaSnapshot(), /button "Play game"/);
  await enter('#player-start');
  await page.waitForLoadState();
  assert.equal(await read(page, recentKey), null);
  await page.goBack();
  await find('#surprise:focus').waitFor();

  await page.goto(origin);
  await find('#discovery-grid button').first().press('Enter');
  await find('#favorites-grid a').waitFor();
  await find('.library-tools summary').first().click();
  const [download] = await Promise.all([page.waitForEvent('download'), enter('#export-saves')]);
  const bytes = readFileSync(await download.path());
  assert.deepEqual(JSON.parse(bytes.toString()), { version: 1, slugs: [games[0].slug] });
  const second = await profile();
  const stored = () => read(second, favoritesKey);
  await second.goto(origin);
  await second.locator('#discovery-grid button').nth(1).click();
  await second.locator('.library-tools summary').first().click();
  const original = [games[1].slug];
  async function select(buffer) {
    const [chooser] = await Promise.all([second.waitForEvent('filechooser'), second.locator('#import-saves').click()]);
    await chooser.setFiles({ name: 'favorites.json', mimeType: 'application/json', buffer });
  }
  for (const bad of [Buffer.from('{'), Buffer.alloc(65537)]) {
    await select(bad);
    await second.locator('#transfer-status').getByText(/import/).waitFor();
    assert.deepEqual(await stored(), original);
  }
  await select(Buffer.from(JSON.stringify({ version: 1, slugs: [...original, 'removed-game', games[0].slug, games[0].slug] })));
  await second.locator('#transfer-status').getByText(/1 to add · 3 skipped/).waitFor();
  assert.equal(await second.locator('#transfer-titles li').innerText(), games[0].title);
  await second.locator('#cancel-merge').click();
  assert.deepEqual(await stored(), original);
  await select(bytes);
  await second.locator('#merge-saves').waitFor();
  await second.evaluate(() => {
    const write = Storage.prototype.setItem;
    Storage.prototype.setItem = function () {
      Storage.prototype.setItem = write;
      throw new DOMException('Full', 'QuotaExceededError');
    };
  });
  await second.locator('#merge-saves').click();
  assert.deepEqual(await stored(), original);
  assert.equal(await second.locator('#favorites-grid a').count(), 1);
  await select(bytes);
  await second.locator('#merge-saves').click();
  assert.deepEqual(await stored(), [...original, games[0].slug]);
  await second.reload();
  await second.locator('#favorites-grid a').nth(1).waitFor();
  const imports = JSON.parse(readFileSync('src/data/gamearter-games.json', 'utf8'));
  await second.locator('.library-tools summary').first().click();
  await select(Buffer.from(JSON.stringify({ version: 1, slugs: imports.map(g => g.slug) })));
  await second.locator('#merge-saves').waitFor();
  const savedPair = await stored();
  const remaining = games.filter(g => !savedPair.includes(g.slug));
  assert.deepEqual(await second.locator('#transfer-titles li').allTextContents(), remaining.map(g => g.title));
  await second.locator('#merge-saves').click();
  await second.locator('#favorites-grid a').nth(games.length - 1).waitFor();
  assert.deepEqual(new Set(await stored()), approved);
  const cards = await second.locator('#favorites-grid a').evaluateAll(links => links.map(link => link.pathname.split('/')[2]));
  assert.deepEqual(new Set(cards), approved);
  await second.context().close();

  await find('.library-tools summary').last().click();
  await find('#remember-games').check();
  const entries = games.map(g => g.slug);
  const replay = games.at(-5) ?? games[0];
  for (const { slug, title } of [...games, replay]) {
    const before = frames.length;
    await page.goto(origin + '/games/' + slug + '/');
    const record = evidence[slug];
    assert.equal(await find('#game-frame').getAttribute('src'), null, slug);
    assert.ok(await find('#game-report summary').isVisible(), slug);
    const address = await find('link[rel=canonical]').getAttribute('href');
    assert.deepEqual((await find('#report-summary').inputValue()).split('\n').slice(0, 2), [title, address], slug);
    assert.equal(await find('.tested time').getAttribute('datetime'), record.testedOn, slug);
    const labels = Object.entries(record.inputs).map(([name, works]) => name + (works ? ' ✓' : ' ✗'));
    assert.deepEqual(await find('.tested-input').allTextContents(), labels, slug);
    assert.equal(await find('.round-time').count(), record.firstRoundSeconds ? 1 : 0, slug);
    if (record.firstRoundSeconds) {
      const timing = await find('.round-time').textContent();
      assert.ok(timing.includes(`First round · ${record.firstRoundSeconds} s`), slug);
      if (record.firstRoundMode) assert.equal(await find('.round-time bdi').textContent(), record.firstRoundMode);
    }
    await enter('#language');
    assert.equal(await find('html').getAttribute('dir'), 'rtl', slug);
    assert.equal(await find('.arabic-help').innerText(), guide[slug].arabic, slug);
    assert.equal(await find('.tested strong').innerText(), 'أدوات التحكّم المجرّبة', slug);
    assert.doesNotMatch(await find('.tested').innerText(), /keyboard|mouse|gamepad|touch|First round/i, slug);
    await enter('#language');
    assert.deepEqual(await find('.tested-input').allTextContents(), labels, slug);
    assert.equal(frames.length, before, 'Unexpected frame before Play for ' + slug);
    await enter('#player-start');
    await page.frameLocator('#game-frame').getByText('Game').waitFor();
    assert.deepEqual(frames.slice(before), ['/game/' + slug + '/'], slug);
  }
  const expected = [replay.slug, ...entries.slice().reverse().filter(s => s !== replay.slug)].slice(0, 10);
  assert.deepEqual(await read(page, recentKey), expected);
  await page.goto(origin);
  await find('.library-tools summary').last().click();
  await find('#recent-games a').nth(expected.length - 1).waitFor();
  assert.deepEqual(await find('#recent-games a').evaluateAll(links => links.map(a => a.pathname)),
    expected.map(slug => '/games/' + slug + '/'));
  await enter('#clear-recent');
  assert.deepEqual(await read(page, recentKey), []);
  await find('#remember-games').uncheck();
  assert.equal(await read(page, recentKey), null);
  await page.goto(origin + '/games/' + entries[0] + '/?token=private#secret');
  await enter('#player-start');
  assert.equal(await read(page, recentKey), null);
  assert.deepEqual(await read(page, favoritesKey), [entries[0]]);
  await find('#game-report summary').click();
  await find('#issue').selectOption('image');
  const summary = find('#report-summary');
  assert.equal(await summary.inputValue(), [games[0].title, await find('link[rel=canonical]').getAttribute('href'), 'Image missing'].join('\n'));
  await page.evaluate(() => {
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: {
      writeText: async text => { document.body.dataset.copied = text; },
    } });
  });
  await enter('#copy-report');
  assert.equal(await find('body').getAttribute('data-copied'), await summary.inputValue());
  await page.evaluate(() => Object.defineProperty(navigator, 'clipboard', { value: undefined }));
  await enter('#copy-report');
  assert.ok(await summary.evaluate(el => el.selectionStart === 0 && el.selectionEnd === el.value.length));
  const blocked = await profile();
  await blocked.addInitScript(() => Object.defineProperty(window, 'localStorage', {
    get() { throw new DOMException('Blocked', 'SecurityError'); },
  }));
  await blocked.goto(origin);
  assert.ok(await blocked.locator('#remember-games').isDisabled());
  await blocked.goto(origin + '/games/' + entries[0] + '/');
  await blocked.locator('#player-start').click();
  assert.ok(await blocked.locator('#game-player').isVisible());
  await blocked.context().close();

  for (const width of [320, 390, 768, 1440]) {
    const rtl = await profile({ viewport: { width, height: 840 }, hasTouch: width < 600 });
    await rtl.goto(origin + '/games/');
    await rtl.locator('#language').press('Enter');
    await rtl.locator('html[lang=ar][dir=rtl]').waitFor();
    assert.equal(await rtl.locator('#directory-heading').innerText(), 'ألعاب العائلة.');
    assert.match(await rtl.locator('#search-status').innerText(), /عرض/);
    assert.match(await rtl.locator('#game-query').ariaSnapshot(), /ابحث في كل الألعاب/);
    assert.equal(await rtl.locator('#input-filter option[value=keyboard]').textContent(), 'لوحة المفاتيح');
    await rtl.locator('#surprise').press('Enter');
    await rtl.locator('#pick-again').waitFor();
    assert.match(await rtl.locator('#pick-controls').innerText(), /تعليمات/);
    await rtl.keyboard.press('Escape');
    await rtl.locator('#surprise:focus').waitFor();
    await checkWidth(rtl);
    if (width === 768) {
      await rtl.evaluate(() => { document.body.style.zoom = '200%'; });
      await checkWidth(rtl);
      await rtl.evaluate(() => { document.body.style.zoom = ''; });
    }
    await rtl.locator('#game-query').fill(games[0].title);
    await rtl.locator('#search-status').getByText(/لعبة واحدة/).waitFor();
    const match = rtl.locator('#search-results article').first();
    await match.locator('button').press('Enter');
    assert.match(await match.locator('button').getAttribute('aria-label'), /إزالة/);
    await match.locator('a').press('Enter');
    await rtl.locator('html[dir=rtl] #player-start').waitFor();
    assert.match(await rtl.locator('#player-start').innerText(), /ابدأ اللعب/);
    assert.ok(await rtl.locator('.arabic-help').isVisible());
    await rtl.locator('#game-report summary').click();
    assert.match(await rtl.locator('#report-summary').inputValue(), /اللعبة لا تعمل/);
    await checkWidth(rtl);
    const before = frames.length;
    await rtl.locator('#player-start').press('Enter');
    await rtl.frameLocator('iframe').getByText('Game').waitFor();
    await rtl.locator('#language').click();
    await rtl.locator('html[dir=ltr]').waitFor();
    assert.equal(await rtl.locator('#player-controls').innerText(), 'How to play');
    await rtl.locator('#language').click();
    assert.equal(frames.length, before + 1);
    await rtl.goBack();
    await rtl.locator('#search-results a:focus').waitFor();
    assert.equal(await rtl.locator('#game-query').inputValue(), games[0].title);
    await rtl.goto(origin);
    await rtl.locator('#favorites-grid a').waitFor();
    assert.match(await rtl.locator('#favorites-count').innerText(), /لعبة واحدة/);
    await rtl.locator('.library-tools summary').first().click();
    await checkWidth(rtl);
    await rtl.goto(origin + '/families/');
    assert.equal(await rtl.locator('.family-guide:visible h1').innerText(), 'اللعب مع العائلة');
    await checkWidth(rtl);
    await rtl.context().close();
  }
  assert.deepEqual(errors, []);
  console.log(`${games.length} player pages and simulated launches passed, including controls, timings and recent games.`);
  console.log(`Previews, favorites across ${imports.length} imports, reports and Arabic journeys passed.`);
} finally {
  await browser?.close();
  await server.stop();
}
