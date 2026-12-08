// ============================================================
// Kuis Kotoba N5 & N4 — app.js
// Semua logika: mesin kuis, konfigurasi mode (MODES), skor di
// localStorage + migrasi, render layar, dan mode ketik.
// Memakai data dari data.js (WORDS_N5, WORDS_N4, KANA_PAIRS,
// KANA_BANK, KANA_MODE_BANKS, WORD_BANKS) yang dimuat duluan.
// ============================================================

// Apakah mode ini mode kana? (Dipakai untuk memilih bank soal kana.)
function isKanaMode(m) {
  return m === "kana-hiragana" || m === "kana-katakana" || m === "kana-campuran";
}

var LEVELS = {
  "n5": { badge: "N5", name: "Level N5" },
  "n4": { badge: "N4", name: "Level N4" }
};

var QUESTIONS_PER_ROUND = 10;
var LETTERS = ["A", "B", "C", "D"];

// ===== Konfigurasi mode kuis =====
// Prinsip DRY: ketiga mode memakai mesin kuis yang sama (acak soal,
// nilai jawaban, hitung skor). Yang berbeda cuma "kulitnya" — apa yang
// ditampilkan sebagai soal dan apa yang jadi pilihan — dan semua
// perbedaan itu dikumpulkan di tabel MODES ini, bukan disebar sebagai
// if/else di banyak tempat.
var MODES = {
  "jp-id": {
    badge: "JP → ID",
    label: "Apa arti kata ini?",
    hint: "<strong>Mode JP → ID:</strong> muncul kata Jepang (kanji + cara baca), kamu memilih arti Indonesianya.",
    resultLabel: "Mode: Jepang → Indonesia"
  },
  "id-jp": {
    badge: "ID → JP",
    label: "Apa kata Jepang untuk arti ini?",
    hint: "<strong>Mode ID → JP:</strong> muncul arti Indonesianya, kamu memilih kata Jepang yang benar — kanji dan cara bacanya.",
    resultLabel: "Mode: Indonesia → Jepang"
  },
  "ketik": {
    badge: "Ketik",
    label: "Ketik romaji kata ini!",
    hint: "<strong>Mode Ketik Romaji:</strong> muncul kata Jepang (kanji + kana), kamu mengetik romajinya sendiri. Huruf besar/kecil bebas, dan vokal panjang boleh ditulis kyou atau kyo.",
    resultLabel: "Mode: Ketik Romaji"
  },
  "kanji": {
    badge: "Kanji",
    label: "Bagaimana cara baca kanji ini?",
    hint: "<strong>Mode Kanji:</strong> muncul kanjinya saja — kana dan romaji disembunyikan karena itulah jawabannya. Kamu memilih cara baca kana yang benar. Bank katanya mengikuti level yang dipilih (N5/N4).",
    resultLabel: "Mode: Kanji — Tebak Cara Baca"
  },
  "kana-hiragana": {
    badge: "Kana Hiragana",
    label: "Bagaimana romaji huruf hiragana ini?",
    hint: "<strong>Mode Kana Hiragana:</strong> muncul satu huruf hiragana dari tabel 46 kana dasar, kamu memilih romajinya. Mode ini tidak tergantung level N5/N4.",
    resultLabel: "Mode: Kana Hiragana — Tebak Romaji"
  },
  "kana-katakana": {
    badge: "Kana Katakana",
    label: "Bagaimana romaji huruf katakana ini?",
    hint: "<strong>Mode Kana Katakana:</strong> muncul satu huruf katakana dari tabel 46 kana dasar, kamu memilih romajinya. Mode ini tidak tergantung level N5/N4.",
    resultLabel: "Mode: Kana Katakana — Tebak Romaji"
  },
  "kana-campuran": {
    badge: "Kana Campuran",
    label: "Bagaimana romaji huruf kana ini?",
    hint: "<strong>Mode Kana Campuran:</strong> muncul satu huruf hiragana atau katakana dari tabel 46 kana dasar (total 92 huruf), kamu memilih romajinya. Ini mode kana yang lama — tantangan lanjutan setelah dua-duanya dikuasai. Mode ini tidak tergantung level N5/N4.",
    resultLabel: "Mode: Kana Campuran — Tebak Romaji"
  }
};
var MODE_KEYS = ["jp-id", "id-jp", "ketik", "kanji", "kana-hiragana", "kana-katakana", "kana-campuran"];

