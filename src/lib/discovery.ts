import { allowedAge, type Section } from './sections';

export const DISCOVERY_BATCH_SIZE = 12;
export const MAX_GAMES = 500;

export function isGameSlug(value: unknown): value is string {
  return typeof value === 'string' && value.length <= 80 && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value);
}

export interface DiscoveryGame {
  slug: string;
  title: string;
  description: string;
  thumbnail_url: string;
  age?: number;
  genres?: string[];
}

export function isGamearterUrl(value: unknown): value is string {
  if (typeof value !== 'string') return false;
  try {
    const url = new URL(value);
    return (
      url.protocol === 'https:' &&
      url.hostname === 'www.gamearter.com' &&
      !url.username &&
      !url.password &&
      !url.port &&
      url.pathname.startsWith('/game/')
    );
  } catch {
    return false;
  }
}

// Keep the public discovery payload small and reject unexpected imported content.
export function readDiscoveryGames(value: unknown, section: Section = 'games'): DiscoveryGame[] {
  if (!Array.isArray(value) || value.length > MAX_GAMES)
    throw new Error('Invalid catalog');
  const slugs = new Set<string>();
  return value.map((game) => {
    if (
      !game ||
      typeof game !== 'object' ||
      !isGameSlug(game.slug) ||
      slugs.has(game.slug) ||
      typeof game.title !== 'string' ||
      !game.title.trim() ||
      game.title.length > 200 ||
      typeof game.description !== 'string' ||
      game.description.length > 1000 ||
      !isGamearterUrl(game.thumbnail_url) ||
      (game.age !== undefined && !allowedAge(game.age, section)) ||
      (section === 'adults' && game.age === undefined) ||
      (game.genres !== undefined && (!Array.isArray(game.genres) ||
        new Set(game.genres).size !== game.genres.length ||
        !game.genres.every((label: unknown) => typeof label === 'string' && /^[A-Z][a-z]{1,24}(-[a-z]+)?$/.test(label))))
    )
      throw new Error('Invalid catalog game');
    slugs.add(game.slug);
    return {
      slug: game.slug,
      title: game.title,
      description: game.description,
      thumbnail_url: game.thumbnail_url,
      ...(game.age !== undefined ? { age: game.age } : {}),
      ...(game.genres !== undefined ? { genres: game.genres } : {}),
    };
  });
}

export function shuffled<T>(items: readonly T[], random = Math.random): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

// Only restore slug lists from the same approved snapshot. Browser storage
// must never supply game text, thumbnail URLs or the list of eligible titles.
export function restoreDiscovery(
  raw: string | null,
  revision: string,
  eligible: readonly string[],
): { current: string[]; remaining: string[] } | null {
  if (!raw || !revision || eligible.length < DISCOVERY_BATCH_SIZE * 2) return null;
  try {
    const saved = JSON.parse(raw);
    if (saved?.revision !== revision || !Array.isArray(saved.current) ||
        saved.current.length !== DISCOVERY_BATCH_SIZE ||
        !Array.isArray(saved.remaining) || saved.remaining.length > MAX_GAMES) return null;
    const slugs = [...saved.current, ...saved.remaining];
    const approved = new Set(eligible);
    if (new Set(slugs).size !== slugs.length || slugs.some(slug => !approved.has(slug))) return null;
    return { current: saved.current, remaining: saved.remaining };
  } catch {
    return null;
  }
}

// Exhaust unseen games first; on wraparound never repeat the visible batch.
export function nextDiscoveryBatch(
  pool: readonly string[],
  current: readonly string[],
  remaining: readonly string[],
  random = Math.random,
): { batch: string[]; remaining: string[] } {
  const visible = new Set(current);
  const available = [...new Set(pool)];
  if (
    available.filter((slug) => !visible.has(slug)).length < DISCOVERY_BATCH_SIZE
  ) {
    throw new Error('Not enough different games');
  }
  const queue = [...new Set(remaining)].filter(
    (slug) => available.includes(slug) && !visible.has(slug),
  );
  if (queue.length < DISCOVERY_BATCH_SIZE) {
    const queued = new Set(queue);
    queue.push(
      ...shuffled(
        available.filter((slug) => !visible.has(slug) && !queued.has(slug)),
        random,
      ),
    );
  }
  return {
    batch: queue.slice(0, DISCOVERY_BATCH_SIZE),
    remaining: queue.slice(DISCOVERY_BATCH_SIZE),
  };
}
