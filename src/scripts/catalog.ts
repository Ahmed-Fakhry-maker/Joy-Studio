import { readDiscoveryGames, type DiscoveryGame } from '../lib/discovery';

export const revision = document.documentElement.dataset.catalogRevision!;
let pending: Promise<DiscoveryGame[]> | undefined;

export function loadCatalog(): Promise<DiscoveryGame[]> {
  pending ??= fetch(`/catalog/${revision}.json`, {
    credentials: 'omit',
    signal: AbortSignal.timeout(10000),
  }).then(async response => {
    if (!response.ok) throw new Error('Catalog unavailable');
    return readDiscoveryGames(await response.json());
  }).catch(error => {
    pending = undefined;
    throw error;
  });
  return pending;
}
