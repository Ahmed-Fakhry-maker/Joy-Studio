import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { preview } from 'astro';
import { chromium } from 'playwright';

const approved = JSON.parse(readFileSync('dist/catalog/discovery.json', 'utf8'));
const allowedPaths = new Set(approved.map(game => '/games/' + game.slug));
const server = await preview({ server: { host: '127.0.0.1', port: 0 }, logLevel: 'silent' });
const origin = `http://127.0.0.1:${server.port}`;
let browser;
try {
  browser = await chromium.launch();
  for (const width of [320, 390, 768, 1440]) {
    const page = await browser.newPage({
      viewport: { width, height: 900 }, reducedMotion: 'reduce', hasTouch: width < 500,
    });
    page.setDefaultTimeout(5000);
    const errors = [];
    const frames = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('console', msg => {
      if (msg.text().startsWith('Policy violation:')) errors.push(msg.text());
    });
    await page.addInitScript(() => {
      document.addEventListener('securitypolicyviolation', event => {
        console.warn('Policy violation:', event.effectiveDirective, event.blockedURI);
      });
    });
    // Exercise our UI without loading live ads or contacting the provider.
    await page.route('**/*', route => {
      const request = route.request();
      const url = new URL(request.url());
      if (url.origin === origin && !url.pathname.startsWith('/api/')) return route.continue();
      if (url.origin === 'https://www.gamearter.com') {
        if (request.resourceType() === 'image') {
          return route.fulfill({ contentType: 'image/svg+xml', body: '<svg xmlns="http://www.w3.org/2000/svg"/>' });
        }
        if (request.resourceType() === 'document') {
          frames.push(url.pathname);
          return route.fulfill({ contentType: 'text/html', body: '<button>Test game</button>' });
        }
      }
      errors.push(request.url());
      return route.abort();
    });
    const layout = async selector => {
      const box = await page.locator(selector).first().boundingBox();
      assert.ok(box && box.width > 0 && box.x >= -1 && box.x + box.width <= width + 1, selector);
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width);
      return [Math.round(box.width), Math.round(box.height)];
    };

    if (width === 320) {
      await page.addInitScript(() => {
        Object.defineProperty(window, 'sessionStorage', {
          get() { throw new DOMException('Blocked', 'SecurityError'); },
        });
      });
    }
    await page.goto(origin);
    await page.locator('astro-island:not([ssr]) .joystick-scene').waitFor();
    const joystick = await layout('.joystick-scene');
    const stick = page.getByRole('button', { name: /^Joystick\./ });
    await page.keyboard.press('Tab');
    for (const control of await page.locator('.joystick-scene button').all()) {
      await control.focus();
      assert.equal(await control.evaluate(el => getComputedStyle(el).outlineStyle), 'solid');
      assert.ok(await control.getAttribute('aria-label'));
    }
    assert.equal(await page.locator('.joystick-scene').evaluate(el => el.getAnimations({ subtree: true }).length), 0);
    await stick.focus();
    await page.keyboard.down('ArrowRight');
    await page.locator('.direction', { hasText: 'RIGHT' }).waitFor();
    await page.keyboard.up('ArrowRight');
    await stick.press('Enter');
    await page.locator('.direction', { hasText: 'NICE MOVE!' }).waitFor();

    const readout = page.locator('.joystick-scene .coordinates');
    const neutral = 'X 0.0 / Y 0.0';
    const grip = await stick.boundingBox();
    const startX = grip.x + grip.width * 0.55;
    const startY = grip.y + grip.height * 0.7;
    await page.mouse.move(startX, startY);
    await page.mouse.down();
    assert.equal(await readout.innerText(), neutral);
    await page.mouse.move(startX + 120, startY - 120);
    assert.equal(await readout.innerText(), 'X 0.7 / Y -0.7');
    await page.locator('.direction', { hasText: 'UP RIGHT' }).waitFor();
    await page.mouse.up();
    assert.equal(await readout.innerText(), neutral);

    await stick.focus();
    await page.keyboard.down('ArrowUp');
    await page.keyboard.down('ArrowLeft');
    assert.equal(await readout.innerText(), 'X -0.7 / Y -0.7');
    await page.keyboard.up('ArrowUp');
    assert.equal(await readout.innerText(), 'X -1.0 / Y 0.0');
    await page.keyboard.up('ArrowLeft');
    assert.equal(await readout.innerText(), neutral);

    if (width < 500) {
      const session = await page.context().newCDPSession(page);
      const point = { x: startX, y: startY, id: 1 };
      const touch = (type, touchPoints) => session.send('Input.dispatchTouchEvent', { type, touchPoints });
      await touch('touchStart', [point]);
      await touch('touchMove', [{ ...point, y: startY + 80 }]);
      assert.equal(await readout.innerText(), 'X 0.0 / Y 1.0');
      await touch('touchCancel', []);
      assert.equal(await readout.innerText(), neutral);
      await session.detach();
    }

    for (const [name, message] of [
      ['Boost', 'BOOST!'],
      ['Fire trigger', 'TRIGGER FIRED!'],
      ['Toggle shield', 'SHIELD ON'],
      ['Toggle shield', 'SHIELD OFF'],
      ['Press flight stick action button', 'NICE MOVE!'],
      ['Toggle precision mode', 'PRECISION MODE'],
    ]) {
      const cap = page.getByRole('button', { name, exact: true });
      if (width < 500) await cap.tap();
      else await cap.click();
      await page.locator('.direction', { hasText: message }).waitFor();
    }
    await stick.focus();
    await page.keyboard.down('ArrowRight');
    assert.equal(await readout.innerText(), 'X 0.5 / Y 0.0');
    await page.keyboard.up('ArrowRight');

    const card = await layout('#discovery-grid .game-card');
    const discover = page.getByRole('button', { name: 'Discover 12 more', exact: true });
    if (approved.length >= 24) {
      await discover.waitFor();
      await layout('#discover-games');
      const paths = () => page.locator('#discovery-grid .game-card').evaluateAll(
        cards => cards.map(a => new URL(a.href).pathname.replace(/\/$/, '')),
      );
      const initial = await paths();
      assert.equal(initial.length, 12);
      if (width === 1440) {
        await page.route('**/catalog/*.json', route => route.abort(), { times: 1 });
        await discover.click();
        await page.locator('#discovery-status').getByText(/Try again/).waitFor();
        assert.deepEqual(await paths(), initial);
      }
      if (width < 500) await discover.tap();
      else await discover.press('Enter');
      const status = page.locator('#discovery-status');
      await status.getByText(/12 different games/).waitFor();
      await page.locator('#discovery-grid .game-card:focus').waitFor();
      const next = await paths();
      assert.equal(next.length, 12);
      assert.equal(new Set([...initial, ...next]).size, 24);
      assert.ok(next.every(path => allowedPaths.has(path)));
      if (width === 320) {
        assert.match(await status.innerText(), /until you leave or reload/);
        await page.reload();
        assert.deepEqual(await paths(), initial);
      } else {
        await page.reload();
        await status.getByText(/12 different games/).waitFor();
        assert.deepEqual(await paths(), next);
      }
    } else {
      assert.equal(await page.locator('#discover-games').count(), 0);
    }
    const save = page.locator('#discovery-grid .favorite-button').first();
    // Compare the favorite with the same game, after any shuffle.
    const selected = await layout('#discovery-grid .game-card');
    await save.press('Enter');
    const saved = page.locator('#favorites-grid .favorite-button');
    await saved.waitFor();
    await page.reload();
    await saved.waitFor();
    const favorite = await layout('#favorites-grid .game-card');
    // A single saved pick spans more columns on desktop, up to the design cap.
    assert.ok(card[0] <= 580 && favorite[0] <= 580);
    if (width < 500) assert.deepEqual(favorite, selected);
    await saved.press('Enter');
    await page.locator('#discovery-grid .favorite-button:focus').waitFor();
    assert.equal(await save.getAttribute('aria-pressed'), 'false');

    const link = page.locator('#discovery-grid .game-card').first();
    const path = await link.getAttribute('href');
    await link.click();
    await page.locator('#player-start').waitFor();
    const player = await layout('#player-intro');
    assert.equal(frames.length, 0);
    assert.equal(await page.locator('[aria-label="Leaderboard"]').count(), 0);
    const start = page.locator('#player-start');
    if (width < 500) await start.tap();
    else await start.press('Enter');
    const game = page.frameLocator('#game-frame').getByRole('button', { name: 'Test game' });
    await game.waitFor();
    assert.deepEqual(frames, [path.replace('/games/', '/game/').replace(/\/?$/, '/')]);
    assert.equal(await page.locator('#game-frame').getAttribute('allow'), 'fullscreen; gamepad');
    assert.equal(await page.locator('#player-instructions').isVisible(), true);
    await page.locator('#player-controls').press('Enter');
    assert.equal(await page.locator('#player-instructions').isVisible(), false);
    await page.locator('#player-controls').press('Enter');
    assert.equal(await page.locator('#player-instructions').isVisible(), true);
    await layout('.player-toolbar');
    const expand = page.locator('#player-fullscreen');
    const exit = page.locator('#player-exit');
    await expand.press('Enter');
    await page.locator('#player-exit:focus').waitFor();
    assert.equal(await expand.getAttribute('aria-pressed'), 'true');
    assert.equal(await page.evaluate(() => document.fullscreenElement?.id), 'game-player');
    if (width < 500) {
      await page.setViewportSize({ width: 900, height: width });
      await exit.tap();
      await page.setViewportSize({ width, height: 900 });
    } else await exit.press('Enter');
    await page.locator('#player-fullscreen[aria-pressed="false"]:focus').waitFor();
    await page.locator('#game-player').evaluate((el, unsupported) => {
      el.requestFullscreen = unsupported ? undefined : () => Promise.reject(new Error('Denied'));
    }, width === 320);
    await expand.press('Enter');
    await page.locator('.window-player #player-exit:focus').waitFor();
    if (width < 500) await exit.tap();
    else await page.keyboard.press('Escape');
    await page.locator('#player-fullscreen[aria-pressed="false"]:focus').waitFor();
    await page.getByText('Game not starting?', { exact: true }).press('Enter');
    const related = page.locator('.related-games .favorite-button').first();
    if (await related.count()) await related.press('Enter');
    await page.locator('#player-reload').click(); // Dismissal keeps the current frame.
    assert.equal(frames.length, 1);
    await game.waitFor();
    page.once('dialog', dialog => dialog.accept());
    await Promise.all([
      page.waitForEvent('framenavigated', frame => frame.url().startsWith('https://www.gamearter.com/')),
      page.locator('#player-reload').click(),
    ]);
    await game.waitFor();
    assert.equal(frames.length, 2);
    assert.deepEqual(errors, []);
    console.log(JSON.stringify({ width, joystick, card, favorite, player }));
    await page.close();
  }
} finally {
  await browser?.close();
  await server.stop();
}
