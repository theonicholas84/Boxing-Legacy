# Fluid Boxing • Catatan verifikasi

Build produksi Vite dan TypeScript berhasil. Pengujian menggunakan Node 24 dan Chromium headless melalui Playwright. Tampilan desktop dan landscape emulasi diuji dengan ukuran 960 × 540, 844 × 390 dan 740 × 360.

| Pemeriksaan | Hasil |
| --- | --- |
| 20 tes mekanika | Lulus, termasuk jarak dan arah, collision di sudut, guard, dodge, stamina, stance, clinch, knockdown dan keputusan juri |
| Quick Fight dengan gerak bebas | Gerak diagonal, perubahan sisi, dodge, jab dan straight diuji lewat input browser. Pose dan hasil kontak diperiksa lewat tangkapan frame |
| Multitouch | Stik dan guard dapat ditahan bersama. Clinch menghentikan pertarungan dan dilanjutkan setelah pemisahan |
| Bangkit | Pada tes akhir, kombinasi 12 input sentuh dan Enter membawa petinju kembali ke pertandingan. Jumlah berubah menurut kondisi |
| Career dan offline | Reload offline, latihan, pertandingan TKO ronde 1, dua perfect dodge, tambahan $200 dan 100 XP, lawan kedua terbuka |
| Save lama | Save versi 1 dapat dibuka, pertandingan dapat dijeda dan ditinggalkan tanpa mengubah progres. Stance default Orthodox. Southpaw bisa dipilih dan diganti di gym |
| Performa | Sekitar 58 callback requestAnimationFrame per detik pada satu sesi Chromium emulasi. Ini bukan pengukuran GPU HP fisik |

## Keseimbangan

Simulasi dengan seed tetap memakai satu strategi bot yang agresif, 12 pertandingan per lawan per tingkat. Bot menang 72 dari 72 laga Santai, 72 dari 72 Normal dan 36 dari 72 Pro. Pola ini efektif terhadap AI Normal. Tingkat Pro memberi perlawanan lebih kuat khususnya pada tiga lawan terakhir. Angka ini tidak memprediksi rasio kemenangan pemain manusia.

## Batas pengujian

Pemeriksaan deployment mencakup konfigurasi Vercel, build dist, launcher HTTP lokal, serta service worker. Tidak ada deployment publik. Pengujian perangkat fisik dan uji persepsi gerakan oleh pemain manusia belum dilakukan. Kedua karakter dapat saling menutupi sebagian saat sejajar dengan kamera atau melakukan clinch.
