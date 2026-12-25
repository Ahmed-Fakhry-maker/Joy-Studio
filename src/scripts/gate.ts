import { section } from './section';

// A tab-scoped acknowledgement, not identity verification or access control.
const key = 'joy-studio-section-v1';
const token = section + '/' + document.documentElement.dataset.catalogRevision;
const gate = document.getElementById('section-gate');
const content = document.getElementById('section-content');

function reveal() {
  if (!gate || !content) return;
  gate.hidden = true;
  content.hidden = false;
  for (const image of content.querySelectorAll<HTMLImageElement>('img[data-cover]')) {
    image.src = image.dataset.cover!;
    delete image.dataset.cover;
  }
}
function restore() {
  try {
    if (section === 'games') sessionStorage.removeItem(key);
    else if (sessionStorage.getItem(key) === token) reveal();
  } catch { /* With storage disabled, ask on each visit. */ }
}

document.getElementById('section-accept')?.addEventListener('click', () => {
  try { sessionStorage.setItem(key, token); } catch { /* Current page only. */ }
  reveal();
  content?.focus();
});
restore();
window.addEventListener('pagehide', () => {
  if (gate && content) {
    content.hidden = true;
    gate.hidden = false;
  }
});
window.addEventListener('pageshow', event => {
  if (!event.persisted) return;
  restore();
  // A restored tab must not keep playing behind a closed gate.
  if (content?.hidden && content.querySelector('iframe[src]')) location.reload();
});
