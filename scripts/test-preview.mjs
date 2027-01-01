// Run with node scripts/test-preview.mjs. No requests leave this process.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import worker, {imageAliases} from '../worker/index.mjs';

const config = JSON.parse(readFileSync(new URL('../wrangler.jsonc', import.meta.url)));
assert.equal(config.assets.run_worker_first, true);
assert.equal(config.assets.binding, 'ASSETS');
const apex = 'https://ithacacommunityrecovery.org';
const cookie = '__Host-icr-preview=1';
const env = {PRIMARY_SITE: 'wordpress', ASSETS: {fetch(request) {
  assert.equal(request.headers.has('Cookie'), false);
  assert.equal(request.headers.has('Authorization'), false);
  return new Response('Pelican');
}}};
globalThis.fetch = async request => new Response('WordPress ' + request.method + ' ' + request.url);
const visit = (path, value = '', method = 'GET', host = apex) =>
  worker.fetch(new Request(host + path, {method, headers: {Cookie: value}}), env);

for (const value of ['', 'other=' + cookie, cookie + '0', 'wordpress_logged_in=1']) {
  assert.equal(await (await visit('/rentals/?q=1', value)).text(), 'WordPress GET ' + apex + '/rentals/?q=1');
}
for (const path of ['/wp-login.php', '/wp-admin/', '/wp-json/wp/v2']) {
  assert.match(await (await visit(path, cookie)).text(), /^WordPress/);
}
assert.match(await (await visit('/contact/', cookie, 'POST')).text(), /^WordPress POST/);
const enabled = await visit('/enable-preview/');
assert.equal(enabled.status, 303);
assert.equal(enabled.headers.get('Location'), apex + '/');
assert.equal(enabled.headers.get('Set-Cookie'), cookie + '; Path=/; Max-Age=604800; Secure; HttpOnly; SameSite=Lax');
assert.equal((await visit('/enable-preview')).headers.get('Set-Cookie'), enabled.headers.get('Set-Cookie'));
const disabled = await visit('/disable-preview/', cookie);
assert.equal((await visit('/disable-preview', cookie)).headers.get('Set-Cookie'), disabled.headers.get('Set-Cookie'));
assert.match(disabled.headers.get('Set-Cookie'), /^__Host-icr-preview=; Path=\/; Max-Age=0;/);
const preview = await visit('/theme/site.js', 'foo=1; ' + cookie + '; bar=2');
for (const res of [enabled, disabled, preview]) {
  assert.equal(res.headers.get('Cache-Control'), 'private, no-store');
  assert.match(res.headers.get('X-Robots-Tag'), /noindex/);
}
assert.equal(await preview.text(), 'Pelican');
assert.equal(await (await visit('/', '', 'GET', 'https://icr-website.matt-kaskela.workers.dev')).text(), 'Pelican');

env.PRIMARY_SITE = 'pelican';
const legacy = '__Host-icr-legacy=1';
for (const value of ['', cookie, legacy + '0', 'foo=' + legacy]) {
  const page = await visit('/', value);
  assert.equal(page.headers.has('X-Robots-Tag'), false);
  assert.equal(await page.text(), 'Pelican');
}
assert.match((await visit('/enable-legacy/')).headers.get('Set-Cookie'), /^__Host-icr-legacy=1; Path=\/; Max-Age=604800;/);
assert.match((await visit('/disable-legacy/')).headers.get('Set-Cookie'), /^__Host-icr-legacy=; Path=\/; Max-Age=0;/);
const old = await visit('/rentals/', cookie + '; ' + legacy);
assert.match(await old.text(), /^WordPress/);
assert.equal(old.headers.get('Cache-Control'), 'private, no-store');
assert.match(old.headers.get('X-Robots-Tag'), /noindex/);
for (const path of ['/wp-login.php', '/wp-admin/', '/wp-json/wp/v2', '/wp-content/plugins/test.js']) {
  assert.match(await (await visit(path)).text(), /^WordPress/);
}
assert.equal((await visit('/a/?x=1', '', 'GET', 'https://www.ithacacommunityrecovery.org')).headers.get('Location'), apex + '/a/?x=1');
assert.match((await visit('/', '', 'GET', 'https://icr-website.matt-kaskela.workers.dev')).headers.get('X-Robots-Tag'), /noindex/);
// Old image URLs still resolve without storing the original files.
env.ASSETS.fetch = async request => new Response(request.url);
assert.equal(imageAliases.size, 27);
assert.equal(imageAliases.get('/images/alcathon-2026.webp'), '/announcements/2026/images/alcathon-2026.webp');
assert.equal(imageAliases.get('/theme/images/chill-challenge/dip.jpg'), '/announcements/2027/images/chill-dip.webp');
for (const [oldPath, target] of imageAliases) {
  const source = target.startsWith('/theme/') ? target.replace('/theme/', 'theme/static/') : 'content' + target;
  assert.equal(readFileSync(new URL('../' + source, import.meta.url)).toString('ascii', 8, 12), 'WEBP');
  assert.equal(await (await visit(oldPath + '?v=1')).text(), apex + target + '?v=1');
  assert.equal(await (await visit(oldPath, '', 'HEAD')).text(), apex + target);
}
assert.equal(await (await visit('/wp-content/uploads/other.jpg')).text(), apex + '/wp-content/uploads/other.jpg');
assert.match(await (await visit('/theme/images/logo.jpg', legacy)).text(), /^WordPress/);
console.log('Public and preview routing tests passed');
