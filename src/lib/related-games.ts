import type { Game } from './types';

function labels(game: Game): Set<string> {
  return new Set(['genres', 'categories', 'tags'].flatMap((key) => {
    const value = game.provider_metadata[key];
    return Array.isArray(value)
      ? value.filter((item): item is string => typeof item === 'string').map((item) => item.toLowerCase())
      : [];
  }));
}

// Use a stable per-pair tiebreaker so the alphabetically first games don't
// take every slot. Shared interests always outrank the tiebreaker.
function tieOrder(source: string, target: string) {
  let hash = 2166136261;
  for (const char of source + '/' + target) {
    hash = Math.imul(hash ^ char.charCodeAt(0), 16777619);
  }
  return hash >>> 0;
}

export function relatedGames(game: Game, catalog: readonly Game[]): Game[] {
  const interests = labels(game);
  const seen = new Set([game.slug]);
  const ranked = [];
  for (const candidate of catalog) {
    if (!candidate.is_published || seen.has(candidate.slug)) continue;
    seen.add(candidate.slug);
    const score = [...labels(candidate)].filter(label => interests.has(label)).length;
    ranked.push({ game: candidate, score, order: tieOrder(game.slug, candidate.slug) });
  }
  return ranked.sort((a, b) => b.score - a.score || a.order - b.order ||
    a.game.slug.localeCompare(b.game.slug, 'en')).slice(0, 3).map(item => item.game);
}
