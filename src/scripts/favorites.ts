import { readDiscoveryGames, type DiscoveryGame } from '../lib/discovery';
import { FAVORITES_KEY, readFavorites } from '../lib/favorites';
import { card } from './game-card';

const section = document.querySelector<HTMLElement>('#favorites');
const grid = document.querySelector<HTMLElement>('#favorites-grid');
const status = document.querySelector<HTMLElement>('#favorites-status');
const count = document.querySelector<HTMLElement>('#favorites-count');
const retry = document.querySelector<HTMLButtonElement>('#favorites-retry');

if (section && grid && status && count && retry) {
  let favorites: string[] = [];
  let storageFailed = false;
  let catalog: Promise<DiscoveryGame[]> | undefined;
  let revision = 0;
  try { favorites = readFavorites(localStorage.getItem(FAVORITES_KEY)); }
  catch { storageFailed = true; }

  function syncButtons() {
    document.querySelectorAll<HTMLButtonElement>('[data-favorite-slug]').forEach((button) => {
      const saved = favorites.includes(button.dataset.favoriteSlug!);
      button.hidden = false;
      button.textContent = saved ? '♥' : '♡';
      button.setAttribute('aria-pressed', String(saved));
      button.setAttribute('aria-label', `${saved ? 'Remove' : 'Add'} ${button.dataset.favoriteTitle} ${saved ? 'from' : 'to'} favorites`);
    });
  }

  async function render() {
    const currentRevision = ++revision;
    section!.hidden = false;
    syncButtons();
    count!.textContent = `${favorites.length} saved game${favorites.length === 1 ? '' : 's'}`;
    retry!.hidden = true;
    const warning = storageFailed ? 'Browser storage is unavailable. Changes will only last on this page. ' : '';
    if (!favorites.length) {
      grid!.replaceChildren();
      status!.textContent = `${warning}Tap a heart on any game to save it here.`;
      return;
    }
    status!.textContent = `${warning}Loading your favorites…`;
    try {
      catalog ??= fetch('/catalog/discovery.json', {
        credentials: 'omit', signal: AbortSignal.timeout(10000),
      }).then(async (response) => {
        if (!response.ok) throw new Error('Catalog unavailable');
        return readDiscoveryGames(await response.json());
      }).catch((error) => { catalog = undefined; throw error; });
      const games = await catalog;
      if (currentRevision !== revision) return;
      const bySlug = new Map(games.map((game) => [game.slug, game]));
      const savedGames = favorites.flatMap((slug) => {
        const game = bySlug.get(slug);
        return game ? [game] : [];
      });
      grid!.replaceChildren(...savedGames.map(card));
      status!.textContent = warning + (savedGames.length < favorites.length ? 'Some saved games are no longer available.' : 'Your picks stay here when you discover another group.');
      syncButtons();
    } catch {
      if (currentRevision !== revision) return;
      status!.textContent = `${warning}Couldn’t load your favorite games. Your saved list is still kept.`;
      retry!.hidden = false;
    }
  }

  document.addEventListener('click', (event) => {
    const button = event.target instanceof Element
      ? event.target.closest<HTMLButtonElement>('[data-favorite-slug]') : null;
    if (!button) return;
    const slug = button.dataset.favoriteSlug!;
    const removing = favorites.includes(slug);
    favorites = removing ? favorites.filter((saved) => saved !== slug) : [...favorites, slug];
    try {
      localStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites));
      storageFailed = false;
    } catch { storageFailed = true; }
    // Keep keyboard focus when removing a card from the saved collection.
    if (removing && grid!.contains(button)) {
      document.querySelector<HTMLButtonElement>(`#discovery-grid [data-favorite-slug="${slug}"]`)?.focus();
      if (grid!.contains(document.activeElement)) section!.focus();
    }
    void render();
  });
  document.addEventListener('joy:cards-updated', syncButtons);
  window.addEventListener('storage', (event) => {
    if (event.key !== FAVORITES_KEY && event.key !== null) return;
    favorites = readFavorites(event.newValue);
    void render();
  });
  retry.addEventListener('click', () => { void render(); });
  void render();
}
