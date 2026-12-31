# BOXING LEGACY V0.7 — THE SWEET SCIENCE

Playtest build yang dikembangkan langsung dari V0.6. Phaser, TypeScript, Vite, PWA, save lokal, Quick Fight dan Career tetap dipertahankan.

## Cara main
- Windows: ekstrak ZIP dan jalankan MAIN-WINDOWS.cmd (Node.js 24).
- Vercel: unggah isi ZIP ke root repo GitHub, preset Vite, build `npm run build`, output `dist`. Simpan domain lama jika ingin melanjutkan save lama.
- Build ulang: `npm ci`, `npm run build`, `npm test`.

## Pembaruan V0.7
- Pose animasi tersusun per pukulan, timing kontak sesuai engine, weight transfer, kontur lengan menyatu, guard dan pijakan disesuaikan. Referensi visual Gemini dipelajari; renderer menggunakan hybrid pose procedural, bukan sprite sheet Gemini penuh.
- Damage kepala/badan, pemeriksaan dokter dan Doctor TKO berdasarkan akumulasi kondisi, bukan acak.
- Career tidak mengikuti difficulty Quick Fight. Timing serangan, damage, biaya stamina setara pada atribut/kondisi setara. AI memperkirakan situasi dari statistik laga yang terlihat.
- Weekly Plan: tujuh slot harian, intensitas, Auto Plan, spesialisasi dan pencapaian bertahap; sesi berhenti di hari laga / keputusan mendesak.
- Review & sign kontrak laga, negosiasi purse berbasis reputasi dan skill, arsip, stamp konfirmasi. Event card dan pertandingan NPC simulasi melalui kalender.
- Team: coach V6 dipertahankan, tambah cutman dan manager dengan biaya / masa kontrak, delegasi auto plan dan rekomendasi laga.
- Lifestyle, merchandise, biaya perawatan, nickname dan sentimen fans. Personality NPC dan cerita kontekstual berdasarkan hasil laga, wawancara serta status tim.
- Career desk lebih gelap dan ringkas dengan kalender latihan dan navigasi Management.

## Status pengujian dan batasan
- 69 tes Node lulus, production build berhasil, simulasi karier 20 tahun (87 laga pro sintetis; 18 save/load), emulasi Chromium 844×390 (jadwal, kontrak, tim/lifestyle/nickname, reload, Quick Fight), multi-touch 740×360 dan PWA offline lulus.
- Pengujian HP fisik, deployment Vercel, dan penilaian keluwesan animasi seluruh aksi melalui playtest panjang belum dilakukan. Tidak ada klaim 60 FPS pada HP.
- Ini implementasi inti V7 yang playable, dengan visual hybrid dan sistem karier sederhana. Aset frame-by-frame penuh untuk seluruh sudut/aksi, arsip kontrak tunggal semua jenis, dan skenario sosial jangka panjang yang lebih beragam masih dapat diperdalam.
- Dokumentasi berikut merangkum fitur versi sebelumnya; perbedaan V7 di bagian atas diutamakan.

# BOXING LEGACY V0.6 — BEYOND THE RING

Game tinju arcade pixel art 2D berbahasa Indonesia, dikembangkan dari source **V0.5 Living Boxing World**. Phaser 3, TypeScript, Vite, Canvas 2D dan PWA tetap digunakan. **Quick Fight** langsung membuka pertandingan tanpa mengubah karier. **Career Mode** membawa petinju pemula dari Piala Kota ke empat sabuk dunia.

Proyek pribadi. Seluruh petinju fiktif. WBA, WBC, IBF, WBO, Top Rank, Matchroom Boxing, Golden Boy Promotions, Queensberry Promotions dan nama kompetisi dipakai sebagai referensi. Semua formula, komisi, kalender, kualifikasi, aturan juara, nilai uang dan desain grafis adalah bagian dari simulasi. Tidak ada afiliasi resmi.

## Langsung main

1. Ekstrak seluruh ZIP. Gunakan Node.js 24.
2. Di Windows, klik dua kali **MAIN-WINDOWS.cmd**. Di macOS atau Linux, buka terminal pada folder yang memuat file ini dan jalankan `node play.mjs`.
3. Buka **http://127.0.0.1:4182** dan biarkan terminal aktif selama bermain. Tekan Ctrl+C untuk menghentikan server. Alternatif dengan Python 3 adalah `python -m http.server 4182 --bind 127.0.0.1 -d dist`.
4. Pastikan tulisan di menu utama sudah **V0.6 • Beyond the Ring**. Launcher memakai build di `dist/` dan dapat berjalan tanpa internet atau instalasi paket npm. Hindari membuka HTML lewat file manager secara langsung.

