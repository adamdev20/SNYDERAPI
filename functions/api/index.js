// Central route registry. Physical folders are grouped by service domain,
// while these keys keep the public API paths stable.
import * as status from './system/status.js';
import * as random from './system/random.js';
import * as tools from './utilities/tools.js';
import * as chat from './ai/chat.js';
import * as music from './ai/music.js';
import * as anime from './creative/anime.js';
import * as canvas from './creative/canvas.js';
import * as tiktokDownloader from './downloader/tiktok.js';
import * as instagramDownloader from './downloader/instagram.js';
import * as jsonTool from './dev/json.js';
import * as jwtTool from './dev/jwt.js';
import * as urlTool from './dev/url.js';
import * as dnsTool from './dev/dns.js';
import * as colorTool from './dev/color.js';
import * as qrTool from './media/qr.js';

export const API_ROUTES = {
  status,
  tools,
  dev: { json: jsonTool, jwt: jwtTool, url: urlTool, dns: dnsTool, color: colorTool },
  media: { qr: qrTool },
  chat,
  music,
  downloader: {
    tiktok: tiktokDownloader,
    instagram: instagramDownloader
  },
  anime,
  canvas,
  random
};

function collectRoutePaths(routes, prefix = '') {
  return Object.entries(routes).flatMap(([key, value]) => {
    const path = prefix ? `${prefix}/${key}` : key;
    const isHandler =
      typeof value?.onRequestGet === 'function' ||
      typeof value?.onRequest === 'function' ||
      typeof value?.onRequestPost === 'function';

    return isHandler ? [path] : collectRoutePaths(value, path);
  });
}

export const API_ROUTE_PATHS = collectRoutePaths(API_ROUTES);
