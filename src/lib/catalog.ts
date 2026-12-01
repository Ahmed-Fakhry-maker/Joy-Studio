import type { Game } from './types';
import { env, isDemo, supabaseAdmin } from './supabase';
import type { APIContext } from 'astro';
import importedGames from '../data/gamearter-games.json';

export const gamearterGames = importedGames as Game[];

export const testGame: Game = {
  id: '00000000-0000-4000-8000-000000000001',
  slug: 'test-game',
  title: 'The GameArter lab',
  description:
    'One game. A fresh high score. Your next little obsession starts here.',
  provider: 'gamearter',
  provider_game_id: null,
  embed_url: env('GAMEARTER_EMBED_URL') || '/demo-game.html',
  thumbnail_url: null,
  ranking_direction: 'DESC',
  score_source_type: 'client_event',
  is_published: true,
  provider_metadata: {},
};
export async function getGames(locals?: APIContext['locals']): Promise<Game[]> {
  if (isDemo(locals) || !env('PUBLIC_SUPABASE_URL', locals)) return gamearterGames;
  const { data, error } = await supabaseAdmin(locals)
    .from('games')
    .select('*')
    .eq('is_published', true)
    .order('title');
  if (error) throw error;
  return data as Game[];
}

export async function getGame(slug: string, locals?: APIContext['locals']): Promise<Game | undefined> {
  if (slug === testGame.slug && isDemo(locals)) return testGame;
  return (await getGames(locals)).find((game) => game.slug === slug);
}
