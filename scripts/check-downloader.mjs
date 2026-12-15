#!/usr/bin/env node
// Health check sumber downloader dari mesin kamu (butuh internet).
//   node scripts/check-downloader.mjs <url> [<url> ...]
//   COBALT_API_URL=https://cobalt.kamu/ COBALT_API_KEY=xxx node scripts/check-downloader.mjs <url>
// Menjalankan SETIAP provider yang cocok (bukan berhenti di yang pertama sukses)
// supaya kelihatan mana yang mati dan perlu diganti.
import { detectPlatform, resolveUrl } from '../functions/api/_downloader/platforms.js';
import { providersFor } from '../functions/api/_downloader/providers/index.js';
import { filterByType } from '../functions/api/_downloader/core.js';

const urls = process.argv.slice(2);
if (!urls.length) {
  console.log('Pemakaian: node scripts/check-downloader.mjs <url-tiktok|reel-ig|youtube|facebook> ...');
  process.exit(1);
}

let failures = 0;
for (const raw of urls) {
  const platform = detectPlatform(raw);
  if (!platform) { console.log(`✗ ${raw}\n  platform tidak didukung\n`); failures++; continue; }
  const url = await resolveUrl(raw, platform);
  console.log(`\n${platform.toUpperCase()}  ${url}`);
  let anyOk = false;
  for (const p of providersFor(platform)) {
    const t0 = Date.now();
    try {
      const r = filterByType(await p.run({ url, platform, mediaType: 'auto', env: process.env, timeout: 9000 }), 'auto');
      const ms = Date.now() - t0;
      if (r) { anyOk = true; console.log(`  ✓ ${p.id.padEnd(10)} ${String(ms).padStart(5)}ms  ${r.downloads.length} file`); }
      else console.log(`  ✗ ${p.id.padEnd(10)} ${String(ms).padStart(5)}ms  tidak ada media`);
    } catch (e) {
      console.log(`  ✗ ${p.id.padEnd(10)} error: ${e.message}`);
    }
  }
  if (!anyOk) failures++;
}
console.log(failures ? `\n${failures} URL tanpa provider yang berhasil.` : '\nSemua URL punya minimal 1 provider yang berhasil.');
process.exit(failures ? 1 : 0);
