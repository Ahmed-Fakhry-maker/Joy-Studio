import { strict as assert } from 'node:assert';
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { catalog, catalogs, directories, playerPaths } from '../src/lib/catalog';
import { sections } from '../src/lib/sections';
import { genres } from '../src/lib/directory';
import { gzipSync } from 'node:zlib';
import hosting from '../vercel.json';
import withdrawn from '../src/data/withdrawn-games.json';

const root = resolve('dist');
const read = (file: string) => readFileSync(join(root, file), 'utf8');
const paths = readdirSync(root, { recursive: true, encoding: 'utf8' })
  .map(file => file.replaceAll('\\', '/'))
  .filter(file => statSync(join(root, file)).isFile());
assert.ok(paths.includes('404.html'));
assert.equal(hosting.headers[0]!.source, '/(.*)');
const headers = hosting.headers[0]!.headers;
assert.equal(read('_headers'), ['/*', ...headers.map(h => `  ${h.key}: ${h.value}`), ''].join('\n'));
const policy = headers.find(h => h.key === 'Content-Security-Policy-Report-Only')?.value;
assert.ok(policy, 'Missing report-only policy');
const scripts = policy.split(';').map(s => s.trim()).find(s => s.startsWith('script-src '));
const inlineHashes = new Set<string>();
assert.ok(paths.length <= 20000, `Too many files: ${paths.length} (maximum 20000)`);
let total = 0;
let largest = { path: '', bytes: 0 };
let linkCount = 0;
const files = new Set(paths);
for (const file of paths) {
  assert.doesNotMatch(file, /(^|\/)(_worker\.js|_routes\.json|api|functions|demo-game\.html|IframeDebugger|test-game)\b/);
  const bytes = statSync(join(root, file)).size;
  assert.ok(bytes <= 25 * 1024 * 1024, `${file} is ${bytes} bytes (maximum 25 MiB)`);
  total += bytes;
  if (bytes > largest.bytes) largest = { path: file, bytes };
  for (const slug of withdrawn as string[]) {
    const path = new RegExp(`/(?:games?|unrated|adults)/${slug}(?:[^a-z0-9-]|$)`);
    assert.doesNotMatch('/' + file, path);
    if (/\.(html|json|xml|js|txt)$/.test(file)) {
      const text = read(file);
      assert.doesNotMatch(text, path, file);
      assert.ok(!text.includes(`"${slug}"`), `Withdrawn slug ${slug} in ${file}`);
    }
  }
  if (/\.(html|js|json)$/.test(file)) {
    assert.doesNotMatch(read(file), /game-brand-shield|IframeDebugger|demo-game\.html|\/api\/(scores|webhooks)\/|SUPABASE_SERVICE_ROLE_KEY|UPSTASH_REDIS_REST_TOKEN|PROVIDER_WEBHOOK_SECRET|supabase\.co|upstash\.io/, file);
  }
  if (file.endsWith('.html')) {
    for (const [, href] of read(file).matchAll(/\b(?:href|src)="(\/(?!\/)[^"]*)"/gi)) {
      const target = decodeURIComponent(new URL(href!, 'https://local.invalid').pathname).slice(1);
      const index = target ? target.replace(/\/?$/, '/index.html') : 'index.html';
      assert.ok(files.has(target) || files.has(index), `Broken link from ${file} to ${href}`);
      linkCount++;
    }
    for (const [, body] of read(file).matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)) {
      if (body) inlineHashes.add(`'sha256-${createHash('sha256').update(body.replaceAll('\r\n', '\n')).digest('base64')}'`);
    }
  }
}
assert.deepEqual(new Set(scripts?.split(/\s+/)), new Set(['script-src', "'self'", ...inlineHashes]),
  'Review any changed inline scripts and update the approved hashes in vercel.json.');
