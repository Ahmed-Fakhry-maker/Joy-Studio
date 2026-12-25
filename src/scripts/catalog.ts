import { section } from './section';
import { readDiscoveryGames, type DiscoveryGame } from '../lib/discovery';
import { genres } from '../lib/directory';

export const revision = document.documentElement.dataset.catalogRevision!;
let pending: Promise<DiscoveryGame[]> | undefined;

export function loadCatalog(): Promise<DiscoveryGame[]> {
  pending ??= fetch(`/catalog/${revision}.json`, {
    credentials: 'omit',
    signal: AbortSignal.timeout(10000),
  }).then(async response => {
    if (!response.ok) throw new Error('Catalog unavailable');
    const games = readDiscoveryGames(await response.json(), section);
    if (!games.length || games.some(game => (section === 'games' && game.age === undefined) || !game.genres ||
        game.genres.some(label => !genres.some(genre => genre === label)) ||
        !game.thumbnail_url.startsWith(`https://www.gamearter.com/game/${game.slug}/thumbnails/`))) {
      throw new Error('Incomplete catalog');
    }
    // A stale cache or a misrouted request must not reintroduce an old list.
    const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(JSON.stringify(games)));
    const id = Array.from(new Uint8Array(digest, 0, 8), byte => byte.toString(16).padStart(2, '0')).join('');
    if (id !== revision) throw new Error('Wrong catalog revision');
    return games;
  }).catch(error => {
    pending = undefined;
    throw error;
  });
  return pending;
}
