import test from 'node:test';
import assert from 'node:assert/strict';
import { bestRuns, entries } from '../src/lib/redis';
import { payload, scoreInput } from '../src/lib/scores';
import type { ScoreRun } from '../src/lib/types';
const run = (user: string, score: number, flagged = false): ScoreRun => ({
  id: crypto.randomUUID(),
  game_id: 'game',
  user_id: user,
  player_name: user,
  score,
  is_flagged: flagged,
  is_verified: false,
  raw_payload: {},
  provider_run_id: null,
  created_at: new Date().toISOString(),
});
test('both directions keep personal best and exclude flagged runs', () => {
  const runs = [run('a', 30), run('a', 10), run('b', 20), run('b', 100, true)];
  assert.deepEqual(
    entries(runs, 'DESC').map((x) => [x.user_id, x.score]),
    [
      ['a', 30],
      ['b', 20],
    ],
  );
  assert.deepEqual(
    entries(runs, 'ASC').map((x) => [x.user_id, x.score]),
    [
      ['a', 10],
      ['b', 20],
    ],
  );
});
test('flagging a personal best restores next valid run', () => {
  assert.equal(
    bestRuns([run('a', 100, true), run('a', 40)], 'DESC')[0]?.score,
    40,
  );
});
test('validation rejects nonfinite, negative and forged verification payloads', () => {
  for (const score of [-1, Infinity, NaN, 1e13])
    assert.equal(
      scoreInput.safeParse({ player_name: 'Joy', score }).success,
      false,
    );
  assert.equal(
    scoreInput.safeParse({ player_name: 'Joy', score: 3, is_verified: true })
      .success,
    false,
  );
  assert.equal(
    scoreInput.safeParse({ player_name: ' ', score: 3 }).success,
    false,
  );
});
test('request parser rejects oversized streamed bodies and non-JSON content', async () => {
  await assert.rejects(
    () =>
      payload(
        new Request('http://localhost', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ large: 'x'.repeat(17000) }),
        }),
      ),
    /exceeds/,
  );
  await assert.rejects(
    () =>
      payload(new Request('http://localhost', { method: 'POST', body: '{}' })),
    /application\/json/,
  );
  assert.deepEqual(
    await payload(
      new Request('http://localhost', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: '{"score":42}',
      }),
    ),
    { score: 42 },
  );
});
