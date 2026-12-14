import { jsonResponse, optionsResponse } from './_utils.js';

export const onRequestOptions = () => optionsResponse();

export const onRequestGet = ({ request }) => {
  const url = new URL(request.url);
  const target = url.searchParams.get('url') || 'https://vt.tiktok.com/ZS2x9a9d';

  return jsonResponse({
    status: true,
    platform: target.includes('tiktok') ? 'tiktok' : 'universal',
    source_url: target,
    resolution: '1080p HD'
  });
};
