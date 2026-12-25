import { section, setCover } from './section';
import { gamePath } from '../lib/sections';
import type { DiscoveryGame } from '../lib/discovery';
import { isArabic, translateUI } from './language';

function element<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  className?: string,
  text?: string,
) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}

// Use DOM text nodes, never provider HTML, when rendering imported metadata.
export function card(game: DiscoveryGame) {
  const link = element('a', 'game-card');
  link.href = gamePath(game.slug, section);
  const art = element('div', 'game-art');
  const label = element('span', 'card-label', game.age === undefined ? 'AGE UNKNOWN' : `AGES ${game.age}+`);
  const image = element('img');
  image.referrerPolicy = 'no-referrer';
  setCover(image, game.thumbnail_url);
  image.alt = '';
  image.width = 580;
  image.height = 290;
  image.loading = 'lazy';
  image.decoding = 'async';
  image.style.cssText = 'width:100%;height:100%;object-fit:cover';
  art.append(label, image);
  const content = element('div', 'game-card-content');
  const details = element('div');
  details.lang = 'en';
  details.dir = 'auto';
  details.append(
    element('h3', undefined, game.title),
    element('p', undefined, game.description),
  );
  const play = element('span', 'button', 'Play ');
  const arrow = element('span', undefined, '↗');
  arrow.setAttribute('aria-hidden', 'true');
  play.append(arrow);
  content.append(details, play);
  link.append(art, content);
  const wrapper = element('article', 'game-card-shell');
  const favorite = element('button', 'favorite-button', '♡');
  favorite.type = 'button';
  favorite.dataset.favoriteSlug = game.slug;
  favorite.dataset.favoriteTitle = game.title;
  favorite.setAttribute('aria-pressed', 'false');
  favorite.setAttribute('aria-label', `Add ${game.title} to favorites`);
  wrapper.append(link, favorite);
  if (isArabic()) translateUI(wrapper);
  return wrapper;
}

