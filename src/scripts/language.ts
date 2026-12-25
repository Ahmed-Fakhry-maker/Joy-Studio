import { arabic } from '../lib/arabic';

const key = 'joy-studio-language';
const root = document.documentElement;
const switcher = document.querySelector<HTMLButtonElement>('#language');
const originals = new WeakMap<Node, string>();
export const isArabic = () => root.lang === 'ar';
export const translate = (english: string) => isArabic() ? arabic(english) : english;

// Keep English as the source for live announcements so switching language
// updates their current state without replaying actions or replacing controls.
export function message(node: HTMLElement, english: string) {
  node.dataset.message = english;
  node.textContent = translate(english);
}

function localize(node: Node) {
  const original = originals.get(node) ?? node.nodeValue;
  if (!original?.trim()) return;
  const text = original.trim();
  const next = original.replace(text, () => translate(text));
  if (next !== node.nodeValue) {
    originals.set(node, original);
    node.nodeValue = next;
  }
}

export function translateUI(scope: Element) {
  // Only Joy Studio UI is translatable. Skip imported names and copy,
  // form values, the interactive joystick and the provider frame.
  const walker = document.createTreeWalker(scope, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, {
    acceptNode(node) {
      if (node instanceof Element && node.matches('script, style, iframe, textarea, [lang], [data-message], astro-island, #recent-games, #transfer-titles, #pick-title, #pick-controls')) {
        return NodeFilter.FILTER_REJECT;
      }
      return NodeFilter.FILTER_ACCEPT;
    },
  });
  while (walker.nextNode()) {
    const node = walker.currentNode;
    if (node.nodeType === Node.TEXT_NODE) localize(node);
    if (node instanceof HTMLElement && !node.hasAttribute('data-favorite-slug')) {
      for (const name of ['aria-label', 'placeholder', 'title']) {
        const attr = node.getAttributeNode(name);
        if (attr) localize(attr);
      }
    }
  }
}

function apply(ar: boolean) {
  root.lang = ar ? 'ar' : 'en';
  root.dir = ar ? 'rtl' : 'ltr';
  if (switcher) {
    switcher.hidden = false;
    switcher.textContent = ar ? 'English' : 'العربية';
    switcher.lang = ar ? 'en' : 'ar';
  }
  translateUI(document.body);
  // Leave the joystick's physical left and right controls in place.
  const joystick = document.querySelector('.hero astro-island');
  joystick?.setAttribute('lang', 'en');
  joystick?.setAttribute('dir', 'ltr');
  for (const node of document.querySelectorAll<HTMLElement>('[data-message]')) {
    node.textContent = translate(node.dataset.message!);
  }
  document.dispatchEvent(new Event('joy:language'));
}

if (switcher) {
  let ar = false;
  try { ar = localStorage.getItem(key) === 'ar'; } catch { /* Page-only choice. */ }
  apply(ar);
  switcher.addEventListener('click', () => {
    apply(!isArabic());
    try { localStorage.setItem(key, root.lang); } catch { /* Page-only choice. */ }
  });
  window.addEventListener('pageshow', event => {
    if (!event.persisted) return;
    try { apply(localStorage.getItem(key) === 'ar'); } catch { /* Keep this page's choice. */ }
  });
}
