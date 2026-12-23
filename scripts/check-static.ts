import { strict as assert } from 'node:assert';
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { catalog } from '../src/lib/catalog';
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
    const path = new RegExp(`/games?/${slug}(?:[^a-z0-9-]|$)`);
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
const expected = new Set(catalog.games.map(g => g.slug));
assert.ok(expected.size, 'Refusing an empty release');
assert.deepEqual(new Set(paths.filter(p => p.startsWith('games/') && p.endsWith('/index.html'))
  .map(p => p.split('/')[1])), expected);
for (const feed of ['discovery', catalog.revision]) {
  assert.deepEqual(JSON.parse(read(`catalog/${feed}.json`)), catalog.discovery);
}
const links = (html: string) => [...html.matchAll(/<a\b[^>]*?href="\/games\/([^"/?#]+)/g)].map(m => m[1]);
const reachable = new Set(links(read('index.html')));
for (const slug of reachable) {
  assert.ok(expected.has(slug), `Unexpected game link: ${slug}`);
  for (const next of links(read(`games/${slug}/index.html`))) reachable.add(next);
}
for (const game of catalog.games) {
  const html = read(`games/${game.slug}/index.html`);
  assert.ok(html.includes(`data-src="${game.embed_url}"`), game.slug);
  assert.doesNotMatch(html, /<iframe\b[^>]*\ssrc=/);
  assert.ok(html.includes('id="player-start"') && html.includes('For families'));
  assert.ok(html.includes('Scores and progress stay inside the game.'));
  assert.doesNotMatch(html, /aria-label="Leaderboard"|Casual leaderboard|Provider leaderboard/);
  const notice = html.indexOf('id="play-notice"');
  assert.ok(notice >= 0 && notice < html.indexOf('id="player-start"'));
  assert.ok(html.includes(`Ages ${game.provider_metadata.min_age}+`), game.slug);
  assert.ok(links(html).every(slug => expected.has(slug)));
}
assert.deepEqual(reachable, expected);
export const inventory = paths;
export const measurements = { files: paths.length, total, largest, linkCount, brokenLinks: 0 };
console.log(JSON.stringify(measurements));
console.log(`Static release ${catalog.revision}: ${paths.length} files, ${reachable.size}/${expected.size} games reachable, feeds and players match.`);
