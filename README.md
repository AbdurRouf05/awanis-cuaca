# Awanis — Cuaca & Teman Rencana

Aplikasi web PWA super ringan dan cepat (Svelte 5 + Vite) dengan tema blush-pink manis tanpa emoji, dibuat khusus untuk memantau cuaca di **Indonesia**, **Pulau Jawa**, dan prioritas utama **Kabupaten Lumajang**.

## Fitur Utama

1. **Data Cuaca Hybrid (BMKG + Open-Meteo)**
   - Menggabungkan prakiraan resmi BMKG per kelurahan/kecamatan (`adm4`) melalui proxy `/api/bmkg` dengan data per jam Open-Meteo (peluang hujan %, suhu terasa, indeks UV, angin).
   - Fallback otomatis ke Open-Meteo dan cache `localStorage` + Service Worker agar tetap bisa dibuka saat offline.
2. **Rekomendasi Waktu Pergi & Skenario Lengkap**
   - Jendela **Pergi Sebelum** dan **Tunggu Reda** di layar utama.
   - Tab **Rencana**: kalkulator jam berangkat, durasi, transportasi (motor, jalan kaki, mobil), dan jenis aktivitas lengkap dengan **Opsi Geser Waktu**, **Plan A (Kalau Beneran Terjadi)**, **Plan B (Kalau Ternyata Batal/Cerah)**, dan antisipasi datang lebih cepat atau telat.
3. **Cek Kondisi Nyata (Reality Check)**
   - Bila ramalan meleset, laporkan kondisi langit sebenarnya (*sesuai ramalan*, *batal/beda*, *lebih cepat*, atau *telat/belum turun*) untuk mengkalibrasi timeline 3 jam ke depan secara instan.
4. **Tab Gaya & Aktivitas Harian**
   - Rekomendasi outfit, alas kaki, skincare/SPF, checklist tas interaktif harian, serta saran **Jemur Pakaian**, **Naik Motor**, **Jalan Sore/Olahraga**, dan **Nongkrong**.
5. **Preset Lengkap Lumajang, Jawa & Pencarian Seluruh Indonesia**
   - 10 kecamatan Lumajang (Alun-alun/Kota, Ditotrunan, Senduro, Pasirian, Klakah, Pronojiwo, Tempeh, Sukodono, Yosowilangun, Gucialit), 10 kota utama Pulau Jawa, kota besar Indonesia, favorit, dan deteksi GPS otomatis.

## Cara Menjalankan Lokal

```bash
pnpm install
pnpm dev
```

## Deploy Gratis ke Vercel (PWA Siap Install di Android)

1. Push folder `cuaca` ke GitHub atau deploy langsung memakai Vercel CLI (`vercel --prod`) dengan root directory `cuaca`.
2. Fungsi serverless `api/bmkg.ts` otomatis aktif di Vercel untuk mem-proxy API BMKG dengan header CORS dan cache.
3. Buka URL HTTPS Vercel di **Chrome Android**, lalu tap **Pasang di HP** atau menu Chrome -> **Tambahkan ke Layar Utama** (*Install app*).

## Catatan Jika Ingin Dibungkus Menjadi `.apk`

Aplikasi ini sudah sangat ringan sebagai PWA offline-ready. Bila suatu saat ingin distribusi file `.apk` offline tanpa browser, folder `dist/` hasil `pnpm build` dapat langsung dibungkus memakai Capacitor (`@capacitor/android`).