Untuk HP, buka situs hasil deployment HTTPS dalam landscape. Setelah kunjungan pertama, biarkan aset dimuat, pilih instal atau tambahkan ke layar utama jika tersedia, kemudian coba muat ulang dengan mode pesawat. Launcher lokal hanya mendengarkan di perangkat yang menjalankannya.

## Melanjutkan karier V0.5 atau lebih lama

Gunakan **Continue Career** di browser, profil, protokol, host dan port yang sama. Di Vercel gunakan domain produksi yang sama. Tutup tab versi lama, buka situs saat online, tunggu cache baru aktif lalu muat ulang. Periksa nomor versi di menu. Jangan hapus data situs. `localhost` dan `127.0.0.1` memiliki penyimpanan berbeda.

- Satu slot lokal `legacy.career` menyimpan karier. `bl.options` menyimpan pengaturan. Continue Career memigrasikan simpanan V0.5 (format 3) atau V0.4 (format 2) ke format 4 dan menyimpannya di hub. Simpan salinan data lama jika ingin kembali menggunakan versi sebelumnya. Nama, penampilan, rekor, XP, atribut, saldo, roster, koleksi, kepemilikan sabuk dan kontrak laga dilanjutkan.
- Kontrak V0.5 yang masih berjalan mempertahankan jumlah ronde lama. Tagihan tidak berlaku surut. Pengeluaran lama ditampilkan terpisah. Fans awal dihitung dari negara, POP dan kemenangan. Spesialisasi pemain mulai dari nol. Kesepakatan Atlas Sport lama tetap memberi bonus per laga sampai tenggat.
- Data yang belum ada di V0.4 memakai Indonesia, umur 19 tahun dan kelas saat migrasi sebagai kelas alami. Arsip pemerintahan juara dimulai pada hari migrasi dengan jumlah pertahanan lama bila ada. Tanggal lama dan nama penantang yang tidak tercatat tidak direka ulang. Promotor baru dapat dipilih setelah laga yang masih terikat kontrak.
- Save format 1 dari versi lebih awal tetap didukung. Technique dan Recovery dimulai dari 45, stance kosong memakai Orthodox, progres petinju lama ditempatkan di Lightweight. Level 5 dan 6 membawa gelar regional, level 6 juga membawa gelar WBA.
- Autosave dilakukan di hub dan setelah hasil pertandingan karier ditetapkan. Keluar saat bertanding menyimpan kontrak di hari pertandingan dan mengulang laga saat dibuka kembali. Hindari membuka dua tab karier sekaligus. Tidak ada sinkronisasi antarperangkat. Reset dari Settings dan penggantian karier meminta konfirmasi.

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
- Saat jatuh, ketuk GET UP! berulang. Sistem membatasi satu input setiap 140 ms dan memperhitungkan Stamina, Recovery, stamina tersisa, kondisi sebelum jatuh dan jumlah knockdown. Hitungan 10 dipadatkan menjadi 6 detik. TKO terjadi setelah dua knockdown dalam satu ronde amatir atau tiga dalam satu ronde pro dan Quick Fight.
- Quick Fight menyediakan 9 divisi, 22 petinju per divisi, 3 arena, pilihan 1/3/4/6/8/10/12 ronde dan AI Santai, Normal atau Pro. Stance pemain dapat diganti sebelum bel berbunyi. Tingkat kesulitan karier mengikuti Settings.

## Beyond the Ring

### Dari bel pertama sampai keputusan juri

Pilih durasi di **Settings**. Arcade memakai 60 detik per ronde, Extended 120 detik. Pilihan berlaku mulai pertandingan berikutnya dan tersimpan di perangkat. Kalender karier terpisah dari timer pertarungan.

| Laga yang baru dikontrak | Ronde |
| --- | ---: |
| Amatir | 3 |
| Debut profesional | 4 |
| Prospek setelah debut | 6 |
| Contender dengan 3 kemenangan di divisi | 8 |
| Gelar regional atau petinju yang sudah meraih gelar regional aktif | 10 |
| Perebutan, pertahanan atau unifikasi gelar dunia | 12 |

