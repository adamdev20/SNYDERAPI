import { httpJson, makeResult, download } from '../core.js';

// Cobalt mendukung keempat platform. Instance publik kini umumnya butuh API key,
// jadi cara paling stabil: self-host cobalt lalu set env:
//   COBALT_API_URL=https://cobalt.domainmu.com/   COBALT_API_KEY=xxxx  (opsional)
// Boleh beberapa URL dipisah koma.
const DEFAULT_INSTANCES = ['https://api.cobalt.tools/'];

export default {
  id: 'cobalt',
  platforms: ['tiktok', 'instagram', 'youtube', 'facebook'],
  async run({ url, platform, mediaType, env = {}, timeout }) {
    const instances = (env.COBALT_API_URL || '').split(',').map((s) => s.trim()).filter(Boolean);
    const headers = { Accept: 'application/json', 'Content-Type': 'application/json' };
    if (env.COBALT_API_KEY) headers.Authorization = `Api-Key ${env.COBALT_API_KEY}`;

    for (const endpoint of instances.length ? instances : DEFAULT_INSTANCES) {
      const { ok, data } = await httpJson(endpoint, {
        method: 'POST',
        headers,
        timeout,
        body: JSON.stringify({
          url,
          videoQuality: '1080',
          audioFormat: 'mp3',
          downloadMode: mediaType === 'audio' ? 'audio' : 'auto',
          filenameStyle: 'basic'
        })
      });
      if (!ok || !data) continue;

      const isAudio = mediaType === 'audio';
      if ((data.status === 'tunnel' || data.status === 'redirect') && data.url) {
        return makeResult({
          platform,
          mediaType: isAudio ? 'audio' : 'video',
          title: data.filename,
          downloads: [download(isAudio ? 'audio' : 'video', isAudio ? 'Audio MP3' : 'Terbaik tersedia', data.url)]
        });
      }
      if (data.status === 'picker' && Array.isArray(data.picker)) {
        const downloads = data.picker.map((it, i) =>
          download(it.type === 'photo' ? 'image' : 'video', it.type === 'photo' ? `Foto ${i + 1}` : `Media ${i + 1}`, it.url)
        );
        if (data.audio) downloads.push(download('audio', 'Audio', data.audio));
        return makeResult({ platform, mediaType: 'carousel', thumbnail: data.picker[0]?.thumb, downloads });
      }
    }
    return null;
  }
};
