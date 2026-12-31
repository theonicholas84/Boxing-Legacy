# Hasil uji V0.5 — Living Boxing World

31 Desember 2026 · Node.js 24.24.0, npm 11.21.3, Vite 6.4.6, Chromium headless dan Playwright. Pengujian memakai source dan build produksi lokal. Pengujian sentuh memakai emulasi Chromium. Belum ada pengukuran perangkat Android atau iOS fisik, Safari, instalasi dari toko aplikasi atau deployment akun Vercel.

## Build dan regresi

- Instalasi dengan `npm ci` di folder terpisah berhasil. `npm run build` menyelesaikan TypeScript, Vite dan pembuatan service worker. Berkas JS utama 1.598,78 kB atau 388,56 kB gzip. Vite memperingatkan ukuran chunk di atas 500 kB karena engine dan game berada di bundle utama.
- `npm test` melaporkan **43 lulus, 0 gagal dan 0 dilewati**. Satu entri adalah rangkaian balance yang menjalankan 216 duel. Tes lain mencakup timing, arah, stamina, AI, clinch, scoring, KO/TKO, transaksi, promotor, perpindahan kelas, bracket, reputasi, downtime, ranking dan migrasi.
- Untuk masing-masing stance, pengujian kaki menelusuri 1.200 langkah simulasi pada 120 Hz. Saat satu kaki berayun, koordinat kaki tumpu harus identik dengan langkah sebelumnya. Jarak pusat kaki minimal 14,99 satuan. Serangan langsung mengubah status saat input diterima. Ini menguji simulasi dan tidak mengukur latensi perangkat dari tombol ke piksel.
- Bot dengan atribut dasar 45 melawan enam petinju referensi orisinal sebanyak 12 kali per tingkat AI dan lawan. Bot memenangkan 72 dari 72 laga Santai, 64 dari 72 Normal dan 35 dari 72 Pro. Ini satu strategi bot dengan seed tetap. Angka ini belum menggambarkan tingkat kemenangan pemain manusia.

## Uji dunia dan karier

`tests/living.mjs` memajukan kalender 10 musim, menyimpan, memuat ulang dan memajukan kedua salinan hingga musim ke-20 selesai. Seluruh data akhirnya sama. Pada H7281 untuk seed 7271, JSON berukuran 372.518 byte. Kesetaraan hasil menang/kalah, jumlah laga, ID unik lintas generasi, saldo, 36 rantai pemegang sabuk dan 15 penantang unik per ranking diperiksa. Masa jabatan tidak tumpang tindih. Sabuk kosong boleh tidak memiliki pemegang aktif.

`node tools/verify-world.mjs` memeriksa lima dunia terpisah selama 7.280 hari per dunia. Angka duel hanya mencakup hasil setelah kalender dimulai. Masa juara mencakup 36 pemegang awal. Pensiun mencakup atlet amatir dan pro. Debut adalah pengganti dari roster pro.

| Seed | Duel pro | Duel amatir | Masa juara | Pensiun | Debut | Hall of Fame | Lowong saat akhir |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 7271 | 10.055 | 520 | 670 | 309 | 209 | 91 | 5 |
| 99 | 10.050 | 520 | 665 | 309 | 209 | 87 | 0 |
| 51 | 9.997 | 520 | 669 | 309 | 209 | 81 | 3 |
| 248 | 10.086 | 520 | 704 | 309 | 209 | 99 | 0 |
| 600 | 10.020 | 520 | 660 | 309 | 209 | 78 | 2 |

Kecepatan regenerasi serupa karena umur awal, minggu ulang tahun dan batas pensiun berasal dari data roster. Jadwal, hasil dan pemegang gelar dipengaruhi seed. Salah satu kasus uji menemukan juara baru yang pensiun dua minggu setelah menang. Pengecekan sekarang menelusuri arsip juara pertama dan pengisian ulang setelah pensiun tersebut.

### Jalur empat sabuk

Tiga seed untuk sembilan kelas menghasilkan 27 perjalanan. Skrip menetapkan semua laga pemain sebagai kemenangan angka untuk mengisolasi pengaruh jadwal dan kelayakan. Duel antar-NPC tetap disimulasikan. Semua jalur mencapai undisputed.

| Indikator | Tercepat | Median | Terlama |
| --- | ---: | ---: | ---: |
| Hari gelar dunia pertama | 434 | 435 | 602 |
| Hari gelar keempat | 707 | 1.092 | 1.421 |
| Jumlah kemenangan pro | 11 | 16 | 20 |

Contoh Lightweight seed 7271 di `node tools/path.mjs` menghasilkan regional H265, gelar dunia H434 dan unifikasi pada H707, H980, H1253. Angka tersebut memakai tanggal pertandingan di kalender. Penantang yang kalah keluar dari lima besar dan perlu dua kemenangan serta ranking yang memenuhi syarat. Tes juga mencakup jadwal wajib bergilir, pencopotan sabuk, juara beberapa kelas, hasil seri, penantang juara unified, rotasi setelah kekalahan dan komisi saat kontrak berakhir.

### Berat dan adaptasi

Petinju atletis dengan berat alami 72 kg dan semua atribut dasar 45 berpindah dari Middleweight ke Super Middleweight, turun ke Super Welterweight lalu kembali ke Middleweight. Di setiap kelas kalender maju 100 hari setelah persiapan agar pemulihan dan adaptasi selesai.

