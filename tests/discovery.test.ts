import test from 'node:test';
import assert from 'node:assert/strict';
import importedGames from '../src/data/gamearter-games.json';
import {
  isGamearterUrl,
  nextDiscoveryBatch,
  readDiscoveryGames,
  shuffled,
} from '../src/lib/discovery';

test('imports have unique IDs, safe URLs, and a minimal public catalog', () => {
  assert.ok(importedGames.length >= 120);
  assert.equal(new Set(importedGames.map((game) => game.id)).size, importedGames.length);
  for (const game of importedGames) assert.ok(isGamearterUrl(game.embed_url));
  const catalog = readDiscoveryGames(importedGames);
  assert.equal(catalog.length, importedGames.length);
  assert.deepEqual(Object.keys(catalog[0]).sort(), [
    'description',
    'slug',
    'thumbnail_url',
    'title',
  ]);
});

test('every batch replaces all 12 and visits the entire pool before repeating', () => {
  // Keep a fixed ten-batch fixture as the real catalog grows.
  const pool = importedGames.slice(0, 120).map((game) => game.slug);
  let current = pool.slice(0, 12);
  let remaining = shuffled(pool.slice(12));
  const seen = new Set(current);
  for (let click = 0; click < 9; click++) {
    const next = nextDiscoveryBatch(pool, current, remaining);
    assert.equal(next.batch.length, 12);
    assert.equal(new Set(next.batch).size, 12);
    assert.ok(
      next.batch.every((slug) => !current.includes(slug) && !seen.has(slug)),
    );
    next.batch.forEach((slug) => seen.add(slug));
    current = next.batch;
    remaining = next.remaining;
  }
  assert.equal(seen.size, 120);
  for (let click = 0; click < 30; click++) {
    const next = nextDiscoveryBatch(pool, current, remaining);
    assert.equal(next.batch.length, 12);
    assert.ok(next.batch.every((slug) => !current.includes(slug)));
    current = next.batch;
    remaining = next.remaining;
  }
});

test('discovery uses the last unseen game before wrapping and needs two full groups', () => {
  const pool = Array.from({ length: 25 }, (_, i) => 'game-' + i);
  const current = pool.slice(0, 12);
  const remaining = pool.slice(12);
  assert.throws(() => nextDiscoveryBatch(pool.slice(0, 23), current, remaining), /Not enough/);
  const exact = nextDiscoveryBatch(pool.slice(0, 24), current, remaining);
  assert.deepEqual(exact.batch, pool.slice(12, 24));
  const next = nextDiscoveryBatch(pool, current, remaining);
  assert.deepEqual(next.remaining, [pool[24]]);
  const wrapped = nextDiscoveryBatch(pool, next.batch, next.remaining);
  assert.equal(wrapped.batch[0], pool[24]);
  assert.equal(new Set([...next.batch, ...wrapped.batch]).size, 24);
});

test('discovery rejects unsafe URLs, duplicate slugs, and invalid payloads', () => {
  for (const url of [
    'javascript:alert(1)',
    'https://www.gamearter.com.evil.test/game/a/',
    'https://user@www.gamearter.com/game/a/',
    'http://www.gamearter.com/game/a/',
    'https://www.gamearter.com:8443/game/a/',
  ])
    assert.equal(isGamearterUrl(url), false);
  const game = readDiscoveryGames(importedGames)[0];
  for (const bad of [
    null,
    {},
    [game, game],
    [{ ...game, slug: '../bad' }],
    [{ ...game, thumbnail_url: 'https://evil.test/tracker.png' }],
  ]) {
    assert.throws(() => readDiscoveryGames(bad));
  }
  assert.throws(() => nextDiscoveryBatch(['one'], ['one'], []));
});
