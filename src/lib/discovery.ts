export const DISCOVERY_BATCH_SIZE = 12;

export interface DiscoveryGame {
  slug: string;
  title: string;
  description: string;
  thumbnail_url: string;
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
export function readDiscoveryGames(value: unknown): DiscoveryGame[] {
  if (!Array.isArray(value) || value.length > 500)
    throw new Error('Invalid catalog');
  const slugs = new Set<string>();
  return value.map((game) => {
    if (
      !game ||
      typeof game !== 'object' ||
      typeof game.slug !== 'string' ||
      !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(game.slug) ||
      game.slug.length > 150 ||
      slugs.has(game.slug) ||
      typeof game.title !== 'string' ||
      !game.title.trim() ||
      game.title.length > 200 ||
      typeof game.description !== 'string' ||
      game.description.length > 1000 ||
      !isGamearterUrl(game.thumbnail_url)
    )
      throw new Error('Invalid catalog game');
    slugs.add(game.slug);
    return {
      slug: game.slug,
      title: game.title,
      description: game.description,
      thumbnail_url: game.thumbnail_url,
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
