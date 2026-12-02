export const FAVORITES_KEY = 'joy-studio-favorites-v1';

export function readFavorites(raw: string | null): string[] {
  if (!raw) return [];
  try {
    const value: unknown = JSON.parse(raw);
    if (!Array.isArray(value) || value.length > 500) return [];
    return [...new Set(value.filter((slug): slug is string =>
      typeof slug === 'string' && slug.length <= 150 &&
      /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug),
    ))];
  } catch {
    return [];
  }
}