// Acak urutan array (Fisher–Yates), mengembalikan salinan baru.
function shuffle(arr) {
  var a = arr.slice();
  for (var i = a.length - 1; i > 0; i--) {
    var j = Math.floor(Math.random() * (i + 1));
    var t = a[i]; a[i] = a[j]; a[j] = t;
  }
  return a;
}

// Samakan bentuk romaji sebelum dibandingkan: huruf kecil semua, tanpa
// spasi, dan varian vokal panjang (ou / oo / oh / huruf ber-makron)
// dilipat jadi satu huruf — jadi "kyou", "kyo", dan "kyō" dianggap
// jawaban yang sama. Dipakai untuk jawaban ketikan DAN kunci jawaban,
// supaya perbandingannya adil.
function normalizeRomaji(s) {
  return String(s || "")
    .toLowerCase()
    .replace(/\s+/g, "")
    .replace(/ō/g, "ou").replace(/ū/g, "uu")
    .replace(/ā/g, "aa").replace(/ē/g, "ee").replace(/ī/g, "ii")
    .replace(/oh/g, "ou")
    .replace(/ou/g, "o").replace(/oo/g, "o")
    .replace(/uu/g, "u").replace(/aa/g, "a")
    .replace(/ee/g, "e").replace(/ii/g, "i");
}

// ===== State kuis =====
var level = "n5";     // level aktif: "n5" atau "n4"
var mode = "jp-id";   // mode aktif: "jp-id", "id-jp", atau "ketik"
var questions = [];   // soal ronde ini
var current = 0;      // indeks soal aktif
var score = 0;
var answered = false;
var missed = [];      // kata yang dijawab salah

// ===== Penyimpanan skor di browser (localStorage) =====
// Skor terbaik per mode + riwayat ronde disimpan sebagai teks JSON di
// localStorage, jadi tetap ada setelah halaman ditutup — tanpa backend.
// Semua akses dibungkus try/catch: kalau browser menolak (mode privat
// dan sejenisnya), kuis tetap jalan, datanya saja yang tidak tersimpan.
var STORAGE_KEY = "kotoba-n5-stats-v1";
var HISTORY_LIMIT = 10; // simpan maksimal 10 ronde terakhir

function defaultStats() {
  return {
    best: {
      "n5": { "jp-id": null, "id-jp": null, "ketik": null, "kanji": null, "kana-hiragana": null, "kana-katakana": null, "kana-campuran": null },
      "n4": { "jp-id": null, "id-jp": null, "ketik": null, "kanji": null, "kana-hiragana": null, "kana-katakana": null, "kana-campuran": null }
    },
    history: []
  };
}

function loadStats() {
  try {
    var raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultStats();
    var data = JSON.parse(raw);
    if (!data || !data.best || !Array.isArray(data.history)) return defaultStats();
    // Migrasi data lama: dulu rekor disimpan rata per mode saja
    // (best: { "jp-id": ... }) dan itu semua ronde N5 — pindahkan ke
    // best.n5 supaya rekor lama tidak hilang saat struktur per level masuk.
    if (!data.best.n5 && !data.best.n4) {
      var migrated = defaultStats();
      MODE_KEYS.forEach(function (k) {
        if (k in data.best) migrated.best.n5[k] = data.best[k];
      });
      // Rekor mode "kana" lama (sebelum dipisah) = mode campuran sekarang.
      if ("kana" in data.best) migrated.best.n5["kana-campuran"] = data.best["kana"];
      migrated.history = data.history.map(function (h) {
        return { level: h.level || "n5", mode: h.mode === "kana" ? "kana-campuran" : h.mode, score: h.score, total: h.total, at: h.at };
      });
      return migrated;
    }
    // Lengkapi kunci yang belum ada (mis. level/mode baru).
    var fresh = defaultStats();
    ["n5", "n4"].forEach(function (lv) {
      if (!data.best[lv]) data.best[lv] = fresh.best[lv];
      MODE_KEYS.forEach(function (k) {
        if (!(k in data.best[lv])) data.best[lv][k] = null;
      });
      // Migrasi mode Kana yang dipisah: rekor mode "kana" lama adalah
      // rekor mode campuran (soalnya memang campuran dulu), jadi
      // pindahkan ke "kana-campuran" supaya tidak hilang.
      if ("kana" in data.best[lv]) {
        if (data.best[lv]["kana-campuran"] === null || data.best[lv]["kana-campuran"] === undefined) {
          data.best[lv]["kana-campuran"] = data.best[lv]["kana"];
        }
        delete data.best[lv]["kana"];
      }
    });
    // Entri riwayat lama yang berlabel mode "kana" juga dipindahkan
    // ke mode campuran.
    data.history.forEach(function (h) {
      if (!h.level) h.level = "n5";
      if (h.mode === "kana") h.mode = "kana-campuran";
    });
    return data;
  } catch (e) {
    return defaultStats();
  }
}

