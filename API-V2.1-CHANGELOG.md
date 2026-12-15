# v2.1 — Backend upgrade (modular, tanpa dependensi baru)

- `_route.js` `defineRoute()` — validasi, rate limit, error standar, metadata docs dalam 1 helper. Endpoint baru = 1 file.
- Rate limit per-IP (`_ratelimit.js`), header `X-RateLimit-*`, `Retry-After`, respons 429.
- Error standar dengan field `code` (+ `details` untuk validasi). 500 tidak lagi membocorkan pesan internal.
- Versioning `/api/v1/*` (legacy `/api/*` tetap jalan) + header `X-API-Version`; versi satu sumber di `_config.js`.
- `/api/docs` — OpenAPI 3.0 otomatis dari metadata route.
- `/api/chat` — Workers AI nyata (binding `AI`), fallback `mode:"demo"`, latency diukur sungguhan.
- `/api/music` — jujur mode demo; `audio_url` palsu dihapus (sebelumnya link mp3 yang tidak ada).
- `/api/downloader` — validasi URL publik (blok localhost/jaringan privat = cegah SSRF), cache 5 menit.
- `/api/canvas` — `format=svg` menghasilkan gambar banner sungguhan; teks di-escape.
- `/api/anime` — data dipisah ke `_data/anime-quotes.js`, filter `?anime=`.
- `/api/status` — daftar endpoint + rate limit; uptime diberi label benar (`isolate_uptime_seconds`).
- `/api/tools` — `action` tak dikenal kini 400 (sebelumnya diam-diam jadi UUID); region tidak lagi di-hardcode `ID`.
- `tests/api.test.mjs` — 16 tes (`npm test`).

## Perubahan perilaku (cek klien lama)
- `status.js`: `uptime_seconds` → `isolate_uptime_seconds`.
- `music`: `audio_url` kini `null`, `status_task` = `not_available`.
- `tools`: `action` tidak valid → 400.
- Param bertipe angka/enum yang tidak valid → 400 (random clamp tetap berlaku untuk rentang).

## Deploy
Tambah binding Workers AI sudah ada di `wrangler.jsonc` (`"ai": {"binding":"AI"}`). Pastikan akun Cloudflare mengaktifkan Workers AI.

## Downloader rewrite
Fokus TikTok, Instagram (Reels/Post), YouTube, Facebook. Dipecah jadi `_downloader/` (platforms, core, providers/*).
Dihapus: parser HTML langsung TikTok/Instagram (rapuh) dan platform di luar 4 target (kini 400 + daftar `supported`).
Baru: deteksi platform berbasis hostname, short-link hanya di-resolve untuk host whitelist, hasil seragam + field `provider`,
`tried` pada error 502, filter `type` terpusat, `npm run check:dl`.