Pada laga profesional, tiga juri menilai setiap ronde secara terpisah dari pukulan bersih, damage, counter, slip, block, tekanan yang menghasilkan kontak dan waktu menguasai tengah ring pada jarak tinju. A lebih menekankan efektivitas pukulan, B pertahanan, C tekanan. Selisih knockdown mendapat prioritas. Skor dasar 10–9, satu knockdown bersih biasanya 10–8. Ronde dominan bisa 10–8 tanpa knockdown. Jika semua nilai setara, skor 10–10.

Setiap juri memilih pemenang dari total miliknya. Tiga suara searah menghasilkan unanimous decision. Dua suara dan satu suara lawan menghasilkan split decision. Dua suara dan satu seri menghasilkan majority decision. Jika tidak ada dua suara searah, hasilnya draw. Penilaian tidak memakai angka acak. Di amatir, pukulan masuk menentukan tiap ronde. Jika poin akhir sama, pukulan, damage dan sisa HP menjadi pembeda berurutan untuk bagan eliminasi.

Buka **Scorecard** setelah laga untuk melihat setiap ronde, termasuk akurasi, knockdown yang diterima, pertahanan dan tekanan. KO dan TKO menghentikan laga. Ronde yang terpotong menampilkan statistik dan tanda pisah pada kolom nilai. **Replay** memutar sampai 30 cuplikan canvas terakhir menjelang jatuh dalam gerak lambat. Tekan Lewati atau Enter untuk kembali. Replay dan scorecard lengkap hanya tersedia di layar hasil. Ringkasan laga karier dapat dibaca lagi di **Profile → Statistik**.

Dua lembar referensi yang dikirim pemain dipakai sebagai patokan untuk penjagaan wajah, sudut siku, jangkauan pukulan, kaki tumpu dan tumit. Sprite di ring tetap digambar berlapis agar bentuk tubuh, warna, arah dan stance dapat berubah mengikuti duel.

### Rencana latihan dan timbang

Buka **Training → Spesialisasi**. Gunakan panah untuk memilih satu dari 14 fokus. Satu sesi memakan 22 energi, 3 hari atau 5 hari mulai level 55, dan $12 ditambah 72% dari level yang dibulatkan ke bawah. Pelatih memberi tambahan sesuai bidangnya. Pertumbuhan melambat seiring level. Batas setiap fokus 100 dan batas gabungan 680. Atribut dasar tetap terpisah.

| Kelompok | Dampak latihan dan pengalaman |
| --- | --- |
| Serangan | Jab, Straight, Hook dan Uppercut Mastery meningkatkan damage masing-masing. Counter Punching memperkuat balasan tepat waktu. |
| Pertahanan | Punch Resistance mengurangi sebagian damage. Guard Mastery menjaga guard, Evasion memperlebar jendela slip, Footwork menambah kelincahan dan Knockdown Recovery membantu GET UP!. |
| Sosial | Public Speaking dan Composure memengaruhi respons pers, Charisma menarik fans, Negotiation membantu komisi dan pembicaraan bisnis. |

Setelah menandatangani kontrak, buka **Fight → Camp** atau **Training → Camp**. Bandingkan berat alami, bobot saat ini, target serta batas kelas. Program Seimbang adalah pilihan awal. Fokus bobot mengejar target lebih cepat sambil menambah beban. Utamakan energi lebih lambat. Waktu, Stamina, energi dan adaptasi kelas memengaruhi kesiapan. Semua ini aturan permainan fiktif.

Di hari laga tekan masuk ring. Batas timbang simulasi adalah 0–2 kg di bawah batas kelas, dengan target 0,2 kg di bawah batas. Bobot yang lolos langsung membuka arena. Jika meleset, jarak dari rentang ini menentukan pilihan.

- Hingga 1 kg, pemain bisa menimbang ulang dengan pengurangan kesiapan.
- Hingga 2,5 kg, tersedia pertandingan non-gelar dengan potongan 23% purse. Pemain melepas sabuk miliknya yang sedang dipertaruhkan.
- Pemain bisa membatalkan pertandingan jika meleset. Di atas 2,5 kg pembatalan wajib. REP turun 5, POP turun 3 dan kesempatan turnamen aktif berakhir.

Hasil timbang disimpan. Mengulang laga yang belum selesai tidak menagih penalti dua kali. Pembuka bisa dilewati sesudah keputusan timbang. Laga penting mendapat sorotan, penonton dan pengantar yang dipengaruhi nama besar kedua petinju.

