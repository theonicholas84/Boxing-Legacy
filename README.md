# BOXING LEGACY V0.4 — ROAD TO GLORY

Game tinju arcade 2D berbahasa Indonesia. Mulai dari semifinal Piala Kota, ambil lisensi profesional, lalu kejar empat sabuk di kelas yang sama. Kalau ingin langsung bertanding, pilih **Quick Fight**. Mode itu memakai roster dan pengaturan pertandingan sendiri.

Versi ini melanjutkan source V0.3 Fluid Boxing. Engine tetap Phaser 3 dengan TypeScript, Vite, Canvas 2D dan PWA. Seluruh petinju fiktif. WBA, WBC, IBF dan WBO digunakan sebagai nama referensi. Desain sabuk, kalender, ketentuan gelar, nominal uang dan ranking merupakan aturan permainan orisinal. Proyek pribadi ini tidak berafiliasi dengan organisasi tersebut.

![Pertandingan Quick Fight di Crown Stadium](docs/fight.png)

## Langsung main

1. Ekstrak seluruh ZIP. Gunakan Node.js 24.
2. Di Windows, klik dua kali **MAIN-WINDOWS.cmd**. Di macOS atau Linux, buka terminal pada folder yang memuat file ini dan jalankan `node play.mjs`.
3. Buka **http://127.0.0.1:4182** dan biarkan terminal aktif selama bermain. Tekan Ctrl+C untuk menghentikan server. Alternatif dengan Python 3 adalah `python -m http.server 4182 --bind 127.0.0.1 -d dist`.
4. Pastikan tulisan di menu utama sudah **V0.4 • Road to Glory**. Launcher memakai build di `dist/` dan dapat berjalan tanpa internet atau instalasi paket npm. Hindari membuka HTML lewat file manager secara langsung.

Untuk HP, buka situs hasil deployment HTTPS dalam landscape. Setelah kunjungan pertama, biarkan aset dimuat, pilih instal atau tambahkan ke layar utama jika tersedia, kemudian coba muat ulang dengan mode pesawat. Launcher lokal hanya mendengarkan di perangkat yang menjalankannya.

## Bawa save lama

Gunakan browser, profil, protokol, nama host dan port yang sama. `localhost` dan `127.0.0.1` merupakan dua penyimpanan berbeda. Untuk pembaruan di Vercel gunakan domain produksi yang sama. Tutup tab lama, muat secara online dan refresh sesudah service worker baru aktif. Pilih **Continue Career**. Hindari menghapus data situs.

- Satu slot autosave lokal memakai `legacy.career`. Format 1 dengan empat atribut dimigrasikan ke format 2 saat dimuat dan disimpan pada interaksi karier berikutnya. Pengaturan tersimpan terpisah di `bl.options`.
- Nama, kostum, rekor, hari, XP, uang, energi dan empat atribut sebelumnya dibawa. Stance lama dipertahankan dengan Orthodox sebagai nilai awal jika kosong. Technique dan Recovery mulai dari 45.
- Save dengan pertandingan atau level lama ditempatkan di jalur pro Lightweight. Level 5 ke atas memperoleh regional dan juara level 6 masuk sebagai juara WBA. Dunia NPC, pelatih, transaksi dan rekor amatir dimulai dari data baru karena belum ada dalam format lama.
- Autosave berlangsung di hub dan saat hasil laga karier diputuskan. Keluar di tengah pertandingan mempertahankan kontrak di hari laga. Pertarungan yang belum selesai diulang dari awal. Hindari dua tab karier aktif sekaligus.
- **Settings → Reset career** dan penggantian karier meminta konfirmasi. Penyimpanan lokal tidak tersinkron antargawai.

## Kendali

| Desktop | Layar sentuh | Aksi |
| --- | --- | --- |
| WASD atau panah | Stik kiri | Bergerak bebas dan memutar posisi |
| Q / E | Slip kiri / kanan | Menghindar |
| Tahan Shift | Tahan Block | Guard sambil melangkah |
| J / K | Jab / Straight | Pukulan lurus depan / belakang |
| L / I | Hook / Uppercut | Pukulan berat |
| Spasi | Kepala / Badan | Ganti target |
| C | Clinch | Mengikat dari dekat saat tombol menyala |
| Enter berulang | GET UP! | Bangkit sebelum hitungan 10 |
| Esc | II | Pause atau lanjut |
| Enter | Skip | Lewati pembuka atau seremoni |

**Mulai dengan jab lalu straight.** Hindari serangan saat indikator pukulan lawan mulai penuh, kemudian balas. Serangan bergantian dapat dirangkai menjadi combo empat hit. Hook dan uppercut lebih efektif di dalam jangkauan pendek. Sasaran badan lebih menguras stamina. Guard menahan sebagian besar kerusakan tetapi bisa pecah.

