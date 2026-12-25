import { scoped } from './section';
import { message } from './language';
import { exportFavorites, FAVORITES_KEY, MAX_TRANSFER_BYTES, previewFavorites, readFavorites } from '../lib/favorites';
import { loadCatalog } from './catalog';

export function setupTransfer(saved: () => string[], afterSave: (merged: string[]) => void) {
  const download = document.querySelector<HTMLButtonElement>('#export-saves')!;
  const choose = document.querySelector<HTMLButtonElement>('#import-saves')!;
  const file = document.querySelector<HTMLInputElement>('#saves-file')!;
  const status = document.querySelector<HTMLElement>('#transfer-status')!;
  const preview = document.querySelector<HTMLElement>('#transfer-preview')!;
  const titles = document.querySelector<HTMLElement>('#transfer-titles')!;
  const merge = document.querySelector<HTMLButtonElement>('#merge-saves')!;
  let pending: { original: string; merged: string[] } | undefined;
  let revision = 0;

  function reset() {
    ++revision;
    pending = undefined;
    preview.hidden = true;
    titles.replaceChildren();
    file.value = '';
    message(status!, '');
  }

  download.addEventListener('click', () => {
    reset();
    const data = new Blob([exportFavorites(saved())], { type: 'application/json' });
    const link = document.createElement('a');
    link.download = 'joy-studio-favorites.json';
    link.href = URL.createObjectURL(data);
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 30000);
  });
  choose.addEventListener('click', () => {
    reset();
    file.click();
  });
  file.addEventListener('change', async () => {
    const selected = file.files?.[0];
    if (!selected) return;
    const current = ++revision;
    message(status!, 'Checking favorites…');
    try {
      if (selected.size > MAX_TRANSFER_BYTES) throw new Error('Too large');
      const [text, games] = await Promise.all([selected.text(), loadCatalog()]);
      if (revision !== current) return;
      const bySlug = new Map(games.map(game => [game.slug, game.title]));
      const { additions, skipped } = previewFavorites(text, saved(), new Set(bySlug.keys()));
      message(status!, `${additions.length} to add · ${skipped} skipped (already saved, duplicate or unavailable).`);
      if (!additions.length) return;
      pending = { original: JSON.stringify(saved()), merged: [...saved(), ...additions] };
      for (const slug of additions) {
        const item = document.createElement('li');
        item.textContent = bySlug.get(slug)!;
        item.dir = 'auto';
        titles.append(item);
      }
      preview.hidden = false;
    } catch {
      if (current === revision) message(status!, 'Couldn’t import. Check the connection, file format, size (64 KB) and list limit (500).');
    }
  });
  document.getElementById('cancel-merge')!.addEventListener('click', () => {
    reset();
    choose.focus();
  });
  merge.addEventListener('click', () => {
    if (!pending) return;
    const { original, merged } = pending;
    reset();
    choose.focus();
    try {
      // Recheck both memory and storage before committing. A failed write
      // must not replace the in-memory list, even temporarily.
      const stored = readFavorites(localStorage.getItem(scoped(FAVORITES_KEY)));
      if (JSON.stringify(saved()) !== original || JSON.stringify(stored) !== original) {
        message(status!, 'Favorites changed. Preview the file again.');
        return;
      }
      localStorage.setItem(scoped(FAVORITES_KEY), JSON.stringify(merged));
    } catch {
      message(status!, 'Couldn’t save changes. Your favorites are unchanged.');
      return;
    }
    afterSave(merged);
    message(status!, 'Favorites merged.');
  });
}
