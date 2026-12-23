import type { APIContext, APIRoute } from 'astro';
import { env } from '../../../lib/supabase';
import { json, payload, providerInput, saveScore } from '../../../lib/scores';
export const prerender = false;
export const POST = (async ({ request, locals }: Pick<APIContext, 'request' | 'locals'>) => {
  const secret = env('PROVIDER_WEBHOOK_SECRET', locals);
  if (!secret)
    return json({ error: 'Provider integration is not configured.' }, 503);
  const supplied = request.headers.get('authorization') || '';
  const digest = async (value: string) =>
    new Uint8Array(
      await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value)),
    );
  const [a, b] = await Promise.all([
    digest(supplied),
    digest(`Bearer ${secret}`),
  ]);
  if (a.reduce((difference, byte, i) => difference | (byte ^ b[i]!), 0) !== 0)
    return json({ error: 'Unauthorized.' }, 401);
  let input;
  try {
    input = providerInput.parse(await payload(request));
  } catch {
    return json({ error: 'Invalid provider payload.' }, 400);
  }
  try {
    return await saveScore(
      input.game_slug,
      { player_name: input.player_name, score: input.score },
      input.user_id,
      locals,
      input.provider_run_id,
    );
  } catch (error) {
    console.error(error);
    return json({ error: 'Score storage unavailable.' }, 503);
  }
}) satisfies APIRoute;