| Berat laga | Strength | Speed | Stamina | Defense | Technique | Recovery |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 72 kg awal | 45 | 45 | 45 | 45 | 45 | 45 |
| 76 kg | 49 | 41 | 44 | 45 | 45 | 44 |
| 69 kg | 41 | 48 | 44 | 44 | 45 | 44 |
| 72 kg kembali | 45 | 45 | 45 | 45 | 45 | 45 |

Tes mengulang perpindahan bolak-balik, memastikan atribut dasar tetap dan posisi ranking tidak terbawa. Latihan fisik mempercepat adaptasi. Pada usia 39 tahun kecepatan menurun dan Technique tetap dapat dilatih.

### Amatir, keuangan dan save

- Ketujuh bagan diselesaikan melalui API internal dengan 20 kemenangan amatir, tujuh emas, nol kemenangan pro dan tanpa purse amatir. Skenario kalah di semifinal dan final menguji perunggu dan perak. Tes kualifikasi memeriksa tim nasional, jadwal Olimpiade dan seleksi negara.
- Bonus penandatanganan masuk sebelum biaya pelatih sehingga pemain tanpa saldo bisa debut. Komisi, bonus, sponsor, biaya, subsidi gym, saldo berjalan dan saldo kumulatif diperiksa. Tes mencakup tantangan yang diterima, penolakan yang dikecualikan, dua surat layak yang kedaluwarsa, serta jeda pemulihan dan penalti idle.
- Fixture format 2 berasal dari source V0.4 dengan juara Southpaw empat sabuk dan kontrak aktif. Migrasi mempertahankan rekor, sabuk, kontrak dan saldo. Setelah laga dan pensiun, karakter masuk Hall of Fame serta dapat dimuat ulang. Pemeriksaan tambahan dengan source V0.4 mencakup karier baru, semifinal terjadwal, kemenangan semifinal dan final terjadwal. Keempatnya mencapai lisensi dengan rekor amatir 2-0-0 dan pro 0-0-0.

## Playtest browser

Pertandingan berjalan real-time dengan input keyboard dan sentuh otomatis. Skenario panjang seperti unifikasi memakai save yang disiapkan melalui fungsi karier sebelum pertandingan. Hasil duel di browser ditentukan oleh combat engine.

- `tests/play.py` membuat karier, melatih atribut, menandatangani laga, memuat ulang secara offline, lalu memainkan Quick Fight. Enzo Vidal mengalahkan Tyson Moss lewat TKO ronde pertama dengan 19 dari 20 pukulan masuk. Seluruh data karier sebelum dan sesudah Quick Fight identik. Laga amatir berikutnya berakhir TKO dua knockdown, dengan tambahan 55 XP tanpa purse.
- `tests/ring.py` menguji penyimpanan stance, joystick dan block bersamaan, dodge, footwork, clinch, cooldown dan GET UP! memakai kombinasi Enter dan ketukan layar. Salah satu uji berhasil bangkit dengan 13 input.
- `tests/season.py` menguji lisensi, pemilihan pelatih, kontrak empat sabuk, reload, duel, autosave dan perpindahan kelas. Pada satu laga, Theo Eldrik menang TKO atas Rio Adi di ronde pertama, dengan dua perfect dodge dan dua kali jatuh. Cedera mengunci pindah kelas sampai pulih. Uji ulang unifikasi menghasilkan TKO ronde pertama dengan lima perfect dodge, tambahan $9.764 dan 55 XP, lalu perpindahan kelas berhasil.
- `tests/world.py` memeriksa panel karier pada 844 × 390, negara Jepang dan usia awal 22, bagan, kalender, arsip 20 tahun, promotor, negosiasi, transfer, migrasi V0.4 dan pensiun. Jumlah berita per halaman diturunkan menjadi empat setelah pengukuran menemukan panel terlalu tinggi empat piksel.
- `tests/upgrade.py` memeriksa migrasi format 1, opsi AI Pro, pergantian target, pause dan kontrak saat kembali ke hub. Sampel callback requestAnimationFrame mencapai 59,7 per detik dalam satu pengujian. FPS aktual bergantung pada perangkat.
- `tests/offline.py` membandingkan 12 berkas dari launcher dengan isi dist, memuat ulang halaman secara offline dan memainkan Quick Fight. Pada data uji kemenangan dengan dua knockdown yang dialami pemain, perpindahan dikunci pada H42 sampai H111. Setelah lompatan 91 hari dan persiapan 34 hari, kelas berubah pada H167.
- Ukuran viewport yang dipakai mencakup 1280 × 720, 960 × 540, 844 × 390 dan 740 × 360. Skenario duel dapat menghasilkan lawan, durasi, jumlah input atau hasil berbeda saat diulang.

## Mengulang uji

Dari root proyek dengan Node 24, jalankan perintah berikut.

```sh
npm ci
npm run build
npm test
node tools/path.mjs
node tools/verify-world.mjs
node play.mjs
```

Biarkan launcher aktif. Jalankan uji browser di terminal kedua dari direktori proyek. Python dan Playwright hanya diperlukan untuk uji ini dan regenerasi aset tertentu.

```sh
python -m pip install playwright
python -m playwright install chromium
python tests/play.py
python tests/ring.py
python tests/season.py
python tests/world.py
python tests/upgrade.py
python tests/offline.py
```

Setel variabel CHROME jika ingin memakai executable Chromium sendiri. URL default adalah http://127.0.0.1:4182. Opsi CAPTURE=1 menulis tangkapan uji ke /tmp pada Linux. Jalankan satu per satu agar proses lain tidak mengganggu waktu input.
