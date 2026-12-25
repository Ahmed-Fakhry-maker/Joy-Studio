import { scoped } from './section';
import { message, translate, isArabic } from './language';
import { loadCatalog } from './catalog';
import { FAVORITES_KEY, readFavorites } from '../lib/favorites';
import { card } from './game-card';
import { MAX_GAMES } from '../lib/discovery';
import { setupTransfer } from './transfer';

const section = document.querySelector<HTMLElement>('#favorites');
const grid = document.querySelector<HTMLElement>('#favorites-grid');
const status = document.querySelector<HTMLElement>('#favorites-status');
const count = document.querySelector<HTMLElement>('#favorites-count');
const retry = document.querySelector<HTMLButtonElement>('#favorites-retry');
const clearUnavailable = document.querySelector<HTMLButtonElement>('#favorites-clear-unavailable');
const storageNotice = document.querySelector<HTMLElement>('[data-storage-notice]');

if (document.querySelector('[data-favorite-slug]') || section) {
  let favorites: string[] = [];
  let storageFailed = false;
  let revision = 0;
  const unavailable = new Set<string>();
  try { favorites = readFavorites(localStorage.getItem(scoped(FAVORITES_KEY))); }
  catch { storageFailed = true; }

  function persist(next: string[]) {
    favorites = next;
    try {
      localStorage.setItem(scoped(FAVORITES_KEY), JSON.stringify(favorites));
      storageFailed = false;
    } catch { storageFailed = true; }
    void render();
  }

  function syncButtons() {
    document.querySelectorAll<HTMLButtonElement>('[data-favorite-slug]').forEach((button) => {
      const saved = favorites.includes(button.dataset.favoriteSlug!);
      button.hidden = false;
      button.textContent = saved ? '♥' : '♡';
      button.setAttribute('aria-pressed', String(saved));
      const title = '\u2068' + button.dataset.favoriteTitle + '\u2069';
      button.setAttribute('aria-label', isArabic()
        ? (saved ? `إزالة ${title} من المفضلة` : `إضافة ${title} إلى المفضلة`)
        : `${saved ? 'Remove' : 'Add'} ${button.dataset.favoriteTitle} ${saved ? 'from' : 'to'} favorites`);
    });
  }

  async function render() {
    const currentRevision = ++revision;
    syncButtons();
    if (storageNotice) storageNotice.hidden = !storageFailed;
    if (!section || !grid || !count || !status || !retry || !clearUnavailable) return;
    unavailable.clear();
    clearUnavailable.hidden = true;
    section.hidden = false;
    message(count!, favorites.length ? 'Checking saved games…' : '0 saved games');
    retry!.hidden = true;
    const warning = storageFailed ? 'Browser storage is unavailable. Changes will only last on this page. ' : '';
    if (!favorites.length) {
      grid!.replaceChildren();
      message(status!, `${warning}Tap a heart on any game to save it here.`);
      return;
    }
    message(status!, `${warning}Loading your favorites…`);
    try {
      const games = await loadCatalog();
      if (currentRevision !== revision) return;
      const bySlug = new Map(games.map((game) => [game.slug, game]));
      const savedGames = favorites.flatMap((slug) => {
        const game = bySlug.get(slug);
        return game ? [game] : [];
      });
      grid!.replaceChildren(...savedGames.map(card));
      message(count!, `${savedGames.length} saved game${savedGames.length === 1 ? '' : 's'}`);
      for (const slug of favorites) if (!bySlug.has(slug)) unavailable.add(slug);
      clearUnavailable.hidden = unavailable.size === 0;
      message(status!, warning + (unavailable.size
        ? `${unavailable.size} saved ${unavailable.size === 1 ? 'game is' : 'games are'} no longer available.`
        : 'Your picks stay here when you discover another group.'));
      syncButtons();
    } catch {
      if (currentRevision !== revision) return;
      message(count!, 'Saved count unavailable');
      message(status!, `${warning}Couldn’t load your favorite games. Your saved list is still kept.`);
      retry!.hidden = false;
    }
  }

  document.addEventListener('click', (event) => {
    const button = event.target instanceof Element
      ? event.target.closest<HTMLButtonElement>('[data-favorite-slug]') : null;
    if (!button) return;
    const slug = button.dataset.favoriteSlug!;
    const removing = favorites.includes(slug);
    if (!removing && favorites.length >= MAX_GAMES) {
      window.alert(translate('Your saved list is full. Remove a favorite on the home page first.'));
      return;
    }
    // Keep keyboard focus when removing a card from the saved collection.
    if (removing && grid?.contains(button)) {
      document.querySelector<HTMLButtonElement>(`#discovery-grid [data-favorite-slug="${slug}"]`)?.focus();
      if (grid.contains(document.activeElement)) section?.focus();
    }
    persist(removing ? favorites.filter(saved => saved !== slug) : [...favorites, slug]);
  });
  document.addEventListener('joy:cards-updated', syncButtons);
  document.addEventListener('joy:language', syncButtons);
  if (section) setupTransfer(() => favorites, merged => {
    favorites = merged;
    storageFailed = false;
    void render();
  });
  window.addEventListener('storage', (event) => {
    if (event.key !== scoped(FAVORITES_KEY) && event.key !== null) return;
    favorites = readFavorites(event.newValue);
    void render();
  });
  retry?.addEventListener('click', () => { section?.focus(); void render(); });
  clearUnavailable?.addEventListener('click', () => {
    if (!unavailable.size) return;
    section?.focus();
    persist(favorites.filter(slug => !unavailable.has(slug)));
  });
  void render();
}
