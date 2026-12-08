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

HTML, CSS, dan JavaScript biasa — tanpa framework, tanpa build step, dan tanpa dependensi eksternal (selain font Google yang dimuat dari CDN). Cukup buka `index.html` di browser, atau jalankan server statis apa saja dari folder ini.

Sejak v2, kode dipisah per tanggung jawab (separation of concerns) supaya tiap file gampang dibaca dan diubah sendiri-sendiri:

```
kuis-kotoba-n5/
├── index.html        # markup saja: struktur layar mulai, kuis, hasil,
│                     # daftar kata, tabel kana, dan "Belajar dari Halaman Ini"
├── css/
│   └── style.css     # semua gaya: token warna terang/gelap (:root),
│                     # komponen (kartu, tombol, badge, opsi jawaban),
│                     # dan perbaikan kontras (WCAG AA)
├── js/
│   ├── data.js       # HANYA DATA: WORDS_N5 (40 kata), WORDS_N4 (40 kata),
│   │                 # KANA_PAIRS (46 pasang hiragana-katakana), plus bank
│   │                 # turunannya (KANA_BANK, WORD_BANKS, ...). Tanpa logika.
│   └── app.js        # semua logika: mesin kuis, tabel konfigurasi MODES,
│                     # skor di localStorage + migrasi data lama, render layar,
│                     # dan penilaian mode ketik (toleran vokal panjang).
├── README.md
└── LICENSE
```

Urutan muat di `index.html`: `js/data.js` dulu, baru `js/app.js` — karena `app.js` memakai variabel global dari `data.js` (misalnya `WORDS_N5` dan `WORD_BANKS`). Menambah level baru (misalnya N3) tinggal menambah satu daftar kata di `data.js` dan satu entri di `WORD_BANKS`; menambah mode baru tinggal menambah satu entri di tabel `MODES` pada `app.js` — mesin kuisnya tidak perlu diubah.

## Lisensi

MIT — bebas dipakai, diubah, dan dibagikan.
