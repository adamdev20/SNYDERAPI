# SnyderAPI — Full Modular Edge REST API

Portal dokumentasi dan REST API publik berbasis **Hono + TypeScript + React + Vite + Cloudflare Workers**.

## Struktur Proyek
- `src/data/apiRegistry.ts` — Pusat registri metadata & parameter seluruh endpoint.
- `worker/index.ts` — Hono Edge Router (`/v1/*` + alias `/api/*`) dan SPA asset fallback.
- `worker/routes/downloader.ts` — AIO Downloader (TikTok via TikWM + multi-platform Cobalt resolver), YouTube extractor, dan Edge Media Proxy (`/v1/downloader/proxy`).
- `worker/routes/ai.ts` — Public AI Chat (`/v1/ai/chat`) dan AI Image Generator (`/v1/ai/image`).
- `worker/routes/tools.ts` — Hash MD5/SHA (`/v1/tools/hash`), Base64 (`/v1/tools/base64`), UUID (`/v1/tools/uuid`), dan QR Code (`/v1/tools/qr`).
- `worker/routes/system.ts` — Edge Health (`/v1/health`) dan Client IP Inspector (`/v1/ip`).

## Menambah Endpoint Baru
1. Tambahkan handler rute di folder `worker/routes/` lalu mount di `worker/index.ts`.
2. Daftarkan objek metadata-nya ke array `API_REGISTRY` di `src/data/apiRegistry.ts` — halaman UI dan tester otomatis menyesuaikan.

## Build & Deploy
```bash
npm install
npm run build
npx wrangler deploy
```
