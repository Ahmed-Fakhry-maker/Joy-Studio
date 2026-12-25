import { section } from './section';
import { gamePath } from '../lib/sections';
import { message, isArabic } from './language';
import { matchesForPlay, suggest, type PlayGuide } from '../lib/play';
import type { DiscoveryGame } from '../lib/discovery';
import { loadCatalog } from './catalog';
import { card } from './game-card';

const scope = document.querySelector<HTMLElement>('.directory')!;
const field = scope.querySelector<HTMLInputElement>('#game-query')!;
const clear = scope.querySelector<HTMLButtonElement>('#search-clear')!;
const retry = scope.querySelector<HTMLButtonElement>('#search-retry')!;
const list = scope.querySelector<HTMLElement>('#directory-list')!;
const results = scope.querySelector<HTMLElement>('#search-results')!;
const status = scope.querySelector<HTMLElement>('#search-status')!;
const initial = scope.dataset.initial!;
const guide: PlayGuide = JSON.parse(scope.dataset.guide!);
const input = scope.querySelector<HTMLSelectElement>('#input-filter')!;
const quick = scope.querySelector<HTMLInputElement>('#quick-rounds')!;
const filtered = (games: DiscoveryGame[]) =>
  matchesForPlay(games, guide, field.value, scope.dataset.genre, input.value, quick.checked);
let request = 0;

async function update() {
  const current = ++request;
  const query = field.value.trim();
  clear.hidden = !field.value && !input.value && !quick.checked;
  retry.hidden = true;
  if (!query && !input.value && !quick.checked) {
    results.replaceChildren();
    results.hidden = true;
    list.hidden = false;
    message(status!, initial);
    return;
  }
  message(status!, 'Searching…');
  try {
    const games = await loadCatalog();
    if (request !== current) return;
    const matches = filtered(games);
    results.replaceChildren(...matches.map(card));
    list.hidden = true;
    results.hidden = false;
    message(status!, matches.length
      ? `${matches.length} ${matches.length === 1 ? 'game' : 'games'} found`
      : 'No games found. Try another title or clear the filters.');
    document.dispatchEvent(new Event('joy:cards-updated'));
  } catch {
    if (request !== current) return;
    results.hidden = true;
    list.hidden = false;
    message(status!, 'Search is unavailable. You can still browse the games below.');
    retry.hidden = false;
  }
}

scope.querySelector<HTMLElement>('.game-search')!.hidden = false;
scope.querySelector<HTMLElement>('#play-filters')!.hidden = false;
function editSearch() {
  // A cleared or edited search must not reappear on the next refresh.
  if (history.state?.selection) {
    try { history.replaceState({ ...history.state, selection: null }, ''); }
    catch { /* The input still works without a history entry. */ }
  }
  void update();
}
field.addEventListener('input', editSearch);
input.addEventListener('change', editSearch);
quick.addEventListener('change', editSearch);
clear.addEventListener('click', () => {
  field.value = '';
  input.value = '';
  quick.checked = false;
  field.focus();
  editSearch();
});
retry.addEventListener('click', () => {
  field.focus();
  void update();
});

// Save only the current history entry. Never put a search or a saved list in
// the URL, and resolve all returning cards against the newly rendered page.
const links = () => Array.from((list.hidden ? results : list).querySelectorAll<HTMLAnchorElement>('a.game-card'));
scope.addEventListener('click', event => {
  if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button !== 0) return;
  const link = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>('a.game-card, #pick-play') : null;
  if (!link) return;
  const selection = {
    path: location.pathname, query: field.value, game: link.pathname,
    input: input.value, quick: quick.checked, fromPick: link === play,
    index: links().indexOf(link), offset: link.getBoundingClientRect().top,
  };
  try {
    history.replaceState({ ...history.state, selection }, '');
  } catch { /* Normal link navigation still works when history is blocked. */ }
});

