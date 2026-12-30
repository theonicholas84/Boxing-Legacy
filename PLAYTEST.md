# PLAYTEST • BOXING LEGACY V0.4

30 Desember 2026 · Node 24.24.0 · npm 11.21.3 · Vite 6.4.6 · Chromium headless dengan Playwright Python.

## Ringkasan

Instalasi bersih lewat `npm ci`, pemeriksaan TypeScript, produksi Vite dan generasi service worker selesai. `npm test` mencatat 31 lulus, 0 gagal. Angka ini mencakup 30 tes mekanika dan karier serta satu berkas simulasi keseimbangan. Build di `dist` berasal dari salinan proyek yang dipasang ulang dengan lockfile. Vite memberi peringatan ukuran satu bundel utama yang mencakup Phaser, sekitar 1,55 MB atau 370 kB gzip. Pengujian menggunakan server lokal. Proyek belum dipublikasikan ke Vercel.

## Duel lewat browser

Pengujian menjalankan game dengan waktu berjalan dan input browser otomatis. Tidak ada pemanggilan fungsi internal untuk memberi damage, mengubah timer atau memaksa hasil dalam duel browser. Demi menguji bagian akhir karier, skrip season membuat situasi prakondisi melalui fungsi kalender dan penyelesaian laga, kemudian memasukkan save sebelum membuka permainan.

| Skenario | Hasil sampel |
| --- | --- |
| Quick Fight Heavyweight, Crown Stadium, Santai, 1 ronde | Enzo Vidal mengalahkan Tyson Moss lewat TKO. 19 dari 24 pukulan pemain masuk. Objek save karier sebelum dan sesudah laga sama, termasuk kontrak yang belum selesai. |
| Piala Kota, Super Welterweight | Theo mengalahkan Pavel Malik lewat TKO. 5 perfect dodge, 9 counter, 1 kali jatuh. Rekor amatir bertambah dan rekor pro tetap 0-0-0. |
| Unifikasi dari save uji dengan tiga sabuk | Theo Eldrik mengalahkan Ivan Hart lewat TKO, memperoleh 55 XP dan $6.570 termasuk bonus serta sponsor. Hub menunjukkan Undisputed. Pindah ke Super Lightweight mengosongkan kepemilikan pemain di Lightweight. |
| Kontrol | Keyboard, joystick bersamaan dengan guard, slip, perubahan sasaran, pause, clinch, pemisahan wasit, GET UP! menggunakan Enter dan sentuhan bergantian, skip, serta kembali ke menu berjalan. |
| Migrasi | Save contoh format 1 berisi tiga kemenangan dibaca sebagai karier pro. Empat atribut lama, rekor, XP, energi, uang dan kostum bertahan. Kontrak masih aktif setelah keluar dari pertandingan lewat pause. |
| PWA | Menunggu service worker siap, mematikan jaringan konteks browser, memuat ulang, membuka karier, menyelesaikan Quick Fight dan melanjutkan ke laga amatir berhasil. |

![Seremoni laga unifikasi dari browser](docs/ceremony.png)

Desktop diuji pada 1280×720. Konteks sentuh Chromium memakai 960×540, 844×390 dan 740×360. Satu sampel singkat ketika memainkan laga tingkat Pro di 844×390 mencatat sekitar 59,2 callback requestAnimationFrame per detik. Pengukuran ini tidak menjamin FPS di HP fisik. Pengujian belum mencakup perangkat Android atau iPhone fisik, Safari, proses instalasi PWA dari toko aplikasi, penilaian audio oleh pendengar, atau uji oleh pemain manusia.

## Simulasi dan evaluasi

- Mekanika yang diuji mencakup timing satu benturan, jarak dan arah pukulan, guard break, stamina, dodge dan pengembalian biaya tepat sekali, hit-stop, input buffer, serangan badan, combo, stance, tabrakan, clinch, bangkit, KO, TKO, keputusan juri, pergantian ronde dan pertandingan 12 ronde.
- Pada pengujian awal terdapat sudut vertikal ketika jarak minimum antartubuh menghalangi clinch. Tombol dan mesin kini memeriksa ambang dinamis yang sama. Uji 32 arah lulus.
- Uji kalender mencakup dua kemenangan amatir, lisensi, kontrak, penghasilan, biaya, subsidi, regional, empat sabuk pada masing-masing dari sembilan kelas, mandatory, seri, kalah, batas waktu, pensiun, perpindahan kelas, koleksi dan pemuatan ulang. Tes jalur karier memakai hasil laga terkontrol agar semua cabang dapat diperiksa.
- Simulasi beberapa musim membandingkan dunia asli dan hasil reload dari seed sama. Pemeriksaan meliputi keunikan 198 ID pro, 36 posisi gelar, 15 peringkat unik per daftar, pemilik yang valid, pengecualian juara dari daftar organisasinya dan saldo transaksi.
- Uji AI memeriksa bahwa pola baru dicatat setelah serangan terlihat. AI membaca keadaan duel, tanpa akses ke antrean perintah pemain.

### Balancing sintetis

`tests/balance.mjs` menjalankan 216 laga tiga ronde dengan seed 35791. Bot pemain memakai atribut dasar 45, mendekat, menyerang dengan straight atau hook, merespons sebagian persiapan pukulan dengan slip dan mencoba bangkit. Setiap kolom menunjukkan kemenangan bot pemain dari 12 laga melawan NPC tersebut.

| AI | Raka | Jiro | Bruno | Luca | Ari | Dante | Total |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Santai | 12 | 12 | 12 | 12 | 12 | 12 | 72/72 |
| Normal | 12 | 12 | 12 | 8 | 12 | 6 | 62/72 |
| Pro | 12 | 4 | 8 | 2 | 4 | 0 | 30/72 |

Pola bot ini efektif di Santai dan Normal. Pada Pro, Luca yang menjaga jarak dan Dante yang menunggu celah lebih sering menghukumnya. Hasil ini khusus untuk strategi bot tersebut. Sampel pemain manusia masih diperlukan untuk mengukur kesulitan dan kenyamanan yang dirasakan. Hasil browser dapat berbeda karena keputusan AI di game berjalan memakai variasi acak.

## Menjalankan ulang

Dari root proyek dengan Node.js 24, jalankan perintah berikut satu per satu.

```sh
npm ci
npm test
npm run build
node play.mjs
```

Biarkan server aktif. Buka terminal kedua di folder yang sama. Pengujian opsional ini membutuhkan Python 3 dan Playwright.

```sh
python -m pip install playwright
python -m playwright install chromium
python tests/upgrade.py
python tests/ring.py
python tests/play.py
python tests/season.py
```

Setiap skrip memakai konteks browser baru. Variabel CHROME dapat diisi path executable Chromium. URL dapat dipakai untuk mengganti alamat launcher. Tes full match membutuhkan waktu nyata. Untuk merekam screenshot di lingkungan Linux, gunakan CAPTURE=1. Berkas pengujian disimpan di bawah /tmp.
