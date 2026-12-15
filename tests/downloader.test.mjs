import test from 'node:test';
import assert from 'node:assert/strict';
import { API_ROUTES } from '../functions/api/index.js';
import { resetRateLimits } from '../functions/api/_ratelimit.js';
import { detectPlatform, resolveUrl, cleanUrl } from '../functions/api/_downloader/platforms.js';
import { extractDownloads } from '../functions/api/_downloader/providers/community.js';
import { filterByType, makeResult, download } from '../functions/api/_downloader/core.js';

const realFetch = globalThis.fetch;
test.afterEach(() => { globalThis.fetch = realFetch; resetRateLimits(); });

const jsonRes = (data, status = 200) => ({ ok: status < 400, status, url: '', text: async () => JSON.stringify(data) });
const mockFetch = (router) => {
  const calls = [];
  globalThis.fetch = async (url, opts) => {
    calls.push(String(url));
    const out = router(String(url), opts);
    if (out instanceof Error) throw out;
    return out ?? jsonRes({}, 404);
  };
  return calls;
};

let n = 0;
const dl = async (url, extra = '') => {
  const res = await API_ROUTES.downloader.onRequestGet({
    request: new Request(`https://x.test/api/downloader?url=${encodeURIComponent(url)}${extra}`, { headers: { 'cf-connecting-ip': `10.0.0.${++n}` } }),
    env: {}
  });
  return { res, body: await res.json() };
};

const TIKWM = { code: 0, data: { title: 'Halo', hdplay: 'https://cdn/hd.mp4', play: 'https://cdn/sd.mp4', wmplay: 'https://cdn/wm.mp4', music: 'https://cdn/a.mp3', cover: 'https://cdn/c.jpg', author: { nickname: 'Budi', unique_id: 'budi' }, duration: 12, digg_count: 5 } };

test('platform: deteksi berbasis hostname, bukan substring', () => {
  assert.equal(detectPlatform('https://www.tiktok.com/@a/video/1'), 'tiktok');
  assert.equal(detectPlatform('https://m.youtube.com/watch?v=x'), 'youtube');
  assert.equal(detectPlatform('https://youtu.be/x'), 'youtube');
  assert.equal(detectPlatform('https://fb.watch/abc'), 'facebook');
  assert.equal(detectPlatform('https://instagram.com/reel/abc'), 'instagram');
  assert.equal(detectPlatform('https://nottiktok.com/x'), null);
  assert.equal(detectPlatform('https://evil.com/?u=youtube.com'), null);
  assert.equal(detectPlatform('https://twitter.com/x'), null);
});

test('platform: bersihkan tracking param', () => {
  assert.equal(cleanUrl('https://www.tiktok.com/@a/video/123?is_from_webapp=1&sender=x'), 'https://www.tiktok.com/@a/video/123');
  assert.equal(cleanUrl('https://www.instagram.com/reel/AbC/?igsh=zzz'), 'https://www.instagram.com/reel/AbC/');
});

test('resolveUrl: hanya fetch short-link whitelist', async () => {
  const calls = mockFetch((u) => ({ ok: true, url: 'https://www.tiktok.com/@a/video/9?x=1', text: async () => '' }));
  assert.equal(await resolveUrl('https://vt.tiktok.com/ZS123', 'tiktok'), 'https://www.tiktok.com/@a/video/9');
  assert.equal(calls.length, 1);
  await resolveUrl('https://www.tiktok.com/@a/video/9', 'tiktok');
  assert.equal(calls.length, 1, 'URL biasa tidak boleh di-fetch');
});

test('tiktok: tikwm sukses → hasil seragam', async () => {
  mockFetch((u) => (u.includes('tikwm.com') ? jsonRes(TIKWM) : null));
  const { res, body } = await dl('https://www.tiktok.com/@budi/video/1');
  assert.equal(res.status, 200);
  assert.equal(body.provider, 'tikwm');
  assert.equal(body.platform, 'tiktok');
  assert.equal(body.author.username, '@budi');
  assert.ok(body.downloads.some((d) => d.type === 'video' && d.url.endsWith('hd.mp4')));
  assert.ok(body.downloads.some((d) => d.type === 'audio'));
});

test('filter type=audio hanya mengembalikan audio', async () => {
  mockFetch((u) => (u.includes('tikwm.com') ? jsonRes(TIKWM) : null));
  const { body } = await dl('https://www.tiktok.com/@budi/video/1', '&type=audio');
  assert.ok(body.downloads.length && body.downloads.every((d) => d.type === 'audio'));
});

