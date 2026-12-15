# UI v3 — Interactivity + Bug Fixes (UI only)

`worker/`, `functions/api/`, dan logic API **tidak diubah**.

## Bug yang diperbaiki
1. Navbar desktop: urutan salah (Brand | Status | Tabs) → sekarang Brand | Tabs | Status.
2. Tombol status berubah lebar ("Ping API" / "Checking…" / "123ms") → min-width tetap.
3. Toast menutupi & memblokir klik tombol scroll-top → toast di tengah bawah, pointer-events none, scroll-top dinaikkan.
4. Pilihan "Semua" hilang saat refresh/share link (param `cat` dihapus) → sekarang `cat=All` disimpan di URL.
5. Klik "Endpoints" di navbar tidak mereset kategori jika route sama → `navNonce` men-trigger re-sync.
6. Saat pencarian aktif, header grup tidak bisa di-collapse (klik tidak bereaksi) → sekarang bisa.
7. Enter ditekan berulang saat loading mengirim request ganda → guard `if (loading) return`.
8. Request masih jalan setelah card di-unmount → di-abort.
9. Markup tidak valid (`<div>`/`<p>` di dalam `<button>`) → diganti `<span>`.
10. Hero code block melompat tinggi saat ganti tab → min-height.
11. Dot status di footer tanpa jarak → flex gap.

## Fitur interaktif baru
- Scroll progress bar, indikator tab navbar yang bergeser (sliding).
- Glow hero mengikuti kursor, animasi masuk bertahap, stat strip dengan count-up.
- Spotlight kartu mengikuti kursor, ripple pada tombol, hover micro-interactions.
- Validasi inline per field (shake + fokus otomatis ke field bermasalah).
- Spinner pada tombol Execute, skeleton saat loading, syntax highlight JSON.
- Tab kode bisa dinavigasi keyboard (← → Home End), feedback "Tersalin" di Base URL.
- Favicon + theme-color. Semua animasi menghormati `prefers-reduced-motion`.

## Belum divalidasi
Build Vite belum dijalankan (sandbox tanpa jaringan). Jalankan `npm install && npm run build`.