### Mengelola biaya dan mitra

**Finance → Rincian** menunjukkan biaya tetap, variabel, tagihan dan arus kas. Satu musim terdiri dari 364 hari dan 12 periode bulanan. Biaya hidup pertama jatuh pada H32. Amatir membayar $90 per bulan. Pro membayar $138 ditambah 1,55 kali REP yang dibulatkan ke bawah. Gym dan pelatih berbayar ditagih saat mendaftar, lalu setiap tujuh hari. Biaya laga meliputi perjalanan, perlengkapan, komisi, pemulihan knockdown dan penalti bila ada.

Jika proyeksi tujuh hari menunjukkan kekurangan uang, lihat Inbox. Pekerjaan Bantu gym memberi $110 dalam dua hari. Pilih Corner Gym dan pelatih klub untuk menghapus iuran berikutnya. Klub membantu menutup selisih biaya hidup. Layanan yang tak terbayar kembali ke pilihan gratis. Menutup aplikasi tidak memajukan waktu.

- **Sponsor** memperlihatkan empat merek fiktif. Atlas Sport mencari prospek, Pulse Audio mengutamakan media, Vanta Motors tertarik KO dan Meridian memperhatikan gelar. Profil, aktivitas, negara, preferensi, hubungan, penggemar dan anggaran menentukan minat. Setelah REP dan POP gabungan mencapai 38 saat pro, periksa Inbox secara berkala.
- Kontrak sponsor berlangsung 182 hari. Pemain mendapat pembayaran awal, pembayaran bulanan, bonus kemenangan dan bonus ganda untuk kemenangan laga gelar dunia. Jalankan promosi di Finance, masing-masing satu hari dan 12 energi. Kewajiban berkisar dua hingga tiga promosi. Evaluasi mempertimbangkan performa, aktivitas, kemenangan dan anggaran. Perpanjangan perlu disetujui di Inbox.
- **Promotor → Bisnis** menampilkan kas, belanja, pemasukan dan hubungan. Roster mencakup petinju pro dan binaan amatir. Kantor menilai jangkauan, potensi, pasar, lawan dan risiko. Penerimaan acara, biaya laga serta komisi mengubah anggarannya. NPC juga membayar biaya hidup dan bisa berganti promotor dan sponsor.
- **Home → Fans** memuat hingga 36 titik grafik dan 24 faktor perubahan terakhir. Loyalitas meredam kehilangan fans. Kenaikan melambat mendekati batas dua juta. Fans, REP, POP, rating kemampuan dan ranking resmi diukur terpisah.
- **Home → Dialog** memuat pertanyaan pelatih, promotor, sponsor, rival, wartawan serta sesi pra dan pascalaga. Tanggapan yang berani bisa memperbesar perhatian sekaligus memanaskan rivalitas. Pilihan tenang dapat membantu hubungan atau pemulihan. Cek **Profile → Relasi** untuk membuka percakapan per kontak dari 48 interaksi terakhir. Keputusan kontrak tetap dilakukan lewat Inbox atau menu terkait.

## Menjalani karier

Pilih nama, salah satu dari 24 negara, usia 18–22, kelas, stance, gaya bertarung, penampilan dan gym. Modal awal $200 sebelum biaya gym, enam atribut dasar 45, reputasi dan popularitas nol. Karier menggunakan 52 minggu per musim. H adalah hari absolut, M adalah minggu dan T adalah tahun permainan. Menutup aplikasi tidak memajukan waktu.

| Tab | Kegiatan |
| --- | --- |
| Home | Periksa kesiapan, ranking, tenggat, Inbox, Boxing News dan Kalender. Ganti stance sebelum hari laga. Lompati 7, 28 atau 91 hari. |
| Training | Latih Strength, Speed, Stamina, Defense, Technique atau Recovery. Atur gym, pelatih dan promotor. Bandingkan atribut dasar, nilai di ring dan proyeksi kelas baru lewat Kelas & fisik. |
| Fight | Pilih tawaran, periksa Scout, terima atau tolak. Buka Turnamen dan Bagan untuk melihat jadwal, lawan serta hasil. Kontrak yang sudah ditandatangani mengunci lawan hingga hari laga. |
| Rankings | Pilih organisasi dan divisi, telusuri 15 penantang dan profil NPC. Sabuk memuat arsip masa juara dan hasil pertahanan. P4P, Hall of Fame dan ranking amatir memiliki halaman sendiri. |
| Finance | Periksa saldo, arus kas dan transaksi. Bantu gym untuk mendapat $110 dalam dua hari. Beli perlengkapan atau pemulihan bila perlu. |
| Profile | Lihat rekor, koleksi gelar, medali, rivalitas dan arsip pensiunan. Pensiun melepaskan sabuk dan mengakhiri kalender secara permanen untuk slot tersebut. |

