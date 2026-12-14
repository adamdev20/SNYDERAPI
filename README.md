# SnyderAPI

Portal REST API serverless gratis di **https://api.adamsnyder.my.id** — dibangun untuk developer yang ingin langsung pakai endpoint tanpa API key, tanpa biaya, dan tanpa drama build step.

Dokumen ini ditulis agar AI coding assistant (Cursor, Claude Code, Copilot, ChatGPT, dll.) bisa langsung paham arsitektur, konvensi, dan cara menambah endpoint baru tanpa merusak proyek.

---

## Tujuan Proyek

- Menyediakan endpoint REST API gratis yang bisa dipanggil langsung dari browser, bot, atau backend.
- Tampilan portal tema gelap-merah (Obsidian & Crimson), ikon inline SVG (tanpa emoji).
- Zero-config deploy ke Vercel: tanpa `vercel.json`, tanpa build step.
- Modular: tambah satu file di `api/`, daftarkan di `public/assets/js/data.js`, selesai.

---

## Stack & Arsitektur

| Lapisan | Teknologi | Lokasi |
|---|---|---|
| Frontend | HTML statis + ES Modules + CSS murni | `public/` |
| API | Vercel Serverless Functions (CommonJS) | `api/*.js` |
| Routing halaman | Folder statis (`/endpoints` -> `public/endpoints/index.html`) | `public/endpoints/` |
| Data katalog | File JS statis (`ENDPOINTS`, `CATEGORIES`) | `public/assets/js/data.js` |

---

## Struktur Folder

```text
snyder-api/
├── api/
│   ├── status.js       # GET /api/status
│   ├── tools.js        # GET /api/tools?action=sha256|md5|base64|ip|uuid&text=...
│   ├── chat.js         # GET /api/chat?text=...
│   ├── music.js        # GET /api/music?title=...&style=...
│   ├── downloader.js   # GET /api/downloader?url=...
│   ├── anime.js        # GET /api/anime
│   ├── canvas.js       # GET /api/canvas?text=...&theme=...
│   └── random.js       # GET /api/random?length=...
├── public/
│   ├── index.html
│   ├── endpoints/index.html
│   └── assets/
│       ├── css/style.css
│       └── js/
│           ├── data.js
│           ├── app.js
│           └── endpoints.js
├── package.json
└── README.md
```
