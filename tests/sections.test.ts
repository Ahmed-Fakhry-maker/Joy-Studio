import test from 'node:test';
import assert from 'node:assert/strict';
import { catalogs, directories, familyReviews, sectionListings } from '../src/lib/catalog';
import { sections, sectionKey } from '../src/lib/sections';
import { guides } from '../src/lib/play-guide';
import { searchGames } from '../src/lib/directory';
import { readDiscoveryGames } from '../src/lib/discovery';
import { publishCatalog } from '../src/lib/publication';
import { exportFavorites, previewFavorites } from '../src/lib/favorites';
import { relatedGames } from '../src/lib/related-games';
import imports from '../src/data/gamearter-games.json';
import withdrawn from '../src/data/withdrawn-games.json';
import type { Game } from '../src/lib/types';

test('each listed import appears in exactly one section with all its categories, copy and play guidance', () => {
  const seen = new Set<string>();
  const held = new Set<string>(withdrawn);
  for (const section of sections) {
    const { games, discovery } = catalogs[section];
    const guide = guides[section];
    const eligible = new Set(games.map(g => g.slug));
    assert.deepEqual(Object.keys(guide), [...eligible]);
    const pages = directories.filter(p => p.section === section && !p.genre);
    const links = pages.flatMap(p => p.games.map(g => g.slug));
    assert.deepEqual(new Set(links), eligible);
    assert.equal(links.length, eligible.size);
    assert.deepEqual(readDiscoveryGames(discovery, section), discovery);
    const saves = previewFavorites(exportFavorites(imports.map(g => g.slug)), [], eligible);
    assert.deepEqual(saves.additions, [...eligible]);
    for (const game of games) {
      const { slug } = game;
      assert.ok(!seen.has(slug), slug);
      seen.add(slug);
      assert.ok(guide[slug]?.arabic && guide[slug].instructions && game.description, slug);
      assert.ok(relatedGames(game, games).every(g => eligible.has(g.slug)), slug);
      const item = discovery.find(g => g.slug === slug)!;
      assert.ok(searchGames(discovery, item.title).includes(item), slug);
      assert.ok(item.genres?.length, slug);
      assert.deepEqual(item.genres.map(g => g.toLowerCase()).sort(), [...game.provider_metadata.categories as string[]].sort(), slug);
      for (const genre of item.genres) {
        assert.ok(directories.some(d => d.section === section && d.genre === genre && d.games.includes(item)), slug);
      }
      if (section === 'games') assert.ok(familyReviews[slug] && item.age !== undefined && item.age < 18);
      if (section === 'adults') assert.ok(item.age !== undefined && item.age >= 18);
      if (section === 'unrated') assert.ok(item.age === undefined || item.age < 18);
    }
  }
  const expected = imports.filter(g => g.is_published && !held.has(g.slug) &&
    (Object.hasOwn(familyReviews, g.slug) || Object.hasOwn(sectionListings, g.slug)));
  assert.deepEqual(seen, new Set(expected.map(g => g.slug)));
});

test('section listings cannot bypass an age restriction, withdrawal, provider change or missing approval', () => {
  for (const section of ['unrated', 'adults'] as const) {
    const game = catalogs[section].games[0];
    if (!game) continue;
    const run = (row: Game, held: string[] = []) =>
      publishCatalog([row], familyReviews, held, section, sectionListings).games;
    assert.equal(run(game).length, 1);
    assert.deepEqual(run(game, [game.slug]), []);
    assert.deepEqual(run({ ...game, is_published: false }), []);
    assert.deepEqual(run({ ...game, title: 'Changed' }), []);
    assert.deepEqual(publishCatalog([game], {}, [], section).games, []);
    assert.deepEqual(publishCatalog([game], familyReviews).games, []);
    const other = section === 'adults' ? 'unrated' : 'adults';
    assert.deepEqual(publishCatalog([game], {}, [], other, sectionListings).games, []);
  }
  const sample = catalogs.games.discovery[0]!;
  assert.throws(() => readDiscoveryGames([{ ...sample, age: 18 }]));
  assert.throws(() => readDiscoveryGames([{ ...sample, age: 18 }], 'unrated'));
  assert.throws(() => readDiscoveryGames([{ ...sample, age: undefined }], 'adults'));
  assert.throws(() => readDiscoveryGames([sample], 'adults'));
  for (const key of ['favorites', 'recent']) {
    assert.equal(new Set(sections.map(s => sectionKey(key, s))).size, sections.length);
    assert.equal(sectionKey(key, 'games'), key);
  }
});
