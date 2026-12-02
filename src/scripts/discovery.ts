import { card } from './game-card';
import {
  nextDiscoveryBatch,
  readDiscoveryGames,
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

  // Restore only validated public card data; storage never contains credentials.
  try {
    const saved = window.sessionStorage.getItem(storageKey);
    if (saved) {
      const state = JSON.parse(saved);
      const restored = readDiscoveryGames(state.catalog);
      const slugs = new Set(restored.map((game) => game.slug));
      if (
        !Array.isArray(state.current) ||
        state.current.length !== 12 ||
        new Set(state.current).size !== 12 ||
        !state.current.every(
          (slug: unknown) => typeof slug === 'string' && slugs.has(slug),
        ) ||
        !Array.isArray(state.remaining) ||
        state.remaining.length > 500 ||
        new Set(state.remaining).size !== state.remaining.length ||
        !state.remaining.every(
          (slug: unknown) =>
            typeof slug === 'string' &&
            slugs.has(slug) &&
            !state.current.includes(slug),
        )
      ) {
        throw new Error('Invalid saved selection');
      }
      catalog = restored;
      current = state.current;
      remaining = state.remaining;
      showSelection(catalog, current);
      status.textContent = '12 different games are ready. Pick your next one!';
      if (window.location.hash === '#games')
        requestAnimationFrame(showTopOfSelection);
    }
  } catch {
    // Storage may be unavailable or outdated; the initial 12 stay playable.
    try {
      window.sessionStorage.removeItem(storageKey);
    } catch {
      /* Storage disabled. */
    }
  }

  button.addEventListener('click', async () => {
    if (button.disabled) return;
    button.disabled = true;
    grid.setAttribute('aria-busy', 'true');
    status.textContent = 'Finding your next games…';
    try {
      if (!catalog) {
        // Fetch once on demand; subsequent clicks are entirely local.
        const response = await fetch('/catalog/discovery.json', {
          credentials: 'omit',
          signal: AbortSignal.timeout(10000),
        });
        if (!response.ok) throw new Error('Catalog unavailable');
        const parsed = readDiscoveryGames(await response.json());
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
            catalog,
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
      status.textContent = '12 different games are ready. Pick your next one!';
      showTopOfSelection();
    } catch {
      status.textContent =
        'Couldn’t load more games. Your current games are still here. Try again.';
    } finally {
      grid.removeAttribute('aria-busy');
      button.disabled = false;
    }
  });
}
