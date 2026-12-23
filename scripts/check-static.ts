import { strict as assert } from 'node:assert';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { catalog } from '../src/lib/catalog';

const root = resolve('dist');
const read = (file: string) => readFileSync(join(root, file), 'utf8');
const paths = readdirSync(root, { recursive: true, encoding: 'utf8' })
  .map(file => file.replaceAll('\\', '/'))
  .filter(file => statSync(join(root, file)).isFile());
assert.ok(paths.includes('404.html'));
assert.ok(paths.length <= 20000);
for (const file of paths) {
  assert.doesNotMatch(file, /(^|\/)(_worker\.js|_routes\.json|api|functions|demo-game\.html|IframeDebugger|test-game)\b/);
  assert.ok(statSync(join(root, file)).size <= 25 * 1024 * 1024, file);
  if (/\.(html|js|json)$/.test(file)) {
    assert.doesNotMatch(read(file), /game-brand-shield|IframeDebugger|demo-game\.html|\/api\/(scores|webhooks)\/|SUPABASE_SERVICE_ROLE_KEY|UPSTASH_REDIS_REST_TOKEN/, file);
  }
}
const expected = new Set(catalog.games.map(g => g.slug));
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
  const notice = html.indexOf('id="play-notice"');
  assert.ok(notice >= 0 && notice < html.indexOf('id="player-start"'));
  assert.ok(html.includes(`Ages ${game.provider_metadata.min_age}+`), game.slug);
  assert.ok(links(html).every(slug => expected.has(slug)));
}
assert.deepEqual(reachable, expected);
console.log(`Static release ${catalog.revision}: ${paths.length} files, ${reachable.size}/${expected.size} games reachable, feeds and players match.`);
