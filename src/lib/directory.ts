import { DISCOVERY_BATCH_SIZE, type DiscoveryGame } from './discovery';
import { genreNames } from './arabic';
import type { Section } from './sections';

// Only expose labels reviewed for this section. The review fingerprint
// includes provider genres, so changing them also suspends the affected title.
export const genres = [
  'Action', 'Adventure', 'Arcade', 'Board', 'Card', 'Casino', 'Casual', 'Educational',
  'Music', 'Puzzle', 'Racing', 'Role-playing', 'Simulation', 'Sports', 'Strategy', 'Word',
] as const;

export function reviewedGenres(raw: unknown, section: Section = 'games'): string[] {
  if (!Array.isArray(raw)) return [];
  return genres.filter(label => (label !== 'Casino' || section === 'adults') && raw.includes(label.toLowerCase()));
}

export function directoryPath(genre = '', page = 1, section: Section = 'games') {
  const filter = genre ? `genre/${genre.toLowerCase()}/` : '';
  return `/${section}/${filter}${page > 1 ? 'page/' + page + '/' : ''}`;
}

export function orderedGames(games: readonly DiscoveryGame[], genre = '') {
  return games.filter(game => !genre || game.genres?.includes(genre))
    .sort((a, b) => a.title.localeCompare(b.title, 'en') || a.slug.localeCompare(b.slug, 'en'));
}

export function searchGames(games: readonly DiscoveryGame[], query: string, genre = '') {
  const words = query.toLowerCase().trim().split(/\s+/);
  return orderedGames(games, genre).filter(game => {
    const text = [game.title, ...(game.genres ?? []).flatMap(label => [label, genreNames[label]])].join(' ').toLowerCase();
    return words.every(word => text.includes(word));
  });
}

export function directoryPages(games: readonly DiscoveryGame[], section: Section = 'games') {
  const filters = ['', ...genres.filter(genre => games.some(game => game.genres?.includes(genre)))];
  return filters.flatMap(genre => {
    const group = orderedGames(games, genre);
    const pages = Math.max(1, Math.ceil(group.length / DISCOVERY_BATCH_SIZE));
    return Array.from({ length: pages }, (_, i) => {
      const start = i * DISCOVERY_BATCH_SIZE;
      return {
        genre, filters, page: i + 1, pages, start, total: group.length,
        section, path: directoryPath(genre, i + 1, section),
        games: group.slice(start, start + DISCOVERY_BATCH_SIZE),
      };
    });
  });
}
