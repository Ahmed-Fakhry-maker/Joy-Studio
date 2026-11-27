import { createClient } from '@supabase/supabase-js';
import { Redis } from '@upstash/redis';
import { bestRuns, boardKey } from '../src/lib/redis';
import type { Direction, ScoreRun } from '../src/lib/types';

const slug = process.argv[2];
if (!slug || !/^[a-z0-9-]{1,80}$/.test(slug))
  throw new Error('Usage: npm run leaderboard:rebuild -- test-game');
for (const key of [
  'PUBLIC_SUPABASE_URL',
  'SUPABASE_SERVICE_ROLE_KEY',
  'UPSTASH_REDIS_REST_URL',
  'UPSTASH_REDIS_REST_TOKEN',
])
  if (!process.env[key]) throw new Error(`Missing ${key}`);
const db = createClient(
  process.env.PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
  { auth: { persistSession: false } },
);
const cache = new Redis({
  url: process.env.UPSTASH_REDIS_REST_URL!,
  token: process.env.UPSTASH_REDIS_REST_TOKEN!,
});
const { data: game, error } = await db
  .from('games')
  .select('id,ranking_direction')
  .eq('slug', slug)
  .single();
if (error) throw error;
const runs: ScoreRun[] = [];
for (let offset = 0; ; offset += 1000) {
  const { data, error } = await db
    .from('score_runs')
    .select('*')
    .eq('game_id', game.id)
    .eq('is_flagged', false)
    .order('id')
    .range(offset, offset + 999);
  if (error) throw error;
  runs.push(...(data as ScoreRun[]));
  if (data.length < 1000) break;
}
const direction = game.ranking_direction as Direction;
const key = boardKey(slug, direction),
  temporary = `${key}:rebuild:${crypto.randomUUID()}`;
const best = bestRuns(runs, direction);
// Pause score ingestion during rebuild to avoid replacing scores submitted during the snapshot.
try {
  for (const run of best) {
    await cache.zadd(temporary, {
      score: Number(run.score),
      member: run.user_id,
    });
    await cache.hset(`${temporary}:players`, {
      [run.user_id]: JSON.stringify({
        player_name: run.player_name,
        is_verified: run.is_verified,
      }),
    });
  }
  await cache.eval(
    `redis.call('DEL', KEYS[1], KEYS[2])
if redis.call('EXISTS', KEYS[3]) == 1 then redis.call('RENAME', KEYS[3], KEYS[1]); redis.call('RENAME', KEYS[4], KEYS[2]) end
return 1`,
    [key, `${key}:players`, temporary, `${temporary}:players`],
    [],
  );
  console.log(`Rebuilt ${slug}: ${best.length} players (${direction}).`);
} finally {
  await cache.del(temporary, `${temporary}:players`);
}
