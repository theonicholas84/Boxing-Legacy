# V0.7 playtest

Verified on the cloud computer:
- `npm test`: 69 passed, 0 failures.
- `npm run build`: success. Vite warns of bundle size >500 kB; runtime package remains small, performance on physical device is unmeasured.
- `node tools/verify-sweet-science.mjs`: day 7281, pro W-L-D 74-8-5, 18 save/reload checks, financial ledger reconciles, with weekly training, team and brand enabled.
- `node tools/verify-world.mjs`: world simulation completed.
- `tests/sweet-science-ui.py`: Chromium landscape 844×390, weekly plan, contract review/reject/sign, fight card, team, lifestyle, nickname, Quick Fight, multitouch 740×360 and offline reload passed; no JS page errors.
- Adapted V6 `tests/beyond.py`: sponsor, promoter, dialogue, weigh-in outcomes and V0.5 migration passed.
- Screenshots in docs/.
- Not tested on a physical phone or deployed to Vercel. Visual reference inspected, not converted to complete multi-direction sprite atlas. A full animated fight playtest across every stance/body/weight/attack is still unverified.

# Hasil uji BOXING LEGACY V0.6 — Beyond the Ring

Pengujian 31 Desember 2026 menggunakan Node.js 24.24.0, TypeScript 5.8.3, Phaser 3.90.0, Vite 6.4.6 serta Playwright dengan Chromium headless di Linux. Browser mengikuti alur game dan mengirim input keyboard atau sentuh. Pengujian perangkat kecil menggunakan emulasi viewport dan multi-touch. Belum ada pengukuran di HP fisik, iOS Safari atau deployment produksi Vercel.

## Build dan regresi

- Proyek V0.5 sebelum perubahan menghasilkan 43 tes lulus. Pada V0.6 semua 43 tes regresi dan 17 tes baru lulus. Tidak ada tes yang dilewati, dibatalkan atau ditandai TODO.
- Perubahan ekspektasi lama mencakup nomor format save 4 dan pemeriksaan bantuan biaya hidup setelah melewati tagihan bulanan pertama. Skrip UI yang masuk laga karier sekarang melewati langkah timbang.
- Instalasi terpisah dengan lockfile di direktori bersih berhasil. Build menjalankan TypeScript, bundling Vite dan pembuatan cache PWA. Bundle JS produksi termasuk Phaser sekitar 1,63 MB atau 402 kB gzip. Peringatan Vite tentang ukuran chunk di atas 500 kB tetap muncul. Build selesai tanpa error.
- Pengujian juri menggunakan selisih statistik, ronde dengan keunggulan pertahanan melawan tekanan, pukulan, kontrol ring dan knockdown. Pengujian keputusan meliputi unanimous, split, majority serta dua jenis seri. Uji 12 ronde menggerakkan timer ke ujung setiap ronde, memeriksa reset Extended 120 detik, 12 baris terpisah dan tiga total 120–108. Uji ini mempercepat timer. KO dan TKO dicoba terpisah untuk memeriksa statistik ronde terhenti.
- Uji tambahan mencakup 240 periode tagihan, pembayaran awal dan bulanan, bantuan klub, perhitungan ulang hari yang sama, batas saldo, pendaftaran fasilitas, anggaran empat merek dan lima promotor, target promosi, bonus menang, evaluasi sukses atau gagal, rekrutmen, pilihan dialog, loyalitas, relasi, batas fans dan input ganda.
- Dua program camp dengan kondisi awal sama menghasilkan beban dan bobot berbeda tanpa mengubah atribut dasar. Cakupan lain meliputi timbang ulang, pelepasan sabuk, penalti purse, pembatalan, larangan settlement kedua, efektivitas jab, ketahanan pukulan, biaya sesi dan batas gabungan 680.
- Fixture V0.5 menyimpan petinju dengan saldo $3.282 pada H275 dan kontrak tiga ronde untuk H329. Versi 4 mempertahankan rekor, saldo, manajemen, riwayat gelar dan syarat kontrak, lalu bisa menyelesaikan laga. Tes lama juga membaca fixture V0.4 dan format awal.

## Simulasi 20 musim

Setiap baris memajukan 7.280 hari tanpa laga pemain. Skrip memeriksa jumlah kemenangan dan kekalahan NPC, arsip masa juara yang masih aktif serta kesetaraan data setelah save/load. Lowong adalah jumlah sabuk tanpa juara pada hari terakhir. Riwayatnya tetap tersimpan dan perebutan berikutnya mengikuti kalender.

| Seed | Laga pro | Laga amatir | Masa juara | Pensiunan | Debut pro | Hall of Fame | Lowong |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 7271 | 10.089 | 520 | 661 | 309 | 209 | 93 | 0 |
| 99 | 9.985 | 520 | 659 | 309 | 209 | 89 | 0 |
| 51 | 10.095 | 520 | 683 | 309 | 209 | 87 | 3 |
| 248 | 9.971 | 520 | 696 | 309 | 209 | 87 | 0 |
| 600 | 9.946 | 520 | 659 | 309 | 209 | 79 | 0 |

Pada seed 7271, panjang JSON setelah simulasi 399.508 karakter menurut JavaScript. Buku kas pemain dengan fasilitas gratis mencatat 240 tagihan bulanan sebesar $90. Total $21.600 diimbangi saldo awal dan bantuan klub. Buku kas setiap mitra memenuhi saldo awal + pemasukan − pengeluaran = saldo akhir. NPC aktif tidak bersaldo negatif dan tidak melampaui batas spesialisasi.

Skenario terpisah menjalankan tiga seed pada masing-masing dari sembilan divisi. Semua laga pemain ditetapkan menang untuk menguji akses, jeda dan persyaratan perebutan gelar. Angka ini menggambarkan jalur sempurna dalam simulasi.

