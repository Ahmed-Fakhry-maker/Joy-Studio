import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { isDeepStrictEqual } from 'node:util';
import type { Game } from '../src/lib/types';
import { catalog, catalogs, familyReviews, playerPaths } from '../src/lib/catalog';
import imported from '../src/data/gamearter-games.json';
import withdrawals from '../src/data/withdrawn-games.json';

// Read only the export format used by seed-gamearter.sql. Never execute SQL.
const sql = readFileSync('supabase/seed-gamearter.sql', 'utf8').replaceAll('\r\n', '\n');
const columns = 'id, slug, title, description, provider, provider_game_id, embed_url, thumbnail_url, ranking_direction, score_source_type, is_published, provider_metadata';
const header = `insert into public.games (${columns})\nvalues\n`;
const [prefix, body] = sql.split(header);
assert.ok(body && prefix?.startsWith('-- Imported'), 'Unexpected seed header');
const [rows, update] = body.split('\non conflict (slug) do update set\n');
assert.ok(rows && update, 'Missing conflict policy');
const providerFields = ['provider', 'provider_game_id', 'embed_url', 'thumbnail_url', 'provider_metadata'] as const;
assert.equal(update.trim(), providerFields.map(k => k + ' = excluded.' + k).join(',\n  ') + ';',
  'Review changes to the seed update policy. Preserve editorial fields.');

const seed = new Map<string, Game>();
const token = /'(?:[^']|'')*'|true|false|null/y;
let cursor = 0;
function consume(separator: string) {
  assert.ok(rows!.startsWith(separator, cursor), `Unexpected SQL at offset ${cursor}`);
  cursor += separator.length;
}
while (cursor < rows.length) {
  if (cursor) consume(',\n');
  consume('(');
  const fields = columns.split(', ').map((key, index) => {
    if (index) consume(', ');
    token.lastIndex = cursor;
    const value = token.exec(rows!)?.[0];
    assert.ok(value, `Missing ${key} at offset ${cursor}`);
    cursor += value.length;
    const decoded = value.startsWith("'") ? value.slice(1, -1).replaceAll("''", "'") : JSON.parse(value);
    return [key, key === 'provider_metadata' ? JSON.parse(decoded) : decoded];
  });
  consume('::jsonb)');
  const game = Object.fromEntries(fields) as Game;
  assert.ok(!seed.has(game.slug), 'Duplicate seed slug ' + game.slug);
  seed.set(game.slug, game);
}

const differences: string[] = [];
const editorial: string[] = [];
const seen = new Set<string>();
for (const game of imported as Game[]) {
  const { slug } = game;
  assert.ok(!seen.has(slug), 'Duplicate import slug ' + slug);
  seen.add(slug);
  const previous = seed.get(slug);
  if (!previous) { differences.push(slug + ' added'); continue; }
  for (const key of ['id', ...providerFields] as const) {
    if (!isDeepStrictEqual(previous[key], game[key])) differences.push(slug + ' changed ' + key);
  }
  for (const key of ['min_age', 'controls', 'url', 'thumbnail']) {
    if (!isDeepStrictEqual(previous.provider_metadata[key], game.provider_metadata[key]))
      differences.push(slug + ' changed ' + key);
  }
  for (const key of ['title', 'description', 'ranking_direction', 'score_source_type', 'is_published'] as const) {
    if (previous[key] !== game[key]) editorial.push(slug + ' changed ' + key);
  }
  if (!previous.is_published && game.is_published) differences.push(slug + ' republished');
}
for (const slug of seed.keys()) if (!seen.has(slug)) differences.push(slug + ' removed');
console.log(JSON.stringify({ imports: seen.size, seed: seed.size, editorial, withdrawals,
  reviews: Object.keys(familyReviews).length, approved: catalog.games.length,
  unrated: catalogs.unrated.games.length, adults: catalogs.adults.games.length, listed: playerPaths.length }));
assert.deepEqual(differences, [], 'Review provider differences before replacing the approved import.');