function saveStats() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(stats));
  } catch (e) { /* penyimpanan tidak tersedia — abaikan */ }
}

var stats = loadStats();

// Catat hasil satu ronde: perbarui skor terbaik mode ini dan tambahkan
// entri baru di depan riwayat. Mengembalikan true kalau ini rekor baru.
function recordRound() {
  var prev = stats.best[level][mode];
  var isNewBest = prev === null || prev === undefined || score > prev;
  if (isNewBest) stats.best[level][mode] = score;
  stats.history.unshift({ level: level, mode: mode, score: score, total: questions.length, at: Date.now() });
  if (stats.history.length > HISTORY_LIMIT) stats.history.length = HISTORY_LIMIT;
  saveStats();
  return isNewBest;
}

function formatBest(value) {
  return value === null || value === undefined ? "—" : value + " / " + QUESTIONS_PER_ROUND;
}

function formatWhen(ts) {
  var d = new Date(ts);
  return d.toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" }) +
    " · " + d.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" });
}

// Gambar sampai 5 ronde terakhir ke dalam sebuah <ul class="history">.
function renderHistoryInto(listEl) {
  listEl.innerHTML = "";
  stats.history.slice(0, 5).forEach(function (h) {
    var li = document.createElement("li");
    var left = document.createElement("span");
    var modeEl = document.createElement("span");
    modeEl.className = "h-mode";
    modeEl.textContent = (LEVELS[h.level] ? LEVELS[h.level].badge : "N5") + " · " + (MODES[h.mode] ? MODES[h.mode].badge : h.mode);
    var scoreEl = document.createElement("span");
    scoreEl.className = "h-score";
    scoreEl.textContent = h.score + "/" + h.total;
    left.appendChild(modeEl);
    left.appendChild(document.createTextNode(" · "));
    left.appendChild(scoreEl);
    var right = document.createElement("span");
    right.className = "h-date";
    right.textContent = formatWhen(h.at);
    li.appendChild(left);
    li.appendChild(right);
    listEl.appendChild(li);
  });
}

// Segarkan panel rekor & riwayat di layar mulai. Rekor yang ditampilkan
// adalah rekor level yang sedang dipilih; riwayat menampilkan semua level.
function renderStatsPanel() {
  document.getElementById("stats-level-label").textContent = LEVELS[level].name;
  document.getElementById("best-jp-id").textContent = formatBest(stats.best[level]["jp-id"]);
  document.getElementById("best-id-jp").textContent = formatBest(stats.best[level]["id-jp"]);
  document.getElementById("best-ketik").textContent = formatBest(stats.best[level]["ketik"]);
  document.getElementById("best-kanji").textContent = formatBest(stats.best[level]["kanji"]);
  document.getElementById("best-kana-hiragana").textContent = formatBest(stats.best[level]["kana-hiragana"]);
  document.getElementById("best-kana-katakana").textContent = formatBest(stats.best[level]["kana-katakana"]);
  document.getElementById("best-kana-campuran").textContent = formatBest(stats.best[level]["kana-campuran"]);
  var hasData = stats.history.length > 0;
  document.getElementById("stats-empty").classList.toggle("hidden", hasData);
  document.getElementById("btn-clear-history").classList.toggle("hidden", !hasData);
  renderHistoryInto(document.getElementById("history-list"));
}

