import test from 'node:test';
import assert from 'node:assert/strict';
import type { Game } from '../src/lib/types';
import { catalog } from '../src/lib/catalog';
import { fixture } from '../src/dev/fixture';
import { publishCatalog, reviewFingerprint, type Reviews } from '../src/lib/publication';
import { getGame } from '../src/lib/score-catalog';
import { isGameSlug, restoreDiscovery } from '../src/lib/discovery';
import { readFavorites } from '../src/lib/favorites';
import reviews from '../src/data/family-reviews.json';
import raw from '../src/data/gamearter-games.json';

const first = catalog.games[0];
function sample(n: number): Game {
  const slug = `sample-${n}`;
  const root = `https://www.gamearter.com/game/${slug}/`;
  return { ...first, slug, id: String(n), embed_url: root, thumbnail_url: root + 'thumbnails/picture.jpg' };
}
function approve(games: Game[]): Reviews {
  return Object.fromEntries(games.map(g => [g.slug, {
    reviewedOn: '2026-12-23', age: g.provider_metadata.min_age as number,
    notes: 'Test review', description: g.description, fingerprint: reviewFingerprint(g),
  }]));
}

test('one reviewed game survives a mixed catalog, including the legacy database fixture', () => {
  const allowed = sample(1);
  const draft = { ...sample(2), is_published: false };
  const marked = { ...sample(3), provider_metadata: { ...first.provider_metadata, fixture: true } };
  const pending = sample(4);
  const withdrawn = { ...sample(5), is_published: false };
  const rows = [allowed, draft, marked, pending, withdrawn, { ...fixture, is_published: true }];
  const snapshot = publishCatalog(rows, approve([allowed, draft, marked, withdrawn]));
  assert.deepEqual(snapshot.games.map(game => game.slug), [allowed.slug]);
  assert.deepEqual(snapshot.discovery.map(game => game.slug), [allowed.slug]);
  assert.equal(snapshot.games[0].embed_url, allowed.embed_url);
  assert.equal(publishCatalog(rows, {}).games.length, 0);
});

test('an age label alone never approves a game and a changed record loses its review', () => {
  const game = sample(1);
  assert.equal(publishCatalog([game], {}).games.length, 0);
  for (const age of [null, undefined, '3', -1, 3.5, 18, 21]) {
    const row = { ...game, provider_metadata: { ...game.provider_metadata, min_age: age } };
    assert.equal(publishCatalog([row], approve([row])).games.length, 0);
  }
  const approved = approve([game]);
  const changed = { ...game, provider_metadata: { ...game.provider_metadata, description: 'Changed' } };
  assert.equal(publishCatalog([changed], approved).games.length, 0);
  assert.notEqual(publishCatalog([changed], approved).revision, publishCatalog([game], approved).revision);
  assert.equal(catalog.games.length, Object.keys(reviews).length);
  assert.ok(catalog.games.every(game => game.score_source_type === 'provider_widget'));
  assert.ok(catalog.discovery.every(game => Number.isInteger(game.age) && !('provider_metadata' in game)));
  assert.ok(!catalog.games.some(game => game.slug === 'royal-3-card-casino-3d'));
  assert.equal(publishCatalog(raw as Game[], reviews).revision, catalog.revision);
});

test('rejects duplicate keys, missing text and unsafe URLs with a record-specific error', () => {
  const a = sample(1), b = sample(2);
  assert.throws(() => publishCatalog([a, a], {}), /sample-1: invalid or duplicate slug/);
  assert.throws(() => publishCatalog([a, { ...b, id: a.id }], {}), /sample-2: invalid or duplicate ID/);
  for (const patch of [
    { title: ' ' }, { description: '' }, { thumbnail_url: null },
    { thumbnail_url: a.embed_url + 'thumbnails/../another/path' },
    { embed_url: b.embed_url }, { embed_url: 'http://www.gamearter.com/game/sample-1/' },
    { embed_url: 'https://other.invalid/game/sample-1/' },
  ]) {
    assert.throws(() => publishCatalog([{ ...a, ...patch }], {}), /Catalog sample-1: invalid/);
  }
  assert.ok(isGameSlug('x'.repeat(80)));
  assert.deepEqual(readFavorites(JSON.stringify(['x'.repeat(81)])), []);
});

test('supports 500 approved games and fails before publishing a 501st', () => {
  const games = Array.from({ length: 501 }, (_, i) => sample(i));
  const approved = approve(games);
  assert.equal(publishCatalog(games.slice(0, 500), approved).games.length, 500);
  assert.throws(() => publishCatalog(games, approved), /exceeds 500/);
});

test('bundled lookups ignore database settings and explicit database mode rejects partial keys', async () => {
  const env = { PUBLIC_SUPABASE_URL: 'https://unused.invalid' };
  const result = await getGame(first.slug, { runtime: { env } });
  assert.equal(result?.id, first.id);
  await assert.rejects(getGame(first.slug, { runtime: { env: { ...env, JOY_SCORE_CATALOG: 'database' } } }),
    /credentials are missing/);
});

test('stored discovery cannot revive removed games or supply its own catalog', () => {
  const slugs = Array.from({ length: 24 }, (_, i) => `game-${i}`);
  const current = slugs.slice(0, 12), remaining = slugs.slice(12);
  const saved = { current, remaining, revision: 'abc' };
  const restore = (state: unknown) => restoreDiscovery(JSON.stringify(state), 'abc', slugs);
  assert.deepEqual(restore(saved), { current, remaining });
  assert.equal(restore({ ...saved, revision: 'old' }), null);
  assert.equal(restore({ ...saved, remaining: [...remaining, 'removed'] }), null);
  assert.equal(restore({ ...saved, current: ['removed', ...current.slice(1)], catalog: raw }), null);
  assert.equal(restore({ ...saved, remaining: current }), null);
  assert.equal(restoreDiscovery('invalid', 'abc', slugs), null);
});
