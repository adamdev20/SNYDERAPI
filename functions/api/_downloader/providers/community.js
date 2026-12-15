import { httpJson, makeResult, download } from '../core.js';

// Agregator komunitas gratis (tanpa key, tapi bisa berubah/mati sewaktu-waktu).
// Jika salah satu mati: hapus/ubah baris di ENDPOINTS — tidak ada kode lain yang terdampak.
const ENc = encodeURIComponent;
const ENDPOINTS = {
  tiktok: [(u) => `https://api.siputzx.my.id/api/d/tiktok?url=${ENc(u)}`, (u) => `https://api.vreden.my.id/api/tiktok?url=${ENc(u)}`],
  instagram: [(u) => `https://api.siputzx.my.id/api/d/igdl?url=${ENc(u)}`, (u) => `https://api.vreden.my.id/api/igdownload?url=${ENc(u)}`],
  facebook: [(u) => `https://api.siputzx.my.id/api/d/facebook?url=${ENc(u)}`, (u) => `https://api.vreden.my.id/api/fbdl?url=${ENc(u)}`],
  youtube: [
    (u, audio) => `https://api.siputzx.my.id/api/d/${audio ? 'ytmp3' : 'ytmp4'}?url=${ENc(u)}`,
    (u, audio) => `https://api.vreden.my.id/api/${audio ? 'ytmp3' : 'ytmp4'}?url=${ENc(u)}`
  ]
};

const isUrl = (u) => typeof u === 'string' && u.startsWith('http');
const looksImage = (u, item) => /\.(jpe?g|png|webp)(\?|$)/i.test(u) || item?.type === 'image';

/** Skema respons tiap agregator berbeda; kumpulkan semua bentuk yang umum ditemui. */
export function extractDownloads(payload, wantAudio) {
  const out = [];
  const push = (u, quality, item) => {
    if (!isUrl(u)) return;
    const type = looksImage(u, item) ? 'image' : wantAudio ? 'audio' : 'video';
    out.push(download(type, quality, u));
  };

  const lists = [payload, payload.data, payload.urls, payload.result].filter(Array.isArray);
  for (const list of lists) {
    list.forEach((it, i) => {
      if (typeof it === 'string') push(it, `Media ${i + 1}`);
      else push(it?.url || it?.download_link || it?.hd || it?.sd, it?.quality || it?.resolution || `Media ${i + 1}`, it);
    });
  }
  if (!Array.isArray(payload)) {
    push(payload.hd || payload.video_hd || payload.nowm, 'HD');
    push(payload.sd || payload.video_sd, 'SD');
    push(payload.download?.url || payload.dl || payload.url || payload.video, wantAudio ? 'Audio MP3' : 'Standar');
    if (isUrl(payload.audio)) out.push(download('audio', 'Audio', payload.audio));
  }
  // hapus duplikat URL
  return [...new Map(out.map((d) => [d.url, d])).values()];
}

export default {
  id: 'community',
  platforms: Object.keys(ENDPOINTS),
  async run({ url, platform, mediaType, timeout }) {
    const wantAudio = mediaType === 'audio';
    for (const build of ENDPOINTS[platform] || []) {
      const { ok, data } = await httpJson(build(url, wantAudio), { timeout: Math.min(timeout, 8000) });
      const payload = data?.data || data?.result;
      if (!ok || !payload || typeof payload !== 'object') continue;

      const downloads = extractDownloads(payload, wantAudio);
      if (!downloads.length) continue;
      const meta = payload.metadata || payload;
      return makeResult({
        platform,
        mediaType: wantAudio ? 'audio' : 'video',
        title: meta.title,
        author: meta.author ? { name: typeof meta.author === 'string' ? meta.author : meta.author?.name || null } : null,
        thumbnail: meta.thumbnail || meta.cover,
        duration: meta.duration,
        downloads
      });
    }
    return null;
  }
};
