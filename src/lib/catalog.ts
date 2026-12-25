import type { Game } from './types';
import importedGames from '../data/gamearter-games.json';
import reviews from '../data/family-reviews.json';
import withdrawnGames from '../data/withdrawn-games.json';
import listings from '../data/section-listings.json';
import { publishCatalog, type Listing, type Reviews } from './publication';
import { sections } from './sections';
import { directoryPages } from './directory';

// Static routes always share this snapshot, regardless of deployment secrets.
export const familyReviews: Reviews = reviews;
export const catalog = publishCatalog(importedGames as Game[], familyReviews, withdrawnGames);
export const gamearterGames = catalog.games;

// Use separate snapshots, including on direct page loads and during a withdrawal.
export const sectionListings = listings as Record<string, Listing>;
function additional(section: 'adults' | 'unrated') {
  return publishCatalog(importedGames as Game[], familyReviews, withdrawnGames, section, sectionListings);
}
export const catalogs = { games: catalog, unrated: additional('unrated'), adults: additional('adults') };
export const directories = sections.flatMap(section => directoryPages(catalogs[section].discovery, section));
export const playerPaths = sections.flatMap(section => catalogs[section].games.map(game => `/${section}/${game.slug}/`));