test('fallback: tikwm gagal → cobalt dipakai', async () => {
  mockFetch((u) => {
    if (u.includes('tikwm.com')) return jsonRes({ code: -1 }, 500);
    if (u.includes('cobalt')) return jsonRes({ status: 'tunnel', url: 'https://tunnel/x.mp4', filename: 'x.mp4' });
    return null;
  });
  const { body } = await dl('https://www.tiktok.com/@budi/video/1');
  assert.equal(body.provider, 'cobalt');
  assert.equal(body.downloads[0].url, 'https://tunnel/x.mp4');
});

test('fallback: sampai provider community untuk Instagram', async () => {
  mockFetch((u) => {
    if (u.includes('cobalt')) return jsonRes({ status: 'error' });
    if (u.includes('siputzx') && u.includes('igdl')) return jsonRes({ data: [{ url: 'https://cdn/reel.mp4', quality: '720p' }] });
    return null;
  });
  const { body } = await dl('https://www.instagram.com/reel/AbC123/');
  assert.equal(body.provider, 'community');
  assert.equal(body.downloads[0].quality, '720p');
});

test('youtube: audio memakai endpoint ytmp3', async () => {
  const calls = mockFetch((u) => {
    if (u.includes('cobalt')) return jsonRes({}, 500);
    if (u.includes('ytmp3')) return jsonRes({ result: { title: 'Lagu', download: { url: 'https://cdn/a.mp3' } } });
    return null;
  });
  const { body } = await dl('https://youtu.be/dQw4w9WgXcQ', '&type=audio');
  assert.equal(body.provider, 'community');
  assert.equal(body.downloads[0].type, 'audio');
  assert.ok(calls.some((c) => c.includes('ytmp3')));
});

test('cobalt: key & URL instance dari env', async () => {
  let seen;
  mockFetch((u, o) => { seen = { u, auth: o?.headers?.Authorization }; return jsonRes({ status: 'redirect', url: 'https://r/v.mp4' }); });
  const res = await API_ROUTES.downloader.onRequestGet({
    request: new Request(`https://x.test/api/downloader?url=${encodeURIComponent('https://www.facebook.com/watch?v=1')}`, { headers: { 'cf-connecting-ip': '7.7.7.7' } }),
    env: { COBALT_API_URL: 'https://my.cobalt/', COBALT_API_KEY: 'k123' }
  });
  assert.equal((await res.json()).provider, 'cobalt');
  assert.equal(seen.u, 'https://my.cobalt/');
  assert.equal(seen.auth, 'Api-Key k123');
});

test('semua provider gagal → 502 + ringkasan tried', async () => {
  mockFetch(() => jsonRes({}, 500));
  const { res, body } = await dl('https://www.facebook.com/watch?v=1');
  assert.equal(res.status, 502);
  assert.equal(body.code, 'upstream_error');
  assert.ok(body.tried.length >= 2 && body.tried.every((t) => t.ok === false));
});

test('provider yang melempar error tidak menggagalkan fallback', async () => {
  mockFetch((u) => {
    if (u.includes('tikwm.com')) return new Error('network down');
    if (u.includes('cobalt')) return jsonRes({ status: 'tunnel', url: 'https://t/x.mp4' });
    return null;
  });
  assert.equal((await dl('https://www.tiktok.com/@a/video/2')).body.provider, 'cobalt');
});

test('platform tidak didukung → 400 + daftar supported', async () => {
  const { res, body } = await dl('https://twitter.com/a/status/1');
  assert.equal(res.status, 400);
  assert.deepEqual(body.supported, ['tiktok', 'instagram', 'youtube', 'facebook']);
});

test('extractDownloads: berbagai bentuk payload agregator', () => {
  assert.equal(extractDownloads([{ url: 'https://a/1.mp4' }, 'https://a/2.mp4'], false).length, 2);
  assert.equal(extractDownloads({ hd: 'https://a/hd.mp4', sd: 'https://a/sd.mp4', audio: 'https://a/a.mp3' }, false).length, 3);
  assert.equal(extractDownloads({ url: 'https://a/pic.jpg' }, false)[0].type, 'image');
  assert.equal(extractDownloads({ url: 'ftp://nope' }, false).length, 0);
});

test('makeResult membuang URL non-http', () => {
  const r = makeResult({ platform: 'x', downloads: [download('video', 'a', 'javascript:alert(1)'), download('video', 'b', 'https://ok/v.mp4')] });
  assert.equal(r.downloads.length, 1);
  assert.equal(filterByType(r, 'audio'), null);
});
