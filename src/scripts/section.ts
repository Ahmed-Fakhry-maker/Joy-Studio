import { sectionKey, type Section } from '../lib/sections';

export const section = (document.documentElement.dataset.section ?? 'games') as Section;
export const scoped = (key: string) => sectionKey(key, section);
export function canBrowse() {
  return section === 'games' || document.getElementById('section-content')?.hidden === false;
}
export function setCover(image: HTMLImageElement, url: string) {
  if (canBrowse()) image.src = url;
  else image.dataset.cover = url;
}
