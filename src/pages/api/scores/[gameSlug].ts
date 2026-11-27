import type { APIRoute } from 'astro';
import {
  board,
  json,
  payload,
  saveScore,
  scoreInput,
} from '../../../lib/scores';
import { isDemo, supabaseAdmin } from '../../../lib/supabase';
export const prerender = false;
export const GET: APIRoute = async ({ params, locals }) => {
  try {
    const result = await board(params.gameSlug!, locals);
    return result
      ? json({
          entries: result.entries,
          demo: result.demo,
          direction: result.game.ranking_direction,
        })
      : json({ error: 'Game not found.' }, 404);
  } catch (error) {
    console.error(error);
    return json(
      { error: 'Leaderboard unavailable. Check server configuration.' },
      503,
    );
  }
};
export const POST: APIRoute = async ({ params, request, locals, url }) => {
  if (request.headers.get('origin') !== url.origin)
    return json({ error: 'Same-origin request required.' }, 403);
  let input;
  try {
    input = scoreInput.parse(await payload(request));
  } catch {
    return json(
      {
        error:
          'Send a player name (1–32 characters) and a score between 0 and 1 trillion.',
      },
      400,
    );
  }
  try {
    let userId = '00000000-0000-4000-8000-000000000002';
    if (!isDemo(locals)) {
      const token = request.headers
        .get('authorization')
        ?.replace(/^Bearer /, '');
      if (!token)
        return json({ error: 'Sign in before submitting a score.' }, 401);
      const { data, error } = await supabaseAdmin(locals).auth.getUser(token);
      if (error || !data.user) return json({ error: 'Invalid session.' }, 401);
      userId = data.user.id;
    }
    return await saveScore(params.gameSlug!, input, userId, locals);
  } catch (error) {
    console.error(error);
    return json({ error: 'Score storage unavailable.' }, 503);
  }
};
