import test from 'node:test';
import assert from 'node:assert/strict';
import { readFavorites } from '../src/lib/favorites';
import { nextDiscoveryBatch } from '../src/lib/discovery';

test('saved games survive serialization and switching discovery groups', () => {
  const pool = Array.from({ length: 36 }, (_, i) => `game-${i}`);
  const current = pool.slice(0, 12);
  const saved = [current[2], current[7]];
  const stored = JSON.stringify(saved);
  const next = nextDiscoveryBatch(pool, current, pool.slice(12));
  assert.ok(saved.every((slug) => !next.batch.includes(slug)));
  assert.deepEqual(readFavorites(stored), saved);
  const removed = readFavorites(stored).filter((slug) => slug !== saved[0]);
  assert.deepEqual(readFavorites(JSON.stringify(removed)), [saved[1]]);
});

test('invalid browser storage is ignored and duplicate saved games are removed', () => {
  for (const value of [null, '{', '{}', 'null', JSON.stringify(Array(501).fill('game'))]) {
    assert.deepEqual(readFavorites(value), []);
  }
  assert.deepEqual(readFavorites(JSON.stringify(['racing', 'racing', '../bad', 42, 'puzzle-game'])), ['racing', 'puzzle-game']);
});