| Ukuran dari 27 perjalanan | Minimum | Median | Maksimum |
| --- | ---: | ---: | ---: |
| Hari pertama laga gelar dunia | 434 | 490 | 743 |
| Hari berlalu sampai undisputed | 707 | 1.036 | 1.365 |
| Kemenangan pro | 11 | 15 | 19 |

Perpindahan petinju 72 kg dari Middleweight ke Super Middleweight mengubah Strength/Speed efektif dari 45/45 ke 49/41. Saat pindah ke Super Welterweight hasilnya 41/48. Setelah kembali dan selesai adaptasi, hasilnya 45/45.

## Karier aktif selama 20 musim

Skrip verify-lifetime menjalankan satu karier dari usia 19 hingga 39 tahun, seed 1551. Hasil laga diprogram agar mencakup kemenangan, kekalahan dan seri. Lawan, komitmen, pendapatan, sponsor, jadwal dan perubahan kondisi dihitung oleh modul karier. Skrip mengaudit saldo setiap iterasi, mengecek transaksi berurutan dan membaca ulang save 18 kali.

| Ukuran | Hasil |
| --- | ---: |
| Hari akhir | 7.281 |
| Rekor amatir | 2–0–0 |
| Rekor pro | 74–8–5, 25 KO |
| Kontrak sponsor dan promotor | 36 dan 9 |
| Dialog dan sesi spesialisasi | 88 dan 74 |
| Penggemar akhir | 299.161 |
| Kas awal | $200 |
| Pemasukan | $777.256 |
| Pengeluaran | $186.977 |
| Saldo akhir | $590.479 |

## Combat dan browser

Simulasi input tetap pada 216 pertandingan memakai enam lawan, tiga tingkat kesulitan dan 12 pengulangan per lawan. Semua laga selesai. Strategi skrip menang 72/72 pada Santai, 60/72 pada Normal dan 25/72 pada Pro. Hasil ini berlaku untuk strategi skrip tersebut. Tingkat kemenangan pemain manusia belum diukur.

| Skrip | Alur yang diverifikasi |
| --- | --- |
| tests/play.py | Career baru lewat UI, latihan, kerja, penawaran, reload tanpa jaringan, Quick Fight, duel amatir, pause, scorecard, replay dan perbandingan save sebelum dan sesudah. Viewport 960×540 dan 740×360. |
| tests/ring.py | 844×390. Perubahan stance, bergerak sambil guard dengan dua sentuhan, slip, pukulan, clinch, pemisahan dan GET UP!. |
| tests/beyond.py | 844×390. Extended, specialty, fans, promotor, relasi, respons dialog, tawaran sponsor, promosi, program camp, tiga hasil gagal timbang dan pembacaan ulang save V0.5. Kondisi ekstrem disediakan lewat fixture. |
| tests/world.py | Identitas karakter, turnamen, inbox, arsip 20 musim, kontrak, ranking, pensiun dan migrasi. |
| tests/season.py | 1280×720. Fixture dibentuk melalui fungsi karier sampai tersedia laga unifikasi empat sabuk. Pertarungan berjalan melalui input keyboard otomatis di arena. Skrip memeriksa seremoni, kontrak selesai, autosave dan pelepasan sabuk saat pindah divisi. |
| tests/upgrade.py | Save format awal, mode Pro, toggle serangan badan, input keyboard, sentuhan dan pause. Sampel sekitar 59 callback requestAnimationFrame per detik. Angka ini tidak mengukur FPS GPU pada perangkat pengguna. |
| tests/offline.py | Precache 12 URL, Service Worker, reload dan laga offline, larangan pindah saat cedera serta keberhasilan setelah pulih. |

Dua pengulangan duel unifikasi di browser menghasilkan TKO ronde 2 dan KO ronde 3. Durasi kontrak kedua laga adalah 12 ronde. Uji Quick Fight dan amatir menghasilkan rekaman yang dapat dilewati dan pemeriksaan kesamaan save sebelum dan sesudah replay lulus.

Dalam iterasi pertama UI, save lama baru ditulis saat melakukan aksi kedua di hub. Continue Career kini memigrasikan dan menyimpan ketika masuk. Dalam satu pengulangan replay, waktu frame pertama mendahului titik mulai dan pemilihan frame gagal. Pemutaran sekarang menggunakan waktu presentasi awal browser. Tes khusus memeriksa rekaman pendek, rotasi buffer, penghentian dan reset. Uji ulang browser memeriksa bahwa replay tidak menambah XP, saldo atau rekor lagi.

## Reproduksi

Jalankan dari root proyek dengan Node.js 24. Gunakan satu terminal untuk server setelah build.

```sh
npm ci
npm test
node tools/verify-world.mjs
node tools/path.mjs
node tools/verify-lifetime.mjs
npm run build
node play.mjs
```

Untuk pengujian browser gunakan terminal terpisah. Python dan Playwright bersifat opsional untuk pengembang. Pengguna game hanya memerlukan build statis.

```sh
python -m pip install playwright
python -m playwright install chromium
python tests/play.py
python tests/ring.py
python tests/beyond.py
python tests/world.py
python tests/season.py
python tests/upgrade.py
python tests/offline.py
```

Alamat bawaan http://127.0.0.1:4182 dapat diganti melalui variabel URL. Variabel CHROME dapat diarahkan ke executable Chromium yang tersedia. Gunakan CAPTURE=1 pada Linux untuk menyimpan cuplikan lokal sementara di /tmp. Input bot berjalan dalam waktu nyata, sehingga banyaknya pukulan, waktu KO dan hasil pertandingan dapat berubah antareksekusi.
