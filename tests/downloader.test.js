import test from 'node:test';
import assert from 'node:assert/strict';
import { onRequestGet, onRequestPost } from '../functions/api/downloader.js';

const originalFetch = globalThis.fetch;

function jsonResponse(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'content-type': 'application/json' }
  });
}

async function withMockFetch(mock, run) {
  globalThis.fetch = mock;
  try {
    await run();
  } finally {
    globalThis.fetch = originalFetch;
  }
}

function makeRequest(url, method = 'GET', body) {
  return new Request(url, {
    method,
    headers: body ? { 'content-type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined
  });
}

test('TikTok type=video excludes audio from a provider response', async () => {
  await withMockFetch(async (input, options) => {
    assert.equal(String(input), 'https://www.tikwm.com/api/');
    assert.equal(options.method, 'POST');
    return jsonResponse({
      code: 0,
      data: {
        play: 'https://cdn.example/video.mp4',
        music: 'https://cdn.example/audio.mp3',
        title: 'Test video'
      }
    });
  }, async () => {
    const response = await onRequestGet({
      request: makeRequest('https://api.example/api/downloader?url=https%3A%2F%2Fwww.tiktok.com%2F%40demo%2Fvideo%2F123&type=video')
    });
    const body = await response.json();

    assert.equal(response.status, 200);
    assert.equal(body.status, true);
    assert.equal(body.media_type, 'video');
    assert.deepEqual(body.downloads.map((item) => item.type), ['video']);
  });
});

test('TikTok type=auto retains both video and audio when supplied', async () => {
  await withMockFetch(async () => jsonResponse({
    code: 0,
    data: {
      play: 'https://cdn.example/video.mp4',
      music: 'https://cdn.example/audio.mp3'
    }
  }), async () => {
    const response = await onRequestGet({
      request: makeRequest('https://api.example/api/downloader?url=https%3A%2F%2Fwww.tiktok.com%2F%40demo%2Fvideo%2F123&type=auto')
    });
    const body = await response.json();

    assert.equal(response.status, 200);
    assert.equal(body.media_type, 'mixed');
    assert.deepEqual(new Set(body.downloads.map((item) => item.type)), new Set(['video', 'audio']));
  });
});

test('POST JSON body is used when URL query is absent', async () => {
  await withMockFetch(async (_input, options) => {
    const form = new URLSearchParams(options.body);
    assert.equal(form.get('url'), 'https://www.tiktok.com/@demo/video/123');
    return jsonResponse({ code: 0, data: { play: 'https://cdn.example/video.mp4' } });
  }, async () => {
    const response = await onRequestPost({
      request: makeRequest('https://api.example/api/downloader', 'POST', {
        url: 'https://www.tiktok.com/@demo/video/123',
        type: 'video'
      })
    });
    const body = await response.json();
    assert.equal(response.status, 200);
    assert.equal(body.status, true);
  });
});

test('Instagram audio request never falls back to an image result', async () => {
  await withMockFetch(async (input) => {
    const url = String(input);
    if (url.includes('instagram.com/p/') && url.includes('/embed/')) {
      return new Response('"display_url":"https://cdn.example/photo.jpg"', {
        status: 200,
        headers: { 'content-type': 'text/html' }
      });
    }
    if (url.includes('cobalt')) return jsonResponse({ status: 'error' }, 400);
    return jsonResponse({ status: false }, 404);
  }, async () => {
    const response = await onRequestGet({
      request: makeRequest('https://api.example/api/downloader?url=https%3A%2F%2Fwww.instagram.com%2Fp%2FABC123%2F&type=audio')
    });
    const body = await response.json();
    assert.equal(response.status, 502);
    assert.equal(body.status, false);
    assert.equal(body.requested_type, 'audio');
  });
});

test('platform detection does not trust a hostname that merely contains tiktok.com', async () => {
  const requested = [];
  await withMockFetch(async (input) => {
    requested.push(String(input));
    return jsonResponse({ status: 'error' }, 400);
  }, async () => {
    const response = await onRequestGet({
      request: makeRequest('https://api.example/api/downloader?url=https%3A%2F%2Fnot-tiktok.com%2Fvideo%2F123')
    });
    const body = await response.json();
    assert.equal(response.status, 502);
    assert.equal(body.platform, 'universal');
    assert.equal(requested.some((url) => url.includes('tikwm.com')), false);
  });
});

test('unsupported type is rejected before contacting providers', async () => {
  await withMockFetch(async () => {
    assert.fail('provider must not be contacted for invalid type');
  }, async () => {
    const response = await onRequestGet({
      request: makeRequest('https://api.example/api/downloader?url=https%3A%2F%2Fwww.tiktok.com%2F%40demo%2Fvideo%2F123&type=photo')
    });
    assert.equal(response.status, 400);
  });
});

test('community provider image collections normalize into one response contract', async () => {
  await withMockFetch(async (input) => {
    const url = String(input);
    if (url === 'https://www.tikwm.com/api/') return jsonResponse({ code: 1 }, 503);
    if (url.includes('api.siputzx.my.id')) {
      return jsonResponse({
        status: true,
        data: {
          title: 'Photo collection',
          images: [
            'https://cdn.example/slide-1.jpg',
            'https://cdn.example/slide-2.jpg'
          ]
        }
      });
    }
    if (url === 'https://www.tiktok.com/@demo/video/456') {
      return new Response('<html>no hydration data</html>', { status: 200 });
    }
    throw new Error(`Unexpected provider request: ${url}`);
  }, async () => {
    const response = await onRequestGet({
      request: makeRequest('https://api.example/api/downloader?url=https%3A%2F%2Fwww.tiktok.com%2F%40demo%2Fvideo%2F456')
    });
    const body = await response.json();
    assert.equal(response.status, 200);
    assert.equal(body.media_type, 'carousel');
    assert.equal(body.downloads.length, 2);
    assert.deepEqual(body.downloads.map((item) => item.type), ['image', 'image']);
  });
});

test('Cobalt adapter is called only when an operator-managed URL is configured', async () => {
  const requests = [];
  await withMockFetch(async (input, options = {}) => {
    const url = String(input);
    requests.push(url);
    if (url.includes('api.siputzx.my.id') || url.includes('api.vreden.my.id')) {
      return jsonResponse({ status: false }, 404);
    }
    if (url === 'https://cobalt.snyder.example/') {
      assert.equal(options.headers.Authorization, 'Bearer test-secret');
      return jsonResponse({
        status: 'tunnel',
        url: 'https://cdn.example/media.webm',
        filename: 'media.webm'
      });
    }
    throw new Error(`Unexpected provider request: ${url}`);
  }, async () => {
    const response = await onRequestGet({
      request: makeRequest('https://api.example/api/downloader?url=https%3A%2F%2Fwww.youtube.com%2Fwatch%3Fv%3Ddemo'),
      env: {
        COBALT_API_URL: 'https://cobalt.snyder.example/',
        COBALT_API_TOKEN: 'test-secret'
      }
    });
    const body = await response.json();
    assert.equal(response.status, 200);
    assert.equal(body.downloads[0].format, 'webm');
    assert.equal(body.downloads[0].type, 'video');
    assert.ok(requests.includes('https://cobalt.snyder.example/'));
  });
});
