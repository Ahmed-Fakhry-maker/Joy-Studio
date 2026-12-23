import raw from '../src/data/gamearter-games.json';
import { catalog } from '../src/lib/catalog';
import { reviewFingerprint } from '../src/lib/publication';
import type { Game } from '../src/lib/types';

const slug = process.argv[2];
const game = (raw as Game[]).find(row => row.slug === slug);
if (!game) throw new Error('Supply an imported slug to npm run catalog:review -- <slug>');
const m = game.provider_metadata;
console.log(JSON.stringify({
  slug, title: game.title, published: game.is_published,
  included: catalog.games.some(row => row.slug === slug),
  age: m.min_age ?? null, genres: m.genres, controls: m.controls,
  description: m.description, embed: game.embed_url,
  fingerprint: reviewFingerprint(game),
}, null, 2));
console.log('Read-only inspection. Record a review only after checking family suitability.');
