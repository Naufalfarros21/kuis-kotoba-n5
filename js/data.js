// ============================================================
// Kuis Kotoba N5 & N4 — data.js
// HANYA DATA: bank kata per level dan data kana.
// Jangan taruh logika di sini. File ini dimuat SEBELUM app.js,
// dan app.js memakai variabel global di bawah ini.
// ============================================================

// ===== Bank kata: kata Jepang, cara baca (kana), romaji, arti Indonesia =====
// Satu daftar per level, dikumpulkan di WORD_BANKS di bawah. Menambah
// level baru = menambah satu daftar di sini, tanpa mengubah mesin kuis.
var WORDS_N5 = [
  { jp: "水", kana: "みず", romaji: "mizu", id: "air" },
  { jp: "犬", kana: "いぬ", romaji: "inu", id: "anjing" },
  { jp: "猫", kana: "ねこ", romaji: "neko", id: "kucing" },
  { jp: "学校", kana: "がっこう", romaji: "gakkou", id: "sekolah" },
  { jp: "先生", kana: "せんせい", romaji: "sensei", id: "guru" },
  { jp: "友達", kana: "ともだち", romaji: "tomodachi", id: "teman" },
  { jp: "本", kana: "ほん", romaji: "hon", id: "buku" },
  { jp: "車", kana: "くるま", romaji: "kuruma", id: "mobil" },
  { jp: "電車", kana: "でんしゃ", romaji: "densha", id: "kereta listrik" },
  { jp: "雨", kana: "あめ", romaji: "ame", id: "hujan" },
  { jp: "山", kana: "やま", romaji: "yama", id: "gunung" },
  { jp: "川", kana: "かわ", romaji: "kawa", id: "sungai" },
  { jp: "海", kana: "うみ", romaji: "umi", id: "laut" },
  { jp: "空", kana: "そら", romaji: "sora", id: "langit" },
  { jp: "花", kana: "はな", romaji: "hana", id: "bunga" },
  { jp: "木", kana: "き", romaji: "ki", id: "pohon" },
  { jp: "食べる", kana: "たべる", romaji: "taberu", id: "makan" },
  { jp: "飲む", kana: "のむ", romaji: "nomu", id: "minum" },
  { jp: "行く", kana: "いく", romaji: "iku", id: "pergi" },
  { jp: "来る", kana: "くる", romaji: "kuru", id: "datang" },
  { jp: "見る", kana: "みる", romaji: "miru", id: "melihat" },
  { jp: "聞く", kana: "きく", romaji: "kiku", id: "mendengar" },
  { jp: "買う", kana: "かう", romaji: "kau", id: "membeli" },
  { jp: "読む", kana: "よむ", romaji: "yomu", id: "membaca" },
  { jp: "書く", kana: "かく", romaji: "kaku", id: "menulis" },
  { jp: "今日", kana: "きょう", romaji: "kyou", id: "hari ini" },
  { jp: "明日", kana: "あした", romaji: "ashita", id: "besok" },
  { jp: "昨日", kana: "きのう", romaji: "kinou", id: "kemarin" },
  { jp: "朝", kana: "あさ", romaji: "asa", id: "pagi" },
  { jp: "夜", kana: "よる", romaji: "yoru", id: "malam" },
  { jp: "大きい", kana: "おおきい", romaji: "ookii", id: "besar" },
  { jp: "小さい", kana: "ちいさい", romaji: "chiisai", id: "kecil" },
  { jp: "新しい", kana: "あたらしい", romaji: "atarashii", id: "baru" },
  { jp: "古い", kana: "ふるい", romaji: "furui", id: "tua (untuk benda)" },
  { jp: "高い", kana: "たかい", romaji: "takai", id: "mahal" },
  { jp: "安い", kana: "やすい", romaji: "yasui", id: "murah" },
  { jp: "家", kana: "いえ", romaji: "ie", id: "rumah" },
  { jp: "店", kana: "みせ", romaji: "mise", id: "toko" },
  { jp: "駅", kana: "えき", romaji: "eki", id: "stasiun" },
  { jp: "お金", kana: "おかね", romaji: "okane", id: "uang" }
];