var el = {
  start: document.getElementById("screen-start"),
  quiz: document.getElementById("screen-quiz"),
  result: document.getElementById("screen-result"),
  counter: document.getElementById("q-counter"),
  scoreLive: document.getElementById("q-score"),
  progress: document.getElementById("q-progress"),
  modeBadge: document.getElementById("q-mode"),
  label: document.getElementById("q-label"),
  word: document.getElementById("q-word"),
  reading: document.getElementById("q-reading"),
  kana: document.getElementById("q-kana"),
  romaji: document.getElementById("q-romaji"),
  options: document.getElementById("q-options"),
  feedback: document.getElementById("q-feedback"),
  nextRow: document.getElementById("next-row"),
  btnNext: document.getElementById("btn-next"),
  modeHint: document.getElementById("mode-hint"),
  resultMode: document.getElementById("r-mode"),
  typeBox: document.getElementById("type-box"),
  typeInput: document.getElementById("type-input"),
  btnCheck: document.getElementById("btn-check"),
  modeBtns: {
    "jp-id": document.getElementById("mode-jp-id"),
    "id-jp": document.getElementById("mode-id-jp"),
    "ketik": document.getElementById("mode-ketik"),
    "kanji": document.getElementById("mode-kanji"),
    "kana-hiragana": document.getElementById("mode-kana-hiragana"),
    "kana-katakana": document.getElementById("mode-kana-katakana"),
    "kana-campuran": document.getElementById("mode-kana-campuran")
  },
  levelBtns: {
    "n5": document.getElementById("level-n5"),
    "n4": document.getElementById("level-n4")
  },
  levelBadge: document.getElementById("q-level"),
  statWords: document.getElementById("stat-words")
};

// Ganti level aktif + segarkan pemilih level, jumlah kata, panel rekor,
// dan daftar kata di bawah — semuanya mengikuti level yang dipilih.
function setLevel(next) {
  level = next;
  Object.keys(el.levelBtns).forEach(function (key) {
    var active = key === level;
    el.levelBtns[key].classList.toggle("is-active", active);
    el.levelBtns[key].setAttribute("aria-pressed", active ? "true" : "false");
  });
  el.statWords.textContent = WORD_BANKS[level].length;
  renderStatsPanel();
  renderWordList();
}

// Ganti mode aktif + segarkan tampilan pemilih mode di layar mulai.
function setMode(next) {
  mode = next;
  Object.keys(el.modeBtns).forEach(function (key) {
    var active = key === mode;
    el.modeBtns[key].classList.toggle("is-active", active);
    el.modeBtns[key].setAttribute("aria-pressed", active ? "true" : "false");
  });
  el.modeHint.innerHTML = MODES[mode].hint;
}

function showScreen(name) {
  el.start.classList.toggle("hidden", name !== "start");
  el.quiz.classList.toggle("hidden", name !== "quiz");
  el.result.classList.toggle("hidden", name !== "result");
}

function startQuiz() {
  // Mode kana memakai bank kananya sendiri (hiragana saja, katakana
  // saja, atau campuran — tidak tergantung level); mode lain memakai
  // bank kata level yang dipilih.
  var bank = isKanaMode(mode) ? KANA_MODE_BANKS[mode] : WORD_BANKS[level];
  // Pilihan disimpan sebagai objek kata utuh (bukan teks), supaya satu
  // pembuat soal ini bisa melayani tiga mode: renderQuestion() tinggal
  // memutuskan bidang mana yang ditampilkan (id untuk JP→ID, jp+kana
  // untuk ID→JP) dan answer() membandingkan objeknya langsung.
  questions = shuffle(bank).slice(0, QUESTIONS_PER_ROUND).map(function (w) {
    // 3 pengecoh acak dari kata lain di bank yang sama + jawaban benar.
    // Di mode Kana/Kanji pengecoh harus beda bunyi dari jawaban:
    // あ dan ア sama-sama dibaca "a", jadi tanpa saringan ini bisa
    // muncul dua pilihan yang bunyinya sama tapi salah satunya
    // dianggap salah.
    var keyOf = isKanaMode(mode) ? function (x) { return x.romaji; }
      : mode === "kanji" ? function (x) { return x.kana; }
      : null;
    var pool = bank.filter(function (x) { return x !== w && (!keyOf || keyOf(x) !== keyOf(w)); });
    if (keyOf) {
      var seen = {};
      pool = pool.filter(function (x) {
        if (seen[keyOf(x)]) return false;
        seen[keyOf(x)] = true;
        return true;
      });
    }
    var distractors = shuffle(pool).slice(0, 3);
    return { word: w, options: shuffle(distractors.concat([w])) };
  });
  current = 0;
  score = 0;
  missed = [];
  showScreen("quiz");
  renderQuestion();
}

