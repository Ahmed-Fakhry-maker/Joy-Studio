import type { Game } from './types';
import importedGames from '../data/gamearter-games.json';
import reviews from '../data/family-reviews.json';
import withdrawnGames from '../data/withdrawn-games.json';
import { publishCatalog, type Reviews } from './publication';

// Static routes always share this snapshot, regardless of deployment secrets.
export const familyReviews: Reviews = reviews;
export const catalog = publishCatalog(importedGames as Game[], familyReviews, withdrawnGames);
export const gamearterGames = catalog.games;
