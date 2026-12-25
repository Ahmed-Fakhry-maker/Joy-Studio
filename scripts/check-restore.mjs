import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { cpSync, existsSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { preview } from 'astro';
import { chromium } from 'playwright';

// Rehearse in a disposable copy, using the installed lockfile dependencies.
// The optional argument selects a previously archived catalog, never a database.
const archive = process.argv[2];
if (archive) assert.match(archive, /^[a-f0-9]{64}$/);
const old = archive ? join('.release', archive) : '.';
const json = path => JSON.parse(readFileSync(path, 'utf8'));
const snapshot = root => json(join(root, 'dist/catalog/discovery.json'));
const start = performance.now();
const approved = new Set(snapshot('.').map(g => g.slug));
const latest = json('src/data/family-reviews.json');
const past = json(join(old, 'src/data/family-reviews.json'));
const currentListings = json('src/data/section-listings.json');
const listingFile = join(old, 'src/data/section-listings.json');
const archivedListings = existsSync(listingFile) ? json(listingFile) : {};
const published = new Set(json('src/data/gamearter-games.json').filter(g => g.is_published).map(g => g.slug));
const original = snapshot(old);
const current = json('src/data/withdrawn-games.json');
const withdrawals = new Set([...current, ...json(join(old, 'src/data/withdrawn-games.json'))]);
for (const { slug } of original) {
  if (!approved.has(slug) || !published.has(slug) || !latest[slug] ||
      latest[slug].fingerprint !== past[slug]?.fingerprint) withdrawals.add(slug);
}
const removed = original.find(g => !withdrawals.has(g.slug))?.slug;
assert.ok(removed, 'Need a common game to rehearse a withdrawal');
withdrawals.add(removed);
const expected = original.map(g => g.slug).filter(slug => !withdrawals.has(slug));
assert.ok(expected.length, 'Need a second approved game for the restore check');
const temp = mkdtempSync(join(tmpdir(), 'joy-restore-'));
let server, browser;
try {
  for (const path of ['src', 'public', 'scripts', 'package.json', 'astro.config.mjs', 'vercel.json', 'tsconfig.json']) {
    cpSync(path, join(temp, path), { recursive: true });
  }
  symlinkSync(resolve('node_modules'), join(temp, 'node_modules'), 'junction');
  cpSync(join(old, 'src/data'), join(temp, 'src/data'), { recursive: true });
  // Retain current family decisions and corrections for titles that still match.
  writeFileSync(join(temp, 'src/data/family-reviews.json'),
    JSON.stringify(Object.fromEntries(expected.map(slug => [slug, latest[slug]]))));
  // Never restore a listing dropped, reassigned or revised since an archive.
  const retained = Object.entries(currentListings).filter(([slug, row]) =>
    published.has(slug) && !withdrawals.has(slug) && !latest[slug] &&
    archivedListings[slug]?.section === row.section && archivedListings[slug].fingerprint === row.fingerprint);
  writeFileSync(join(temp, 'src/data/section-listings.json'), JSON.stringify(Object.fromEntries(retained)));
  writeFileSync(join(temp, 'src/data/withdrawn-games.json'), JSON.stringify([...withdrawals]));
  const env = { ...process.env };
  for (const key of Object.keys(env)) if (/SUPABASE|UPSTASH|WEBHOOK|JOY_SCORE_CATALOG/i.test(key)) delete env[key];
  for (const script of ['build', 'check:static']) {
    execFileSync(process.execPath, [process.env.npm_execpath, 'run', script], { env, cwd: temp, stdio: 'inherit' });
  }
  assert.deepEqual(snapshot(temp).map(g => g.slug), expected);
  assert.ok(!existsSync(join(temp, 'dist/games', removed)));
  const revision = readFileSync(join(old, 'dist/index.html'), 'utf8').match(/data-catalog-revision="([a-f0-9]+)"/)[1];
  assert.ok(!existsSync(join(temp, 'dist/catalog', revision + '.json')));
  server = await preview({ root: temp, server: { host: '127.0.0.1', port: 0 }, logLevel: 'silent' });
  const origin = 'http://127.0.0.1:' + server.port;
  for (const url of ['/games/' + removed + '/', '/catalog/' + revision + '.json']) {
    const r = await fetch(origin + url);
    assert.equal(r.status, 404, url);
    await r.text();
  }
  browser = await chromium.launch();
  const page = await browser.newPage();
  await page.route('**/*', r => r.request().url().startsWith(origin + '/') ? r.continue() : r.abort());
  await page.addInitScript(({ removed, revision, expected }) => {
    localStorage.setItem('joy-studio-favorites-v1', JSON.stringify([removed, expected[0]]));
    localStorage.setItem('joy-studio-recent-v1', JSON.stringify([removed, expected[0]]));
    sessionStorage.setItem('joy-studio-discovery-v1', JSON.stringify({
      revision, current: [removed, ...expected.slice(0, 11)], remaining: expected.slice(11),
    }));
  }, { removed, revision, expected });
  await page.goto(origin);
  await page.locator('#favorites-grid a').waitFor({ timeout: 6000 });
  assert.equal(await page.locator('#favorites-grid a').count(), 1);
  assert.equal(await page.locator('#favorites-grid a').getAttribute('href'), '/games/' + expected[0]);
  await page.locator('#recent-games a').waitFor({ state: 'attached' });
  assert.equal(await page.locator('#recent-games a').count(), 1);
  assert.equal(await page.locator('#recent-games a').getAttribute('href'), '/games/' + expected[0] + '/');
  assert.equal(await page.locator('a[href="/games/' + removed + '"]').count(), 0);
  await page.locator('#favorites-clear-unavailable').click();
  assert.deepEqual(await page.evaluate(() => JSON.parse(localStorage.getItem('joy-studio-favorites-v1'))), [expected[0]]);
  if (expected.length >= 24) {
    await page.waitForFunction(() => !sessionStorage.getItem('joy-studio-discovery-v1'));
  }
  await page.goto(origin + '/games/');
  assert.ok(!Object.hasOwn(JSON.parse(await page.locator('.directory').getAttribute('data-guide')), removed));
  await page.locator('#game-query').fill(original.find(g => g.slug === removed).title);
  await page.locator('#search-status').getByText(/found/).waitFor();
  assert.equal(await page.locator('a[href="/games/' + removed + '"]').count(), 0);
  console.log(JSON.stringify({ removed, retained: expected.length, elapsedMs: Math.round(performance.now() - start) }));
} finally {
  await browser?.close();
  await server?.stop();
  // Unlink the junction before removing the disposable tree.
  if (existsSync(join(temp, 'node_modules'))) rmSync(join(temp, 'node_modules'));
  rmSync(temp, { recursive: true, force: true });
}
