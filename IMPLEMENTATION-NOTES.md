# SnyderAPI – Implementation Notes

## Prinsip perubahan

Perbaikan mempertahankan React + Vite, Cloudflare Worker, `functions/api/*`, dan registrasi `API_ROUTES` yang sudah ada. Tidak ada endpoint inti yang dihapus, tidak ada framework baru, dan tidak ada redesign besar pada portal.

## Perubahan dan alasannya

1. **Routing dipusatkan di `functions/api/_router.js`.** Worker production dan middleware Vite sebelumnya memiliki aturan path/method masing-masing. Helper bersama mengurangi perbedaan perilaku saat development dan deployment.
2. **POST body diteruskan oleh middleware Vite.** Request development sebelumnya dibuat tanpa body, sehingga handler yang membaca JSON/form body tidak menerima payload yang dikirim klien.
3. **Timeout fetch mencakup pembacaan response body.** Timeout lama dibersihkan segera setelah header diterima; body yang lambat dapat menggantung setelah timeout dianggap selesai. `AbortSignal.timeout()` tetap aktif saat body dibaca.
4. **URL dan platform diperiksa berdasarkan hostname.** Deteksi substring dapat salah mengenali hostname asing yang kebetulan mengandung nama platform. URL ber-userinfo dan skema selain HTTP(S) ditolak.
5. **Hasil provider dinormalisasi sebelum dikirim.** Response berbentuk `data`, `result`, `images`, `media`, `downloads`, atau URL tunggal dipetakan ke format `downloads[]` yang konsisten. URL hasil provider divalidasi dan duplikat dibuang.
6. **Filter media diterapkan ke hasil akhir setiap provider.** `auto`, `video`, dan `audio` sekarang berlaku untuk TikTok, Instagram, provider komunitas, dan Cobalt. Permintaan audio tidak boleh berakhir sebagai hasil gambar/video.
7. **Cobalt dibuat opsional dan operator-managed.** SnyderAPI tidak lagi mengandalkan hosted Cobalt instance publik secara default. Gunakan `COBALT_API_URL`; bila instance memerlukan autentikasi, gunakan `COBALT_API_TOKEN` dan `COBALT_AUTH_SCHEME` (`Bearer` atau `Api-Key`).
8. **HTTP error lebih konsisten.** Method yang tidak didukung mengembalikan 405 dengan header `Allow`; error internal tidak membocorkan pesan runtime mentah ke klien.
9. **Regression tests ditambahkan.** `npm test` memeriksa alur normalisasi media, POST JSON, validasi platform, routing Worker, dan konfigurasi Cobalt.

## Verifikasi

- `npm test`: 11 test lulus.
- Pemeriksaan sintaks Node untuk backend, Worker, router, test, dan `vite.config.js`: lulus.
- `npm run build`: belum dapat diverifikasi pada environment pengerjaan ini karena dependency Vite tidak tersedia. Akses ke npm registry gagal dengan `EAI_AGAIN`; jalankan `npm install` lalu `npm run build` pada environment yang memiliki akses registry.
