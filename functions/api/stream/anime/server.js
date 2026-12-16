import { createAnimeHandlers, otakudesuParser } from './_otakudesu.js';

const { onRequestOptions, onRequestGet } = createAnimeHandlers(async (params, request) => {
  const serverId = params.id || params.serverId;
  if (!serverId) {
    const err = new Error('Parameter id wajib diisi');
    err.status = 400;
    throw err;
  }

  const data = await otakudesuParser.parseServerDetails(serverId);

  if (data?.url && /^https?:\/\//i.test(data.url)) {
    const origin = new URL(request.url).origin;
    data.url = `${origin}/api/stream/anime/embed?url=${encodeURIComponent(data.url)}`;
  }

  return { data };
});

export { onRequestOptions, onRequestGet };
