import type { APIRoute } from 'astro';
import { getGames } from '../../lib/catalog';
import { isGamearterUrl, readDiscoveryGames } from '../../lib/discovery';

export const prerender = true;

export const GET: APIRoute = async () => {
  const games = await getGames();
  if (games.some((game) => !isGamearterUrl(game.embed_url))) {
    throw new Error('Unexpected game provider URL');
  }
  const catalog = readDiscoveryGames(games);
  return new Response(JSON.stringify(catalog), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
};
