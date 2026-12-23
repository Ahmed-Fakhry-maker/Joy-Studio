import type { APIContext } from 'astro';
import type { Game } from './types';
import { env, isDemo, supabaseAdmin } from './supabase';
import { gamearterGames, familyReviews } from './catalog';
import { isGameSlug } from './discovery';
import { publishCatalog } from './publication';

// Opt-in storage applies only to backend score lookups. A database title must
// still belong to the approved static release and match the same review.
export async function getGame(slug: string, locals: APIContext['locals']): Promise<Game | undefined> {
  const mode = env('JOY_SCORE_CATALOG', locals) ?? 'bundled';
  if (mode !== 'bundled' && mode !== 'database') throw new Error('Unknown score catalog mode');
  if (mode === 'bundled' && isDemo(locals) && slug === 'test-game') {
    return (await import('../dev/fixture')).fixture;
  }
  const db = mode === 'database' ? supabaseAdmin(locals) : undefined;
  if (!isGameSlug(slug)) return;
  const published = gamearterGames.find(game => game.slug === slug);
  if (!db || !published) return published;
  const { data, error } = await db.from('games').select('*')
    .eq('slug', slug).eq('is_published', true).maybeSingle();
  if (error) throw error;
  if (!data || data.slug !== slug) return;
  return publishCatalog([data as Game], familyReviews).games[0];
}
