# V0.7 — The Sweet Science

- Authored punch pose curves; refined anatomy, guard and connected arm silhouette.
- Career fairness independent of Quick Fight settings, contextual opponent strategy.
- Damage regions and conditional doctor examination / TKO.
- Seven-day training plan with diminishing returns and budget/energy constraints.
- Pro fight card booked into the world calendar; NPC results use existing simulator.
- Contract review, negotiation, signature feedback and bout archive.
- Staff contracts, cost and benefits; lifestyle, merchandise, fan sentiment, contextual stories, nickname and personality.
- Career UI panel and navigation polish; PWA same-origin static cache vary fix.
- 69 tests, production build and 20-year active career simulation; mobile browser emulation verified.

# V0.6 — Beyond the Ring

31 Desember 2026 · Pengembangan lanjutan dari V0.5 Living Boxing World.

## Di ring

- Kontrak baru mengikuti level karier. Amatir tiga ronde, debut empat, prospek enam, contender delapan, regional sepuluh, gelar dunia dua belas. Settings memuat Arcade dan Extended.
- Tiga juri pro menimbang statistik secara terpisah. Hasil mencakup unanimous, split, majority dan draw. Ronde yang terhenti tetap tercatat tanpa diberi skor. Quick Fight menambah pilihan empat dan sepuluh ronde.
- Penyesuaian guard, siku, sarung tinju dan tumpuan sepatu menggunakan dua referensi pose kiriman pemain. Pembukaan menampilkan face-off, pengumuman, langkah masuk dan pencahayaan berdasarkan reputasi petinju dan animo penonton.
- KO dan TKO dapat diputar ulang dari rekaman canvas laga. Alokasi dibatasi 30 frame. Waktu replay dimulai pada frame tayang pertama agar penjadwalan browser tidak memilih indeks negatif. Pause tidak menulis rekaman.

## Di luar ring

- Tagihan hidup bulanan, iuran fasilitas berulang tujuh hari setelah pembayaran, biaya perjalanan dan perlengkapan, pemulihan, peringatan saldo tujuh hari serta laporan arus kas. Pekerjaan klub dan fasilitas gratis tetap tersedia.
- Empat merek fiktif mengevaluasi petinju dengan profil, negara, fans, belanja dan preferensi berbeda. Kontrak sponsor memuat promosi, bayaran bulanan, bonus hasil, evaluasi dan kemungkinan perpanjangan.
- Promotor memiliki pembukuan dan relasi, merekrut prospek, membiayai binaan amatir, menawarkan kontrak dan memengaruhi pemilihan lawan. Anggaran bisnis, dompet NPC dan fanbase bergerak melalui jadwal kalender.
- Home memuat grafik fans, faktor perubahan dan tujuh konteks percakapan. Profil memuat histori per kontak dan statistik karier. Enam tab utama tetap sama.
- Tiga program camp membedakan berat alami, bobot kini, target dan batas kelas. Pilihan saat gagal timbang meliputi kesempatan ulang, perubahan menjadi non-gelar dengan potongan purse atau pembatalan.
- Empat belas spesialisasi memberi efek individual dan batas progres gabungan. Pelatih, pertarungan dan interaksi turut mengembangkan kemampuan. NPC memiliki profil teknik dan pertumbuhan sendiri.

## Teknis

- Format save 4 membaca format 1, 2 dan 3. Continue Career menyimpan migrasi saat pertama masuk hub. Kontrak laga lama tetap berlaku. Periode lama tidak ditagih ulang. Pengeluaran sebelum V0.6 dicatat terpisah.
- Phaser, TypeScript, Vite dan PWA tetap digunakan. Tidak ada dependensi runtime baru. Jalur cache produksi dinormalkan saat build di Windows.
- 43 tes regresi dan 17 tes baru. Rincian pengujian, batasan perangkat dan perintah reproduksi tersedia dalam PLAYTEST.md.

# V0.5 — Living Boxing World

31 Desember 2026 · Dikembangkan dari Road to Glory V0.4.

## Pertandingan

