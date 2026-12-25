import { strict as assert } from 'node:assert';
import test from 'node:test';
import { catalog, familyReviews } from '../src/lib/catalog';
import imports from '../src/data/gamearter-games.json';
import records from '../src/data/play-tests.json';
import { currentTest, inputs, matchesForPlay, suggest, type PlayTest } from '../src/lib/play';
import { playGuide } from '../src/lib/play-guide';
import { arabic, gamesInArabic, genreNames } from '../src/lib/arabic';
import { genres, searchGames } from '../src/lib/directory';
import { exportFavorites, previewFavorites, MAX_TRANSFER_BYTES } from '../src/lib/favorites';
import { readRecent } from '../src/lib/recent';
import { MAX_GAMES } from '../src/lib/discovery';

const pool = catalog.discovery;

test('controls require a matching play test, positive input and a timed first round for quick picks', () => {
  const game = pool[0]!;
  const data = { fingerprint: 'before', testedOn: '2026-12-24', inputs: { keyboard: true, mouse: false }, firstRoundSeconds: 120 };
  const filtered = (input: string, quick: boolean, record = data, fingerprint = 'before') =>
    matchesForPlay(pool, { [game.slug]: { test: currentTest(record, fingerprint), instructions: '' } }, '', '', input, quick);
  assert.equal(filtered('', false).length, pool.length);
  assert.deepEqual(filtered('keyboard', true), [game]);
  assert.deepEqual(filtered('touch', false), []);
  assert.deepEqual(filtered('mouse', false), []);
  assert.deepEqual(filtered('keyboard', false, data, 'changed'), []);
  assert.deepEqual(filtered('', true, { ...data, firstRoundSeconds: 121 }), []);
  assert.deepEqual(filtered('', true, { ...data, inputs: { keyboard: false, mouse: false } }), []);
  const mode = { ...data, firstRoundMode: 'Nonstop' };
  assert.equal(currentTest(mode, 'before')?.firstRoundMode, 'Nonstop');
  assert.throws(() => currentTest({ ...mode, firstRoundSeconds: undefined }, 'before'), /Invalid play test/);
  assert.throws(() => currentTest({ ...mode, firstRoundMode: ' ' }, 'before'), /Invalid play test/);
  assert.throws(() => currentTest({ ...data, testedOn: '2026-13-01' }, 'before'), /Invalid play test/);
});

test('each published title has current gameplay evidence and appears under exactly its verified controls', () => {
  const evidence: Record<string, PlayTest> = records;
  assert.deepEqual(new Set(Object.keys(playGuide)), new Set(pool.map(g => g.slug)));
  for (const game of pool) {
    const { slug } = game;
    const details = playGuide[slug]!;
    assert.ok(details.instructions && details.arabic, game.slug);
    assert.ok(details.test, `Missing or outdated play test for ${slug}`);
    assert.ok(details.test.testedOn >= familyReviews[slug]!.reviewedOn, slug);
    assert.ok(Object.values(details.test.inputs).includes(true), `No verified control for ${slug}`);
    assert.equal(currentTest(evidence[slug], 'changed'), undefined, slug);
  }
  for (const method of ['', ...inputs] as const) {
    for (const quick of [false, true]) {
      const expected = pool.filter(({ slug }) => {
        const record = evidence[slug]!;
        return (!method || record.inputs[method] === true) &&
          (!quick || (record.firstRoundSeconds ?? Infinity) <= 120);
      });
      const actual = matchesForPlay(pool, playGuide, '', '', method, quick);
      assert.deepEqual(new Set(actual), new Set(expected), `${method} quick=${quick}`);
    }
  }
});

test('all imports respect publication status in search, play hints and transferred favorites', () => {
  const eligible = new Set(catalog.games.map(game => game.slug));
  const all = matchesForPlay(pool, playGuide, '', '', '', false);
  const searchable = new Set(all.map(g => g.slug));
  for (const { slug } of imports) {
    const published = eligible.has(slug);
    assert.equal(searchable.has(slug), published, slug);
    assert.equal(Object.hasOwn(playGuide, slug), published, slug);
    const preview = previewFavorites(exportFavorites([slug]), [], eligible);
    assert.deepEqual(preview.additions, published ? [slug] : [], slug);
  }
});

test('suggestions only sample filtered, currently published results, without mutating the queue', () => {
  const original = structuredClone(pool);
  assert.equal(suggest([]), undefined);
  assert.equal(suggest([pool[0]!], pool[0]!.slug), pool[0]);
  for (const game of pool) {
    const genre = game.genres?.[0];
    const matches = matchesForPlay(pool, playGuide, game.title, genre, '', false);
    assert.ok(matches.includes(game));
    assert.ok(matches.every(other => !genre || other.genres?.includes(genre)));
    assert.notEqual(suggest(pool, game.slug)?.slug, game.slug);
    assert.ok(matches.includes(suggest(matches)!));
  }
  assert.deepEqual(pool, original);
});

test('versioned favorites ignore duplicate and ineligible slugs and reject unsafe or excessive input', () => {
  const eligible = new Set(['one', 'two']);
  const current = ['one'];
  const preview = (text: string) => previewFavorites(text, current, eligible);
  assert.deepEqual(preview(exportFavorites(['one', 'two', 'two', 'removed'])), { additions: ['two'], skipped: 3 });
  for (const bad of ['{}', 'not JSON', 'null', '[]', '{"version":2,"slugs":[]}', '{"version":1,"slugs":[],"extra":1}',
    '{"version":1,"slugs":[false]}', exportFavorites(['../game']), exportFavorites(['one', 'two', '<script>']),
    exportFavorites(Array(MAX_GAMES + 1).fill('two')), ' '.repeat(MAX_TRANSFER_BYTES) + exportFavorites([])]) {
    assert.throws(() => preview(bad));
  }
  assert.deepEqual(current, ['one']);
});

test('recent history distinguishes Clear from Off and ignores corrupt or oversized lists', () => {
  for (const bad of [null, '', '{', 'true', '["/game"]', '[1]', JSON.stringify(Array(11).fill('x'))])
    assert.equal(readRecent(bad), null);
  assert.deepEqual(readRecent('[]'), []);
  assert.deepEqual(readRecent('["a","b","a"]'), ['a', 'b']);
});

test('Arabic directory labels, genre searches, counts and English fallback', () => {
  assert.deepEqual([0, 1, 2, 3, 10, 11, 25, 103].map(gamesInArabic),
    ['لا ألعاب', 'لعبة واحدة', 'لعبتان', '3 ألعاب', '10 ألعاب', '11 لعبة', '25 لعبة', '103 ألعاب']);
  for (const genre of genres) {
    assert.ok(genreNames[genre]);
    assert.notEqual(arabic(genre + ' games'), genre + ' games');
    assert.deepEqual(searchGames(pool, genreNames[genre]!), searchGames(pool, '', genre));
  }
  assert.equal(arabic('Mixed عنوان 2'), 'Mixed عنوان 2');
  assert.equal(arabic('2 games found'), 'نتائج البحث · لعبتان');
});
