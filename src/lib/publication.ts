import { createHash } from 'node:crypto';
import { isGamearterUrl, isGameSlug, readDiscoveryGames, MAX_GAMES } from './discovery';
import type { Game } from './types';
import { reviewedGenres } from './directory';
import { allowedAge, type Section } from './sections';

export type Listing = {
  section: Exclude<Section, 'games'>;
  fingerprint: string;
  description: string;
  arabic: string;
};

export interface FamilyReview {
  reviewedOn: string;
  age: number;
  fingerprint: string;
  notes: string;
  description: string;
}
export type Reviews = Readonly<Record<string, FamilyReview>>;

// Only consume on the server or at build time. A changed provider record needs
// a fresh review, even if a new game reuses a previously reviewed slug.
function digest(value: unknown): string {
  return createHash('sha256').update(JSON.stringify(value)).digest('hex');
}

export function reviewFingerprint(game: Game): string {
  const m = game.provider_metadata;
  return digest([
    game.id, game.slug, game.provider, game.provider_game_id, game.title,
    game.embed_url, game.thumbnail_url, m.min_age, m.updated_at, m.description,
    m.controls, m.genres, m.categories, m.tags, m.developer, m.developer_id,
  ]);
}

export function publishCatalog(rows: readonly Game[], reviews: Reviews, withdrawals: readonly string[] = [],
  section: Section = 'games', listings: Readonly<Record<string, Listing>> = {}) {
  if (!Array.isArray(withdrawals) || !withdrawals.every(isGameSlug) ||
      new Set(withdrawals).size !== withdrawals.length) throw new Error('Invalid withdrawal list');
  const withheld = new Set(withdrawals);
  const games: Game[] = [];
  const ids = new Set<string>();
  const slugs = new Set<string>();
  for (const [i, game] of rows.entries()) {
    if (!game || typeof game.is_published !== 'boolean')
      throw new Error(`Invalid publication flag at catalog row ${i + 1}`);
    if (!game.is_published || withheld.has(game.slug) || game.slug === 'test-game' ||
        game.id === '00000000-0000-4000-8000-000000000001' ||
        game.provider_metadata?.fixture === true) continue;
    const label = isGameSlug(game.slug) ? game.slug : `row ${i + 1}`;
    const fail = (message: string): never => {
      throw new Error(`Catalog ${label}: ${message}`);
    };
    if (!isGameSlug(game.slug) || slugs.has(game.slug)) fail('invalid or duplicate slug');
    if (typeof game.id !== 'string' || !game.id.trim() || ids.has(game.id))
      fail('invalid or duplicate ID');
    ids.add(game.id);
    slugs.add(game.slug);
    if (game.provider !== 'gamearter' || !game.provider_metadata ||
        typeof game.title !== 'string' || !game.title.trim() || game.title.length > 200 ||
        typeof game.description !== 'string' || !game.description.trim())
      fail('invalid provider or missing text');
    const root = `https://www.gamearter.com/game/${game.slug}/`;
    if (!isGamearterUrl(game.embed_url) || game.embed_url !== root)
      fail('invalid embed URL');
    if (!isGamearterUrl(game.thumbnail_url) ||
        !game.thumbnail_url.startsWith(root + 'thumbnails/') ||
        !/^[a-z0-9_-]+\.(?:jpg(?:\.webp)?|webp|png)$/i.test(game.thumbnail_url.slice((root + 'thumbnails/').length)))
      fail('invalid thumbnail URL');

    // An age label never grants publication by itself. Removing a review or
    // unpublishing a title withdraws it from all consumers of the snapshot.
    const age = game.provider_metadata.min_age;
    if (!allowedAge(age, section)) continue;
    if (section !== 'games') {
      // A missing or stale family review must never move a game to another section.
      const listing = listings[game.slug];
      if (Object.hasOwn(reviews, game.slug) || !Object.hasOwn(listings, game.slug) ||
          listing?.section !== section || !listing.description.trim() || !listing.arabic.trim() ||
          listing.fingerprint !== reviewFingerprint(game)) continue;
      games.push({ ...game, description: listing.description });
      continue;
    }
    const review = reviews[game.slug];
    if (!Object.hasOwn(reviews, game.slug) || !review || !Number.isInteger(age) ||
        typeof age !== 'number' || age < 0 || age >= 18 || review.age !== age ||
        !review.reviewedOn?.trim() || !review.notes?.trim() ||
        !review.description?.trim() || review.fingerprint !== reviewFingerprint(game)) continue;
    games.push({ ...game, description: review.description });
  }
  if (games.length > MAX_GAMES) throw new Error(`Catalog exceeds ${MAX_GAMES} approved games`);
  const discovery = readDiscoveryGames(games.map(game => ({
    ...game, age: game.provider_metadata.min_age ?? undefined, genres: reviewedGenres(game.provider_metadata.genres, section),
  })), section);
  return { games, discovery, revision: digest(discovery).slice(0, 16) };
}
