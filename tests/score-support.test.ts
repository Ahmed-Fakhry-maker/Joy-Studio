import test from 'node:test';
import assert from 'node:assert/strict';
import { gamearterGames } from '../src/lib/catalog';
import { board, saveScore } from '../src/lib/scores';
import { GET, POST } from '../src/server/api/scores/[gameSlug]';
import { POST as webhook } from '../src/server/api/webhooks/provider-score';
import { env } from '../src/lib/supabase';

test('provider games cannot read storage or submit fabricated scores', async () => {
  const game = gamearterGames.find(
    (game) => game.score_source_type === 'provider_widget',
  )!;
  // No storage credentials: unsupported reads must short-circuit before Redis.
  const result = await board(game.slug, {});
  assert.equal(result?.available, false);
  assert.deepEqual(result?.entries, []);
  const response = await saveScore(
    game.slug,
    { player_name: 'Player', score: 999 },
    crypto.randomUUID(),
    {},
  );
  assert.equal(response.status, 409);
  assert.equal((await response.json()).code, 'SCORES_UNSUPPORTED');
});

test('unsupported leaderboard API returns an explicit capability error', async () => {
  const game = gamearterGames.find(
    (game) => game.score_source_type === 'provider_widget',
  )!;
  const response = await GET({
    params: { gameSlug: game.slug },
    locals: {},
  });
  assert.equal(response.status, 409);
  assert.equal((await response.json()).code, 'SCORES_UNSUPPORTED');
});

test('unknown games return 404 and a signed-out POST checks identity first', async () => {
  const locals = {};
  const missing = await GET({ params: { gameSlug: 'test-game' }, locals });
  assert.equal(missing.status, 404);
  const gameSlug = gamearterGames[0].slug;
  const url = new URL(`http://localhost/api/scores/${gameSlug}`);
  const request = new Request(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Origin: url.origin },
    body: JSON.stringify({ player_name: 'Test player', score: 12 }),
  });
  const response = await POST({ params: { gameSlug }, locals, request, url });
  assert.equal(response.status, 401);
});

test('unconfigured webhook refuses submissions', async () => {
  const request = new Request('http://localhost/api/webhooks/provider-score', { method: 'POST' });
  const response = await webhook({ request, locals: { readBinding: () => undefined } });
  assert.equal(response.status, 503);
});

test('Worker bindings are authoritative without accessing the removed runtime getter', async () => {
  const locals = {
    get runtime(): never { throw new Error('Legacy runtime accessed'); },
    readBinding: (name: string) => name === 'PROVIDER_WEBHOOK_SECRET' ? 'local-fixture' : undefined,
  };
  assert.equal(env('PATH', locals), undefined);
  const request = new Request('http://localhost/api/webhooks/provider-score', { method: 'POST' });
  const response = await webhook({ request, locals });
  assert.equal(response.status, 401);
  assert.equal(response.headers.get('Cache-Control'), 'no-store');
});