var WORDS_N4 = [
  { jp: "会議", kana: "かいぎ", romaji: "kaigi", id: "rapat" },
  { jp: "準備", kana: "じゅんび", romaji: "junbi", id: "persiapan" },
  { jp: "連絡", kana: "れんらく", romaji: "renraku", id: "menghubungi / kontak" },
  { jp: "相談", kana: "そうだん", romaji: "soudan", id: "konsultasi" },
  { jp: "経験", kana: "けいけん", romaji: "keiken", id: "pengalaman" },
  { jp: "理由", kana: "りゆう", romaji: "riyuu", id: "alasan" },
  { jp: "予定", kana: "よてい", romaji: "yotei", id: "rencana / jadwal" },
  { jp: "約束", kana: "やくそく", romaji: "yakusoku", id: "janji" },
  { jp: "説明", kana: "せつめい", romaji: "setsumei", id: "penjelasan" },
  { jp: "紹介", kana: "しょうかい", romaji: "shoukai", id: "perkenalan" },
  { jp: "案内", kana: "あんない", romaji: "annai", id: "panduan / petunjuk" },
  { jp: "運転", kana: "うんてん", romaji: "unten", id: "mengemudi" },
  { jp: "事故", kana: "じこ", romaji: "jiko", id: "kecelakaan" },
  { jp: "安全", kana: "あんぜん", romaji: "anzen", id: "aman" },
  { jp: "危険", kana: "きけん", romaji: "kiken", id: "bahaya" },
  { jp: "必要", kana: "ひつよう", romaji: "hitsuyou", id: "perlu / diperlukan" },
  { jp: "自由", kana: "じゆう", romaji: "jiyuu", id: "bebas / kebebasan" },
  { jp: "特別", kana: "とくべつ", romaji: "tokubetsu", id: "istimewa / khusus" },
  { jp: "最近", kana: "さいきん", romaji: "saikin", id: "akhir-akhir ini" },
  { jp: "予約", kana: "よやく", romaji: "yoyaku", id: "reservasi" },
  { jp: "答え", kana: "こたえ", romaji: "kotae", id: "jawaban" },
  { jp: "生活", kana: "せいかつ", romaji: "seikatsu", id: "kehidupan sehari-hari" },
  { jp: "世界", kana: "せかい", romaji: "sekai", id: "dunia" },
  { jp: "文化", kana: "ぶんか", romaji: "bunka", id: "budaya" },
  { jp: "歴史", kana: "れきし", romaji: "rekishi", id: "sejarah" },
  { jp: "社会", kana: "しゃかい", romaji: "shakai", id: "masyarakat" },
  { jp: "政治", kana: "せいじ", romaji: "seiji", id: "politik" },
  { jp: "経済", kana: "けいざい", romaji: "keizai", id: "ekonomi" },
  { jp: "場合", kana: "ばあい", romaji: "baai", id: "situasi / kasus" },
  { jp: "計画", kana: "けいかく", romaji: "keikaku", id: "rencana / proyek" },
  { jp: "放送", kana: "ほうそう", romaji: "housou", id: "siaran" },
  { jp: "美術館", kana: "びじゅつかん", romaji: "bijutsukan", id: "museum seni" },
  { jp: "警察", kana: "けいさつ", romaji: "keisatsu", id: "polisi" },
  { jp: "原因", kana: "げんいん", romaji: "genin", id: "penyebab" },
  { jp: "挨拶", kana: "あいさつ", romaji: "aisatsu", id: "salam" },
  { jp: "驚く", kana: "おどろく", romaji: "odoroku", id: "terkejut" },
  { jp: "忘れ物", kana: "わすれもの", romaji: "wasuremono", id: "barang yang tertinggal" },
  { jp: "復習", kana: "ふくしゅう", romaji: "fukushuu", id: "mengulang pelajaran" },
  { jp: "遠慮", kana: "えんりょ", romaji: "enryo", id: "sungkan / menahan diri" },
  { jp: "失敗", kana: "しっぱい", romaji: "shippai", id: "kegagalan" }
];

// ===== Bank kana: 46 kana dasar, hiragana + katakana =====
// Bentuk datanya sengaja dibuat sama dengan bank kata ({ jp, kana,
// romaji, id }) supaya mesin kuis yang sama bisa memakainya:
// jp = huruf kananya, kana = jenisnya (Hiragana/Katakana),
// romaji & id = romaji-nya (itulah jawaban di mode Kana).
var KANA_PAIRS = [
  ["あ","ア","a"],["い","イ","i"],["う","ウ","u"],["え","エ","e"],["お","オ","o"],
  ["か","カ","ka"],["き","キ","ki"],["く","ク","ku"],["け","ケ","ke"],["こ","コ","ko"],
  ["さ","サ","sa"],["し","シ","shi"],["す","ス","su"],["せ","セ","se"],["そ","ソ","so"],
  ["た","タ","ta"],["ち","チ","chi"],["つ","ツ","tsu"],["て","テ","te"],["と","ト","to"],
  ["な","ナ","na"],["に","ニ","ni"],["ぬ","ヌ","nu"],["ね","ネ","ne"],["の","ノ","no"],
  ["は","ハ","ha"],["ひ","ヒ","hi"],["ふ","フ","fu"],["へ","ヘ","he"],["ほ","ホ","ho"],
  ["ま","マ","ma"],["み","ミ","mi"],["む","ム","mu"],["め","メ","me"],["も","モ","mo"],
  ["や","ヤ","ya"],["ゆ","ユ","yu"],["よ","ヨ","yo"],
  ["ら","ラ","ra"],["り","リ","ri"],["る","ル","ru"],["れ","レ","re"],["ろ","ロ","ro"],
  ["わ","ワ","wa"],["を","ヲ","wo"],["ん","ン","n"]
];
var KANA_BANK = [];
KANA_PAIRS.forEach(function (p) {
  KANA_BANK.push({ jp: p[0], kana: "Hiragana", romaji: p[2], id: p[2] });
  KANA_BANK.push({ jp: p[1], kana: "Katakana", romaji: p[2], id: p[2] });
});
// Bank per mode kana: hiragana saja (46), katakana saja (46), dan
// campuran (92 = KANA_BANK utuh). Disaring dari KANA_BANK yang sama,
// jadi data kananya tidak digandakan.
var HIRAGANA_BANK = KANA_BANK.filter(function (x) { return x.kana === "Hiragana"; });
var KATAKANA_BANK = KANA_BANK.filter(function (x) { return x.kana === "Katakana"; });
var KANA_MODE_BANKS = {
  "kana-hiragana": HIRAGANA_BANK,
  "kana-katakana": KATAKANA_BANK,
  "kana-campuran": KANA_BANK
};

var WORD_BANKS = { "n5": WORDS_N5, "n4": WORDS_N4 };