- Kaki tumpu menyimpan koordinat ring saat kaki lain melangkah. Arah langkah mengikuti stance, momentum, gerak lateral, diagonal dan pivot. Sepatu, tekukan lutut, pinggul, kemiringan badan dan guard merespons fase langkah.
- Jab, straight, hook dan uppercut memiliki kurva ancang-ancang, kontak dan kembali yang berbeda. Momentum maju atau mundur memodulasi kekuatan hingga 4,8%. Input buffer, perfect dodge, clinch, hit-stop, knockdown dan GET UP! tetap aktif.
- Wasit melangkah berdasarkan jarak yang ditempuh. Posisi dan skala mengikuti kedalaman arena saat berkeliling dan memisahkan clinch. Pertandingan amatir memakai skor pukulan bersih, damage lebih ringan dan TKO dua knockdown per ronde.
- Quick Fight tetap memakai pilihan petinju, divisi, stance, ronde, arena dan tingkat AI sendiri.

## Karier dan dunia

- Dua puluh empat negara dengan ikon bendera, usia awal 18–22, federasi, seleksi nasional, tujuh kompetisi amatir dan siklus Olimpiade empat musim. Bagan eliminasi dan medali mengikuti hasil laga.
- Empat promotor besar dan jalur lokal. Penawaran, negosiasi, fee, masa kontrak, target laga, roster, bonus serta sponsor terhubung ke reputasi, popularitas dan keuangan.
- Berat alami, proyeksi kelas, persiapan, adaptasi, usia dan fatigue memengaruhi atribut di ring. Atribut dasar tetap terpisah. Pindah kelas melepaskan sabuk dan memulai kembali perebutan ranking.
- Ranking resmi, rating kemampuan, REP dan POP dipisahkan. Syarat gelar kini mempertimbangkan lawan berkualitas, usia karier pro, pengalaman regional, posisi organisasi serta jumlah sabuk lawan. Penantang yang kalah memerlukan dua kemenangan sebelum kembali menantang. Pertahanan wajib bergilir jika tenggat beberapa sabuk sama.
- Kalender menggerakkan duel NPC pro dan amatir, pertumbuhan, perpindahan kelas, pergantian juara, pensiun dan debut. Tanggal ulang tahun NPC tersebar sepanjang musim.
- Inbox, Boxing News, rivalitas, profil, arsip per organisasi dan kelas, hasil pertahanan, P4P dan Hall of Fame terintegrasi dalam enam tab lama. Masa pemulihan ditampilkan saat pindah kelas terkunci.
- Save format 3 mendukung migrasi format 1 dan 2. Data yang belum tersedia pada versi lama dijelaskan di README. Ukuran berita, surat, riwayat NPC aktif dan transaksi terbaru dibatasi. Masa juara dan pencapaian tetap tersimpan.

## Verifikasi

Prosedur dan hasil build bersih, tes combat, uji browser, simulasi 20 musim serta 27 jalur juara tersedia di PLAYTEST.md. Jalankan `node tools/verify-world.mjs` untuk mengulang perbandingan beberapa dunia dan efek perpindahan kelas.

# V0.4 — Road to Glory

30 Desember 2026 · Dikembangkan dari Fluid Boxing V0.3.

- Sprite artikulasi 2D baru untuk postur, arah, tangan depan dan belakang, kaki, bahu, pinggang, rambut, corak kulit dan kostum. Perbaikan lintasan hook dan uppercut, sinkronisasi gerak, efek fatigue, kedalaman guard, knockdown dan bangkit.
- Empat fighting style. AI mengamati pola pukulan yang sudah terlihat, mengatur tekanan dan jarak serta bereaksi dengan jeda. Jangkauan bergantung pada bentang lengan dan jenis pukulan. Jarak clinch mengikuti arah serta ukuran tubuh.
- Tiga arena, variasi bel dan impact, respons penonton, wasit bergerak, hitungan dan seremoni pengangkatan tangan. Intro dan seremoni dapat dilewati. Sabuk buatan sendiri tampil pada laga gelar.
- Quick Fight mandiri dengan dua pilihan petinju, divisi, jumlah ronde, tingkat AI, stance pemain dan arena.
- Career Hub enam tab. Piala Kota, lisensi, rekor amatir dan pro terpisah, pilihan kontrak, kemenangan regional, pertahanan wajib, unifikasi dan perpindahan kelas.
- Kalender sembilan divisi, 198 petinju pro fiktif, enam lawan amatir, 36 daftar peringkat 1–15, kepemilikan gelar tunggal per organisasi dan divisi. Simulasi NPC mingguan dan pergantian musim.
- Enam atribut, fatigue, tiga gym dan tiga pilihan pelatih. Transaksi untuk purse, bonus, sponsor, pengeluaran, fisioterapi, gear, kerja sampingan dan bantuan klub.
- Autosave format 2 dan migrasi format 1 pada origin yang sama. Modul AI, roster, laga, hub, ranking, ekonomi dan penyimpanan dipisahkan.
- Tes regresi, simulasi 216 pertandingan, uji browser desktop, emulasi sentuh, offline dan perjalanan karier. Lihat PLAYTEST.md.

