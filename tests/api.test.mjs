import test from 'node:test';
import assert from 'node:assert/strict';
import { API_ROUTES } from '../functions/api/index.js';
import { defineRoute } from '../functions/api/_route.js';
import { resetRateLimits } from '../functions/api/_ratelimit.js';

const call = async (slug, qs = '', { method = 'GET', ip = '1.1.1.1', env = {} } = {}) => {
  const mod = API_ROUTES[slug];
  const handler = method === 'POST' ? mod.onRequestPost : mod.onRequestGet;
  const res = await handler({
    request: new Request(`https://x.test/api/${slug}${qs}`, { method, headers: { 'cf-connecting-ip': ip } }),
    env
  });
  const type = res.headers.get('content-type') || '';
  return { res, body: type.includes('json') ? await res.json() : await res.text() };
};

test.beforeEach(() => resetRateLimits());

test('semua route punya meta + onRequestOptions', () => {
  for (const [slug, mod] of Object.entries(API_ROUTES)) {
    assert.ok(mod.meta?.name, `${slug} tanpa meta`);
    assert.equal(typeof mod.onRequestOptions, 'function');
  }
});

test('status: ok + daftar endpoint', async () => {
  const { body } = await call('status');
  assert.equal(body.status, true);
  assert.equal(body.endpoints.length, Object.keys(API_ROUTES).length);
});

test('tools: sha256 & md5 benar', async () => {
  assert.equal((await call('tools', '?action=sha256&text=abc')).body.result.hash,
    'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad');
  assert.equal((await call('tools', '?action=md5&text=abc')).body.result.hash,
    '900150983cd24fb0d6963f7d28e17f72');
});

test('tools: action tidak dikenal → 400 + code', async () => {
  const { res, body } = await call('tools', '?action=nope');
  assert.equal(res.status, 400);
  assert.equal(body.code, 'bad_request');
  assert.equal(body.details[0].param, 'action');
});

test('random: panjang di-clamp 4..128', async () => {
  assert.equal((await call('random', '?length=1')).body.result.length, 4);
  assert.equal((await call('random', '?length=9999')).body.result.length, 128);
  assert.equal((await call('random', '?length=abc')).res.status, 400);
});

test('downloader: url wajib, blok jaringan privat (SSRF)', async () => {
  assert.equal((await call('downloader')).res.status, 400);
  for (const u of ['http://localhost/x', 'http://127.0.0.1/x', 'http://192.168.1.1/x', 'http://169.254.169.254/', 'ftp://a.com/x', 'http://[::1]/']) {
    assert.equal((await call('downloader', `?url=${encodeURIComponent(u)}`)).res.status, 400, u);
  }
});

test('chat: mode demo tanpa binding AI, alias prompt', async () => {
  const { body } = await call('chat', '?prompt=halo');
  assert.equal(body.mode, 'demo');
  assert.ok(body.result);
});

test('chat: memakai env.AI bila tersedia', async () => {
  const env = { AI: { run: async () => ({ response: 'jawaban nyata' }) } };
  const { body } = await call('chat', '?text=apa', { env });
  assert.equal(body.mode, 'ai');
  assert.equal(body.result, 'jawaban nyata');
});

test('chat: fallback bila Workers AI error', async () => {
  const env = { AI: { run: async () => { throw new Error('down'); } } };
  assert.equal((await call('chat', '?text=apa', { env })).body.mode, 'demo');
});

test('music: jujur — tanpa audio_url palsu', async () => {
  const { body } = await call('music', '?title=Test');
  assert.equal(body.mode, 'demo');
  assert.equal(body.audio_url, null);
});

test('anime: filter + 404 judul tak dikenal', async () => {
  assert.equal((await call('anime', '?anime=naruto')).body.result.anime, 'Naruto');
  const r = await call('anime', '?anime=zzzz');
  assert.equal(r.res.status, 404);
  assert.ok(r.body.available.length);
});

test('canvas: svg valid & escape XSS', async () => {
  const { res, body } = await call('canvas', `?format=svg&text=${encodeURIComponent('<script>x</script>')}`);
  assert.match(res.headers.get('content-type'), /image\/svg\+xml/);
  assert.ok(!body.includes('<script>'));
  assert.equal((await call('canvas', '?theme=ngawur')).res.status, 400);
});

test('rate limit: 429 + Retry-After + header sisa', async () => {
  const r = defineRoute({ name: 'rl-test', rateLimit: { limit: 2, windowSec: 60 }, handler: () => ({}) });
  const run = () => r.onRequestGet({ request: new Request('https://x.test/', { headers: { 'cf-connecting-ip': '9.9.9.9' } }), env: {} });
  assert.equal((await run()).status, 200);
  const second = await run();
  assert.equal(second.headers.get('X-RateLimit-Remaining'), '0');
  const third = await run();
  assert.equal(third.status, 429);
  assert.ok(third.headers.get('Retry-After'));
  assert.equal((await third.json()).code, 'rate_limited');
});

test('rate limit per-IP terpisah & bisa dimatikan via env', async () => {
  const r = defineRoute({ name: 'rl-ip', rateLimit: { limit: 1, windowSec: 60 }, handler: () => ({}) });
  const run = (ip, env = {}) => r.onRequestGet({ request: new Request('https://x.test/', { headers: { 'cf-connecting-ip': ip } }), env });
  assert.equal((await run('1.1.1.1')).status, 200);
  assert.equal((await run('2.2.2.2')).status, 200);
  assert.equal((await run('1.1.1.1')).status, 429);
  assert.equal((await run('1.1.1.1', { RATE_LIMIT: 'off' })).status, 200);
});

test('handler yang throw → 500 generik tanpa bocor pesan', async () => {
  const r = defineRoute({ name: 'boom', rateLimit: false, handler: () => { throw new Error('rahasia internal'); } });
  const res = await r.onRequestGet({ request: new Request('https://x.test/'), env: {} });
  assert.equal(res.status, 500);
  assert.ok(!(await res.text()).includes('rahasia'));
});

test('docs: OpenAPI mencakup semua endpoint', async () => {
  const { body } = await call('docs');
  assert.equal(body.openapi, '3.0.3');
  for (const slug of Object.keys(API_ROUTES)) assert.ok(body.paths[`/api/${slug}`], slug);
  assert.equal(body.paths['/api/tools'].get.parameters[0].schema.enum.length, 5);
});