### Amatir

Negara menentukan peserta lokal, jalur federasi dan benua. Pilih **Fight → Turnamen**, daftar, lalu terima kontrak pertandingan. Pilih lompat ke hari laga dan naik ring. Setelah menang, buka Fight lagi untuk menandatangani babak berikutnya. Jika terlambat lebih dari tujuh hari dari jadwal tanpa kontrak, kesempatan bertanding lewat.

| Kejuaraan | Syarat masuk |
| --- | --- |
| Piala Kota | Terbuka, empat peserta. |
| Nasional | Juara lokal atau tiga kemenangan amatir. |
| Kontinental | Medali nasional membuka seleksi tim negara. |
| World Boxing Cup | Tim nasional dan 130 poin prestasi. |
| World Boxing Championships | Tim nasional dan 200 poin prestasi. |
| Kualifikasi Olimpiade | Tim nasional dan 180 poin prestasi. |
| Olimpiade | Emas atau perak di kualifikasi siklus yang sama. Siklus berlangsung empat musim. |

Enam turnamen setelah Piala Kota memakai delapan peserta. Di turnamen delapan peserta, kekalahan di semifinal memberi perunggu. Amatir tidak menghasilkan purse. Rekor amatir dan pro terpisah. Dua kemenangan dan 100 XP setelah turnamen selesai cukup untuk mengambil lisensi profesional. Bertahan di amatir dapat menaikkan nilai rekrutmen dan membuka promotor lebih besar.

### Kontrak dan empat sabuk

**Fight → Lisensi pro** membuka jalur lokal dengan pilihan pelatih. Untuk memilih promotor terlebih dahulu, masuk ke **Promotor**. Bandingkan bonus, pasar, jumlah laga, durasi dan persentase purse. Negosiasi mengurangi komisi tiga hingga lima poin persentase dan bonus awal 30%, memperpanjang durasi enam bulan dan menambah satu laga. Kontrak aktif memberikan bonus saat berakhir jika target terpenuhi. Komisi laga yang sudah disepakati tetap tersimpan pada kontrak laga.

- **Regional** memerlukan tiga kemenangan di kelas saat ini, REP 12 dan Top 15. **Gelar dunia** memerlukan gelar regional aktif, satu musim menjadi pro, REP 30, dua kemenangan berkualitas atas lawan berperingkat dan Top 5 di organisasi tujuan. Kesiapan lawan dan jadwal ikut menentukan ketersediaan tawaran.
- Saat pertama menantang juara dengan beberapa sabuk, tiap sabuk tambahan menaikkan syarat sebesar 182 hari pengalaman pro, 10 REP dan satu kemenangan atas Top 15. Setelah memegang sabuk, menangkan pertahanan, capai REP 42 dan tunggu setidaknya 112 hari sejak tambahan sabuk terakhir untuk unifikasi.
- Penantang yang kalah dalam laga gelar harus kembali menang dua kali dan memenuhi syarat peringkat. Penyelenggara bergilir ketika tenggat pertahanan beberapa sabuk sama. Tenggat normal 182 hari dengan masa tambahan 42 hari untuk menandatangani laga. Melewatkannya dapat mengosongkan sabuk dan mengurangi REP. Kalender panjang berhenti saat kewajiban mulai berlaku.
- **REP** mencerminkan kualitas performa dan hasil. **POP** memengaruhi daya tarik ekonomi. **Skill** bergerak mengikuti kemampuan lawan dan hasil. **Ranking resmi** dihitung terpisah untuk tiap organisasi. Menang angka tetap membangun reputasi. Mengulang lawan lemah memberi manfaat kecil.
- Surat memuat pengirim, detail, konsekuensi dan batas waktu. Dua tantangan layak yang kedaluwarsa atau empat penolakan layak mengurangi REP. Pemulihan, cedera, jadwal yang sudah terikat dan tantangan tidak seimbang memiliki pengecualian. Penalti tidak aktif dimulai setelah 140 hari bebas dari jadwal atau pemulihan dan berulang setiap 28 hari.
- Satu latihan menghabiskan satu hari dan 18 energi. Pertumbuhan melambat pada atribut tinggi dan usia lanjut. Potongan biaya hidup berlangsung bulanan, sedangkan gym dan pelatih ditagih mingguan. Jika dana kurang, pemain kembali ke Corner Gym dengan bantuan kebutuhan dasar. Sponsor laga mulai dari REP 18. Periksa Inbox untuk peluang tambahan.

