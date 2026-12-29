# BOXING LEGACY V0.3 — FLUID BOXING

Simulasi karier petinju arcade 2D. Antarmuka Indonesia dengan istilah tinju bahasa Inggris. Enam lawan fiktif menanti di jalur perebutan sabuk.

## Melanjutkan karier V0.1 sampai V0.2.1

Gunakan browser, profil, protokol, host dan port yang sama dengan versi sebelumnya. Contohnya, gunakan kembali http://127.0.0.1:4182 jika bermain dengan launcher Windows. Hentikan server lama sebelum membuka versi baru. Untuk PWA, buka online dahulu, lalu muat ulang sampai tulisan V0.3 terlihat. Pilih Continue Career. Jangan hapus data situs. Karakter lama memperoleh stance Orthodox. Gunakan tombol stance di gym untuk mengubahnya. Save versi 1 dan pengaturan lama tetap dibaca, sedangkan tingkat kesulitan awal adalah Normal.

## Langsung main

Ekstrak ZIP. Dengan Node.js 24, klik dua kali **MAIN-WINDOWS.cmd** di Windows, atau jalankan `node play.mjs` di folder proyek dan buka http://127.0.0.1:4182 . Biarkan terminal aktif. Paket dist sudah berisi game, Phaser, font dan aset sehingga mode ini tidak memerlukan npm install maupun internet. Alternatif dengan Python 3 adalah `python -m http.server 4182 --bind 127.0.0.1 -d dist`. Membuka index.html melalui file:// tidak didukung.

Untuk HP, buka versi HTTPS di browser, gunakan landscape. Tunggu hingga aset selesai dicache, lalu pilih Instal atau Tambahkan ke Layar Utama jika tersedia. Buka ulang sekali dan uji mode pesawat. Cache berlaku per browser dan origin. Menghapus data situs juga menghapus karier.

## Kendali

| Tombol | Aksi |
| --- | --- |
| J / K | Jab / Straight |
| L / I | Hook / Uppercut |
| WASD / panah | Gerak bebas mengikuti arah layar, termasuk diagonal |
| Q / E | Dodge ke kiri / kanan relatif terhadap lawan |
| Shift | Tahan guard sambil bergerak |
| C | Clinch saat berdekatan |
| Enter berulang | Bangkit saat jatuh |
| Spasi atau tombol ↑ Kepala / ↓ Badan | Ganti target untuk pukulan berikutnya |
| Esc | Pause dan lanjut |

Di HP, geser stik kiri untuk footwork. Gunakan Slip, Block, tombol pukulan, target dan Clinch. Saat jatuh ketuk GET UP! berulang. Ketuk sekali per pukulan. Tombol kiri bawah mendukung tahan block bersamaan dengan input lain. Suara aktif sesudah interaksi. Volume efek, sorakan, dan getaran layar ada di Settings.

### Footwork dan stance

- Arah otomatis mengikuti lawan. Saat pukulan mulai dilepas, arah terkunci sampai fase kontak berakhir. Geser menyamping untuk keluar dari jalur atau mundur untuk keluar dari jangkauan. Dekati lawan sambil menjaga guard untuk menyiapkan hook. Pukulan menghentikan langkah dengan cepat.
- Orthodox mendahulukan tangan dan kaki kiri. Southpaw mencerminkan pose dengan tangan dan kaki kanan di depan. Jab dan hook memakai tangan depan. Straight dan uppercut memakai tangan belakang. Stance tidak mengubah atribut. Pilih di awal karier, di gym atau di layar Quick Fight. NPC masing-masing memiliki stance tetap.
- Label Clinch menyala saat jarak cukup dekat. Gunakan ketika bebas dari animasi pukulan, dodge atau stun. Clinch membatalkan aksi kedua pihak, memulihkan 14 stamina untuk masing-masing petinju dan berakhir setelah 1,7 detik. Maksimum dua kali per petinju per ronde dengan jeda bersama 11 detik waktu aktif. Wasit memisahkan kedua petinju. Jam pertandingan berhenti selama clinch.
- Bila pemain jatuh, isi bar sebelum hitungan sepuluh. Tekan secara berirama setelah animasi jatuh dimulai. Sistem menerima paling banyak satu input setiap 140 ms mulai detik ke-0,45. Atribut stamina, sisa stamina, HP sebelum pukulan terakhir, riwayat jatuh dalam pertandingan dan ronde memengaruhi setiap ketukan. NPC menggunakan rumus yang sama. Ketika sudah tiga kali jatuh dalam satu ronde, wasit langsung menghentikan pertandingan.