async function restoreSelection() {
  const saved = history.state?.selection;
  if (saved?.path !== location.pathname || typeof saved.query !== 'string' ||
      !Number.isInteger(saved.index) || !Number.isFinite(saved.offset)) return;
  field.value = saved.query.slice(0, field.maxLength);
  input.value = saved.input || '';
  quick.checked = saved.quick === true;
  const expected = request + 1;
  await update();
  if (request !== expected) return;
  if (saved.fromPick) {
    dialog.close();
    trigger.focus();
    return;
  }
  const cards = links();
  const card = cards.find(link => link.pathname === saved.game) ??
    cards[Math.min(saved.index, cards.length - 1)] ?? document.getElementById('directory-heading');
  if (!card) return;
  card.focus({ preventScroll: true });
  const offset = Math.min(Math.max(0, saved.offset), innerHeight - 80);
  window.scrollBy({ top: card.getBoundingClientRect().top - offset, behavior: 'instant' });
}
const trigger = scope.querySelector<HTMLButtonElement>('#surprise')!;
const dialog = scope.querySelector<HTMLDialogElement>('#suggestion')!;
const play = dialog.querySelector<HTMLAnchorElement>('#pick-play')!;
const again = dialog.querySelector<HTMLButtonElement>('#pick-again')!;
const pickTitle = dialog.querySelector<HTMLElement>('#pick-title')!;
const guidance = dialog.querySelector<HTMLElement>('#pick-guidance')!;
const hints = dialog.querySelector<HTMLElement>('#pick-controls')!;
const pickStatus = dialog.querySelector<HTMLElement>('#pick-status')!;
let previous: string | undefined;
let choices: DiscoveryGame[] = [];
function pick() {
  const game = suggest(choices, previous);
  if (!game) {
    message(pickStatus!, 'No matching games. Close this preview and try different filters.');
    return;
  }
  previous = game.slug;
  pickTitle.textContent = game.title;
  message(guidance!, section === 'adults' ? 'Adults only · 18+'
    : game.age === undefined ? 'No provider age rating' : `Ages ${game.age}+ · Under 13? Get permission and play with a parent or guardian.`);
  const info = guide[game.slug];
  hints.lang = isArabic() && info?.arabic ? 'ar' : 'en';
  hints.textContent = isArabic() && info?.arabic ? 'تعليمات GameArter\n' + info.arabic
    : info?.instructions ? 'GameArter controls\n' + info.instructions : 'See instructions in the game.';
  message(pickStatus!, choices.length === 1 ? 'This is the only match.' : '');
  play.href = gamePath(game.slug, section) + '/';
  play.hidden = false;
  again.hidden = choices.length < 2;
}
trigger.addEventListener('click', async () => {
  pickTitle.textContent = hints.textContent = '';
  message(guidance, '');
  play.hidden = again.hidden = true;
  play.removeAttribute('href');
  message(pickStatus!, 'Choosing a game…');
  dialog.showModal();
  try {
    choices = filtered(await loadCatalog());
    if (dialog.open) pick();
  } catch {
    message(pickStatus!, 'Couldn’t load games. Close the preview and try again.');
  }
});
again.addEventListener('click', pick);
dialog.querySelector('#pick-close')!.addEventListener('click', () => dialog.close());
dialog.addEventListener('close', () => trigger.focus());
window.addEventListener('pageshow', () => { void restoreSelection(); });
if (document.readyState === 'complete') void restoreSelection();

const copy = scope.querySelector<HTMLButtonElement>('#copy-page')!;
const feedback = scope.querySelector<HTMLElement>('#copy-status')!;
const fallback = scope.querySelector<HTMLInputElement>('#page-link')!;
const canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
if (canonical) {
  copy.hidden = false;
  copy.addEventListener('click', async () => {
    // The build-generated canonical identifies only a genre and page.
    const url = canonical.href;
    fallback.hidden = true;
    try {
      await navigator.clipboard.writeText(url);
      message(feedback!, 'Page link copied. Searches stay private.');
    } catch {
      message(feedback!, 'Copy the page link below. It leaves out your search.');
      fallback.hidden = false;
      fallback.value = url;
      fallback.focus();
      fallback.select();
    }
  });
}