### Kelas, usia dan dunia NPC

Sembilan kelas tersedia dari Lightweight hingga Heavyweight. Berat acuan game berturut-turut 61, 63, 66, 69, 72, 76, 79, 90 dan 103 kg. Berat alami mengikuti kelas awal dan bentuk tubuh. Naik kelas umumnya menambah power dan mengurangi kecepatan. Turun kelas dapat mempercepat langkah dengan biaya power dan ketahanan. Tampilan proyeksi memakai kelelahan saat ini dan masa adaptasi awal. Selama persiapan, usia, biaya dan kalender tetap berjalan. Latihan Stamina dan Recovery mempercepat adaptasi.

Pindah kelas hanya tersedia bagi petinju pro di luar kontrak laga dan cedera. Sabuk dilepas, posisi dan progres regional kelas baru dimulai kembali. Nilai dasar, pengalaman dan koleksi historis tetap tersimpan. Usia, riwayat pertandingan, bentuk tubuh, potensi dan kondisi memengaruhi atribut efektif. Technique tetap bisa diasah saat fisik menurun.

Dunia awal memuat 198 NPC pro dan 30 amatir. Penjadwalan pro berjalan mingguan, sirkuit amatir setiap dua minggu, dengan pertandingan bagan tambahan saat turnamen dimainkan. Kekuatan, kondisi, gaya dan variasi hasil ikut menentukan duel pro. Usia NPC bertambah bergiliran sepanjang musim. Petinju bisa pindah kelas, pensiun dan digantikan generasi baru. Simulasi hanya berjalan saat kalender bergerak.

Arsip menyimpan masa kepemilikan sabuk dan pertahanan, rekor pensiunan, prestasi pemain dan riwayat karier. Untuk membatasi ukuran save, catatan terbaru dibatasi menjadi 12 pertandingan per NPC aktif, 96 berita utama, 12 berita amatir, 40 pesan dan 100 transaksi. Total pemasukan dan pengeluaran tetap dihitung sepanjang karier. Hall of Fame menerima pensiunan yang pernah undisputed, juara lebih dari satu kelas, punya enam pertahanan sabuk, juara dengan 32 kemenangan, atau pemain peraih emas Olimpiade.

## Source, pengujian dan deploy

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
| src/main.ts, src/lobby.ts, src/hub.ts, src/desk.ts | Menu, input, Quick Fight, enam tab dan panel karier |
| src/engine.ts, src/footwork.ts, src/steps.ts, src/ai.ts | Combat 120 langkah per detik, collision, pijakan, arah dan AI |
| src/ringside.ts, src/audio.ts, src/match.ts | Sprite berlapis, arena, Web Audio dan konfigurasi pertarungan |
| src/roster.ts, src/nations.ts, src/physical.ts | Identitas petinju, negara, usia dan efek kelas |
| src/career.ts, src/competition.ts, src/management.ts | Kalender, bagan, kontrak, tawaran, rivalitas dan promotor |
| src/ranking.ts, src/universe.ts | Simulasi NPC, arsip sabuk, P4P, berita dan pensiun |
| src/judging.ts, src/broadcast.ts, src/tape.ts | Kartu juri, statistik ronde, timbang dan replay |
| src/economy.ts, src/accounts.ts, src/business.ts | Tagihan, pembukuan, sponsor dan keputusan bisnis |
| src/social.ts, src/camp.ts, src/special.ts | Fans, interaksi, bobot dan spesialisasi |
| src/storage.ts | Save lokal dan migrasi |
| public/, licenses/, tools/ | Atlas, audio, ikon, lisensi, generator aset dan cache produksi |
| tests/, dist/ | Pengujian, fixture V0.4 serta V0.5 dan game siap dimainkan |

Semua aset siap pakai. `python tools/bake.py` meregenerasi atlas menu dan lingkungan dengan Playwright dan Chromium. `python tools/crowd.py` meregenerasi sorakan. Petinju dan potret dirender dari lapisan tubuh 2D. Efek benturan mendaur ulang 12 partikel.