### Cara membaca pertarungan

- Merah menunjukkan HP, toska menunjukkan stamina dan kuning menunjukkan kekuatan guard. Stamina pulih paling cepat ketika idle, sedikit ketika guard atau pemulihan pukulan. Guard tidak menguras stamina sendiri. pukulan yang diblok tetap mengurangi stamina. Lepas block untuk memulihkan integritas guard. Block mengurangi damage 84%. Guard yang hancur membuat petinju terbuka selama 0,86 detik. Gunakan serangan badan untuk menguras stamina dan guard lebih cepat. Kepala menerima damage HP tertinggi.
- Coba J → K → L. Ganti jenis pukulan saat pukulan sebelumnya masuk agar combo berlanjut hingga empat hit. Setiap sambungan memberi tambahan 7% damage dan memperpendek persiapan pukulan pemain. Pukulan yang diblok atau meleset memutus rantai. Setelah pukulan ringan masuk, transisi ke serangan lain atau dodge tersedia setelah 85 ms. Untuk pukulan berat, tunggu 140 ms.
- Bar di bawah tanda ! terisi mendekati benturan. Arah panah lawan menunjukkan sasaran. Dodge aktif segera hingga 385 ms. Biaya 3 stamina dikembalikan satu kali jika berhasil menghindari pukulan. dodge kosong tetap berbiaya. Dodge dalam 160 ms terakhir sebelum kontak memicu slow motion selama 180 ms dan bonus counter 1,75× selama 850 ms waktu simulasi. Dodge biasa memberi counter 1,45× selama 640 ms. Serangan lanjutan dapat dimulai tanpa menunggu akhir animasi dodge yang sukses.
- Satu input berikutnya disimpan hingga 350 ms untuk pukulan atau 400 ms untuk dodge. Stamina rendah menurunkan daya pukulan. Saat lawan mundur, prioritaskan straight dan jab. Counter memiliki bonus jangkauan 4 unit dan tetap bisa meleset.
- Di Settings pilih Santai untuk mempelajari isyarat, Normal untuk pertandingan standar atau Pro untuk lawan yang lebih cepat bereaksi. Pengaturan berlaku untuk kedua mode.

| Pukulan | Persiapan dasar | Biaya stamina | Damage dasar | Jangkauan relatif |
| --- | --- | --- | --- | --- |
| Jab | 105 ms | 6 | 5 | 1,125 |
| Straight | 165 ms | 10 | 9 | 1,18 |
| Hook | 255 ms | 15 | 14 | 1,04 |
| Uppercut | 325 ms | 22 | 19 | 1,00 |

Atribut petinju, stamina, sasaran, combo dan counter memengaruhi hasil aktual.

- Tiga ronde masing-masing 60 detik, jeda 4 detik dengan pemulihan 12 HP dan 38 stamina. Jam berhenti selama hitungan wasit. Satu hitungan berlangsung 0,6 detik. Setelah bangkit, HP dan stamina hanya pulih sebagian. Tiga kali jatuh dalam satu ronde menghasilkan TKO, gagal bangkit sampai hitungan sepuluh menghasilkan KO.
- Juri menggunakan satu kartu skor arcade. Damage dan pukulan bersih menentukan keunggulan ronde. Yang kalah ronde kehilangan satu angka dari sepuluh dan tiap jatuh mengurangi satu angka lagi. Skor akhir bisa seri. Hanya ronde selesai yang tercatat.
- Career Mode dimulai di rank 7. Pilih alat gym atau tombol di bawahnya. Latihan menaikkan atribut 4, 2, atau 1 poin hingga 95. Setiap sesi menghabiskan 25 energi dan 3 jam. Istirahat memulai hari berikutnya. Energi gym terpisah dari stamina ring. Kalah tetap menghasilkan uang dan XP. Keduanya berfungsi sebagai catatan hadiah. Kalahkan lawan tertinggi yang terbuka untuk naik peringkat. Sabuk terlihat di profil setelah mengalahkan Dante King.
- Quick Fight membuka semua petinju tanpa mengubah save. Karier tersimpan otomatis di localStorage dengan kunci legacy.career, versi 1. Satu slot per origin. Posisi di tengah laga tidak disimpan. Keluar sebelum hasil membatalkan pertandingan. Reset melalui Settings memerlukan konfirmasi.

