export const sections = ['games', 'unrated', 'adults'] as const;
export type Section = typeof sections[number];

export const sectionNames = { games: 'Family', unrated: 'Unrated', adults: 'Adults 18+' } as const;
export function sectionKey(key: string, section: Section) {
  return section === 'games' ? key : key + '-' + section;
}
export function gamePath(slug: string, section: Section = 'games') {
  return `/${section}/${slug}`;
}
export function allowedAge(age: unknown, section: Section) {
  if (age == null) return section === 'unrated';
  if (typeof age !== 'number' || !Number.isInteger(age) || age < 0 || age > 99) return false;
  return section === 'adults' ? age >= 18 : age < 18;
}
