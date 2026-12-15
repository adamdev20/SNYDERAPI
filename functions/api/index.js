import * as status from './status.js';
import * as tools from './tools.js';
import * as chat from './chat.js';
import * as music from './music.js';
import * as downloader from './downloader.js';
import * as anime from './anime.js';
import * as canvas from './canvas.js';
import * as random from './random.js';
import * as docs from './docs.js';

// Daftarkan endpoint baru di sini (key = slug URL setelah /api/)
export const API_ROUTES = {
  status,
  tools,
  chat,
  music,
  downloader,
  anime,
  canvas,
  random,
  docs
};
