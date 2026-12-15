// URUTAN = PRIORITAS. Provider paling stabil/akurat di atas.
// Tambah sumber baru: buat file di folder ini lalu daftarkan 1 baris di sini.
import tikwm from './tikwm.js';
import cobalt from './cobalt.js';
import community from './community.js';

export const PROVIDERS = [tikwm, cobalt, community];

export const providersFor = (platform) => PROVIDERS.filter((p) => p.platforms.includes(platform));
