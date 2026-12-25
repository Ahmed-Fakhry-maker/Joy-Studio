import { sectionKey, type Section } from './sections';
import { isGameSlug } from './discovery';

export const RECENT_KEY = 'joy-studio-recent-v1';
const limit = 10;

// A missing key means off. Clearing the list keeps the opt-in as [].
export function readRecent(raw: string | null): string[] | null {
  if (!raw) return null;
  try {
    const value = JSON.parse(raw);
    return Array.isArray(value) && value.length <= limit && value.every(isGameSlug)
      ? [...new Set<string>(value)] : null;
  } catch { return null; }
}

export function rememberPlay(slug: unknown, section: Section = 'games') {
  if (!isGameSlug(slug)) return;
  try {
    const key = sectionKey(RECENT_KEY, section);
    const recent = readRecent(localStorage.getItem(key));
    if (recent) localStorage.setItem(key, JSON.stringify(
      [slug, ...recent.filter(item => item !== slug)].slice(0, limit)));
  } catch { /* Optional history must never prevent play. */ }
}
