import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { preview } from 'astro';
import { catalog, catalogs, directories, playerPaths } from '../src/lib/catalog';
import hosting from '../vercel.json';

// Use the real Astro preview so a fallback that returns index.html with 200 fails.
const game = catalog.games[0];
assert.ok(game, 'The release needs at least one reviewed title');
const server = await preview({ server: { host: '127.0.0.1', port: 0 }, logLevel: 'silent' });
const root = `http://127.0.0.1:${server.port}`;
try {
  const routes = [
    ['/', 'index.html'],
    ['/families/', 'families/index.html'],
    ['/sitemap.xml', 'sitemap.xml'],
    ...directories.map(({ path }) => [path, path.slice(1) + 'index.html'] as const),
    ...playerPaths.map(path => [path, path.slice(1) + 'index.html'] as const),
    ['/catalog/discovery.json', 'catalog/discovery.json'],
    ...Object.values(catalogs).filter(c => c.games.length).map(c =>
      [`/catalog/${c.revision}.json`, `catalog/${c.revision}.json`] as const),
  ] as const;
  for (const [path, file] of routes) {
    const response = await fetch(root + path, { redirect: 'manual' });
    assert.equal(response.status, 200, path);
    assert.equal(await response.text(), readFileSync('dist/' + file, 'utf8'), path);
    assert.match(response.headers.get('content-type') ?? '',
      file.endsWith('.json') ? /^application\/json/ : file.endsWith('.xml') ? /xml/ : /^text\/html/, path);
    for (const { key, value } of hosting.headers[0]!.headers) {
      assert.equal(response.headers.get(key), value, path + ' ' + key);
    }
  }
  const missing = readFileSync('dist/404.html', 'utf8');
  assert.match(missing, /href="\/games\/"/);
  for (const path of [
    '/games/test-game/', '/demo-game.html', '/' + randomUUID(),
    '/games/page/1/', '/games/genre/not-a-genre/', '/games/page/9999/',
    `/api/scores/${game.slug}`, '/api/webhooks/provider-score',
  ]) {
    const response = await fetch(root + path, { redirect: 'manual' });
    assert.equal(response.status, 404, path);
    assert.equal(await response.text(), missing, path);
  }
  console.log(`Static preview passed ${routes.length} routes with headers and 8 missing routes with the custom 404.`);
} finally {
  await server.stop();
}
