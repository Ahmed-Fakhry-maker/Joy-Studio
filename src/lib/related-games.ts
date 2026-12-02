import type { Game } from './types';

function labels(game: Game): Set<string> {
  return new Set(['genres', 'categories', 'tags'].flatMap((key) => {
    const value = game.provider_metadata[key];
    return Array.isArray(value)
      ? value.filter((item): item is string => typeof item === 'string').map((item) => item.toLowerCase())
      : [];
  }));
}

export function relatedGames(game: Game, catalog: readonly Game[]): Game[] {
  const interests = labels(game);
  return catalog.filter((candidate) => candidate.is_published && candidate.slug !== game.slug)
    .map((candidate) => ({ game: candidate, score: [...labels(candidate)].filter((label) => interests.has(label)).length }))
    .sort((a, b) => b.score - a.score || a.game.title.localeCompare(b.game.title))
    .slice(0, 3).map((candidate) => candidate.game);
}
