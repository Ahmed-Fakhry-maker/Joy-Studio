// Keep failed artwork out of the accessibility tree and retain its original box.
// The placeholder is painted in CSS, so it never starts another image request.
const selector = '.game-art img, .player-cover img';
function showPlaceholder(image: HTMLImageElement) {
  image.parentElement?.classList.add('missing-art');
}

// Capture errors on cards added later by discovery and favorites.
document.addEventListener('error', event => {
  const image = event.target;
  if (image instanceof HTMLImageElement && image.matches(selector)) showPlaceholder(image);
}, true);

// A cached failure can occur before the page script has run.
for (const image of document.querySelectorAll<HTMLImageElement>(selector)) {
  // A deferred section cover has no src until the visitor chooses to enter.
  if (image.hasAttribute('src') && image.complete && !image.naturalWidth) showPlaceholder(image);
}