function renderQuestion() {
  var q = questions[current];
  var cfg = MODES[mode];
  answered = false;
  el.counter.textContent = "Soal " + (current + 1) + " dari " + questions.length;
  el.scoreLive.textContent = "Skor: " + score;
  el.progress.style.width = (current / questions.length * 100) + "%";
  el.modeBadge.textContent = cfg.badge;
  el.levelBadge.textContent = LEVELS[level].badge;
  el.label.textContent = cfg.label;

  if (mode === "id-jp") {
    // Soal = arti Indonesia. Baris bacaan disembunyikan (isinya jawaban),
    // tapi tingginya dipertahankan supaya tata letak tidak melompat.
    el.word.textContent = q.word.id;
    el.word.classList.add("is-id");
    el.word.classList.remove("jp");
    el.reading.classList.add("is-hidden");
    el.reading.classList.remove("hide-romaji");
  } else if (mode === "kanji") {
    // Soal = kanji SAJA. Kana + romaji adalah jawabannya, jadi baris
    // bacaan disembunyikan penuh (tingginya tetap dipertahankan).
    el.word.textContent = q.word.jp;
    el.word.classList.remove("is-id");
    el.word.classList.add("jp");
    el.reading.classList.add("is-hidden");
    el.reading.classList.remove("hide-romaji");
  } else if (isKanaMode(mode)) {
    // Soal = satu huruf kana (hiragana, katakana, atau campuran,
    // tergantung mode). Baris bacaan hanya menampilkan jenisnya
    // (Hiragana/Katakana) — romaji disembunyikan karena itu jawabannya.
    el.word.textContent = q.word.jp;
    el.word.classList.remove("is-id");
    el.word.classList.add("jp");
    el.reading.classList.remove("is-hidden");
    el.reading.classList.add("hide-romaji");
    el.kana.textContent = q.word.kana;
  } else if (mode === "ketik") {
    // Soal = kata Jepang. Kana tetap tampil, tapi romaji disembunyikan —
    // romaji-lah yang harus diketik pemain.
    el.word.textContent = q.word.jp;
    el.word.classList.remove("is-id");
    el.word.classList.add("jp");
    el.reading.classList.remove("is-hidden");
    el.reading.classList.add("hide-romaji");
    el.kana.textContent = q.word.kana;
  } else {
    el.word.textContent = q.word.jp;
    el.word.classList.remove("is-id");
    el.word.classList.add("jp");
    el.reading.classList.remove("is-hidden");
    el.reading.classList.remove("hide-romaji");
    el.kana.textContent = q.word.kana;
    el.romaji.textContent = " · " + q.word.romaji;
  }

  // Mode ketik memakai kotak input; dua mode lain memakai tombol pilihan.
  var isType = mode === "ketik";
  el.options.classList.toggle("hidden", isType);
  el.typeBox.classList.toggle("hidden", !isType);
  if (isType) {
    el.typeInput.value = "";
    el.typeInput.disabled = false;
    el.typeInput.classList.remove("is-correct", "is-wrong");
    el.btnCheck.disabled = false;
  }

  el.feedback.className = "feedback";
  el.feedback.innerHTML = "";
  el.nextRow.classList.remove("show");
  el.options.innerHTML = "";

  q.options.forEach(function (optWord, i) {
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "option";
    var letter = document.createElement("span");
    letter.className = "letter";
    letter.textContent = LETTERS[i];
    var label = document.createElement("span");
    if (mode === "id-jp") {
      // Pilihan = kata Jepang: kanji besar, kana kecil di bawahnya.
      var main = document.createElement("span");
      main.className = "opt-main jp";
      main.textContent = optWord.jp;
      var sub = document.createElement("span");
      sub.className = "opt-sub jp";
      sub.textContent = optWord.kana;
      label.appendChild(main);
      label.appendChild(sub);
    } else if (mode === "kanji") {
      // Pilihan = cara baca kana saja (tanpa romaji, supaya tetap menebak).
      label.className = "jp";
      label.textContent = optWord.kana;
    } else if (isKanaMode(mode)) {
      // Pilihan = romaji huruf kana (id pada data kana = romajinya).
      label.textContent = optWord.id;
    } else {
      label.textContent = optWord.id;
    }
    btn.appendChild(letter);
    btn.appendChild(label);
    btn.addEventListener("click", function () { answer(btn, optWord); });
    el.options.appendChild(btn);
  });

  if (isType) el.typeInput.focus();
}

