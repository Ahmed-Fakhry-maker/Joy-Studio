import { isGameSlug, MAX_GAMES } from './discovery';

export const FAVORITES_KEY = 'joy-studio-favorites-v1';

export function readFavorites(raw: string | null): string[] {
  if (!raw) return [];
  try {
    const value: unknown = JSON.parse(raw);
    if (!Array.isArray(value) || value.length > MAX_GAMES) return [];
    return [...new Set(value.filter(isGameSlug))];
  } catch {
    return [];
  }
}