## Pengembangan dan deployment

Gunakan Node.js 24 dengan npm. Instalasi pertama membutuhkan akses registri npm.

```sh
npm ci
npm run dev
npm test
npm run build
npm run preview
```

Untuk Vercel, impor folder berisi package.json dan vercel.json sebagai root proyek Vite. Gunakan Node 24, perintah build npm run build dan direktori keluaran dist. Sajikan di root domain. Setelah deploy, cek manifest, instalasi service worker dan reload offline. Build menghasilkan daftar precache baru. Service worker hanya aktif di produksi. Gunakan port pengembangan berbeda untuk menghindari cache lama.

## Struktur

- src/footwork.ts mengatur perpindahan posisi, collision dan batas ring. src/ringside.ts menggambar arena dan sprite artikulasi 2D per frame dengan koordinat sendi, pengurutan lengan, arah hadap dan perspektif.
- src/engine.ts memuat simulasi fixed step 120 Hz, AI, timing, penilaian dan hitungan.
- src/career.ts memuat roster, save, hadiah dan latihan.
- src/main.ts mengatur Phaser Canvas, sprite, kamera, HUD, menu dan input. src/style.css mengatur tampilan dan skala.
- src/audio.ts menggunakan Web Audio lokal untuk pukulan, dodge, menu, bel dan kemenangan. public/crowd.wav adalah sorakan sintetis lokal.
- public/people.png untuk menu dan potret memuat 16 baris × 18 frame, masing-masing 144 × 180. Setiap karakter memiliki dua baris atau 36 frame. Urutan karakter mengikuti V0.1. public/env.png memuat 4 frame 480 × 270 untuk ring dan gym.
- tools/art.js dan tools/bake.py menggambar ulang atlas dari koordinat pixel. Jalankan dari root dengan Python, Playwright dan Chromium terinstal. tools/crowd.py membuat ulang sorakan. Aset sudah siap pakai. Lisensi dependensi runtime ada di licenses.
- tests/engine.mjs berisi pengujian mesin. Untuk uji browser opsional jalankan node play.mjs, lalu di terminal lain instal Playwright Python dan Chromium dengan python -m pip install playwright dan python -m playwright install chromium. Jalankan python tests/browser.py. Variabel CHROME dapat menunjuk browser lokal. Tes memakai konteks terisolasi, memainkan laga dengan input otomatis, dan hasil dapat berbeda sesuai keputusan AI.


## Verifikasi Fluid Boxing

- Jalankan `node tests/balance.mjs` untuk simulasi 216 pertandingan dengan seed tetap. Keluaran tiap lawan berisi kemenangan bot pemain dari 12 laga, total pukulan lawan yang masuk dan rata-rata waktu dalam detik. Ini uji pola input sintetis. Umpan balik pemain tetap diperlukan untuk menyempurnakan keseimbangan.
- Dengan launcher aktif, jalankan `python tests/upgrade.py` untuk menguji contoh save V0.1, tingkat Pro, pergantian target, keyboard dan layar sentuh. Pengukuran requestAnimationFrame mengukur frekuensi callback browser, bukan jaminan performa pada perangkat fisik.


- Jalankan `node --test tests/engine.mjs tests/fluid.mjs` untuk 20 tes mekanika. `npm test` juga menjalankan berkas simulasi keseimbangan.
- Dengan launcher aktif gunakan `python tests/ring.py` untuk duel Quick Fight, pemilihan stance, joystick dan block bersamaan, dodge, clinch, jatuh dan bangkit lewat keyboard serta sentuhan. Uji ini memakai input browser, sehingga waktu duel dapat berubah. Gunakan `python tests/browser.py` untuk karier dan offline. Pengujian sentuh menggunakan emulasi Chromium.
