import { scoped, section } from './section';
import { message } from './language';
import { gamePath } from '../lib/sections';
import { RECENT_KEY, readRecent } from '../lib/recent';
import { loadCatalog } from './catalog';

const toggle = document.querySelector<HTMLInputElement>('#remember-games')!;
const clear = document.querySelector<HTMLButtonElement>('#clear-recent')!;
const list = document.querySelector<HTMLOListElement>('#recent-games')!;
const status = document.querySelector<HTMLElement>('#recent-status')!;
let version = 0;

async function refresh(writeFailed = false) {
  const current = ++version;
  list.replaceChildren();
  clear.hidden = true;
  let recent;
  try {
    recent = readRecent(localStorage.getItem(scoped(RECENT_KEY)));
  } catch {
    toggle.checked = false;
    toggle.disabled = true;
    message(status!, 'Browser storage is unavailable.');
    return;
  }
  toggle.disabled = false;
  toggle.checked = !!recent;
  message(status, writeFailed ? 'Couldn’t change history. Check browser storage settings.' : '');
  if (!recent) return;
  clear.hidden = !recent.length;
  try {
    const games = recent.length ? await loadCatalog() : [];
    if (version !== current) return;
    for (const slug of recent) {
      const game = games.find(g => g.slug === slug);
      if (!game) continue;
      const link = document.createElement('a');
      link.href = gamePath(slug, section) + '/';
      link.textContent = game.title;
      link.dir = 'auto';
      const item = document.createElement('li');
      item.append(link);
      list.append(item);
    }
    if (!list.children.length && !writeFailed) message(status, 'No recent games available.');
  } catch {
    if (version === current) message(status!, 'Couldn’t load recent games. Reload to try again.');
  }
}
function setEnabled(enabled: boolean) {
  try {
    if (enabled) localStorage.setItem(scoped(RECENT_KEY), '[]');
    else localStorage.removeItem(scoped(RECENT_KEY));
    void refresh();
  } catch {
    void refresh(true);
  }
}
if (toggle) {
  toggle.addEventListener('change', () => setEnabled(toggle.checked));
  clear.addEventListener('click', () => {
    toggle.focus();
    // A different tab may have turned history off.
    try {
      if (readRecent(localStorage.getItem(scoped(RECENT_KEY)))) setEnabled(true);
      else void refresh();
    } catch { void refresh(); }
  });
  window.addEventListener('storage', e => {
    if (e.key === scoped(RECENT_KEY) || e.key === null) void refresh();
  });
  window.addEventListener('pageshow', () => void refresh());
  void refresh();
}