- Bar merah menunjukkan HP, biru stamina, dan kuning ketahanan guard. Dodge memakai 3 stamina dan mengembalikannya satu kali saat berhasil. Perfect dodge memberi slow motion dan kesempatan counter.
- Clinch memulihkan 14 stamina untuk kedua pihak, maksimal dua kali per petinju per ronde. Ada jeda bersama 11 detik. Wasit memisahkan kedua petinju sebelum laga lanjut.
- Saat jatuh, ketuk GET UP! berulang. Sistem membatasi satu input setiap 140 ms dan memperhitungkan Stamina, Recovery, stamina tersisa, kondisi sebelum jatuh dan jumlah knockdown. Hitungan 10 dipadatkan menjadi 6 detik. Tiga knockdown dalam ronde yang sama menghasilkan TKO.
- Setiap ronde berlangsung 60 detik waktu laga. Skor ronde mempertimbangkan kerusakan, pukulan efektif dan knockdown. Skor ronde selesai dapat tetap nol jika KO atau TKO terjadi di ronde pertama.
- Quick Fight menyediakan 9 divisi, 22 petinju per divisi, 3 arena, pilihan 1/3/6/8/12 ronde dan AI Santai, Normal atau Pro. Stance pemain dapat diganti sebelum bel berbunyi. Tingkat kesulitan karier mengikuti Settings.

## Career Hub

| Tab | Cara bermain |
| --- | --- |
| Home | Lihat kesiapan, agenda, posisi organisasi, rekor dan tenggat pertahanan gelar. Ganti stance sebelum hari laga. Istirahat satu hari, satu minggu atau langsung ke pertandingan. |
| Training | Pilih Heavy Bag, Speed Bag, Jump Rope, Sparring, Mitt Drills atau Breathing. Buka Gym & Coach untuk berpindah fasilitas. Ketuk Training lagi untuk kembali. |
| Fight | Telusuri tawaran dengan panah, lihat kemampuan lawan dan syarat kontrak. Tolak untuk maju tiga hari atau terima untuk mengunci jadwal. |
| Rankings | Pilih divisi dan organisasi. Tiga halaman menampilkan peringkat 1–15. Ketuk nama juara atau penantang untuk melihat atribut dan menelusuri riwayat. |
| Finance | Lihat pendapatan, pengeluaran, saldo dan 100 transaksi terkini. Beli gear, fisioterapi atau bantu gym. |
| Profile | Riwayat karier, piala, sabuk yang pernah diraih, dan permohonan pindah divisi. |

| Rankings | Tawaran unifikasi |
| --- | --- |
| ![Peringkat dan statistik](docs/ranking.png) | ![Pertandingan untuk empat gelar](docs/unification.png) |

### Jalur gelar

1. Buat petinju, pilih kelas, bentuk tubuh, tampilan, stance, gaya dan gym awal. Out-boxer unggul dalam pergerakan, Brawler pada pukulan berat, Counterpuncher saat membalas, Boxer-puncher saat mengombinasikan pukulan.
2. Menangkan semifinal dan final Piala Kota untuk mengangkat piala. Laga amatir memberi XP tanpa purse. Setelah minimal dua kemenangan amatir dan 100 XP, ambil **Lisensi pro** di Fight. Pilih pelatih. Tiga hari kemudian rekor pro dimulai dari 0-0-0.
3. Cari kontrak debut. Tiga kemenangan pro dan peringkat 15 besar di salah satu organisasi membuka tawaran regional. Setelah juara regional, kejar 5 besar untuk mendapat tawaran gelar dunia dari organisasi tersebut.
4. Pilih pertahanan atau unifikasi. Pertandingan bisa mempertaruhkan lebih dari satu gelar. Dua atau tiga sabuk berarti Unified, empat berarti Undisputed. Seri mempertahankan pemegang gelar lama.
5. Pertahanan wajib aktif setelah 90 hari. Begitu jatuh tempo, lawan adalah penantang tertinggi yang memenuhi syarat. Tandatangani kontrak dalam 28 hari berikutnya agar gelar tidak dicabut. Tawaran dan kontrak mencantumkan semua sabuk yang dipertaruhkan.
6. Setelah menjadi profesional, pindah kelas lewat Profile ketika tidak terikat kontrak. Persiapan berlangsung 14 hari ditambah 7 hari per selisih kelas. Sabuk dunia aktif dilepas, koleksi tetap tersimpan. Berat dan penyesuaian atribut berubah, sedangkan tinggi dan bentang lengan tetap.