# V0.3 — Fluid Boxing

Dikembangkan dari V0.2.1 Ringside Flow. Fondasi Phaser, TypeScript, Vite, PWA, data karakter dan sistem karier dipertahankan.

- Arena dengan sudut pandang tiga perempat dari atas dan petinju seluruh badan. Sprite pertarungan memakai anggota tubuh terpisah yang bergerak mengikuti arah, stance, langkah, guard, hit reaction dan stamina. Atlas lama tetap digunakan untuk menu dan HUD.
- Posisi bebas dua sumbu, batas ring, pemisahan badan, zona pukulan berdasarkan arah dan jangkauan, serta AI yang mengejar dan mengitari lawan.
- Orthodox dan Southpaw. Save lama dibaca sebagai Orthodox tanpa reset progres.
- Clinch, animasi wasit, pembatasan penggunaan, serta statistik clinch pada layar hasil.
- Knockdown interaktif, pembatasan laju ketukan, KO dan TKO tiga knockdown per ronde. Dodge tetap memakai 3 stamina dan mendapat satu refund setelah evasion sukses.
- WASD atau panah kini dipakai untuk footwork. Dodge dipindahkan ke Q/E, block ke Shift. C untuk clinch, Enter berulang untuk bangkit. Perangkat sentuh mendapatkan stik dan area tombol di tepi ring.

# V0.2.1 — Ringside Flow

- Stamina lebih ekonomis, pemulihan aktif saat jeda dan guard; blocked hit tetap menguras stamina.
- Recovery, buffer input, hit-stop dan easing posisi sprite disetel ulang. Dodge 3 stamina, refund sekali setelah evasion berhasil.
- Simpan karier V0.2 tanpa migrasi.

# V0.2 — Combat Evolution

- Combo empat hit, target kepala atau badan, guard break, jangkauan pukulan berbeda dan pemulihan yang bisa dipotong.
- Dodge langsung aktif, perfect dodge, slow motion, buffer input dan counter. AI Santai, Normal dan Pro.
- Atlas bertambah dari 18 ke 36 frame per karakter. Pose lelah, guard turun, perubahan posisi kepala dan badan, memar, keringat, napas, transisi pukulan, bangkit dan selebrasi.
- Hit-stop, suara benturan baru, bar persiapan lawan, indikator guard, statistik combo dan perfect dodge, serta target sentuh.
- Career Mode, Quick Fight, kunci penyimpanan dan format save versi 1 dipertahankan.

# V0.1 — Rilis awal

- Pertarungan real-time, empat pukulan, guard, dodge, counter, stamina, jarak dan reaksi benturan.
- Empat gaya AI dalam enam pertandingan karier, Quick Fight, penilaian ronde, KO dan TKO.
- Gym interaktif, atribut, kustomisasi, energi, waktu, hadiah, rekor, sabuk dan autosave versi 1.
- Atlas pixel art orisinal, kontrol multi-touch dan keyboard, audio lokal, PWA, paket dist offline dan konfigurasi Vercel.
- Tes simulasi Node dan uji browser Playwright. Target 60 FPS bergantung pada perangkat. Pengujian HP dilakukan dengan emulasi landscape Chromium.
