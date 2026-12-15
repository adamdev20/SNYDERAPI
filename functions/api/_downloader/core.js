// Inti downloader: HTTP helper, normalisasi hasil, dan runner provider berurutan.
// Provider tidak perlu tahu soal fallback/filter/timeout — semua ditangani di sini.

const UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';

/** fetch JSON dengan timeout. Tidak pernah throw: selalu { ok, status, data, error? } */
export async function httpJson(url, { method = 'GET', headers = {}, body, timeout = 8000 } = {}) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeout);
  try {
    const res = await fetch(url, {
      method,
      body,
      signal: ctrl.signal,
      headers: { 'User-Agent': UA, Accept: 'application/json, text/plain, */*', ...headers }
    });
    const text = await res.text();
    let data = null;
    try {
      data = JSON.parse(text);
    } catch {
      /* bukan JSON */
    }
    return { ok: res.ok, status: res.status, data };
  } catch (err) {
    return { ok: false, status: 0, data: null, error: err?.name === 'AbortError' ? 'timeout' : err?.message };
  } finally {
    clearTimeout(timer);
  }
}

const isHttp = (u) => typeof u === 'string' && /^https?:\/\//i.test(u);

/** Bentuk 1 item unduhan yang seragam. type: video | audio | image */
export const download = (type, quality, url, format) => ({
  type,
  quality,
  format: format || (type === 'audio' ? 'mp3' : type === 'image' ? 'jpg' : 'mp4'),
  url
});

/** Bentuk hasil seragam. Provider cukup isi field yang ia punya. */
export function makeResult({ platform, mediaType = 'video', title, author = null, thumbnail = null, duration = null, stats = null, downloads = [] }) {
  return {
    platform,
    media_type: mediaType,
    title: title || `${platform} media`,
    author,
    thumbnail: isHttp(thumbnail) ? thumbnail : null,
    duration: duration ?? null,
    ...(stats ? { stats } : {}),
    downloads: downloads.filter((d) => d && isHttp(d.url))
  };
}

/** Terapkan filter ?type= secara terpusat. Hasil kosong = provider dianggap gagal. */
export function filterByType(result, wanted) {
  if (!result) return null;
  let downloads = result.downloads;
  if (wanted === 'audio') downloads = downloads.filter((d) => d.type === 'audio');
  else if (wanted === 'video') downloads = downloads.filter((d) => d.type !== 'audio');
  return downloads.length ? { ...result, downloads } : null;
}

/**
 * Jalankan provider berurutan sampai ada yang berhasil.
 * Provider: { id, platforms: [...], run(ctx) → result | null }
 * @returns {{ result, tried }}  tried = ringkasan tiap provider (untuk debugging error)
 */
export async function runProviders(providers, ctx, { budgetMs = 22000 } = {}) {
  const deadline = Date.now() + budgetMs;
  const tried = [];

  for (const p of providers) {
    const remaining = deadline - Date.now();
    if (remaining < 1500) {
      tried.push({ provider: p.id, ok: false, reason: 'budget waktu habis' });
      break;
    }
    try {
      const raw = await p.run({ ...ctx, timeout: Math.min(9000, remaining) });
      const result = filterByType(raw, ctx.mediaType);
      if (result) {
        tried.push({ provider: p.id, ok: true });
        return { result: { ...result, provider: p.id }, tried };
      }
      tried.push({ provider: p.id, ok: false, reason: raw ? `tidak ada media bertipe ${ctx.mediaType}` : 'tidak ada media' });
    } catch (err) {
      tried.push({ provider: p.id, ok: false, reason: err?.message || 'error' });
    }
  }
  return { result: null, tried };
}
