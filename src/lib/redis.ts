import { Redis } from '@upstash/redis';
import { env } from './supabase';
import type { APIContext } from 'astro';
import type { Direction, LeaderboardEntry, ScoreRun } from './types';

export const boardKey = (slug: string, direction: Direction) =>
  `leaderboard:${slug}:${direction}`;
export function bestRuns(runs: ScoreRun[], direction: Direction): ScoreRun[] {
  const best = new Map<string, ScoreRun>();
  for (const run of runs) {
    if (run.is_flagged) continue;
    const previous = best.get(run.user_id);
    if (
      !previous ||
      (direction === 'DESC'
        ? run.score > previous.score
        : run.score < previous.score)
    )
      best.set(run.user_id, run);
  }
  return [...best.values()].sort(
    (a, b) =>
      (direction === 'DESC' ? b.score - a.score : a.score - b.score) ||
      a.user_id.localeCompare(b.user_id),
  );
}
export function entries(
  runs: ScoreRun[],
  direction: Direction,
): LeaderboardEntry[] {
  return bestRuns(runs, direction)
    .slice(0, 100)
    .map((run, i) => ({
      rank: i + 1,
      user_id: run.user_id,
      player_name: run.player_name,
      score: run.score,
      is_verified: run.is_verified,
    }));
}
export function redis(locals?: APIContext['locals']) {
  const url = env('UPSTASH_REDIS_REST_URL', locals),
    token = env('UPSTASH_REDIS_REST_TOKEN', locals);
  if (!url || !token) throw new Error('Upstash credentials are missing.');
  return new Redis({ url, token });
}
// Score and display metadata change atomically, only when a personal best improves.
const updateScript = `local old = redis.call('ZSCORE', KEYS[1], ARGV[1])
if not old or (ARGV[4] == 'DESC' and tonumber(ARGV[2]) > tonumber(old)) or (ARGV[4] == 'ASC' and tonumber(ARGV[2]) < tonumber(old)) then
 redis.call('ZADD', KEYS[1], ARGV[2], ARGV[1])
 redis.call('HSET', KEYS[2], ARGV[1], ARGV[3])
end
return 1`;
export async function updateBest(
  slug: string,
  direction: Direction,
  run: ScoreRun,
  locals?: APIContext['locals'],
) {
  if (run.is_flagged) return;
  const key = boardKey(slug, direction);
  await redis(locals).eval(
    updateScript,
    [key, `${key}:players`],
    [
      run.user_id,
      run.score,
      JSON.stringify({
        player_name: run.player_name,
        is_verified: run.is_verified,
      }),
      direction,
    ],
  );
}
export async function readBoard(
  slug: string,
  direction: Direction,
  locals?: APIContext['locals'],
): Promise<LeaderboardEntry[]> {
  const client = redis(locals),
    key = boardKey(slug, direction);
  const values = await client.zrange<string[]>(key, 0, 99, {
    rev: direction === 'DESC',
    withScores: true,
  });
  if (!values.length) return [];
  const ids = values.filter((_, i) => i % 2 === 0).map(String);
  const names = await client.hmget<
    Record<string, { player_name: string; is_verified: boolean }>
  >(`${key}:players`, ...ids);
  return ids.map((id, i) => ({
    rank: i + 1,
    user_id: id,
    score: Number(values[i * 2 + 1]),
    player_name: names?.[id]?.player_name || 'Player',
    is_verified: names?.[id]?.is_verified || false,
  }));
}