Kelas tersedia dari Lightweight, Super Lightweight, Welterweight, Super Welterweight, Middleweight, Super Middleweight, Light Heavyweight, Cruiserweight hingga Heavyweight. Bobot dalam kg adalah bobot representatif game. Masing-masing kelas memiliki 22 NPC pro dan empat posisi juara. Enam peserta amatir menjadi lawan di Piala Kota. Simulasi mingguan memperbarui rekor, rating, penantang dan gelar. Penjadwalan melindungi lawan serta sabuk yang sudah terikat kontrak. Dunia disimpan bersama seed agar pemuatan ulang tidak mengacak kalender. Pada pergantian musim 52 minggu, petinju menua, sebagian bisa berganti kelas dan pensiunan digantikan prospek baru.

### Latihan dan uang

Setiap sesi menggunakan satu hari dan 18 energi serta menambah 6 XP. Hasil menurun setelah nilai 60 dan 80 dengan batas 95. Kesiapan di bawah 72% mengurangi atribut efektif. Beri waktu untuk pulih, terutama menjelang perebutan gelar. Penandatanganan memakai satu hari. Tanggal laga dihitung dari tanggal penawaran, yaitu tiga hari untuk amatir, tujuh hari untuk pro biasa atau regional, dan 14 hari untuk sabuk dunia. Laga dunia berlangsung hingga enam ronde dan laga karier lainnya hingga tiga ronde.

Saldo awal $200. Biaya hidup $20 per minggu. Gym dan pelatih berbayar memungut biaya pendaftaran dan mingguan. Harbor meningkatkan hasil latihan di bawah 75, Summit membantu hingga batas atribut. Mira berfokus pada Speed, Defense dan Technique. Damar berfokus pada Strength, Stamina dan Recovery. Gear memberi tambahan untuk enam sesi di bawah 80. Purse dibayarkan apa pun hasilnya. Kemenangan menambah bonus kontrak dan bonus gelar jika berlaku. Sponsor otomatis mulai reputasi 18.

Jika kas tipis, bantu gym dua hari untuk mendapat $110 dengan biaya 10 energi. Jika tagihan tak terjangkau, klub mengalihkan petinju ke fasilitas gratis dan menutup kekurangan biaya hidup minimum. Seluruh nilai uang adalah mata uang permainan.

## Source dan deploy

Gunakan Node.js 24 dan npm. Jalankan perintah dari folder yang memuat package.json. Instalasi dependensi pertama membutuhkan akses registry npm.

```sh
npm ci
npm run dev
npm test
npm run build
npm run preview
```

Hentikan server dev dengan Ctrl+C sebelum melanjutkan ke perintah berikutnya. Uji browser terpisah dijelaskan dalam **PLAYTEST.md**.

Untuk GitHub, ekstrak ZIP dan unggah isinya termasuk source, aset dan lockfile. Untuk Vercel, impor repositori dan jadikan folder berisi `package.json` dan `vercel.json` sebagai **Root Directory**. Jika isi ZIP langsung di root, biarkan pengaturan root bawaan. Gunakan preset Vite, Node.js 24, `npm run build` dan output `dist`. Sajikan di root domain. Tidak diperlukan variabel lingkungan, API atau database. Service worker aktif pada build produksi. Tiap build menulis daftar precache dan versi cache baru.

| Lokasi | Peran |
| --- | --- |
| src/main.ts, src/style.css, src/glory.css | Phaser, tampilan, input keyboard dan multi-touch, HUD dan transisi |
| src/ringside.ts, src/audio.ts | Lapisan tubuh, proyeksi, gerak sendi, arena, wasit, efek dan Web Audio |
| src/engine.ts, src/footwork.ts, src/ai.ts | Simulasi 120 langkah per detik, collision, timing, AI dan penilaian |
| src/roster.ts, src/match.ts, src/lobby.ts | Definisi fisik, pembentukan pertandingan dan Quick Fight |
| src/hub.ts, src/career.ts | Enam tab, kalender, kontrak dan perkembangan |
| src/ranking.ts, src/economy.ts, src/storage.ts | NPC, gelar, transaksi dan migrasi save |
| public/ | Atlas menu dan lingkungan, sorakan, ikon dan manifest |
| tools/ | Generator atlas lama, generator sorakan dan pembuat cache produksi |
| tests/, licenses/, dist/ | Uji otomatis, lisensi dependensi dan game siap dimainkan |

Aset siap digunakan. Untuk meregenerasi atlas menu dan lingkungan tersedia `python tools/bake.py` dengan Playwright dan Chromium. `python tools/crowd.py` meregenerasi sorakan. Petinju di ring dan potret baru digambar dari lapisan anggota tubuh 2D di runtime. Tiga frame lingkungan per arena disiapkan saat arena berganti dan efek benturan memakai ulang 12 partikel.
