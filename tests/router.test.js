import test from 'node:test';
import assert from 'node:assert/strict';
import { getApiSlug, resolveApiHandler } from '../functions/api/_router.js';

test('API path matcher only accepts /api and /api/*', () => {
  assert.equal(getApiSlug('/api'), '');
  assert.equal(getApiSlug('/api/'), '');
  assert.equal(getApiSlug('/api/downloader'), 'downloader');
  assert.equal(getApiSlug('/api/downloader/'), 'downloader');
  assert.equal(getApiSlug('/apix/downloader'), null);
  assert.equal(getApiSlug('/assets/app.js'), null);
});

test('method resolver does not silently route unsupported verbs to GET', () => {
  const module = {
    onRequestGet: () => 'GET',
    onRequestPost: () => 'POST',
    onRequestOptions: () => 'OPTIONS'
  };
  assert.equal(resolveApiHandler(module, 'GET')(), 'GET');
  assert.equal(resolveApiHandler(module, 'POST')(), 'POST');
  assert.equal(resolveApiHandler(module, 'OPTIONS')(), 'OPTIONS');
  assert.equal(resolveApiHandler(module, 'DELETE'), null);
});

test('worker keeps /apix outside API routing and reports unknown API endpoints cleanly', async () => {
  const { default: worker } = await import('../worker/index.js');
  const requestedAssets = [];
  const env = {
    ASSETS: {
      async fetch(request) {
        requestedAssets.push(new URL(request.url).pathname);
        return new Response('asset', { status: 200 });
      }
    }
  };
  const ctx = { waitUntil() {} };

  const asset = await worker.fetch(new Request('https://example.test/apix'), env, ctx);
  assert.equal(await asset.text(), 'asset');
  assert.deepEqual(requestedAssets, ['/apix']);

  const unknown = await worker.fetch(new Request('https://example.test/api/not-real'), env, ctx);
  assert.equal(unknown.status, 404);
  assert.equal((await unknown.json()).status, false);

  const index = await worker.fetch(new Request('https://example.test/api'), env, ctx);
  const body = await index.json();
  assert.equal(body.status, true);
  assert.ok(body.endpoints.includes('/api/downloader'));

  const preflight = await worker.fetch(new Request('https://example.test/api', { method: 'OPTIONS' }), env, ctx);
  assert.equal(preflight.status, 204);

  const unsupportedMethod = await worker.fetch(
    new Request('https://example.test/api/downloader', { method: 'DELETE' }),
    env,
    ctx
  );
  assert.equal(unsupportedMethod.status, 405);
  assert.equal(unsupportedMethod.headers.get('allow'), 'GET, POST, OPTIONS');
});
