import test from 'node:test';
import assert from 'node:assert/strict';
import { relatedGames } from '../src/lib/related-games';
import games from '../src/data/gamearter-games.json';
import type { Game } from '../src/lib/types';

test('related games rank shared metadata first and exclude current or unpublished games', () => {
  const game = { ...games[0], provider_metadata: { genres: ['Racing'], tags: ['cars'] } } as Game;
  const candidate = (slug: string, metadata: Record<string, unknown>, published = true): Game => ({ ...game, slug, title: slug, provider_metadata: metadata, is_published: published });
  const catalog = [game, candidate('unrelated', {}), candidate('shared', { categories: ['racing'] }), candidate('closest', { genres: ['racing'], tags: ['cars'] }), candidate('hidden', { genres: ['racing'] }, false), candidate('fallback', {})];
  const slugs = relatedGames(game, [...catalog, catalog[2]]).map(item => item.slug);
  assert.deepEqual(slugs.slice(0, 2), ['closest', 'shared']);
  assert.ok(['unrelated', 'fallback'].includes(slugs[2]));
  assert.deepEqual(relatedGames(game, catalog.reverse()).map(item => item.slug), slugs);
});

test('tied recommendations spread across more than the original 49 destinations', () => {
  const fixture = games.slice(0, 120) as Game[];
  const counts = new Map<string, number>();
  for (const game of fixture) {
    for (const target of relatedGames(game, fixture)) {
      counts.set(target.slug, (counts.get(target.slug) ?? 0) + 1);
    }
  }
  assert.ok(counts.size > 49);
  assert.ok(Math.max(...counts.values()) < 56);
});

test('every catalog game receives three unique published alternatives', () => {
  for (const game of games as Game[]) {
    const related = relatedGames(game, games as Game[]);
    assert.equal(related.length, 3);
    assert.equal(new Set(related.map((item) => item.slug)).size, 3);
    assert.ok(related.every((item) => item.slug !== game.slug && item.is_published));
  }
  assert.deepEqual(relatedGames(games[0] as Game, []), []);
});
