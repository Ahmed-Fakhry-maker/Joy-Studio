import { isGameSlug, MAX_GAMES } from './discovery';

export const FAVORITES_KEY = 'joy-studio-favorites-v1';
export const MAX_TRANSFER_BYTES = 64 * 1024;

export function exportFavorites(slugs: readonly string[]) {
  return JSON.stringify({ version: 1, slugs });
}

export function previewFavorites(text: string, current: readonly string[], eligible: Set<string>) {
  if (new TextEncoder().encode(text).length > MAX_TRANSFER_BYTES) throw new Error('File too large');
  const file = JSON.parse(text);
  if (file?.version !== 1 || !Array.isArray(file.slugs) || Object.keys(file).length !== 2 ||
      file.slugs.length > MAX_GAMES || !file.slugs.every(isGameSlug)) throw new Error('Invalid favorites file');
  const additions = [...new Set<string>(file.slugs)].filter(slug => eligible.has(slug) && !current.includes(slug));
  if (current.length + additions.length > MAX_GAMES) throw new Error('Favorites full');
  return { additions, skipped: file.slugs.length - additions.length };
}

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