function answer(btn, chosenWord) {
  if (answered) return;
  answered = true;
  var q = questions[current];
  var correct = chosenWord === q.word;

  var buttons = el.options.querySelectorAll(".option");
  buttons.forEach(function (b, i) {
    b.disabled = true;
    if (q.options[i] === q.word) b.classList.add("is-correct");
    else if (b === btn) b.classList.add("is-wrong");
    else b.classList.add("is-dim");
  });

  // Kalimat penjelasan selalu menampilkan pasangan lengkapnya supaya
  // tetap belajar dua arah. Di mode Kana pasangannya adalah huruf +
  // jenisnya + romaji; di mode lain kanji, kana, romaji, dan arti.
  var fact;
  if (isKanaMode(mode)) {
    fact = "<span class=\"jp\">" + q.word.jp + "</span> adalah huruf " + q.word.kana + " dan dibaca \"" + q.word.romaji + "\".";
  } else if (mode === "kanji") {
    fact = "<span class=\"jp\">" + q.word.jp + "</span> dibaca <span class=\"jp\">" + q.word.kana + "</span> (" + q.word.romaji + ") dan artinya \"" + q.word.id + "\".";
  } else {
    fact = "<span class=\"jp\">" + q.word.jp + "</span> (" + q.word.kana + " · " + q.word.romaji + ") artinya \"" + q.word.id + "\".";
  }
  if (correct) {
    score++;
    el.feedback.className = "feedback show good";
    el.feedback.innerHTML = "<strong>Benar! 🎉</strong>" + fact;
  } else {
    missed.push(q.word);
    el.feedback.className = "feedback show bad";
    el.feedback.innerHTML = "<strong>Belum tepat.</strong>Jawaban yang benar: " + fact;
  }
  el.scoreLive.textContent = "Skor: " + score;
  el.progress.style.width = ((current + 1) / questions.length * 100) + "%";
  el.btnNext.textContent = current === questions.length - 1 ? "Lihat Hasil →" : "Soal Berikutnya →";
  el.nextRow.classList.add("show");
  el.btnNext.focus();
}

// Penilaian untuk mode ketik: romaji yang diketik dibandingkan dengan
// kunci setelah dua-duanya dinormalisasi (lihat normalizeRomaji), jadi
// perbedaan huruf besar/kecil, spasi, dan cara menulis vokal panjang
// tidak membuat jawaban yang benar terasa salah.
function answerTyped() {
  if (answered) return;
  var typed = el.typeInput.value;
  if (!typed.trim()) { el.typeInput.focus(); return; } // masih kosong: belum dihitung jawaban
  answered = true;
  var q = questions[current];
  var correct = normalizeRomaji(typed) === normalizeRomaji(q.word.romaji);

  el.typeInput.disabled = true;
  el.btnCheck.disabled = true;
  el.typeInput.classList.add(correct ? "is-correct" : "is-wrong");

  var fact = "<span class=\"jp\">" + q.word.jp + "</span> (" + q.word.kana + " · " + q.word.romaji + ") artinya \"" + q.word.id + "\".";
  if (correct) {
    score++;
    el.feedback.className = "feedback show good";
    el.feedback.innerHTML = "<strong>Benar! 🎉</strong>" + fact;
  } else {
    missed.push(q.word);
    el.feedback.className = "feedback show bad";
    el.feedback.innerHTML = "<strong>Belum tepat.</strong>Romaji yang benar: " + fact;
  }
  el.scoreLive.textContent = "Skor: " + score;
  el.progress.style.width = ((current + 1) / questions.length * 100) + "%";
  el.btnNext.textContent = current === questions.length - 1 ? "Lihat Hasil →" : "Soal Berikutnya →";
  el.nextRow.classList.add("show");
  el.btnNext.focus();
}

