import { z } from 'zod';
import type { APIContext } from 'astro';
import { getGame } from './score-catalog';
import { isDemo, supabaseAdmin } from './supabase';
import { entries, readBoard, updateBest } from './redis';
import type { ScoreRun } from './types';
import { scoreSupport } from './score-support';

export const scoreInput = z
  .object({
    player_name: z.string().trim().min(1).max(32),
    score: z.number().min(0).max(1e12),
  })
  .strict();
export const providerInput = scoreInput.extend({
  game_slug: z.string().regex(/^[a-z0-9-]{1,80}$/),
  user_id: z.uuid(),
  provider_run_id: z.string().min(1).max(160),
});
// shortcut: local demo state is process-local and resets on restart; production always uses storage.
const demoRuns: ScoreRun[] = [];
export const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json',
      'Cache-Control': 'no-store',
    },
  });
export async function payload(request: Request): Promise<unknown> {
  if (!request.headers.get('content-type')?.includes('application/json'))
    throw new Error('Expected application/json.');
  const reader = request.body?.getReader();
  if (!reader) throw new Error('Missing request body.');
  const chunks: Uint8Array[] = [];
  let size = 0;
  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > 16384) {
        await reader.cancel();
        throw new Error('Payload exceeds 16 KB.');
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }
  const body = new Uint8Array(size);
  let offset = 0;
  for (const chunk of chunks) {
    body.set(chunk, offset);
    offset += chunk.length;
  }
  return JSON.parse(new TextDecoder().decode(body));
}
export async function board(slug: string, locals: APIContext['locals']) {
  const game = await getGame(slug, locals);
  if (!game) return null;
  if (!scoreSupport(game).available)
    return { game, entries: [], demo: isDemo(locals), available: false };
  return {
    game,
    available: true,
    entries: isDemo(locals)
      ? entries(
          demoRuns.filter((run) => run.game_id === game.id),
          game.ranking_direction,
        )
      : await readBoard(slug, game.ranking_direction, locals),
    demo: isDemo(locals),
  };
}
export async function saveScore(
  slug: string,
  input: z.infer<typeof scoreInput>,
  userId: string,
  locals: APIContext['locals'],
  providerRunId?: string,
) {
  const game = await getGame(slug, locals);
  if (!game) return json({ error: 'Game not found.' }, 404);
  if (!scoreSupport(game).available)
    return json(
      {
        error: 'This game does not share scores with Joy Studio.',
        code: 'SCORES_UNSUPPORTED',
      },
      409,
    );
  if (providerRunId && game.score_source_type !== 's2s_webhook')
    return json({ error: 'This game does not accept provider webhooks.' }, 403);
  if (!providerRunId && game.score_source_type !== 'client_event')
    return json({ error: 'This game requires provider scores.' }, 403);
  let run: ScoreRun = {
    id: crypto.randomUUID(),
    game_id: game.id,
    user_id: userId,
    player_name: input.player_name,
    score: input.score,
    provider_run_id: providerRunId || null,
    is_verified: !!providerRunId,
    is_flagged: false,
    raw_payload: input,
    created_at: new Date().toISOString(),
  };
  if (isDemo(locals)) {
    if (demoRuns.length >= 1000) demoRuns.shift();
    demoRuns.push(run);
  } else {
    const db = supabaseAdmin(locals);
    const { error } = await db.from('score_runs').insert(run);
    if (error) {
      if (error.code !== '23505' || !providerRunId) throw error;
      const { data: previous, error: lookupError } = await db
        .from('score_runs')
        .select('*')
        .eq('provider_run_id', providerRunId)
        .single();
      if (lookupError) throw lookupError;
      run = previous as ScoreRun;
      if (
        run.game_id !== game.id ||
        run.user_id !== userId ||
        Number(run.score) !== input.score
      )
        return json(
          { error: 'Run ID already belongs to a different score.' },
          409,
        );
    }
    try {
      await updateBest(slug, game.ranking_direction, run, locals);
    } catch (error) {
      console.error('Leaderboard projection failed', error);
      return json(
        {
          accepted: true,
          projection_pending: true,
          message: 'Score saved; leaderboard update pending reconciliation.',
        },
        202,
      );
    }
  }
  return json(
    { accepted: true, demo: isDemo(locals), is_verified: run.is_verified },
    201,
  );
}
