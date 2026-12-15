import { defineRoute } from './_route.js';
import { ApiError } from './_utils.js';
import { ANIME_QUOTES } from './_data/anime-quotes.js';

const route = defineRoute({
  name: 'anime',
  description: 'Kutipan acak anime. Opsional filter judul lewat ?anime=.',
  category: 'Anime',
  params: {
    anime: { type: 'string', maxLength: 60, helper: 'Filter judul, mis. naruto' }
  },
  handler: ({ params }) => {
    const pool = params.anime
      ? ANIME_QUOTES.filter((q) => q.anime.toLowerCase().includes(params.anime.toLowerCase()))
      : ANIME_QUOTES;
    if (!pool.length) {
      throw new ApiError(`Judul "${params.anime}" tidak ditemukan`, 404, {
        available: [...new Set(ANIME_QUOTES.map((q) => q.anime))]
      });
    }
    return { result: pool[Math.floor(Math.random() * pool.length)], total: pool.length };
  }
});

export const { meta, onRequestOptions, onRequestGet } = route;