function nextQuestion() {
  current++;
  if (current >= questions.length) showResult();
  else renderQuestion();
}

function showResult() {
  showScreen("result");
  // Simpan ronde ini dulu (skor terbaik + riwayat), baru tampilkan.
  var isNewBest = recordRound();
  el.resultMode.textContent = (isKanaMode(mode) ? "Tabel Kana" : LEVELS[level].name) + " · " + MODES[mode].resultLabel;
  document.getElementById("r-best").textContent =
    "Skor terbaikmu di level & mode ini: " + stats.best[level][mode] + " / " + questions.length;
  document.getElementById("r-newbest").classList.toggle("hidden", !isNewBest);
  renderHistoryInto(document.getElementById("r-history-list"));
  renderStatsPanel();
  document.getElementById("r-score").textContent = score;
  var verdict, sub;
  if (score === 10) {
    verdict = "Sempurna! 🏆";
    sub = "すごい! Kamu menguasai semua kata di ronde ini.";
  } else if (score >= 8) {
    verdict = "Kerja bagus! 🎉";
    sub = "Sedikit lagi sempurna. Kata yang masih salah bisa dihafal dari daftar di bawah.";
  } else if (score >= 5) {
    verdict = "Lumayan, terus latihan! 💪";
    sub = "Setengah jalan. Coba hafalkan dulu daftar katanya, lalu main lagi.";
  } else {
    verdict = "Tidak apa-apa, namanya juga belajar 🌱";
    sub = "Lihat daftar kata di bawah sebentar, lalu coba lagi — pasti naik skornya.";
  }
  document.getElementById("r-verdict").textContent = verdict;
  document.getElementById("r-sub").textContent = sub;

  var box = document.getElementById("r-missed");
  box.querySelector("h3").textContent = isKanaMode(mode)
    ? "Huruf yang tadi salah — sempatkan dihafal lagi:"
    : "Kata yang tadi salah — sempatkan dihafal lagi:";
  var list = document.getElementById("r-missed-list");
  list.innerHTML = "";
  if (missed.length > 0) {
    box.classList.remove("hidden");
    missed.forEach(function (w) {
      var li = document.createElement("li");
      li.innerHTML = "<span class=\"jp\"></span> ";
      li.querySelector(".jp").textContent = w.jp;
      if (isKanaMode(mode)) {
        li.appendChild(document.createTextNode("(" + w.kana + ") dibaca \"" + w.romaji + "\""));
      } else {
        li.appendChild(document.createTextNode("(" + w.romaji + ") = " + w.id));
      }
      list.appendChild(li);
    });
  } else {
    box.classList.add("hidden");
  }
}

// ===== Daftar kata di bawah kuis =====
// Digambar ulang setiap kali level berganti, dari bank kata level itu.
function renderWordList() {
  document.getElementById("wordlist-title").textContent = "Daftar Kata " + LEVELS[level].badge;
  document.getElementById("wordlist-sub").textContent =
    "Semua kata " + LEVELS[level].name + " yang dipakai di kuis ini. Ganti level di atas untuk melihat daftar kata level lainnya. Hafalkan dulu di sini, lalu uji di kuisnya.";
  var grid = document.getElementById("word-grid");
  grid.innerHTML = "";
  WORD_BANKS[level].forEach(function (w) {
    var card = document.createElement("div");
    card.className = "word-card";
    var wEl = document.createElement("div");
    wEl.className = "w jp";
    wEl.textContent = w.jp;
    var rEl = document.createElement("div");
    rEl.className = "r";
    rEl.innerHTML = "<span class=\"jp\"></span> · ";
    rEl.querySelector(".jp").textContent = w.kana;
    rEl.appendChild(document.createTextNode(w.romaji));
    var mEl = document.createElement("div");
    mEl.className = "m";
    mEl.textContent = w.id;
    card.appendChild(wEl);
    card.appendChild(rEl);
    card.appendChild(mEl);
    grid.appendChild(card);
  });
}

