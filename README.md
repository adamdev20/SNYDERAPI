# SnyderAPI

Portal REST API serverless gratis di **https://api.adamsnyder.my.id** — dibangun dengan **React + Vite + Cloudflare Workers & Static Assets**, modular dan siap ditambah fitur baru kapan saja.

---

## Struktur Folder

```text
snyder-api/
├── worker/
│   └── index.js             # Entrypoint Cloudflare Worker (router /api/* & SPA fallback)
├── functions/
│   └── api/
│       ├── index.js         # Pusat registrasi semua route API (1 baris per fitur)
│       ├── _utils.js        # Helper JSON, CORS, getParams, fetchJson, SHA-256, MD5
│       ├── _template.js     # Template boilerplate untuk fitur baru
│       ├── status.js        # GET /api/status
│       ├── tools.js         # GET /api/tools?action=sha256|md5|base64|ip|uuid&text=...
│       ├── chat.js          # GET /api/chat?text=...
│       ├── music.js         # GET /api/music?title=...&style=...
│       ├── downloader.js    # GET /api/downloader?url=...
│       ├── anime.js         # GET /api/anime
│       ├── canvas.js        # GET /api/canvas?text=...&theme=...
│       └── random.js        # GET /api/random?length=...
├── src/
│   ├── components/          # Navbar, Footer, EndpointCard, Toast, Icons
│   ├── data/
│   │   └── endpoints.js     # Katalog CATEGORIES & ENDPOINTS untuk UI Playground
│   ├── pages/               # HomePage & EndpointsPage
│   ├── styles/
│   │   └── global.css       # Tema Obsidian & Crimson
│   ├── App.jsx
│   └── main.jsx
├── wrangler.jsonc           # Konfigurasi Cloudflare Workers + Static Assets (./dist)
├── index.html
├── vite.config.js
└── package.json
```

---

## Fitur Backend (v2.1)

| Fitur | Detail |
|---|---|
| `defineRoute()` | Satu helper (`functions/api/_route.js`): validasi parameter, rate limit, error standar, metadata docs |
| Rate limit | Per-IP per-endpoint, header `X-RateLimit-*` + `Retry-After`. Matikan di dev: `RATE_LIMIT=off` |
| Error standar | `{ status:false, code, error, details? }` — `code` mis. `bad_request`, `rate_limited` |
| Versioning | `/api/v1/<slug>` (alias `/api/<slug>` tetap jalan) + header `X-API-Version` |
| Docs | `GET /api/docs` → OpenAPI 3.0 otomatis dari metadata route |
| Chat | Cloudflare Workers AI (binding `AI` di `wrangler.jsonc`), fallback `mode:"demo"` |
| Downloader | Validasi URL publik (blok SSRF), cache Cache API 5 menit |
| Tes | `npm test` (tanpa dependensi, `node:test`) |

> Rate limit bersifat best-effort per isolate Worker. Untuk limit global yang ketat, ganti isi `_ratelimit.js` dengan KV/Durable Object atau WAF rule Cloudflare.

---

## Cara Menambah Fitur / Endpoint Baru (3 Langkah)

1. **Buat file handler** di `functions/api/nama-fitur.js` (bisa copy dari `functions/api/_template.js`):
   ```js
   import { defineRoute } from './_route.js';

   const route = defineRoute({
     name: 'nama-fitur',
     description: 'Deskripsi singkat',
     category: 'Tools',
     params: { q: { type: 'string', required: true, maxLength: 200 } },
     handler: ({ params }) => ({ result: params.q }) // → { status:true, result }
   });

   export const { meta, onRequestOptions, onRequestGet } = route;
   ```
2. **Daftarkan 1 baris** di `functions/api/index.js`:
   ```js
   import * as namafitur from './nama-fitur.js';
   // tambahkan namafitur ke dalam API_ROUTES
   ```
3. **Tambahkan ke katalog UI** di `src/data/endpoints.js` pada array `ENDPOINTS` agar langsung muncul di halaman `/endpoints` dan bisa dites di playground.

---

## Pengaturan Build Cloudflare Workers

| Pengaturan | Nilai |
|---|---|
| **Build command** | `npm run build` |
| **Deploy command** | `npx wrangler deploy` |
