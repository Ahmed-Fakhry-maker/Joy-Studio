import raw from '../src/data/gamearter-games.json';
import { catalogs } from '../src/lib/catalog';
import { sections } from '../src/lib/sections';
import { reviewFingerprint } from '../src/lib/publication';
import type { Game } from '../src/lib/types';

const slug = process.argv[2];
const game = (raw as Game[]).find(row => row.slug === slug);
if (!game) throw new Error('Supply an imported slug to npm run catalog:review -- <slug>');
const m = game.provider_metadata;
const section = sections.find(name => catalogs[name].games.some(row => row.slug === slug));
console.log(JSON.stringify({
  slug, title: game.title, published: game.is_published,
  included: !!section, section: section ?? null,
  age: m.min_age ?? null, genres: m.genres, controls: m.controls,
  description: m.description, embed: game.embed_url,
  fingerprint: reviewFingerprint(game),
}, null, 2));
console.log('Read-only inspection. Record a review only after checking family suitability.');
