import { message } from './language';
import { card } from './game-card';
import { loadCatalog, revision } from './catalog';
import {
  nextDiscoveryBatch,
  restoreDiscovery,
  shuffled,
  type DiscoveryGame,
} from '../lib/discovery';

const button = document.querySelector<HTMLButtonElement>('#discover-games');
const grid = document.querySelector<HTMLDivElement>('#discovery-grid');
const status =
  document.querySelector<HTMLParagraphElement>('#discovery-status');


if (button && grid && status) {
  button.hidden = false;
  let catalog: DiscoveryGame[] | undefined;
  let remaining: string[] = [];
  let current = [
    ...grid.querySelectorAll<HTMLAnchorElement>('a.game-card'),
  ].map((link) =>
    new URL(link.href).pathname.split('/').filter(Boolean).pop()!,
  );
  const storageKey = 'joy-studio-discovery-v1';

  function showSelection(games: DiscoveryGame[], slugs: string[]) {
    const bySlug = new Map(games.map((game) => [game.slug, game]));
    grid!.replaceChildren(...slugs.map((slug) => card(bySlug.get(slug)!)));
    document.dispatchEvent(new Event('joy:cards-updated'));
  }

  function showTopOfSelection() {
    grid!
      .querySelector<HTMLAnchorElement>('a.game-card')
      ?.focus({ preventScroll: true });
    document
      .getElementById('games')
      ?.scrollIntoView({ behavior: 'instant', block: 'start' });
  }

  async function restore() {
    try {
      const saved = window.sessionStorage.getItem(storageKey);
      if (!saved) return;
      const games = await loadCatalog();
      const state = restoreDiscovery(saved, revision, games.map(game => game.slug));
      if (!state) {
        window.sessionStorage.removeItem(storageKey);
        return;
      }
      catalog = games;
      current = state.current;
      remaining = state.remaining;
      showSelection(games, current);
      message(status!, '12 different games are ready. Pick your next one!');
      if (window.location.hash === '#games')
        requestAnimationFrame(showTopOfSelection);
    } catch {
      // The server-rendered selection is usable even if storage or fetch fails.
    }
  }
  button.disabled = true;
  void restore().finally(() => { button.disabled = false; });

  button.addEventListener('click', async () => {
    if (button.disabled) return;
    button.disabled = true;
    grid.setAttribute('aria-busy', 'true');
    message(status!, 'Finding your next games…');
    try {
      if (!catalog) {
        // Fetch once on demand; subsequent clicks are entirely local.
        const parsed = await loadCatalog();
        const initial = shuffled(
          parsed
            .map((game) => game.slug)
            .filter((slug) => !current.includes(slug)),
        );
        // Validate pool size before committing any state.
        nextDiscoveryBatch(
          parsed.map((game) => game.slug),
          current,
          initial,
        );
        catalog = parsed;
        remaining = initial;
      }
      const next = nextDiscoveryBatch(
        catalog.map((game) => game.slug),
        current,
        remaining,
      );
      try {
        window.sessionStorage.setItem(
          storageKey,
          JSON.stringify({
            revision,
            current: next.batch,
            remaining: next.remaining,
          }),
        );
        window.history.replaceState(window.history.state, '', '#games');
        // Reload must not restore the old position at the button below the grid.
        window.history.scrollRestoration = 'manual';
        window.location.reload();
        return;
      } catch {
        // Keep discovery usable in browsers that block session storage.
      }
      showSelection(catalog, next.batch);
      current = next.batch;
      remaining = next.remaining;
      message(status!, '12 different games are ready. This selection lasts until you leave or reload the page.');
      showTopOfSelection();
    } catch {
      message(status, 'Couldn’t load more games. Your current games are still here. Try again.');
    } finally {
      grid.removeAttribute('aria-busy');
      button.disabled = false;
    }
  });
}
