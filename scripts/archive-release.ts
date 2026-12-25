import { createHash } from 'node:crypto';
import { cpSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { catalog, catalogs } from '../src/lib/catalog';
import { inventory, measurements } from './check-static';

const digest = (file: string) => createHash('sha256').update(readFileSync(file)).digest('hex');
const files = Object.fromEntries(inventory.sort().map(file => [file, digest(join('dist', file))]));
const inputs = ['package.json', 'package-lock.json', '.nvmrc', 'vercel.json', 'astro.config.mjs',
  'src/data/gamearter-games.json', 'src/data/family-reviews.json', 'src/data/section-listings.json',
  'src/data/play-tests.json', 'src/data/arabic-controls.json', 'src/data/withdrawn-games.json', 'public/categories.svg'];
const hashes = Object.fromEntries(inputs.map(file => [
  file, createHash('sha256').update(readFileSync(file, 'utf8').replaceAll('\r\n', '\n')).digest('hex'),
]));
const id = createHash('sha256').update(JSON.stringify({ files, hashes })).digest('hex');
const dir = join('.release', id);
const commit = process.argv[2];
if (commit && !/^[0-9a-f]{40}$/.test(commit)) throw new Error('Expected a full Git commit ID');
mkdirSync(dir, { recursive: true });
for (const path of [...inputs, 'dist']) cpSync(path, join(dir, path), { recursive: true });
const manifest = {
  id, commit, checkedAt: new Date().toISOString(), revision: catalog.revision,
  approved: catalog.games.map(g => g.slug), measurements, hashes, files,
  sections: Object.fromEntries(Object.entries(catalogs).map(([name, c]) =>
    [name, { revision: c.revision, slugs: c.games.map(g => g.slug) }])),
};
writeFileSync(join(dir, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n');
console.log('Saved static release', dir);