// ===== Tabel kana di bawah kuis =====
// Digambar sekali dari KANA_PAIRS, tapi sekarang dipisah jadi dua
// tabel: hiragana (p[0]) masuk ke grid hiragana, katakana (p[1])
// masuk ke grid katakana, romaji-nya (p[2]) sama untuk keduanya.
// Datanya tetap satu sumber (KANA_PAIRS) — yang dipisah cuma
// tampilannya, jadi tidak ada data yang diduplikasi.
function makeKanaCard(glyph, romaji) {
  var card = document.createElement("div");
  card.className = "word-card";
  var wEl = document.createElement("div");
  wEl.className = "w jp";
  wEl.textContent = glyph;
  var mEl = document.createElement("div");
  mEl.className = "m";
  mEl.textContent = romaji;
  card.appendChild(wEl);
  card.appendChild(mEl);
  return card;
}

function renderKanaChart() {
  var hGrid = document.getElementById("hiragana-grid");
  var kGrid = document.getElementById("katakana-grid");
  if (!hGrid || !kGrid) return;
  hGrid.innerHTML = "";
  kGrid.innerHTML = "";
  KANA_PAIRS.forEach(function (p) {
    hGrid.appendChild(makeKanaCard(p[0], p[2]));
    kGrid.appendChild(makeKanaCard(p[1], p[2]));
  });
}

// ===== Tombol-tombol =====
Object.keys(el.levelBtns).forEach(function (key) {
  el.levelBtns[key].addEventListener("click", function () { setLevel(key); });
});
Object.keys(el.modeBtns).forEach(function (key) {
  el.modeBtns[key].addEventListener("click", function () { setMode(key); });
});
setMode("jp-id"); // mode awal + isi teks petunjuk mode
setLevel("n5"); // level awal + gambar panel rekor & daftar kata N5
renderKanaChart(); // gambar tabel kana sekali (tidak tergantung level)
document.getElementById("btn-start").addEventListener("click", startQuiz);
el.btnCheck.addEventListener("click", answerTyped);
el.typeInput.addEventListener("keydown", function (e) {
  if (e.key === "Enter") answerTyped();
});

// ===== Tombol hapus riwayat =====
// Dua langkah, tanpa kotak dialog bawaan browser: klik pertama
// "mempersenjatai" tombol,
// klik kedua dalam 3 detik benar-benar menghapus. Kalau dibiarkan,
// tombol kembali seperti semula.
var clearArmed = false;
var clearTimer = null;
var btnClear = document.getElementById("btn-clear-history");
function resetClearButton() {
  clearArmed = false;
  btnClear.textContent = "Hapus Riwayat";
  btnClear.classList.remove("is-armed");
  if (clearTimer) { clearTimeout(clearTimer); clearTimer = null; }
}
btnClear.addEventListener("click", function () {
  if (!clearArmed) {
    clearArmed = true;
    btnClear.textContent = "Yakin? Klik lagi untuk menghapus";
    btnClear.classList.add("is-armed");
    clearTimer = setTimeout(resetClearButton, 3000);
    return;
  }
  stats = defaultStats();
  saveStats();
  renderStatsPanel();
  resetClearButton();
});
// Tombol kembali di layar kuis: keluar dari ronde yang sedang berjalan
// dan balik ke layar mulai. Ronde yang ditinggalkan di tengah jalan
// TIDAK dicatat ke rekor & riwayat — recordRound() hanya dipanggil
// dari showResult(), jadi cukup tampilkan lagi layar mulai.
document.getElementById("btn-back-quiz").addEventListener("click", function () {
  showScreen("start");
  renderStatsPanel();
  window.scrollTo({ top: 0, behavior: "smooth" });
});
document.getElementById("btn-again").addEventListener("click", startQuiz);
document.getElementById("btn-change-mode").addEventListener("click", function () {
  showScreen("start");
  window.scrollTo({ top: 0, behavior: "smooth" });
});
el.btnNext.addEventListener("click", nextQuestion);
document.getElementById("btn-review").addEventListener("click", function () {
  document.getElementById("wordlist").scrollIntoView({ behavior: "smooth" });
});
