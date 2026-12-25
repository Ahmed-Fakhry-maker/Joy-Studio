import test from 'node:test';
import assert from 'node:assert/strict';
import { catalog } from '../src/lib/catalog';
import { directoryPages, reviewedGenres, searchGames } from '../src/lib/directory';

test('directories cover all eligible slugs once per filter at page boundaries', () => {
  for (const count of [0, 1, 12, 23, 24, 25]) {
    const games = Array.from({ length: count }, (_, i) => ({
      ...catalog.discovery[0], slug: 'game-' + i, genres: i % 2 ? ['Puzzle', 'Word'] : ['Puzzle'],
    }));
    const pages = directoryPages(games);
    assert.deepEqual(directoryPages([...games].reverse()), pages);
    assert.equal(pages[0].path, '/games/');
    assert.equal(pages.filter(p => !p.genre).length, Math.max(1, Math.ceil(count / 12)));
    assert.equal(new Set(pages.map(p => p.path)).size, pages.length);
    assert.ok(pages.every(p => p.games.length <= 12 && (count === 0 || p.games.length)));
    for (const genre of ['', 'Puzzle', 'Word']) {
      const found = pages.filter(p => p.genre === genre).flatMap(p => p.games.map(g => g.slug));
      assert.deepEqual(found.sort(), games.filter(g => !genre || g.genres.includes(genre)).map(g => g.slug).sort());
    }
  }
  assert.deepEqual(reviewedGenres(['not-reviewed', 'puzzle', 'puzzle', 'casino', 2]), ['Puzzle']);
});

test('search combines partial titles with reviewed labels across pages and within genres', () => {
  const games = [
    { ...catalog.discovery[0], title: 'Word Garden', genres: ['Puzzle', 'Word'] },
    { ...catalog.discovery[0], title: 'Garden Dash', genres: ['Arcade'] },
  ];
  assert.equal(searchGames(games, '  pUZZLe  \t garD ')[0].title, 'Word Garden');
  assert.equal(searchGames(games, 'garD').length, 2);
  assert.equal(searchGames(games, 'garden', 'Arcade').length, 1);
  assert.equal(searchGames(games, '   ').length, 2);
  assert.deepEqual(searchGames(games, 'missing'), []);
});