const expected = new Set(playerPaths);
assert.ok(catalog.games.length, 'Refusing an empty family catalog');
assert.deepEqual(JSON.parse(read('catalog/discovery.json')), catalog.discovery);
for (const c of Object.values(catalogs)) {
  if (c.games.length) assert.deepEqual(JSON.parse(read(`catalog/${c.revision}.json`)), c.discovery);
}
const links = (html: string) => [...html.matchAll(/<a\b[^>]*?href="(\/(?:games|unrated|adults)\/[^"/?#]+)\/?"/g)].map(m => m[1] + '/');
const logos = [...read('categories.svg').matchAll(/<g id="([^"]+)">([\s\S]*?)<\/g>/g)];
assert.deepEqual(logos.map(m => m[1]).sort(), [...genres.map(g => g.toLowerCase()), 'all', ...sections].sort());
assert.equal(new Set(logos.map(m => m[2])).size, logos.length, 'Duplicate category artwork');
for (const page of directories) {
  const html = read(page.path.slice(1) + 'index.html');
  assert.deepEqual([...html.matchAll(/href="\/categories\.svg#([^"]+)"/g)].map(m => m[1]),
    [...sections, ...page.filters.map(g => g.toLowerCase() || 'all')], page.path);
  assert.deepEqual(links(html), page.games.map(g => `/${page.section}/${g.slug}/`), page.path);
  if (page.section !== 'games') {
    assert.ok(html.includes('id="section-gate"'), page.path);
    assert.doesNotMatch(html, /<img\b[^>]*\ssrc="https:\/\/www\.gamearter\.com/);
  }
}
// Crawl only anchors present before JavaScript runs, including pagination.
const pages = new Set(['/']);
const canonical = new Set<string>();
const titles = new Set<string>();
const descriptions = new Set<string>();
for (const path of pages) {
  const html = read(path.slice(1) + 'index.html');
  for (const [, href] of html.matchAll(/<a\b[^>]*?href="(\/(?!\/)[^"#?]*)/g)) {
    pages.add(href!.replace(/\/?$/, '/'));
  }
  const url = html.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
  assert.equal(url, 'https://joy-studio-three.vercel.app' + path, path);
  canonical.add(url);
  const title = html.match(/<title>([^<]+)<\/title>/)?.[1];
  const description = html.match(/<meta name="description" content="([^"]+)"/)?.[1];
  assert.ok(title && !titles.has(title), 'Missing or duplicate title at ' + path);
  assert.ok(description && !descriptions.has(description), 'Missing or duplicate description at ' + path);
  titles.add(title);
  descriptions.add(description);
}
assert.deepEqual(pages, new Set(['/', '/families/', ...directories.map(d => d.path),
  ...playerPaths]));
assert.deepEqual(new Set(paths.filter(p => p.endsWith('.html'))),
  new Set(['404.html', ...[...pages].map(p => p.slice(1) + 'index.html')]));
const locations = [...read('sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);
assert.equal(locations.length, canonical.size);
assert.deepEqual(new Set(locations), canonical);
const reachable = new Set([...pages].filter(p => /^\/(games|unrated|adults)\/[^/]+\/$/.test(p)));
const feed = read('catalog/discovery.json');
console.log(JSON.stringify({ pages: pages.size, directories: directories.length,
  indexBytes: Buffer.byteLength(feed), gzipBytes: gzipSync(feed).length }));
for (const section of sections) for (const game of catalogs[section].games) {
  const html = read(`${section}/${game.slug}/index.html`);
  if (section !== 'games') {
    assert.ok(html.includes('id="section-gate"') && html.includes('id="section-accept"'), game.slug);
    assert.doesNotMatch(html, /<img\b[^>]*\ssrc="https:\/\/www\.gamearter\.com/);
  }
  assert.ok(html.includes(`data-src="${game.embed_url}"`), game.slug);
  assert.doesNotMatch(html, /<iframe\b[^>]*\ssrc=/);
  assert.ok(html.includes('id="player-start"') && html.includes(section === 'games' ? 'For families' : 'Before you play'));
  assert.ok(html.includes('Scores and progress stay inside the game.'));
  assert.doesNotMatch(html, /aria-label="Leaderboard"|Casual leaderboard|Provider leaderboard/);
  const notice = html.indexOf('id="play-notice"');
  assert.ok(notice >= 0 && notice < html.indexOf('id="player-start"'));
  const age = game.provider_metadata.min_age;
  assert.ok(html.includes(age == null ? 'No provider age rating' : `Ages ${age}+`), game.slug);
  assert.ok(links(html).every(path => path.startsWith('/' + section + '/') && expected.has(path)));
}
assert.deepEqual(reachable, expected);
export const inventory = paths;
export const measurements = { files: paths.length, total, largest, linkCount, brokenLinks: 0 };
console.log(JSON.stringify(measurements));
console.log(`Static release ${catalog.revision}: ${paths.length} files, ${reachable.size}/${expected.size} games reachable, feeds and players match.`);
