# SnyderAPI v2 (Red/Black Interactive + Modular REST API)

Deploy-ready untuk Vercel / Cloudflare Pages tanpa `vercel.json` dan tanpa BOM.

## Struktur
- `public/` — `index.html`, `endpoints.html`, `apikey.html`, `assets/`
- `api/` — Serverless REST API (`status.js`, `chat.js`, `music.js`, `tools.js`, `downloader.js`, `anime.js`)
- `package.json` — Minimal, tanpa build script

## Deploy ke Vercel
1. Upload **isi folder ini** (`api/`, `public/`, `package.json`, `README.md`) ke root repo GitHub `adamdev20/SNYDERAPI`.
2. Pastikan tidak ada `vercel.json` lama.
3. Di Vercel klik **Redeploy** (Framework Preset: Other, Build Command: kosong).