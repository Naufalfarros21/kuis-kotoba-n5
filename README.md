# Kuis Kotoba N5 & N4

Kuis kosakata bahasa Jepang (JLPT N5 & N4) yang bisa dimainkan langsung di browser — tanpa backend, tanpa instalasi. Buka `index.html`, pilih mode, dan main.

**Main online:** https://naufalfarros21.github.io/kuis-kotoba-n5/

## Fitur

- **80 kosakata terverifikasi** — 40 kata N5 dan 40 kata N4 (kanji, kana, romaji, arti Indonesia). Kata-katanya dicek silang dengan daftar JLPT terbuka (tanos.co.uk, CC BY) dan Jisho.org.
- **7 mode kuis**
  - JP → ID — soal kanji/kana, jawab artinya
  - ID → JP — soal arti Indonesia, jawab kata Jepangnya
  - Ketik Romaji — ketik sendiri romajinya (toleran: huruf besar/kecil, spasi, dan varian vokal panjang diterima)
  - Kanji — hanya kanji yang tampil, tebak cara bacanya
  - Kana Hiragana — tebak romaji 46 huruf hiragana
  - Kana Katakana — tebak romaji 46 huruf katakana
  - Kana Campuran — hiragana + katakana sekaligus
- **2 level** — N5 dan N4, dengan pemilih level di layar mulai.
- **Skor tersimpan di browser** (localStorage) — skor terbaik tiap mode dan level, riwayat 10 ronde terakhir, lencana "Rekor baru", dan tombol hapus riwayat.
- **Tabel kana terpisah** — Tabel Hiragana dan Tabel Katakana, masing-masing 46 huruf dasar, untuk bahan hafalan.
- **Tombol Kembali** — keluar dari ronde kapan saja tanpa menyimpan skor ronde yang belum selesai.
- **Aksesibel** — kontras warna lolos WCAG AA di mode terang dan gelap.

## Cara main

1. Buka halaman, pilih level (N5 / N4) dan mode.
2. Jawab 10 soal per ronde.
3. Lihat skor akhir, kata yang salah, dan rekor terbaikmu.

## Teknologi

Satu file `index.html` saja — HTML, CSS, dan JavaScript, tanpa framework dan tanpa dependensi eksternal. Data kata dan kana tertulis langsung di dalam file sebagai data JavaScript.

## Lisensi

MIT — bebas dipakai, diubah, dan dibagikan.
