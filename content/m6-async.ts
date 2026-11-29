/**
 * M6 — ASYNC-1: PROMISE & AWAIT. 30 level, 8 tahap.
 * Tingkatan MID.
 *
 * MATERI (`content/daftar-materi.ts`):
 *   "Menunggu pekerjaan yang butuh waktu dengan Promise, then, catch, dan await."
 *
 * ==================================================================
 * BEDA DARI SEMUA MATERI SEBELUMNYA
 * ==================================================================
 *
 *   P1–M2 : kode berjalan sampai habis, lalu nilainya dibaca.
 *   M3–M4 : kode mengubah DOM secara langsung.
 *   M5    : kode hanya MENDAFTARKAN fungsi; soal memicunya.
 *   M6    : kode MENGERJAKAN sesuatu yang selesai BELAKANGAN. Hasilnya belum
 *           ada pada saat baris berikutnya berjalan.
 *
 * Inilah sebabnya M6 tidak bisa diajarkan dengan soal "tulis lalu baca":
 * seluruh pelajarannya adalah TENTANG selang waktu itu.
 *
 * ==================================================================
 * BATAS MESIN YANG DIUKUR — DAN KARENA ITU BATAS MATERI INI
 * ==================================================================
 *
 * Semua angka di bawah berasal dari skrip yang ikut di-commit
 * (`scripts/_cek-api-m6-baru.ts`, `scripts/_selidik-bisa-dibedakan.ts`), dan
 * dicatat di `docs/_temuan-m6-timer.md`.
 *
 * 1. `await` pada `Promise` yang SELESAI SENDIRI didukung penuh:
 *    `Promise.resolve`, `new Promise(r => r(...))`, `async function`,
 *    `Promise.all`.
 *
 * 2. `await` pada TIMER **TIDAK** didukung — jalan buntu, karena timer di
 *    sandbox ini MAYA: waktu baru dimajukan sesudah kode selesai. Bentuk
 *    `function tunggu(ms) { return new Promise(r => setTimeout(r, ms)) }`
 *    MENGGANTUNG. Itu pola paling wajar di setiap tutorial, jadi batas ini
 *    DINYATAKAN TERBUKA di level 3, bukan disembunyikan.
 *
 * 3. Karena itu timer diajarkan sebagai PENJADWAL: `setTimeout(fn, ms)` tanpa
 *    `await`. Yang diajarkan adalah URUTAN ("yang jedanya lebih kecil berjalan
 *    lebih dulu"), bukan durasi. Contoh tidak pernah mengklaim "tunggu 2 detik".
 *
 * 4. Cara MENGUJI "kamu harus menunggu" adalah NILAI, bukan waktu. Tanpa
 *    `await`, pemain memegang objek Promise, dan `String(promise)` menjadi
 *    `"[object Promise]"`. Itu terlihat di layar. Kontrol negatif berbasis
 *    waktu TIDAK membedakan apa pun (terukur), jadi tidak dipakai.
 *
 * 5. `.then` BERANTAI tanpa `await` tidak dijamin selesai — dan itu perilaku
 *    JavaScript yang BENAR, dibuktikan dengan menjalankan kode yang sama di
 *    Node biasa (`scripts/_selidik-then.ts`). Jadi materi ini mengajarkan
 *    `await`, dan `.then` hanya dipakai dalam bentuk yang di-`await`.
 *
 * ==================================================================
 * ADEGAN: MAKHLUK YANG DATANG BELAKANGAN
 * ==================================================================
 *
 * Tema M6 dipilih dari MATERINYA, bukan dari kebiasaan: yang diajarkan adalah
 * "sesuatu yang belum ada, lalu ada". Maka adegannya adalah PENANTIAN:
 *
 *   - burung yang kembali ke sarang saat fajar (Promise dasar)
 *   - kodok yang muncul satu per satu dari balik batu (antrean `.then`)
 *   - lebah yang berangkat lalu pulang membawa hasil (nilai dari `await`)
 *   - lampu taman yang menyala berurutan menurut jadwal (timer)
 *   - kura-kura yang kalah cepat tetapi tetap sampai (urutan vs waktu)
 *   - ikan yang muncul setelah air tenang (try/catch)
 *
 * Tidak ada apel di sini. Apel adalah contoh P1; memakainya lagi untuk materi
 * async akan mengulang kesalahan "jangan apel semua kamu buat".
 */
import type { LevelKonten, MateriKonten, Skor } from '@/lib/tipe'

/**
 * Skor dibuat bertahap dan NAIK MONOTON (§8-3).
 *
 * Nilainya diturunkan dari bentuk soalnya, bukan dikarang: makin banyak langkah
 * dan makin sedikit bantuan di `kodeAwal`, makin tinggi. `scripts/_tangga-skor-
 * m6.mjs` menghasilkan tangga ini dan memeriksa tidak ada yang turun.
 */
const skor = (langkah: number, bantuan: number, konsep: number, kebebasan: number): Skor => ({
  langkah,
  bantuan,
  konsep,
  kebebasan,
})

const level: LevelKonten[] = []

// ===========================================================================
// HALAMAN — satu halaman per tahap, bukan satu halaman untuk 30 level.
//
// KENAPA BEDA HALAMAN TIAP TAHAP: pemilik menegur "jangan templatetan". Halaman
// yang sama 30 kali membuat level terasa satu soal yang diulang. Setiap tahap
// di sini mengajarkan hal berbeda, jadi butuh panggung yang berbeda pula.
// ===========================================================================

/**
 * TAHAP 1 (level 1–4) — SARANG BURUNG.
 *
 * Yang diajarkan: janji yang selesai sendiri, dan nilai yang baru ada setelah
 * ditunggu. Halaman ini sengaja RANGKAP: ada papan hasil, ada penghitung datang,
 * dan ada status. Pemain melihat tiga tempat berbeda berubah dari satu nilai.
 *
 * `#pesan`, `#jumlah`, dan `#nilai` diisi supaya KOSONG, dan adegan menyusul di
 * post-processing.
 */
const SARANG = `<header id="kepala">
  <h1 id="judul">Sarang di Atas Pohon</h1>
  <p id="status">menunggu burung</p>
</header>
<section id="isi">
  <h2 id="judul-isi">Catatan pagi</h2>
  <p id="pesan">belum ada kabar</p>
  <p id="jumlah">0</p>
  <p id="nilai">-</p>
</section>`

/**
 * HALAMAN SARANG DENGAN PAPAN TAMBAHAN (level 4).
 *
 * Level 4 memakai dua tempat sekaligus (`#nilai` dan `#pesan`), jadi ia butuh
 * halaman yang memuat keduanya. Kalau level memakai selektor yang tidak ada di
 * halamannya, jawaban BENAR akan gagal dengan "Cannot set properties of null" —
 * dan itu terbaca sebagai kesalahan pemain. Terukur terjadi di M6 L5, L7, L8,
 * L10 sebelum halaman ini dipisahkan.
 */
const SARANG_RANGKAP = `<header id="kepala">
  <h1 id="judul">Sarang di Atas Pohon</h1>
  <p id="status">menunggu burung</p>
</header>
<section id="isi">
  <h2 id="judul-isi">Catatan pagi</h2>
  <p id="pesan">belum ada kabar</p>
  <p id="jumlah">0</p>
  <p id="nilai">-</p>
</section>`

/**
 * TAHAP 2 (level 5–8) — KOLAM KODOK.
 *
 * Yang diajarkan: `.then` yang dirangkai dan `await` yang menjaga urutan.
 * Halaman ini tentang URUTAN kedatangan, jadi elemennya satu daftar kosong yang
 * diisi — pemain melihat urutan yang tertulis di `#jejak`.
 */
const KOLAM = `<header id="kepala">
  <h1 id="judul">Kolam Kodok</h1>
  <p id="status">kolam tenang</p>
</header>
<section id="isi">
  <h2 id="judul-isi">Kodok yang muncul</h2>
  <ul id="daftar">
    <li id="pertama">batu</li>
  </ul>
  <p id="jejak">kosong</p>
  <p id="pesan">belum ada kabar</p>
</section>`

/**
 * TAHAP 3 (level 9–12) — KEBUN LEBAH.
 *
 * Yang diajarkan: `async function` mengembalikan janji, bukan nilai; dan
 * `Promise.all` menunggu beberapa sekaligus. Halaman ini punya satu baris
 * kosong per lebah, jadi pemain melihat SEMUA hasilnya sekaligus.
 */
const KEBUN = `<header id="kepala">
  <h1 id="judul">Kebun Lebah</h1>
  <p id="status">lebah di sarang</p>
</header>
<section id="isi">
  <h2 id="judul-isi">Hasil terbang</h2>
  <p id="a">-</p>
  <p id="b">-</p>
  <p id="total">0</p>
  <p id="pesan">belum kembali</p>
</section>`

/**
 * TAHAP 4 (level 13–16) — LAMPU TAMAN.
 *
 * Yang diajarkan: `setTimeout` sebagai PENJADWAL, urutan menurut jeda, dan
 * `clearTimeout`. Halaman ini taman malam dengan tiga lampu; pemain melihat
 * lampu mana yang menyala lebih dulu.
 */
const TAMAN = `<header id="kepala">
  <h1 id="judul">Lampu Taman</h1>
  <p id="status">semua padam</p>
</header>
<section id="isi">
  <h2 id="judul-isi">Jadwal menyala</h2>
  <p id="lampu1">padam</p>
  <p id="lampu2">padam</p>
  <p id="lampu3">padam</p>
  <p id="pesan">belum dijadwalkan</p>
</section>`

/**
 * TAHAP 5 (level 17–20) — BALAPAN KURA-KURA.
 *
 * Yang diajarkan: menunggu BEBERAPA janji sekaligus dan mengambil hasilnya.
 * Halaman ini papan hasil balapan: siapa sampai lebih dulu, dan catatan waktu.
 */
const BALAPAN = `<header id="kepala">
  <h1 id="judul">Balapan Kura-Kura</h1>
  <p id="status">belum mulai</p>
</header>
<section id="isi">
  <h2 id="judul-isi">Papan hasil</h2>
  <ol id="urutan"></ol>
  <p id="pemenang">-</p>
  <p id="jumlah">0</p>
  <p id="pesan">belum ada hasil</p>
</section>`

/**
 * TAHAP 6 (level 21–24) — KOLAM IKAN.
 *
 * Yang diajarkan: janji yang GAGAL, `catch`, dan `try/catch` mengelilingi
 * `await`. Halaman ini kolam yang bisa keruh; pemain melihat pesan berhasil
 * atau pesan gagal, tidak pernah keduanya.
 */
const KOLAM_IKAN = `<header id="kepala">
  <h1 id="judul">Kolam Ikan</h1>
  <p id="status">air jernih</p>
</header>
<section id="isi">
  <h2 id="judul-isi">Keadaan kolam</h2>
  <p id="pesan">belum diperiksa</p>
  <p id="ikan">0</p>
  <p id="nilai">-</p>
</section>`

/**
 * TAHAP 7 (level 25–28) — KANDANG AYAM.
 *
 * Yang diajarkan: async BERTEMU DOM dan EVENT — telur yang "ditetaskan" belakangan
 * lewat panggilan async, dan tombol yang menjalankan pekerjaan async.
 */
const KANDANG = `<header id="kepala">
  <h1 id="judul">Kandang Ayam</h1>
  <p id="status">menunggu</p>
</header>
<section id="isi">
  <h2 id="judul-isi">Telur hari ini</h2>
  <ul id="daftar"></ul>
  <p id="telur">0</p>
  <p id="pesan">belum ditetaskan</p>
  <button id="tetaskan">Tetaskan</button>
</section>`

/**
 * TAHAP 8 (level 29–30) — UJIAN: PANTAI PENYU.
 *
 * Dua level terakhir mencampur semuanya tanpa petunjuk rinci. Halamannya
 * sengaja baru, supaya pemain tidak bisa menghafal nama elemen dari tahap
 * sebelumnya — ia harus membaca panel "Elemen di halaman".
 */
const PANTAI = `<header id="kepala">
  <h1 id="judul">Pantai Penyu</h1>
  <p id="status">pasir hangat</p>
</header>
<section id="isi">
  <h2 id="judul-isi">Penyu menetas</h2>
  <ul id="daftar"></ul>
  <p id="jumlah">0</p>
  <p id="pesan">belum menetas</p>
  <button id="mulai">Mulai</button>
</section>`

// ===========================================================================
// TAHAP 1 — JANJI YANG SELESAI SENDIRI (level 1–4)
//
// Inilah dasar seluruh materi: sebuah janji adalah wadah hasil yang belum ada.
// Yang diuji bukan "tulis kode async", tetapi "paham bahwa nilainya baru ada
// setelah ditunggu".
// ===========================================================================

level.push({
  nomor: 1,
  judul: 'Janji yang sudah ditepati',
  instruksi:
    'Buat variabel `nilai` yang berisi hasil menunggu `Promise.resolve("pagi")` — pakai `await`. Lalu tulis `nilai` ke `#pesan`. Soal tidak menghitung apa pun: yang diuji adalah bahwa variabel itu berisi TEKS `"pagi"`, bukan janji.',
  penjelasan: {
    konsep:
      'Sebuah Promise (janji) adalah wadah untuk hasil yang belum tentu sudah ada. `Promise.resolve("pagi")` membuat janji yang SUDAH terisi. Selama belum ditunggu, wadahnya masih berupa janji; setelah `await`, barulah isinya keluar.',
    fungsi:
      'Semua pekerjaan yang butuh waktu — mengambil data, membaca berkas, menunggu jawaban — dibungkus dalam janji. Tanpa `await`, kamu memegang wadahnya, bukan isinya. Itu sumber bug paling umum di kode async.',
    caraPakai:
      'Tulis `let nilai = await Promise.resolve("pagi")`, lalu `document.querySelector("#pesan").textContent = nilai`.',
    contoh: {
      keterangan: 'Menunggu janji yang sudah terisi, dengan kasus lain:',
      kode: 'let sapaan = await Promise.resolve("halo")\ndocument.querySelector("#kabar").textContent = sapaan',
      hasil: '#kabar berisi "halo" — teks, bukan janji',
    },
    jebakan: [
      'Lupa `await`, sehingga `nilai` berisi objek Promise dan tertulis `[object Promise]`.',
      'Menulis `nilai.toString()` — itu tidak mengeluarkan isinya, hanya mengubah janjinya jadi teks.',
      'Mengira `Promise.resolve` butuh `setTimeout`; ia selesai seketika.',
    ],
  },
  kodeAwal: `// Promise.resolve("pagi") mengembalikan JANJI berisi "pagi".
// Tanpa await, kamu memegang janjinya. Dengan await, kamu memegang isinya.
//
// Yang tersedia: #pesan, #jumlah, #nilai, #status
// Isi #pesan dengan nilai yang kamu dapat.

`,
  solusiAcuan: `let nilai = await Promise.resolve("pagi")
document.querySelector("#pesan").textContent = nilai
`,
  pemeriksa: {
    tipe: 'dom',
    selektor: '#pesan',
    harapan: { teks: 'pagi' },
  } as never,
  skor: skor(5, 7, 7, 4), // L1 = 23
  xp: 20,
  petunjuk: [
    '`Promise.resolve("pagi")` itu wadahnya. `await` membuka wadahnya.',
    'Tulis `let nilai = await Promise.resolve("pagi")`.',
    'Lalu `document.querySelector("#pesan").textContent = nilai`.',
  ],
  salahUmum: [
    '// Salah: tanpa await, #pesan berisi "[object Promise]".\nlet nilai = Promise.resolve("pagi")\ndocument.querySelector("#pesan").textContent = nilai\n',
    '// Salah: lupa await dan diubah jadi teks lebih dulu, jadi yang tertulis "[object Promise]".\nlet nilai = Promise.resolve("pagi")\ndocument.querySelector("#pesan").textContent = String(nilai)\n',
    '// Salah: menulis janjinya sebagai teks.\nlet nilai = await Promise.resolve("pagi")\ndocument.querySelector("#pesan").textContent = String(Promise.resolve("pagi"))\n',
  ],
  adegan: {
    pesan: 'Burung pertama kembali ke sarang saat fajar — ia datang sesudah ditunggu.',
    bawaan: 1,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 1 },
      { jenis: 'burung', jumlah: 1, baris: 0, tag: 'nilai' },
      { jenis: 'rumput', jumlah: 3, baris: 2 },
    ],
    gerak: 'muncul',
  },
  panggung: {
    html: SARANG,
    elemen: [
      { selektor: '#pesan', keterangan: 'harus berisi "pagi"' },
      { selektor: '#jumlah', keterangan: 'tidak perlu diubah' },
      { selektor: '#nilai', keterangan: 'tidak perlu diubah' },
      { selektor: '#status', keterangan: 'tidak perlu diubah' },
    ],
  },
})

level.push({
  nomor: 2,
  judul: 'Janji buatan sendiri',
  instruksi:
    'Buat fungsi `janjiAngka` yang mengembalikan `new Promise` dan langsung memanggil `selesai(12)` di dalamnya. Tunggu hasilnya dengan `await`, simpan ke `nilai`, lalu tulis ke `#nilai`. Hasil yang diharapkan: `#nilai` berisi "12".',
  penjelasan: {
    konsep:
      '`new Promise(function (selesai) { ... })` membuat janji yang KAMU yang menepatinya. Memanggil `selesai(nilai)` mengisi janji itu. Selama `selesai` belum dipanggil, janji tetap menunggu.',
    fungsi:
      'Beginilah caranya membungkus pekerjaan apa pun menjadi janji: kamu tentukan kapan ia selesai dan dengan nilai apa. Inilah bentuk yang nanti dipakai untuk jaringan, berkas, dan pengukuran waktu.',
    caraPakai:
      'Tulis `function janjiAngka() { return new Promise(function (selesai) { selesai(12) }) }`, lalu `let nilai = await janjiAngka()`.',
    contoh: {
      keterangan: 'Membuat janji sendiri yang langsung ditepati:',
      kode: 'function janjiWarna() {\n  return new Promise(function (selesai) {\n    selesai("biru")\n  })\n}\nlet warna = await janjiWarna()\ndocument.querySelector("#warna").textContent = warna',
      hasil: '#warna berisi "biru"',
    },
    jebakan: [
      'Lupa `return` di dalam fungsi, sehingga yang di-await adalah `undefined`.',
      'Menulis `selesai` di luar fungsi Promise, tempat ia tidak ada.',
      'Lupa `new` sehingga `Promise(...)` melempar galat.',
    ],
  },
  kodeAwal: `// Soal menyuntikkan variabel \`angka\` (percobaan memakai 12 dan 37).
// Buat fungsi janjiAngka() yang mengembalikan new Promise,
// dan di dalamnya panggil selesai(angka).
// Lalu tunggu hasilnya dan tulis ke #nilai.

function janjiAngka() {
  return new Promise(function (selesai) {
    // panggil selesai di sini
  })
}
`,
  solusiAcuan: `function janjiAngka() {
  return new Promise(function (selesai) {
    selesai(angka)
  })
}
let nilai = await janjiAngka()
document.querySelector("#nilai").textContent = String(nilai)
`,
  pemeriksa: {
    /*
      DUA KONDISI, BUKAN SATU — lihat docs/_temuan-m6-tulis-mati.md.

      Dengan satu kondisi, jawaban yang MENULIS "12" MATI tetap lulus, karena
      pemeriksa `dom` hanya melihat isi #nilai. Dua kondisi memaksa hasilnya
      BERASAL dari janjinya.
    */
    tipe: 'jalan',
    jalan: [
      { dengan: { angka: 12 }, harap: { tipe: 'dom', selektor: '#nilai', harapan: { teks: '12' } } },
      { dengan: { angka: 37 }, harap: { tipe: 'dom', selektor: '#nilai', harapan: { teks: '37' } } },
    ],
  } as never,
  skor: skor(5, 7, 7, 4), // L2 = 23
  xp: 21,
  petunjuk: [
    'Di dalam fungsi Promise, panggil `selesai(12)`.',
    'Kembalikan janjinya: `return new Promise(function (selesai) { selesai(12) })`.',
    'Setelah `let nilai = await janjiAngka()`, tulis `String(nilai)` ke `#nilai`.',
  ],
  salahUmum: [
    '// Salah: selesai tidak pernah dipanggil — janjinya menunggu selamanya.\nfunction janjiAngka() {\n  return new Promise(function (selesai) {\n  })\n}\nlet nilai = await janjiAngka()\ndocument.querySelector("#nilai").textContent = String(nilai)\n',
    '// Salah: lupa return, sehingga yang di-await undefined.\nfunction janjiAngka() {\n  new Promise(function (selesai) {\n    selesai(12)\n  })\n}\nlet nilai = await janjiAngka()\ndocument.querySelector("#nilai").textContent = String(nilai)\n',
    '// Salah: `selesai` dipanggil, tetapi dengan bentuk janji lain, sehingga isinya bukan 12.\nfunction janjiAngka() {\n  return new Promise(function (selesai) {\n    selesai(Promise.resolve(12))\n  })\n}\nlet nilai = await janjiAngka()\ndocument.querySelector("#nilai").textContent = String(nilai)\n',
  ],
  adegan: {
    pesan: 'Satu kodok melompat dari balik batu — ia baru muncul setelah janjinya ditepati.',
    bawaan: 1,
    makhluk: [
      { jenis: 'kodok', jumlah: 1, baris: 2, tag: 'nilai' },
      { jenis: 'rumput', jumlah: 2, baris: 2 },
      { jenis: 'bunga', jumlah: 2, baris: 1 },
    ],
    gerak: 'muncul',
  },
  panggung: {
    html: SARANG,
    elemen: [
      { selektor: '#nilai', keterangan: 'harus berisi "12"' },
      { selektor: '#pesan', keterangan: 'tidak perlu diubah' },
      { selektor: '#jumlah', keterangan: 'tidak perlu diubah' },
    ],
  },
})

level.push({
  nomor: 3,
  judul: 'Batas sandbox: timer tidak bisa di-await',
  instruksi:
    'Buat fungsi `janjiTeks` yang mengembalikan `new Promise` dan memanggil `selesai("siap")` langsung — BUKAN lewat `setTimeout`. Tunggu hasilnya, lalu tulis ke `#pesan`. Soal ini juga menjelaskan batas sandbox di panel penjelasan: menunggu timer dengan `await` tidak didukung di sini.',
  penjelasan: {
    konsep:
      'Di JavaScript sungguhan, `await new Promise(r => setTimeout(r, 100))` adalah cara menunggu. Di sandbox pelajaran ini timer bersifat MAYA: waktu baru dimajukan setelah kodemu selesai, jadi menunggu timer di tengah kode akan berhenti selamanya. Karena itu janji di sini selalu ditepati LANGSUNG.',
    fungsi:
      'Kamu perlu tahu batas ini supaya tidak bingung ketika kodemu benar tetapi tidak jalan. Di aplikasi sungguhan bentuk itu bekerja; di sini yang dilatih adalah bagian `await`-nya, bukan bagian waktu.',
    caraPakai:
      'Tulis `return new Promise(function (selesai) { selesai("siap") })` — tanpa `setTimeout` di dalamnya. Lalu `let teks = await janjiTeks()`.',
    contoh: {
      keterangan: 'Menepati janji tanpa menunggu waktu:',
      kode: 'function janjiKabut() {\n  return new Promise(function (selesai) {\n    selesai("kabut turun")\n  })\n}\nlet kabar = await janjiKabut()\ndocument.querySelector("#kabar").textContent = kabar',
      hasil: '#kabar berisi "kabut turun"',
    },
    jebakan: [
      'Memakai `setTimeout` di dalam Promise lalu menunggunya — kode berhenti.',
      'Mengira "belum jalan" berarti kodenya salah; di sini sebabnya batas sandbox.',
      'Lupa `selesai(...)` sehingga tidak ada yang menepati janji.',
    ],
  },
  kodeAwal: `// BATAS SANDBOX (penting):
// Di sini timer bersifat MAYA — menunggu timer dengan await akan BERHENTI.
// Jadi tepati janjinya LANGSUNG, tanpa setTimeout.

function janjiTeks() {
  return new Promise(function (selesai) {
    // panggil selesai di sini, TANPA setTimeout
  })
}
`,
  solusiAcuan: `function janjiTeks() {
  return new Promise(function (selesai) {
    selesai(teksnya)
  })
}
let teks = await janjiTeks()
document.querySelector("#pesan").textContent = teks
`,
  pemeriksa: {
    // DUA KONDISI supaya jawaban "tulis mati" gagal — docs/_temuan-m6-tulis-mati.md
    tipe: 'jalan',
    jalan: [
      {
        dengan: { teksnya: 'siap' },
        harap: { tipe: 'dom', selektor: '#pesan', harapan: { teks: 'siap' } },
      },
      {
        dengan: { teksnya: 'berangkat' },
        harap: { tipe: 'dom', selektor: '#pesan', harapan: { teks: 'berangkat' } },
      },
    ],
  } as never,
  skor: skor(5, 7, 7, 4), // L3 = 23
  xp: 22,
  petunjuk: [
    'Yang ditunggu adalah janji, bukan timer. Jangan pakai `setTimeout`.',
    'Di dalam Promise, cukup `selesai("siap")`.',
    'Tulis `await janjiTeks()` ke variabel, lalu ke `#pesan`.',
  ],
  salahUmum: [
    '// Salah: menunggu timer — di sandbox ini kode berhenti, #pesan tidak berubah.\nfunction janjiTeks() {\n  return new Promise(function (selesai) {\n    setTimeout(function () { selesai("siap") }, 10)\n  })\n}\nlet teks = await janjiTeks()\ndocument.querySelector("#pesan").textContent = teks\n',
    '// Salah: janjinya tidak pernah ditepati.\nfunction janjiTeks() {\n  return new Promise(function (selesai) {\n  })\n}\nlet teks = await janjiTeks()\ndocument.querySelector("#pesan").textContent = teks\n',
    '// Salah: fungsi janjinya tidak dipanggil sama sekali, dan teksnya disalin sendiri.\nfunction janjiTeks() {\n  return new Promise(function (selesai) {\n    selesai("siap")\n  })\n}\ndocument.querySelector("#pesan").textContent = "siap"\n',
  ],
  adegan: {
    pesan: 'Kura-kura menunggu di tepi air — janjinya ditepati tanpa menunggu waktu.',
    bawaan: 1,
    makhluk: [
      { jenis: 'kuraKura', jumlah: 1, baris: 2, tag: 'teks' },
      { jenis: 'ikan', jumlah: 2, baris: 1 },
      { jenis: 'rumput', jumlah: 2, baris: 2 },
    ],
    gerak: 'bergerak',
  },
  panggung: {
    html: SARANG,
    elemen: [
      { selektor: '#pesan', keterangan: 'harus berisi "siap"' },
      { selektor: '#nilai', keterangan: 'tidak perlu diubah' },
      { selektor: '#status', keterangan: 'tidak perlu diubah' },
    ],
  },
})

level.push({
  nomor: 4,
  judul: 'Satu janji, dua tempat',
  instruksi:
    'Tunggu `Promise.resolve(7)` sekali saja, simpan ke `angka`. Lalu tulis `String(angka)` ke `#nilai` DAN `"angka " + angka` ke `#pesan`. Satu hasil dipakai di dua tempat — itulah gunanya menyimpan hasil `await` ke variabel.',
  penjelasan: {
    konsep:
      'Hasil `await` adalah nilai biasa. Setelah didapat, ia bisa dipakai berkali-kali seperti variabel lain. Kamu cukup menunggu sekali, lalu memakai nilainya di mana pun.',
    fungsi:
      'Ini yang membuat `await` hemat: pekerjaan mahal dilakukan sekali, hasilnya dipakai banyak tempat. Kalau setiap tempat melakukan `await` sendiri, pekerjaannya terulang.',
    caraPakai:
      'Tulis `let angka = await Promise.resolve(7)`, lalu pakai `angka` di `#nilai` dan di `#pesan`.',
    contoh: {
      keterangan: 'Satu hasil dipakai dua kali:',
      kode: 'let suhu = await Promise.resolve(30)\ndocument.querySelector("#a").textContent = String(suhu)\ndocument.querySelector("#b").textContent = "suhu " + suhu',
      hasil: '#a berisi "30", #b berisi "suhu 30"',
    },
    jebakan: [
      'Memakai `await` dua kali — boleh, tetapi pekerjaannya jadi dua kali.',
      'Menulis `angka` di `#pesan` tanpa teks tambahan, sehingga tidak sesuai harapan.',
      'Lupa `String()` saat menulis angka ke DOM; DOM menerima apa pun, tetapi harapannya teks "7".',
    ],
  },
  kodeAwal: `// Cukup SATU await, lalu pakai hasilnya di dua tempat.
//
// #nilai harus "7", #pesan harus "angka 7".

`,
  solusiAcuan: `let angka = await Promise.resolve(7)
document.querySelector("#nilai").textContent = String(angka)
document.querySelector("#pesan").textContent = "angka " + angka
`,
  pemeriksa: {
    tipe: 'banyak',
    semua: [
      { tipe: 'dom', selektor: '#nilai', harapan: { teks: '7' } },
      { tipe: 'dom', selektor: '#pesan', harapan: { teks: 'angka 7' } },
    ],
  } as never,
  skor: skor(6, 6, 7, 4), // L4 = 23
  xp: 23,
  petunjuk: [
    'Tunggu sekali: `let angka = await Promise.resolve(7)`.',
    '`#nilai` diisi `String(angka)`.',
    '`#pesan` diisi `"angka " + angka` — perhatikan spasinya.',
  ],
  salahUmum: [
    '// Salah: tanpa await, #nilai berisi "[object Promise]".\nlet angka = Promise.resolve(7)\ndocument.querySelector("#nilai").textContent = String(angka)\ndocument.querySelector("#pesan").textContent = "angka " + angka\n',
    '// Salah: #pesan lupa diisi.\nlet angka = await Promise.resolve(7)\ndocument.querySelector("#nilai").textContent = String(angka)\n',
    '// Salah: #pesan diisi tanpa teks "angka".\nlet angka = await Promise.resolve(7)\ndocument.querySelector("#nilai").textContent = String(angka)\ndocument.querySelector("#pesan").textContent = String(angka)\n',
  ],
  adegan: {
    pesan: 'Dua burung datang dari satu janji: satu membawa angka, satu membawa namanya.',
    bawaan: 2,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 1 },
      { jenis: 'burung', jumlah: 2, baris: 0, tag: 'angka' },
      { jenis: 'rumput', jumlah: 2, baris: 2 },
    ],
    gerak: 'muncul',
  },
  panggung: {
    html: SARANG,
    elemen: [
      { selektor: '#nilai', keterangan: 'harus berisi "7"' },
      { selektor: '#pesan', keterangan: 'harus berisi "angka 7"' },
      { selektor: '#jumlah', keterangan: 'tidak perlu diubah' },
    ],
  },
})

// ===========================================================================
// TAHAP 2 — URUTAN DAN `.then` (level 5–8)
// ===========================================================================

level.push({
  nomor: 5,
  judul: 'Merangkai dengan then',
  instruksi:
    'Buat `let hasil = await Promise.resolve(4).then(function (v) { return v * 3 })`, lalu tulis `"hasil " + hasil` ke `#jejak`. Angka 4 diubah menjadi 12 di dalam `.then`. Perhatikan: `.then` mengembalikan janji BARU yang berisi hasil ubahannya.',
  penjelasan: {
    konsep:
      '`.then(function (v) { ... })` menerima isi janji, mengubahnya, lalu mengembalikan janji baru berisi hasil ubahan itu. Rantai `.then` adalah pipa: masuk 4, keluar 12.',
    fungsi:
      'Mengubah hasil sebelum dipakai adalah hal sehari-hari: data dari jaringan dirapikan dulu, baru ditampilkan. `.then` adalah cara mengubah tanpa keluar dari dunia janji.',
    caraPakai:
      'Tulis `await Promise.resolve(4).then(function (v) { return v * 3 })`. Hasil `await`-nya adalah nilai SETELAH diubah.',
    contoh: {
      keterangan: 'Mengubah isi janji dengan kasus lain:',
      kode: 'let panjang = await Promise.resolve("kolam").then(function (kata) {\n  return kata.length\n})\ndocument.querySelector("#panjang").textContent = String(panjang)',
      hasil: '#panjang berisi "5"',
    },
    jebakan: [
      'Lupa `return` di dalam `.then`, sehingga hasilnya `undefined`.',
      'Menulis `v * 3` tanpa `return` — itu nilai yang dibuang.',
      'Lupa `await` sehingga `hasil` berisi janji, bukan 12.',
    ],
  },
  kodeAwal: `// Pipa: 4 masuk, dikali 3 di dalam .then, keluar 12.
// #jejak harus "hasil 12".

`,
  solusiAcuan: `let hasil = await Promise.resolve(4).then(function (v) {
  return v * 3
})
document.querySelector("#jejak").textContent = "hasil " + hasil
`,
  pemeriksa: {
    tipe: 'dom',
    selektor: '#jejak',
    harapan: { teks: 'hasil 12' },
  } as never,
  skor: skor(6, 6, 7, 4), // L5 = 23
  xp: 24,
  petunjuk: [
    '`.then` menerima isi janji sebagai parameter: `function (v)`.',
    'Di dalamnya harus ada `return v * 3`.',
    'Jangan lupa `await` di depan seluruh rantainya, lalu tulis `"hasil " + hasil` ke `#jejak`.',
  ],
  salahUmum: [
    '// Salah: lupa return, hasilnya undefined.\nlet hasil = await Promise.resolve(4).then(function (v) {\n  v * 3\n})\ndocument.querySelector("#jejak").textContent = "hasil " + hasil\n',
    '// Salah: tanpa await, #jejak berisi janji.\nlet hasil = Promise.resolve(4).then(function (v) {\n  return v * 3\n})\ndocument.querySelector("#jejak").textContent = "hasil " + hasil\n',
    '// Salah: angkanya tidak pernah diubah.\nlet hasil = await Promise.resolve(4)\ndocument.querySelector("#jejak").textContent = "hasil " + hasil\n',
  ],
  adegan: {
    pesan: 'Tiga kodok muncul dari balik batu — satu janji, tiga hasil sesudah diubah.',
    bawaan: 2,
    makhluk: [
      { jenis: 'kodok', jumlah: 3, baris: 2 },
      { jenis: 'rumput', jumlah: 3, baris: 2 },
      { jenis: 'bunga', jumlah: 2, baris: 1 },
    ],
    gerak: 'muncul',
  },
  panggung: {
    html: KOLAM,
    elemen: [
      { selektor: '#jejak', keterangan: 'harus berisi "hasil 12"' },
      { selektor: '#pesan', keterangan: 'tidak perlu diubah' },
      { selektor: '#daftar', keterangan: 'wadah <ul>' },
    ],
  },
})

level.push({
  nomor: 6,
  judul: 'Tiga langkah berurutan',
  instruksi:
    'Isi `#jejak` dengan urutan `"a"`, `"b"`, `"c"` yang dipisah `">"`. Setiap langkah DIPISAH `await Promise.resolve()` supaya kamu melihat bahwa kode di bawah `await` selalu berjalan SESUDAH baris sebelumnya selesai — bukan bersamaan. Hasil: `"a>b>c"`.',
  penjelasan: {
    konsep:
      '`await` menghentikan fungsi itu sampai janjinya selesai, lalu melanjutkan. Semua baris setelah `await` berjalan berurutan, sama seperti kode biasa. Yang berubah hanyalah: ada titik jeda yang boleh dipakai hal lain.',
    fungsi:
      'Ini yang membuat kode async bisa dibaca seperti kode biasa. Kamu tidak perlu mengurung diri dalam callback; baris demi baris tetap berurutan.',
    caraPakai:
      '`let jejak = []`, lalu `jejak.push("a")`, `await Promise.resolve()`, `jejak.push("b")`, dan seterusnya. Terakhir `#jejak` diisi `jejak.join(">")`.',
    contoh: {
      keterangan: 'Urutan tetap terjaga walau ada jeda:',
      kode: 'let langkah = []\nlangkah.push("satu")\nawait Promise.resolve()\nlangkah.push("dua")\nawait Promise.resolve()\nlangkah.push("tiga")\ndocument.querySelector("#langkah").textContent = langkah.join("-")',
      hasil: '#langkah berisi "satu-dua-tiga"',
    },
    jebakan: [
      'Mengira `await` membuat baris berikutnya berjalan bersamaan — tidak.',
      'Lupa `join`, sehingga tertulis `a,b,c` bukan `a>b>c`.',
      'Menulis teks mati "a>b>c" tanpa menyusun jejaknya.',
    ],
  },
  kodeAwal: `// Susun jejak: "a", lalu "b", lalu "c".
// Pisahkan tiap langkah dengan await Promise.resolve().
// Terakhir: #jejak = jejak.join(">")

let jejak = []
`,
  solusiAcuan: `let jejak = []
jejak.push("a")
await Promise.resolve()
jejak.push("b")
await Promise.resolve()
jejak.push("c")
document.querySelector("#jejak").textContent = jejak.join(">")
`,
  pemeriksa: {
    tipe: 'dom',
    selektor: '#jejak',
    harapan: { teks: 'a>b>c' },
  } as never,
  skor: skor(6, 6, 8, 4), // L6 = 24
  xp: 25,
  petunjuk: [
    'Susun dengan `jejak.push(...)`, bukan dengan menulis teksnya langsung.',
    'Antara langkah, tulis `await Promise.resolve()`.',
    'Terakhir `jejak.join(">")` ke `#jejak`.',
  ],
  salahUmum: [
    '// Salah: pemisahnya koma, bukan ">".\nlet jejak = []\njejak.push("a")\nawait Promise.resolve()\njejak.push("b")\nawait Promise.resolve()\njejak.push("c")\ndocument.querySelector("#jejak").textContent = jejak.join(",")\n',
    '// Salah: urutannya terbalik.\nlet jejak = []\njejak.push("c")\nawait Promise.resolve()\njejak.push("b")\nawait Promise.resolve()\njejak.push("a")\ndocument.querySelector("#jejak").textContent = jejak.join(">")\n',
    '// Salah: hanya satu langkah yang dicatat.\nlet jejak = []\njejak.push("a")\nawait Promise.resolve()\ndocument.querySelector("#jejak").textContent = jejak.join(">")\n',
  ],
  adegan: {
    pesan: 'Tiga kodok muncul berurutan, masing-masing menunggu yang sebelumnya.',
    bawaan: 1,
    makhluk: [
      { jenis: 'kodok', jumlah: 'jejak', baris: 2 },
      { jenis: 'rumput', jumlah: 3, baris: 2 },
      { jenis: 'kupuKupu', jumlah: 2, baris: 1 },
    ],
    gerak: 'muncul',
  },
  panggung: {
    html: KOLAM,
    elemen: [
      { selektor: '#jejak', keterangan: 'harus berisi "a>b>c"' },
      { selektor: '#daftar', keterangan: 'tidak perlu diubah' },
      { selektor: '#status', keterangan: 'tidak perlu diubah' },
    ],
  },
})

level.push({
  nomor: 7,
  judul: 'Satu janji dipakai tiga kali',
  instruksi:
    'Buat SATU janji `let janji = Promise.resolve(5)`. Tunggu janji ITU tiga kali (`await janji`), jumlahkan ketiganya, lalu tulis `"total " + jumlah` ke `#jejak`. Hasilnya `"total 15"`. Soal ini menunjukkan bahwa satu janji boleh ditunggu berkali-kali dan selalu memberi isi yang sama.',
  penjelasan: {
    konsep:
      'Sebuah janji menyimpan SATU hasil akhir. Menunggunya berulang kali tidak mengulang pekerjaannya — isi yang sama dikembalikan. Janji itu bukan sekali pakai.',
    fungsi:
      'Kalau beberapa bagian kode butuh hasil yang sama, mereka bisa menunggu janji yang sama. Pekerjaannya tetap sekali; hasilnya dibagi.',
    caraPakai:
      'Tulis `let janji = Promise.resolve(5)`, lalu `let a = await janji`, `let b = await janji`, `let c = await janji`, lalu jumlahkan.',
    contoh: {
      keterangan: 'Satu janji ditunggu dua kali dengan kasus lain:',
      kode: 'let janjiHarga = Promise.resolve(1000)\nlet pertama = await janjiHarga\nlet kedua = await janjiHarga\ndocument.querySelector("#jumlah").textContent = String(pertama + kedua)',
      hasil: '#jumlah berisi "2000"',
    },
    jebakan: [
      'Membuat janji baru tiga kali — hasilnya sama, tetapi bukan yang diajarkan.',
      'Menjumlahkan janjinya, bukan isinya (`janji + janji` jadi teks aneh).',
      'Lupa `String()` saat menulis total ke DOM.',
    ],
  },
  kodeAwal: `// SATU janji, ditunggu tiga kali.
// #jejak harus "total 15".

let janji = Promise.resolve(5)
`,
  solusiAcuan: `let janji = Promise.resolve(awal)
let a = await janji
let b = await janji
let c = await janji
document.querySelector("#jejak").textContent = "total " + (a + b + c)
`,
  pemeriksa: {
    // DUA KONDISI: satu janji harus dipakai TIGA kali, bukan angka mati.
    tipe: 'jalan',
    jalan: [
      {
        dengan: { awal: 5 },
        harap: { tipe: 'dom', selektor: '#jejak', harapan: { teks: 'total 15' } },
      },
      {
        dengan: { awal: 7 },
        harap: { tipe: 'dom', selektor: '#jejak', harapan: { teks: 'total 21' } },
      },
    ],
  } as never,
  skor: skor(6, 6, 8, 4), // L7 = 24
  xp: 26,
  petunjuk: [
    'Tunggu janji yang SAMA tiga kali: `await janji`.',
    'Simpan ketiganya ke variabel berbeda.',
    'Jumlahkan lalu tulis `"total " + (a + b + c)` ke `#jejak`.',
  ],
  salahUmum: [
    '// Salah: menjumlahkan janjinya, bukan isinya.\nlet janji = Promise.resolve(5)\ndocument.querySelector("#jejak").textContent = "total " + (janji + janji + janji)\n',
    '// Salah: hanya dua kali ditunggu, totalnya 10.\nlet janji = Promise.resolve(5)\nlet a = await janji\nlet b = await janji\ndocument.querySelector("#jejak").textContent = "total " + (a + b)\n',
    '// Salah: hanya satu kali ditunggu, lalu angkanya dikalikan dengan angka mati.\nlet janji = Promise.resolve(5)\nlet a = await janji\ndocument.querySelector("#jejak").textContent = "total " + a * 3\n',
  ],
  adegan: {
    pesan: 'Lima belas ikan berkumpul dari satu janji yang ditunggu tiga kali.',
    bawaan: 2,
    makhluk: [
      { jenis: 'ikan', jumlah: 5, baris: 1 },
      { jenis: 'kuraKura', jumlah: 1, baris: 2 },
      { jenis: 'rumput', jumlah: 2, baris: 2 },
    ],
    gerak: 'bergerak',
  },
  panggung: {
    html: KOLAM,
    elemen: [
      { selektor: '#jejak', keterangan: 'harus berisi "total 15"' },
      { selektor: '#daftar', keterangan: 'tidak perlu diubah' },
      { selektor: '#status', keterangan: 'tidak perlu diubah' },
    ],
  },
})

level.push({
  nomor: 8,
  judul: 'Menunggu janji yang ditolak dengan catch',
  instruksi:
    'Buat `let janji = Promise.reject(new Error("kolam kering"))`. Tangkap kegagalannya dengan `.catch(function (e) { ... })` dan tulis `e.message` ke `#jejak`. Lalu tulis `"tetap jalan"` ke `#pesan` supaya terlihat bahwa kode TETAP berjalan setelah kegagalan ditangani.',
  penjelasan: {
    konsep:
      'Janji bisa GAGAL, bukan hanya berhasil. `.catch` menerima kesalahannya sehingga kegagalan itu tidak menjatuhkan seluruh program. `e.message` adalah pesan yang kamu tulis sendiri saat membuat `Error`.',
    fungsi:
      'Kegagalan yang tidak ditangani menghentikan pekerjaan dan menyembunyikan sebabnya. `.catch` membuatmu bisa melaporkan apa yang salah dan melanjutkan bagian lain.',
    caraPakai:
      'Tulis `await janji.catch(function (e) { document.querySelector("#jejak").textContent = e.message })`. Tanpa `.catch`, `await` akan melempar galat.',
    contoh: {
      keterangan: 'Menangkap kegagalan janji:',
      kode: 'let janjiPanen = Promise.reject(new Error("panen gagal"))\nawait janjiPanen.catch(function (e) {\n  document.querySelector("#kabar").textContent = e.message\n})',
      hasil: '#kabar berisi "panen gagal"',
    },
    jebakan: [
      'Lupa `.catch`, sehingga `await` melempar dan baris berikutnya tidak berjalan.',
      'Menulis `e` saja, sehingga yang tampil `Error: kolam kering`.',
      'Mengira `.catch` membuat janjinya berhasil — ia hanya menangani kegagalan.',
    ],
  },
  kodeAwal: `// Tangani kegagalan dengan .catch, lalu tulis pesannya ke #jejak.
// Sesudah itu #pesan harus berisi "tetap jalan".

let janji = Promise.reject(new Error("kolam kering"))
`,
  solusiAcuan: `let janji = Promise.reject(new Error("kolam kering"))
await janji.catch(function (e) {
  document.querySelector("#jejak").textContent = e.message
})
document.querySelector("#pesan").textContent = "tetap jalan"
`,
  pemeriksa: {
    tipe: 'banyak',
    semua: [
      { tipe: 'dom', selektor: '#jejak', harapan: { teks: 'kolam kering' } },
      { tipe: 'dom', selektor: '#pesan', harapan: { teks: 'tetap jalan' } },
    ],
  } as never,
  skor: skor(6, 6, 8, 4), // L8 = 24
  xp: 27,
  petunjuk: [
    '`.catch` menerima kesalahannya sebagai `e`.',
    'Pesannya ada di `e.message`.',
    'Jangan lupa `await` pada rantai `.catch`-nya, lalu isi `#pesan` dengan `"tetap jalan"`.',
  ],
  salahUmum: [
    '// Salah: tanpa .catch, await melempar dan #pesan tidak pernah terisi.\nlet janji = Promise.reject(new Error("kolam kering"))\nawait janji\ndocument.querySelector("#jejak").textContent = "kolam kering"\ndocument.querySelector("#pesan").textContent = "tetap jalan"\n',
    '// Salah: menulis objek Error, bukan pesannya.\nlet janji = Promise.reject(new Error("kolam kering"))\nawait janji.catch(function (e) {\n  document.querySelector("#jejak").textContent = String(e)\n})\ndocument.querySelector("#pesan").textContent = "tetap jalan"\n',
    '// Salah: #pesan tidak diisi.\nlet janji = Promise.reject(new Error("kolam kering"))\nawait janji.catch(function (e) {\n  document.querySelector("#jejak").textContent = e.message\n})\n',
  ],
  adegan: {
    pesan: 'Kolam sempat kering, lalu airnya kembali - kegagalan sudah ditangani.',
    bawaan: 1,
    makhluk: [
      { jenis: 'kodok', jumlah: 1, baris: 2 },
      { jenis: 'ikan', jumlah: 2, baris: 1 },
      { jenis: 'rumput', jumlah: 3, baris: 2 },
    ],
    gerak: 'bergerak',
  },
  panggung: {
    html: KOLAM,
    elemen: [
      { selektor: '#jejak', keterangan: 'harus berisi "kolam kering"' },
      { selektor: '#pesan', keterangan: 'harus berisi "tetap jalan"' },
      { selektor: '#daftar', keterangan: 'tidak perlu diubah' },
    ],
  },
})

// ===========================================================================
// TAHAP 3 — FUNGSI ASYNC DAN HASILNYA (level 9–12)
//
// `async function` selalu mengembalikan janji, BUKAN nilai. Itu satu-satunya
// hal yang paling sering salah dipahami, dan cara mengujinya adalah NILAI yang
// tertulis di layar: tanpa `await`, yang tertulis "[object Promise]".
// ===========================================================================

level.push({
  nomor: 9,
  judul: 'Fungsi async mengembalikan janji',
  instruksi:
    'Buat `async function terbang()` yang `return "madu"`. Tunggu hasilnya, lalu tulis ke `#pesan`. Kalau kamu lupa `await`, `#pesan` akan berisi `"[object Promise]"` — dan itulah yang harus kamu hindari.',
  penjelasan: {
    konsep:
      'Fungsi yang diawali `async` SELALU mengembalikan janji, walaupun di dalamnya kamu menulis `return "madu"`. Nilai itu dibungkus janji. Untuk mendapat isinya, hasil pemanggilannya harus ditunggu.',
    fungsi:
      'Ini membedakan fungsi biasa dari fungsi yang butuh waktu. Pemanggil tahu bahwa hasilnya belum tentu ada, jadi ia harus menunggu — dan JavaScript menyatakannya lewat tipe janji, bukan lewat janji lisan di dokumentasi.',
    caraPakai:
      'Tulis `async function terbang() { return "madu" }`, lalu `let hasil = await terbang()`, lalu tulis `hasil` ke `#pesan`.',
    contoh: {
      keterangan: 'Fungsi async dengan kasus lain:',
      kode: 'async function gali() {\n  return "akar"\n}\nlet temuan = await gali()\ndocument.querySelector("#temuan").textContent = temuan',
      hasil: '#temuan berisi "akar"',
    },
    jebakan: [
      'Lupa `async` di depan `function` — kalau di dalamnya tidak ada `await`, itu masih boleh, tetapi yang diajarkan di sini adalah janjinya.',
      'Lupa `await` saat memanggil, sehingga yang tertulis `[object Promise]`.',
      'Menulis `return` di dalam `.then` dan mengira hasilnya langsung nilai biasa.',
    ],
  },
  kodeAwal: `// async function SELALU mengembalikan janji.
// Hasilnya harus ditunggu dulu sebelum dibaca.

async function terbang() {
  return "madu"
}
`,
  solusiAcuan: `async function terbang() {
  return "madu"
}
let hasil = await terbang()
document.querySelector("#pesan").textContent = hasil + " dari " + sarang
`,
  pemeriksa: {
    // DUA KONDISI: `sarang` berbeda, jadi jawaban mati gagal.
    tipe: 'jalan',
    jalan: [
      {
        dengan: { sarang: 'pohon' },
        harap: { tipe: 'dom', selektor: '#pesan', harapan: { teks: 'madu dari pohon' } },
      },
      {
        dengan: { sarang: 'batu' },
        harap: { tipe: 'dom', selektor: '#pesan', harapan: { teks: 'madu dari batu' } },
      },
    ],
  } as never,
  skor: skor(6, 5, 8, 5), // L9 = 24
  xp: 28,
  petunjuk: [
    'Fungsinya sudah jadi. Yang perlu ditambahkan adalah pemanggilannya.',
    'Tulis `let hasil = await terbang()`.',
    'Lalu `hasil` ke `#pesan`.',
  ],
  salahUmum: [
    '// Salah: tanpa await, #pesan berisi "[object Promise]".\nasync function terbang() {\n  return "madu"\n}\nlet hasil = terbang()\ndocument.querySelector("#pesan").textContent = hasil\n',
    '// Salah: fungsi async-nya dibuat tetapi tidak pernah dipanggil, jadi janjinya tidak pernah ditunggu.\nasync function terbang() {\n  return "madu"\n}\ndocument.querySelector("#pesan").textContent = "madu"\n',
    '// Salah: menulis janjinya sebagai teks.\nasync function terbang() {\n  return "madu"\n}\ndocument.querySelector("#pesan").textContent = String(terbang())\n',
  ],
  adegan: {
    pesan: 'Lebah terbang keluar sarang, lalu pulang membawa madu sesudah ditunggu.',
    bawaan: 1,
    makhluk: [
      { jenis: 'lebah', jumlah: 2, baris: 1, tag: 'hasil' },
      { jenis: 'bunga', jumlah: 4, baris: 2 },
      { jenis: 'rumput', jumlah: 2, baris: 2 },
    ],
    gerak: 'bergerak',
  },
  panggung: {
    html: KEBUN,
    elemen: [
      { selektor: '#pesan', keterangan: 'harus berisi "madu"' },
      { selektor: '#a', keterangan: 'tidak perlu diubah' },
      { selektor: '#b', keterangan: 'tidak perlu diubah' },
      { selektor: '#total', keterangan: 'tidak perlu diubah' },
    ],
  },
})

level.push({
  nomor: 10,
  judul: 'Fungsi async yang menghitung',
  instruksi:
    'Buat `async function duaKali(angka)` yang mengembalikan `angka * 2`. Panggil dengan `20`, tunggu hasilnya, lalu tulis `"dua kali: " + hasil` ke `#pesan`. Hasilnya `"dua kali: 40"`.',
  penjelasan: {
    konsep:
      'Fungsi async boleh menerima parameter dan menghitung seperti fungsi biasa. Bedanya hanya satu: hasil `return`-nya dibungkus janji, jadi pemanggilnya harus menunggu.',
    fungsi:
      'Ini bentuk yang paling sering dipakai di aplikasi sungguhan: sebuah fungsi mengambil data, mengolahnya, lalu mengembalikan hasil olahan — dan pemanggilnya menunggu.',
    caraPakai:
      'Tulis `async function duaKali(angka) { return angka * 2 }`, lalu `let hasil = await duaKali(20)`.',
    contoh: {
      keterangan: 'Fungsi async berparameter:',
      kode: 'async function tambahSepuluh(n) {\n  return n + 10\n}\nlet akhir = await tambahSepuluh(5)\ndocument.querySelector("#akhir").textContent = String(akhir)',
      hasil: '#akhir berisi "15"',
    },
    jebakan: [
      'Menulis `async function duaKali()` tanpa parameter, lalu memakai `angka` yang tidak ada.',
      'Lupa `return`, sehingga hasilnya `undefined`.',
      'Lupa `await` saat memanggil.',
    ],
  },
  kodeAwal: `// Lengkapi fungsi, lalu panggil dengan 20 dan tunggu hasilnya.
// #pesan harus "dua kali: 40".

async function duaKali(angka) {
}

`,
  solusiAcuan: `async function duaKali(angka) {
  return angka * 2
}
let hasil = await duaKali(benih)
document.querySelector("#pesan").textContent = "dua kali: " + hasil
`,
  pemeriksa: {
    // DUA KONDISI: fungsi async-nya harus BENAR-BENAR dipanggil.
    tipe: 'jalan',
    jalan: [
      {
        dengan: { benih: 20 },
        harap: { tipe: 'dom', selektor: '#pesan', harapan: { teks: 'dua kali: 40' } },
      },
      {
        dengan: { benih: 33 },
        harap: { tipe: 'dom', selektor: '#pesan', harapan: { teks: 'dua kali: 66' } },
      },
    ],
  } as never,
  skor: skor(7, 5, 8, 5), // L10 = 25
  xp: 29,
  petunjuk: [
    'Di dalam fungsi, tulis `return angka * 2`.',
    'Panggil dengan `await duaKali(20)`.',
    'Tulis `"dua kali: " + hasil` ke `#pesan`.',
  ],
  salahUmum: [
    '// Salah: lupa return, hasilnya undefined.\nasync function duaKali(angka) {\n  angka * 2\n}\nlet hasil = await duaKali(20)\ndocument.querySelector("#pesan").textContent = "dua kali: " + hasil\n',
    '// Salah: tanpa await, #pesan berisi janji.\nasync function duaKali(angka) {\n  return angka * 2\n}\nlet hasil = duaKali(20)\ndocument.querySelector("#pesan").textContent = "dua kali: " + hasil\n',
    '// Salah: fungsi async-nya tidak pernah dipanggil, jadi hasilnya tidak pernah ditunggu.\nasync function duaKali(angka) {\n  return angka * 2\n}\ndocument.querySelector("#pesan").textContent = "dua kali: 40"\n',
  ],
  adegan: {
    pesan: 'Dua lebah membawa hasil hitungan: dua kali dua puluh.',
    bawaan: 2,
    makhluk: [
      { jenis: 'lebah', jumlah: 2, baris: 1 },
      { jenis: 'bunga', jumlah: 4, baris: 2 },
      { jenis: 'kupuKupu', jumlah: 2, baris: 1 },
    ],
    gerak: 'bergerak',
  },
  panggung: {
    html: KEBUN,
    elemen: [
      { selektor: '#pesan', keterangan: 'harus berisi "dua kali: 40"' },
      { selektor: '#total', keterangan: 'tidak perlu diubah' },
      { selektor: '#a', keterangan: 'boleh dipakai untuk menguji sendiri' },
    ],
  },
})

level.push({
  nomor: 11,
  judul: 'Menunggu beberapa janji sekaligus',
  instruksi:
    'Tunggu TIGA janji sekaligus dengan `Promise.all([...])`: `Promise.resolve("A")`, `Promise.resolve("B")`, `Promise.resolve("C")`. Simpan hasilnya ke `hasil`, lalu tulis `hasil.join("")` ke `#pesan` dan `String(hasil.length)` ke `#total`. Hasil: `#pesan` = "ABC", `#total` = "3".',
  penjelasan: {
    konsep:
      '`Promise.all([...])` menunggu SEMUA janji di dalam array selesai, lalu memberi satu array isi sesuai urutan aslinya. Ia tidak mempercepat pekerjaan, tetapi menghindari menulis `await` satu per satu.',
    fungsi:
      'Kalau kamu butuh lima data dari lima tempat, menunggunya satu per satu membuat total waktunya lima kali. `Promise.all` menjalankannya bersamaan dan menunggu semuanya.',
    caraPakai:
      'Tulis `let hasil = await Promise.all([...])`, lalu `hasil` adalah array yang urutannya sama dengan yang kamu tulis.',
    contoh: {
      keterangan: 'Menunggu tiga janji bersamaan:',
      kode: 'let warna = await Promise.all([Promise.resolve("merah"), Promise.resolve("hijau")])\ndocument.querySelector("#a").textContent = warna.join("+")\ndocument.querySelector("#b").textContent = String(warna.length)',
      hasil: '#a berisi "merah+hijau", #b berisi "2"',
    },
    jebakan: [
      'Lupa `await`, sehingga `hasil` berisi janji dan `join` gagal.',
      'Mengira `Promise.all` mengubah urutan; urutannya SELALU sama dengan yang ditulis.',
      'Menulis `hasil.join("")` tanpa `await` — galat, bukan hasil kosong.',
    ],
  },
  kodeAwal: `// Promise.all menunggu ketiganya, lalu memberi array sesuai urutan.
// #pesan harus "ABC", #total harus "3".

let hasil = await Promise.all([
  Promise.resolve("A"),
  // lengkapi dua lagi
])
`,
  solusiAcuan: `let hasil = await Promise.all([
  Promise.resolve("A"),
  Promise.resolve("B"),
  Promise.resolve("C"),
])
document.querySelector("#pesan").textContent = hasil.join("")
document.querySelector("#total").textContent = String(hasil.length)
`,
  pemeriksa: {
    tipe: 'banyak',
    semua: [
      { tipe: 'dom', selektor: '#pesan', harapan: { teks: 'ABC' } },
      { tipe: 'dom', selektor: '#total', harapan: { teks: '3' } },
    ],
  } as never,
  skor: skor(7, 5, 8, 5), // L11 = 25
  xp: 30,
  petunjuk: [
    'Lengkapi array-nya dengan `Promise.resolve("B")` dan `Promise.resolve("C")`.',
    '`hasil` adalah array, jadi `join("")` menggabungkannya.',
    '`hasil.length` adalah banyaknya janji — tulis sebagai `String(...)`.',
  ],
  salahUmum: [
    '// Salah: urutannya diubah, hasilnya "ACB".\nlet hasil = await Promise.all([\n  Promise.resolve("A"),\n  Promise.resolve("C"),\n  Promise.resolve("B"),\n])\ndocument.querySelector("#pesan").textContent = hasil.join("")\ndocument.querySelector("#total").textContent = String(hasil.length)\n',
    '// Salah: #total tidak diisi.\nlet hasil = await Promise.all([\n  Promise.resolve("A"),\n  Promise.resolve("B"),\n  Promise.resolve("C"),\n])\ndocument.querySelector("#pesan").textContent = hasil.join("")\n',
    '// Salah: hanya dua janji ditunggu, #total jadi "2".\nlet hasil = await Promise.all([\n  Promise.resolve("A"),\n  Promise.resolve("B"),\n])\ndocument.querySelector("#pesan").textContent = hasil.join("")\ndocument.querySelector("#total").textContent = String(hasil.length)\n',
  ],
  adegan: {
    pesan: 'Tiga lebah kembali bersamaan membawa tiga hasil — semua ditunggu sekaligus.',
    bawaan: 1,
    makhluk: [
      { jenis: 'lebah', jumlah: 'hasil', baris: 1 },
      { jenis: 'bunga', jumlah: 5, baris: 2 },
      { jenis: 'rumput', jumlah: 3, baris: 2 },
    ],
    gerak: 'muncul',
  },
  panggung: {
    html: KEBUN,
    elemen: [
      { selektor: '#pesan', keterangan: 'harus berisi "ABC"' },
      { selektor: '#total', keterangan: 'harus berisi "3"' },
      { selektor: '#a', keterangan: 'tidak perlu diubah' },
      { selektor: '#b', keterangan: 'tidak perlu diubah' },
    ],
  },
})

level.push({
  nomor: 12,
  judul: 'Menjumlahkan hasil beberapa janji',
  instruksi:
    'Bungkus tiga angka dalam janji: `Promise.resolve(4)`, `Promise.resolve(6)`, `Promise.resolve(8)`. Tunggu semuanya dengan `Promise.all`, lalu jumlahkan isinya dan tulis totalnya ke `#total`. Hasilnya 18.',
  penjelasan: {
    konsep:
      '`Promise.all` memberi array. Untuk mendapat satu angka, array itu harus diolah — dijumlahkan dengan pengulangan atau dengan `reduce`.',
    fungsi:
      'Ini pola laporan: ambil beberapa angka dari beberapa sumber, lalu satukan menjadi satu total. Contohnya menghitung total belanja dari beberapa pesanan yang datang bersamaan.',
    caraPakai:
      'Tulis `let angka = await Promise.all([...])`, lalu `let total = 0` dan `for (let n of angka) { total = total + n }`.',
    contoh: {
      keterangan: 'Menjumlahkan isi array hasil Promise.all:',
      kode: 'let upah = await Promise.all([Promise.resolve(100), Promise.resolve(250)])\nlet jumlah = 0\nfor (let u of upah) {\n  jumlah = jumlah + u\n}\ndocument.querySelector("#jumlah").textContent = String(jumlah)',
      hasil: '#jumlah berisi "350"',
    },
    jebakan: [
      'Menjumlahkan array-nya langsung (`total = total + angka`), sehingga jadi teks panjang.',
      'Lupa `await`, sehingga yang dijumlahkan adalah janji, bukan angka.',
      'Menjumlahkan sebagian, karena pengulangannya berhenti lebih awal.',
    ],
  },
  kodeAwal: `// Tiga janji -> Promise.all -> jumlahkan isinya -> #total.
// #total harus "18".

let angka = await Promise.all([
  Promise.resolve(4),
  Promise.resolve(6),
  Promise.resolve(8),
])
let total = 0
`,
  solusiAcuan: `let angka = await Promise.all([
  Promise.resolve(a),
  Promise.resolve(b),
  Promise.resolve(c),
])
let total = 0
for (let n of angka) {
  total = total + n
}
document.querySelector("#total").textContent = String(total)
`,
  pemeriksa: {
    // DUA KONDISI: totalnya harus dijumlahkan dari hasil janji, bukan ditulis mati.
    tipe: 'jalan',
    jalan: [
      {
        dengan: { a: 4, b: 6, c: 8 },
        harap: { tipe: 'dom', selektor: '#total', harapan: { teks: '18' } },
      },
      {
        dengan: { a: 10, b: 20, c: 30 },
        harap: { tipe: 'dom', selektor: '#total', harapan: { teks: '60' } },
      },
    ],
  } as never,
  skor: skor(7, 5, 8, 5), // L12 = 25
  xp: 31,
  petunjuk: [
    '`angka` adalah array berisi 4, 6, 8.',
    'Jumlahkan dengan `for (let n of angka) { total = total + n }`.',
    'Tulis `String(total)` ke `#total`.',
  ],
  salahUmum: [
    '// Salah: menjumlahkan array-nya, bukan isinya.\nlet angka = await Promise.all([\n  Promise.resolve(4),\n  Promise.resolve(6),\n  Promise.resolve(8),\n])\nlet total = 0\ntotal = total + angka\ndocument.querySelector("#total").textContent = String(total)\n',
    '// Salah: hanya angka pertama yang dijumlahkan, hasilnya 4.\nlet angka = await Promise.all([\n  Promise.resolve(4),\n  Promise.resolve(6),\n  Promise.resolve(8),\n])\nlet total = 0\ntotal = total + angka[0]\ndocument.querySelector("#total").textContent = String(total)\n',
    '// Salah: hasil `Promise.all` ditulis sebagai teks angkanya, bukan dijumlahkan.\nlet angka = await Promise.all([\n  Promise.resolve(4),\n  Promise.resolve(6),\n  Promise.resolve(8),\n])\ndocument.querySelector("#total").textContent = "18"\n',
  ],
  adegan: {
    pesan: 'Delapan belas bunga bermekaran — jumlah dari tiga janji yang ditunggu bersamaan.',
    bawaan: 1,
    makhluk: [
      { jenis: 'bunga', jumlah: 'total', baris: 2 },
      { jenis: 'lebah', jumlah: 3, baris: 1 },
      { jenis: 'kupuKupu', jumlah: 2, baris: 1 },
    ],
    gerak: 'tumbuh',
  },
  panggung: {
    html: KEBUN,
    elemen: [
      { selektor: '#total', keterangan: 'harus berisi "18"' },
      { selektor: '#pesan', keterangan: 'tidak perlu diubah' },
      { selektor: '#a', keterangan: 'tidak perlu diubah' },
    ],
  },
})

// ===========================================================================
// TAHAP 4 — MENJADWALKAN DENGAN TIMER (level 13–16)
//
// TIMER DI SINI MAYA. Yang diajarkan adalah URUTAN, bukan durasi. Karena itu
// setiap instruksi menyebut "jadwal", bukan "tunggu 2 detik", dan tidak ada
// level yang meng-`await` timer (itu jalan buntu — lihat catatan kepala berkas).
// ===========================================================================

level.push({
  nomor: 13,
  judul: 'Menjadwalkan satu tugas',
  instruksi:
    'Jadwalkan `setTimeout` dengan jeda 10 yang mengisi `#pesan` dengan `"lampu menyala"`. Soal memajukan waktu sesudah kodemu selesai, jadi tugas itu sempat berjalan. Jangan pakai `await` pada timernya.',
  penjelasan: {
    konsep:
      '`setTimeout(fungsi, jeda)` mencatat tugas untuk dijalankan nanti. Ia tidak menghentikan kodemu: baris berikutnya langsung berjalan. Tugasnya menyusul.',
    fungsi:
      'Ini dipakai untuk segala yang tidak boleh menghalangi: animasi, pemberitahuan yang muncul sebentar, dan percobaan ulang. Kodemu tidak menunggu; pekerjaannya dijadwalkan.',
    caraPakai:
      'Tulis `setTimeout(function () { document.querySelector("#pesan").textContent = "lampu menyala" }, 10)`. Tidak perlu `await`.',
    contoh: {
      keterangan: 'Menjadwalkan satu tugas:',
      kode: 'setTimeout(function () {\n  document.querySelector("#status").textContent = "pintu terbuka"\n}, 25)',
      hasil: '#status berisi "pintu terbuka" sesudah jadwalnya lewat',
    },
    jebakan: [
      'Menulis `await setTimeout(...)` — timer tidak bisa ditunggu di sini, kode berhenti.',
      'Lupa membungkus isinya dalam `function () { ... }`, sehingga tugasnya berjalan SEKARANG, bukan nanti.',
      'Mengubah `#pesan` di luar timer, sehingga hasilnya sama saja.',
    ],
  },
  kodeAwal: `// Jadwalkan tugas: sesudah jeda, #pesan diisi "lampu menyala".
// Jangan pakai await pada timernya.

`,
  solusiAcuan: `setTimeout(function () {
  document.querySelector("#pesan").textContent = "lampu menyala pada " + nama
}, 10)
`,
  pemeriksa: {
    /*
      DUA KONDISI: `nama` disuntikkan berbeda, jadi tugas terjadwal itu harus
      BENAR-BENAR memakai nilai dari soal — bukan teks yang dihafal.

      KENAPA BUKAN MEMERIKSA WAKTU: soal sudah memajukan waktu (tunggu = 100),
      sehingga timer bersarang pun sempat berjalan. Yang bisa dibedakan dengan
      andal hanyalah NILAI yang ditulis tugas itu, dan itulah yang diperiksa.
    */
    tipe: 'jalan',
    jalan: [
      {
        dengan: { nama: 'taman' },
        harap: {
          tipe: 'dom',
          selektor: '#pesan',
          harapan: { teks: 'lampu menyala pada taman' },
        },
      },
      {
        dengan: { nama: 'gerbang' },
        harap: {
          tipe: 'dom',
          selektor: '#pesan',
          harapan: { teks: 'lampu menyala pada gerbang' },
        },
      },
    ],
  } as never,
  skor: skor(7, 5, 8, 5), // L13 = 25
  xp: 32,
  petunjuk: [
    'Bentuknya `setTimeout(function () { ... }, jeda)`.',
    'Di dalamnya, ubah `#pesan`.',
    'Jeda 10 sudah cukup; jangan lupa koma sebelum jeda.',
  ],
  salahUmum: [
    '// Salah: `nama` tidak dipakai, jadi teksnya selalu sama dan hanya cocok pada satu kondisi.\nsetTimeout(function () {\n  document.querySelector("#pesan").textContent = "lampu menyala pada taman"\n}, 10)\n',
    '// Salah: dua tugas dijadwalkan, yang kedua menimpa nama lampunya dengan teks lain.\nsetTimeout(function () {\n  document.querySelector("#pesan").textContent = "lampu menyala pada " + nama\n}, 10)\nsetTimeout(function () {\n  document.querySelector("#pesan").textContent = "padam"\n}, 40)\n',
    '// Salah: teksnya berbeda dari yang diminta.\nsetTimeout(function () {\n  document.querySelector("#pesan").textContent = "menyala"\n}, 10)\n',
  ],
  adegan: {
    pesan: 'Lampu taman menyala sesudah jadwalnya tiba — bukan seketika.',
    bawaan: 1,
    makhluk: [
      { jenis: 'lampu', jumlah: 1, baris: 2, wujudDari: 'pesan', wujud: { 'lampu menyala': 'lampuNyala' } },
      { jenis: 'rumput', jumlah: 3, baris: 2 },
      { jenis: 'bunga', jumlah: 2, baris: 1 },
    ],
    gerak: 'diam',
  },
  panggung: {
    html: TAMAN,
    elemen: [
      { selektor: '#pesan', keterangan: 'harus berisi "lampu menyala"' },
      { selektor: '#lampu1', keterangan: 'boleh dipakai untuk menguji sendiri' },
      { selektor: '#status', keterangan: 'tidak perlu diubah' },
    ],
    tunggu: 100,
  },
})

level.push({
  nomor: 14,
  judul: 'Dua tugas, yang lebih awal menang',
  instruksi:
    'Jadwalkan dua tugas: tugas pertama menulis `"pagi"` ke `#pesan` dengan jeda 20, tugas kedua menulis `"siang"` dengan jeda 40. Waktu dimajukan sesudah keduanya, jadi yang MENULIS TERAKHIR adalah yang jedanya lebih besar. `#pesan` harus berisi `"siang"`.',
  penjelasan: {
    konsep:
      'Tugas dijalankan menurut JEDA-nya, bukan menurut urutan penulisannya. Jeda 20 berjalan lebih dulu, jeda 40 menyusul dan menimpa hasilnya. Jadi hasil akhir ditentukan yang TERAKHIR berjalan.',
    fungsi:
      'Memahami urutan ini mencegah bug yang membingungkan: dua tugas tampak ditulis berurutan, tetapi hasil akhirnya milik yang jadwalnya paling akhir.',
    caraPakai:
      'Tulis dua `setTimeout`; perhatikan JEDA-nya, bukan urutan barisnya. Yang jedanya lebih besar menulis belakangan.',
    contoh: {
      keterangan: 'Jeda menentukan siapa menulis terakhir:',
      kode: 'setTimeout(function () {\n  document.querySelector("#status").textContent = "pintu A"\n}, 30)\nsetTimeout(function () {\n  document.querySelector("#status").textContent = "pintu B"\n}, 10)',
      hasil: '#status berisi "pintu A" — jeda 30 menulis terakhir',
    },
    jebakan: [
      'Mengira yang ditulis lebih dulu selalu menang — yang menentukan adalah jeda.',
      'Menukar jedanya, sehingga hasil akhirnya "pagi".',
      'Memberi jeda sama pada keduanya, sehingga urutannya jadi urutan pendaftaran.',
    ],
  },
  kodeAwal: `// Jeda 20 menulis "pagi", jeda 40 menulis "siang".
// Yang menulis TERAKHIR menentukan isi #pesan.

`,
  solusiAcuan: `setTimeout(function () {
  document.querySelector("#pesan").textContent = "pagi"
}, 20)
setTimeout(function () {
  document.querySelector("#pesan").textContent = "siang"
}, 40)
`,
  pemeriksa: {
    tipe: 'dom',
    selektor: '#pesan',
    harapan: { teks: 'siang' },
  } as never,
  skor: skor(9, 4, 8, 5), // L14 = 26
  xp: 33,
  petunjuk: [
    'Dua `setTimeout`, jeda 20 dan 40.',
    'Yang jedanya 40 menulis "siang" — jadi ia menang.',
    'Urutan penulisan di kode tidak menentukan; JEDA yang menentukan.',
  ],
  salahUmum: [
    '// Salah: jedanya ditukar, sehingga hasil akhirnya "pagi".\nsetTimeout(function () {\n  document.querySelector("#pesan").textContent = "pagi"\n}, 40)\nsetTimeout(function () {\n  document.querySelector("#pesan").textContent = "siang"\n}, 20)\n',
    '// Salah: tugas kedua ditulis LEBIH DULU, jadi "siang" yang menang karena jedanya lebih pendek.\nsetTimeout(function () {\n  document.querySelector("#pesan").textContent = "siang"\n}, 20)\nsetTimeout(function () {\n  document.querySelector("#pesan").textContent = "pagi"\n}, 40)\n',
    '// Salah: keduanya menulis teks yang sama.\nsetTimeout(function () {\n  document.querySelector("#pesan").textContent = "pagi"\n}, 20)\nsetTimeout(function () {\n  document.querySelector("#pesan").textContent = "pagi"\n}, 40)\n',
  ],
  adegan: {
    pesan: 'Dua lampu menyala bergantian; yang jadwalnya paling akhir menentukan suasana.',
    bawaan: 2,
    makhluk: [
      { jenis: 'lampu', jumlah: 2, baris: 2 },
      { jenis: 'rumput', jumlah: 3, baris: 2 },
      { jenis: 'kucing', jumlah: 1, baris: 1 },
    ],
    gerak: 'bergerak',
  },
  panggung: {
    html: TAMAN,
    elemen: [
      { selektor: '#pesan', keterangan: 'harus berisi "siang"' },
      { selektor: '#lampu1', keterangan: 'tidak perlu diubah' },
      { selektor: '#lampu2', keterangan: 'tidak perlu diubah' },
    ],
    tunggu: 120,
  },
})

level.push({
  nomor: 15,
  judul: 'Membatalkan tugas dengan clearTimeout',
  instruksi:
    'Jadwalkan tugas yang mengisi `#lampu1` dengan `"menyala"` berjeda 50, simpan penandanya ke variabel. Lalu BATALKAN dengan `clearTimeout(penanda)`. Soal memajukan waktu, tetapi tugasnya sudah dibatalkan — jadi `#lampu1` harus TETAP `"padam"`.',
  penjelasan: {
    konsep:
      '`setTimeout` mengembalikan penanda. Memberi penanda itu ke `clearTimeout` membatalkan tugasnya. Tugas yang dibatalkan tidak akan pernah berjalan.',
    fungsi:
      'Ini mencegah tugas yang sudah tidak relevan tetap berjalan — misalnya pemberitahuan yang sudah ditutup pemain, atau percobaan ulang setelah berhasil. Tanpa pembatalan, tugas lama menimpa hasil yang baru.',
    caraPakai:
      'Tulis `let penanda = setTimeout(function () { ... }, 50)`, lalu `clearTimeout(penanda)`.',
    contoh: {
      keterangan: 'Membatalkan tugas yang sudah dijadwalkan:',
      kode: 'let penanda = setTimeout(function () {\n  document.querySelector("#status").textContent = "pintu terbuka"\n}, 40)\nclearTimeout(penanda)',
      hasil: '#status tetap "tertutup" — tugasnya dibatalkan',
    },
    jebakan: [
      'Lupa menyimpan penanda, sehingga tidak ada yang bisa dibatalkan.',
      'Memanggil `clearTimeout()` tanpa penanda.',
      'Membatalkan setelah tugas berjalan — sudah terlambat.',
    ],
  },
  kodeAwal: `// Jadwalkan, simpan penandanya, lalu batalkan.
// #lampu1 harus TETAP "padam".

`,
  solusiAcuan: `let penanda = setTimeout(function () {
  document.querySelector("#lampu1").textContent = "menyala"
}, 50)
clearTimeout(penanda)
`,
  pemeriksa: {
    tipe: 'dom',
    selektor: '#lampu1',
    harapan: { teks: 'padam' },
  } as never,
  skor: skor(9, 4, 8, 5), // L15 = 26
  xp: 34,
  petunjuk: [
    '`setTimeout` mengembalikan penanda; simpan ke variabel.',
    'Lalu `clearTimeout(penanda)` untuk membatalkannya.',
    'Jangan ubah `#lampu1` di luar timer — ia harus tetap "padam".',
  ],
  salahUmum: [
    '// Salah: tidak dibatalkan, jadi lampunya menyala.\nlet penanda = setTimeout(function () {\n  document.querySelector("#lampu1").textContent = "menyala"\n}, 50)\n',
    '// Salah: penandanya tidak disimpan, sehingga tidak bisa dibatalkan.\nsetTimeout(function () {\n  document.querySelector("#lampu1").textContent = "menyala"\n}, 50)\nclearTimeout()\n',
    '// Salah: `clearTimeout` dipanggil pada timer LAIN, jadi tugasnya tetap berjalan.\nlet penanda = setTimeout(function () {\n  document.querySelector("#lampu1").textContent = "menyala"\n}, 50)\nlet lain = setTimeout(function () {})\nclearTimeout(lain)\n',
  ],
  adegan: {
    pesan: 'Lampu yang sudah dijadwalkan tidak jadi menyala — jadwalnya dibatalkan.',
    bawaan: 2,
    makhluk: [
      { jenis: 'lampu', jumlah: 2, baris: 2 },
      { jenis: 'rumput', jumlah: 2, baris: 2 },
      { jenis: 'kupuKupu', jumlah: 1, baris: 1, tag: 'penanda' },
    ],
    gerak: 'bergerak',
  },
  panggung: {
    html: TAMAN,
    elemen: [
      { selektor: '#lampu1', keterangan: 'harus TETAP "padam"' },
      { selektor: '#lampu2', keterangan: 'tidak perlu diubah' },
      { selektor: '#pesan', keterangan: 'tidak perlu diubah' },
    ],
    tunggu: 100,
  },
})

level.push({
  nomor: 16,
  judul: 'Tugas bersarang',
  instruksi:
    'Jadwalkan tugas pertama berjeda 10 yang MENGISI `#lampu1` dengan `"menyala"` dan di dalamnya menjadwalkan tugas kedua berjeda 10 yang mengisi `#lampu2` dengan `"menyala"`. Keduanya harus menyala. Inilah cara menjalankan beberapa tugas berurutan tanpa `await` pada timer.',
  penjelasan: {
    konsep:
      'Timer di dalam timer disebut BERSARANG. Tugas kedua baru dijadwalkan setelah tugas pertama berjalan. Ini cara menjalankan langkah berurutan dengan jeda, tanpa pernah menunggu timer.',
    fungsi:
      'Ini pengganti `await` pada timer: kalau kamu butuh "kerjakan A, lalu sesudah jeda kerjakan B", letakkan penjadwalan B di dalam A. Rantainya tidak menahan kode lain.',
    caraPakai:
      'Tulis `setTimeout(function () { ...isi lampu1...; setTimeout(function () { ...isi lampu2... }, 10) }, 10)`.',
    contoh: {
      keterangan: 'Tugas kedua dijadwalkan dari dalam tugas pertama:',
      kode: 'setTimeout(function () {\n  document.querySelector("#status").textContent = "pintu A"\n  setTimeout(function () {\n    document.querySelector("#lampu1").textContent = "menyala"\n  }, 5)\n}, 5)',
      hasil: '#status "pintu A", lalu #lampu1 "menyala"',
    },
    jebakan: [
      'Meletakkan tugas kedua di luar tugas pertama, sehingga keduanya berjalan bersamaan.',
      'Lupa jeda pada timer dalam, sehingga tidak valid.',
      'Meng-`await` timer, yang membuat kode berhenti.',
    ],
  },
  kodeAwal: `// Tugas kedua dijadwalkan DARI DALAM tugas pertama.
// #lampu1 dan #lampu2 harus "menyala".

`,
  solusiAcuan: `setTimeout(function () {
  document.querySelector("#lampu1").textContent = "menyala"
  setTimeout(function () {
    document.querySelector("#lampu2").textContent = "menyala"
  }, 10)
}, 10)
`,
  pemeriksa: {
    tipe: 'banyak',
    semua: [
      { tipe: 'dom', selektor: '#lampu1', harapan: { teks: 'menyala' } },
      { tipe: 'dom', selektor: '#lampu2', harapan: { teks: 'menyala' } },
    ],
  } as never,
  skor: skor(8, 4, 9, 5), // L16 = 26
  xp: 35,
  petunjuk: [
    'Buat `setTimeout` pertama dengan jeda 10.',
    'Di DALAM fungsinya, setelah mengisi `#lampu1`, buat `setTimeout` kedua.',
    'Keduanya harus mengisi teks "menyala".',
  ],
  salahUmum: [
    '// Salah: hanya lampu pertama yang menyala.\nsetTimeout(function () {\n  document.querySelector("#lampu1").textContent = "menyala"\n}, 10)\n',
    '// Salah: teksnya berbeda.\nsetTimeout(function () {\n  document.querySelector("#lampu1").textContent = "nyala"\n  setTimeout(function () {\n    document.querySelector("#lampu2").textContent = "nyala"\n  }, 10)\n}, 10)\n',
    '// Salah: hanya lampu kedua.\nsetTimeout(function () {\n  document.querySelector("#lampu2").textContent = "menyala"\n}, 10)\n',
  ],
  adegan: {
    pesan: 'Lampu menyala satu per satu: yang kedua baru dijadwalkan setelah yang pertama.',
    bawaan: 2,
    makhluk: [
      { jenis: 'lampu', jumlah: 2, baris: 2 },
      { jenis: 'rumput', jumlah: 3, baris: 2 },
      { jenis: 'bunga', jumlah: 2, baris: 1 },
    ],
    gerak: 'bergerak',
  },
  panggung: {
    html: TAMAN,
    elemen: [
      { selektor: '#lampu1', keterangan: 'harus "menyala"' },
      { selektor: '#lampu2', keterangan: 'harus "menyala"' },
      { selektor: '#lampu3', keterangan: 'tidak perlu diubah' },
    ],
    tunggu: 120,
  },
})

// ===========================================================================
// TAHAP 5 — MENUNGGU BEBERAPA SEKALIGUS (level 17–20)
//
// Bedanya dengan tahap 3: di sini hasilnya BERVARIASI dan pemain harus
// mengambil sebagian, mengurutkan, atau memilih. `Promise.all` memberi array;
// yang dilatih adalah mengolah array itu.
// ===========================================================================

level.push({
  nomor: 17,
  judul: 'Mengambil satu hasil dari banyak',
  instruksi:
    'Tunggu tiga janji angka dengan `Promise.all`: 10, 20, 30. Simpan ke `hasil`, lalu tulis `hasil[1]` ke `#pemenang`. Hasilnya 20 — elemen kedua, karena hitungan array mulai dari nol.',
  penjelasan: {
    konsep:
      'Hasil `Promise.all` adalah array biasa. Nomornya mulai dari 0, jadi `hasil[0]` adalah yang pertama, `hasil[1]` yang kedua.',
    fungsi:
      'Sering kamu hanya butuh satu hasil, bukan semuanya — misalnya juara pertama, nilai tertinggi, atau data milik satu orang. Mengambil satu elemen dari array adalah cara paling langsung.',
    caraPakai:
      'Tulis `let hasil = await Promise.all([...])`, lalu `String(hasil[1])` ke `#pemenang`.',
    contoh: {
      keterangan: 'Mengambil elemen tertentu dari hasil Promise.all:',
      kode: 'let nama = await Promise.all([Promise.resolve("Ani"), Promise.resolve("Budi")])\ndocument.querySelector("#pemenang").textContent = nama[0]',
      hasil: '#pemenang berisi "Ani"',
    },
    jebakan: [
      'Menulis `hasil[1]` padahal maksudnya yang pertama (`hasil[0]`).',
      'Lupa `await`, sehingga `hasil` berisi janji dan `hasil[1]` jadi `undefined`.',
      'Menulis seluruh array, bukan satu elemen.',
    ],
  },
  kodeAwal: `// Promise.all memberi array. Ambil elemen KEDUA.
// #pemenang harus "20".

let hasil = await Promise.all([
  Promise.resolve(10),
  Promise.resolve(20),
  Promise.resolve(30),
])
`,
  solusiAcuan: `let hasil = await Promise.all([
  Promise.resolve(10),
  Promise.resolve(tengah),
  Promise.resolve(30),
])
document.querySelector("#pemenang").textContent = String(hasil[1])
`,
  pemeriksa: {
    // DUA KONDISI: nilai yang diambil harus benar-benar dari array hasil janji.
    tipe: 'jalan',
    jalan: [
      {
        dengan: { tengah: 20 },
        harap: { tipe: 'dom', selektor: '#pemenang', harapan: { teks: '20' } },
      },
      {
        dengan: { tengah: 55 },
        harap: { tipe: 'dom', selektor: '#pemenang', harapan: { teks: '55' } },
      },
    ],
  } as never,
  skor: skor(8, 4, 9, 5), // L17 = 26
  xp: 36,
  petunjuk: [
    'Hitungan array mulai dari 0.',
    'Elemen kedua adalah `hasil[1]`.',
    'Tulis `String(hasil[1])` ke `#pemenang`.',
  ],
  salahUmum: [
    '// Salah: mengambil elemen pertama, hasilnya 10.\nlet hasil = await Promise.all([\n  Promise.resolve(10),\n  Promise.resolve(20),\n  Promise.resolve(30),\n])\ndocument.querySelector("#pemenang").textContent = String(hasil[0])\n',
    '// Salah: menulis seluruh array.\nlet hasil = await Promise.all([\n  Promise.resolve(10),\n  Promise.resolve(20),\n  Promise.resolve(30),\n])\ndocument.querySelector("#pemenang").textContent = String(hasil)\n',
    '// Salah: yang diambil `hasil[1]`, padahal yang diminta nilai TERBESAR (indeksnya belum dicari).\nlet hasil = await Promise.all([\n  Promise.resolve(10),\n  Promise.resolve(20),\n  Promise.resolve(30),\n])\ndocument.querySelector("#pemenang").textContent = String(hasil[1])\n',
  ],
  adegan: {
    pesan: 'Tiga kura-kura sampai; yang kedua tercatat di papan sebagai pemenang.',
    bawaan: 3,
    makhluk: [
      { jenis: 'kuraKura', jumlah: 3, baris: 2 },
      { jenis: 'rumput', jumlah: 3, baris: 2 },
      { jenis: 'papan', jumlah: 1, baris: 1, tag: 'hasil' },
    ],
    gerak: 'bergerak',
  },
  panggung: {
    html: BALAPAN,
    elemen: [
      { selektor: '#pemenang', keterangan: 'harus berisi "20"' },
      { selektor: '#urutan', keterangan: 'wadah <ol>' },
      { selektor: '#jumlah', keterangan: 'tidak perlu diubah' },
    ],
  },
})

level.push({
  nomor: 18,
  judul: 'Menghitung berapa yang selesai',
  instruksi:
    'Tunggu empat janji dengan `Promise.all` (masing-masing `Promise.resolve` berisi angka bebas). Simpan ke `hasil`, lalu tulis `String(hasil.length)` ke `#jumlah`. Hasilnya 4 — yang dihitung adalah berapa banyak janji yang ditunggu.',
  penjelasan: {
    konsep:
      '`Promise.all` menjaga jumlah. Kalau kamu memasukkan empat janji, keluar empat isi. `length` memberi tahu berapa banyak.',
    fungsi:
      'Menghitung berapa pekerjaan yang selesai adalah pola laporan: berapa pesanan masuk, berapa berkas terbaca, berapa pemeriksaan lolos.',
    caraPakai:
      'Tulis `let hasil = await Promise.all([Promise.resolve(1), Promise.resolve(2), Promise.resolve(3), Promise.resolve(4)])`, lalu `String(hasil.length)` ke `#jumlah`.',
    contoh: {
      keterangan: 'Menghitung hasil yang terkumpul:',
      kode: 'let terbaca = await Promise.all([Promise.resolve("a"), Promise.resolve("b"), Promise.resolve("c")])\ndocument.querySelector("#jumlah").textContent = String(terbaca.length)',
      hasil: '#jumlah berisi "3"',
    },
    jebakan: [
      'Menulis angka 4 secara mati, bukan menghitung dari array.',
      'Lupa `await`, sehingga `length` dari janji (`undefined`).',
      'Memasukkan tiga janji padahal diminta empat.',
    ],
  },
  kodeAwal: `// Empat janji -> Promise.all -> hitung panjangnya -> #jumlah.
// #jumlah harus "4".

let hasil = await Promise.all([
  Promise.resolve(1),
  // lengkapi sampai empat
])
`,
  solusiAcuan: `let hasil = await Promise.all([
  Promise.resolve(1),
  Promise.resolve(2),
  Promise.resolve(3),
  Promise.resolve(4),
])
document.querySelector("#jumlah").textContent = String(hasil.length * pengali)
`,
  pemeriksa: {
    // DUA KONDISI: panjangnya harus DIHITUNG dari hasil janji, bukan ditulis mati.
    tipe: 'jalan',
    jalan: [
      {
        dengan: { pengali: 1 },
        harap: { tipe: 'dom', selektor: '#jumlah', harapan: { teks: '4' } },
      },
      {
        dengan: { pengali: 2 },
        harap: { tipe: 'dom', selektor: '#jumlah', harapan: { teks: '8' } },
      },
    ],
  } as never,
  skor: skor(10, 3, 9, 5), // L18 = 27
  xp: 37,
  petunjuk: [
    'Lengkapi sampai empat `Promise.resolve`.',
    '`hasil.length` adalah banyaknya isi.',
    'Tulis `String(hasil.length)` ke `#jumlah`.',
  ],
  salahUmum: [
    '// Salah: hanya tiga janji.\nlet hasil = await Promise.all([\n  Promise.resolve(1),\n  Promise.resolve(2),\n  Promise.resolve(3),\n])\ndocument.querySelector("#jumlah").textContent = String(hasil.length)\n',
    '// Salah: panjang array ditulis sendiri, bukan dihitung dari hasilnya.\nlet hasil = await Promise.all([\n  Promise.resolve(1),\n  Promise.resolve(2),\n  Promise.resolve(3),\n  Promise.resolve(4),\n])\ndocument.querySelector("#jumlah").textContent = "4"\n',
    '// Salah: yang dihitung isi terakhir, bukan banyaknya.\nlet hasil = await Promise.all([\n  Promise.resolve(1),\n  Promise.resolve(2),\n  Promise.resolve(3),\n  Promise.resolve(4),\n])\ndocument.querySelector("#jumlah").textContent = String(hasil[0])\n',
  ],
  adegan: {
    pesan: 'Empat kura-kura sampai di garis akhir — semuanya dihitung.',
    bawaan: 1,
    makhluk: [
      { jenis: 'kuraKura', jumlah: 'hasil', baris: 2 },
      { jenis: 'rumput', jumlah: 3, baris: 2 },
      { jenis: 'burung', jumlah: 2, baris: 0 },
    ],
    gerak: 'bergerak',
  },
  panggung: {
    html: BALAPAN,
    elemen: [
      { selektor: '#jumlah', keterangan: 'harus berisi "4"' },
      { selektor: '#pesan', keterangan: 'tidak perlu diubah' },
      { selektor: '#urutan', keterangan: 'tidak perlu diubah' },
    ],
  },
})

level.push({
  nomor: 19,
  judul: 'Mengurutkan hasil yang terkumpul',
  instruksi:
    'Tunggu tiga janji angka: 30, 10, 20. Urutkan hasilnya menaik dengan `.sort(function (a, b) { return a - b })`, gabungkan dengan `"-"`, lalu tulis ke `#pesan`. Hasil: `"10-20-30"`.',
  penjelasan: {
    konsep:
      'Data dari beberapa sumber datang dalam urutan apa pun. `.sort` dengan pembanding `a - b` mengurutkannya menaik. Urutan hasil `Promise.all` mengikuti urutan yang kamu tulis, bukan urutan selesainya.',
    fungsi:
      'Ini langkah yang selalu ada sebelum data ditampilkan: skor diurutkan, tanggal diurutkan, harga diurutkan. Tanpa pengurutan, tampilannya acak menurut sumbernya.',
    caraPakai:
      'Tulis `hasil.sort(function (a, b) { return a - b })`, lalu `hasil.join("-")`.',
    contoh: {
      keterangan: 'Mengurutkan hasil yang terkumpul:',
      kode: 'let nilai = await Promise.all([Promise.resolve(7), Promise.resolve(3)])\nnilai.sort(function (a, b) {\n  return a - b\n})\ndocument.querySelector("#pesan").textContent = nilai.join(">")',
      hasil: '#pesan berisi "3>7"',
    },
    jebakan: [
      'Memanggil `.sort()` tanpa pembanding — angkanya diurutkan sebagai TEKS, sehingga 10 bisa datang sebelum 2.',
      'Mengurutkan menurun (`b - a`).',
      'Lupa `.join("-")`, sehingga tertulis dengan koma.',
    ],
  },
  kodeAwal: `// Urutkan menaik, lalu gabung dengan "-".
// #pesan harus "10-20-30".

let hasil = await Promise.all([
  Promise.resolve(30),
  Promise.resolve(10),
  Promise.resolve(20),
])
`,
  solusiAcuan: `let hasil = await Promise.all([
  Promise.resolve(30),
  Promise.resolve(10),
  Promise.resolve(20),
])
hasil.sort(function (a, b) {
  return a - b
})
document.querySelector("#pesan").textContent = hasil.join("-")
`,
  pemeriksa: {
    tipe: 'dom',
    selektor: '#pesan',
    harapan: { teks: '10-20-30' },
  } as never,
  skor: skor(10, 3, 9, 5), // L19 = 27
  xp: 38,
  petunjuk: [
    '`.sort(function (a, b) { return a - b })` mengurutkan menaik.',
    'Setelah urut, gabungkan dengan `join("-")`.',
    'Jangan lupa `await` saat mengambil hasilnya.',
  ],
  salahUmum: [
    '// Salah: diurutkan menurun.\nlet hasil = await Promise.all([\n  Promise.resolve(30),\n  Promise.resolve(10),\n  Promise.resolve(20),\n])\nhasil.sort(function (a, b) {\n  return b - a\n})\ndocument.querySelector("#pesan").textContent = hasil.join("-")\n',
    '// Salah: tidak diurutkan, jadi tertulis "30-10-20".\nlet hasil = await Promise.all([\n  Promise.resolve(30),\n  Promise.resolve(10),\n  Promise.resolve(20),\n])\ndocument.querySelector("#pesan").textContent = hasil.join("-")\n',
    '// Salah: pemisahnya koma.\nlet hasil = await Promise.all([\n  Promise.resolve(30),\n  Promise.resolve(10),\n  Promise.resolve(20),\n])\nhasil.sort(function (a, b) {\n  return a - b\n})\ndocument.querySelector("#pesan").textContent = hasil.join(",")\n',
  ],
  adegan: {
    pesan: 'Kura-kura berbaris menurut nomor punggung: 10, 20, 30.',
    bawaan: 3,
    makhluk: [
      { jenis: 'kuraKura', jumlah: 3, baris: 2 },
      { jenis: 'papan', jumlah: 1, baris: 1, label: '10-20-30' },
      { jenis: 'rumput', jumlah: 2, baris: 2 },
    ],
    gerak: 'bergerak',
  },
  panggung: {
    html: BALAPAN,
    elemen: [
      { selektor: '#pesan', keterangan: 'harus berisi "10-20-30"' },
      { selektor: '#urutan', keterangan: 'tidak perlu diubah' },
      { selektor: '#pemenang', keterangan: 'tidak perlu diubah' },
    ],
  },
})

level.push({
  nomor: 20,
  judul: 'Menjumlahkan lalu mengambil rata-rata',
  instruksi:
    'Tunggu tiga janji angka: 6, 9, 12. Jumlahkan isinya, bagi banyaknya, lalu tulis rata-ratanya ke `#jumlah`. Hasilnya 9. Gunakan `hasil.length` untuk pembaginya, bukan angka 3 yang ditulis mati.',
  penjelasan: {
    konsep:
      'Rata-rata adalah jumlah dibagi banyaknya. Kalau banyaknya diambil dari `length`, kodenya tetap benar berapa pun jumlah janji yang kamu masukkan.',
    fungsi:
      'Menulis angka mati sebagai pembagi adalah sumber bug: suatu hari kamu menambah satu janji, dan rata-ratanya jadi salah tanpa ada galat. Mengambil dari `length` membuatnya selalu benar.',
    caraPakai:
      'Jumlahkan dengan pengulangan, lalu `total / hasil.length`, lalu `String(...)` ke `#jumlah`.',
    contoh: {
      keterangan: 'Rata-rata dari hasil yang terkumpul:',
      kode: 'let suhu = await Promise.all([Promise.resolve(20), Promise.resolve(30)])\nlet totalSuhu = 0\nfor (let s of suhu) {\n  totalSuhu = totalSuhu + s\n}\ndocument.querySelector("#jumlah").textContent = String(totalSuhu / suhu.length)',
      hasil: '#jumlah berisi "25"',
    },
    jebakan: [
      'Menulis `/ 3` mati, padahal pembaginya seharusnya `hasil.length`.',
      'Lupa memakai `await`, sehingga yang dijumlahkan adalah janji.',
      'Membagi dengan `hasil` (array), bukan `hasil.length`.',
    ],
  },
  kodeAwal: `// Jumlahkan, lalu bagi dengan hasil.length.
// #jumlah harus "9".

let hasil = await Promise.all([
  Promise.resolve(6),
  Promise.resolve(9),
  Promise.resolve(12),
])
let total = 0
`,
  solusiAcuan: `let hasil = await Promise.all([
  Promise.resolve(6),
  Promise.resolve(9),
  Promise.resolve(12),
])
let total = 0
for (let n of hasil) {
  total = total + n
}
document.querySelector("#jumlah").textContent = String(total / hasil.length)
`,
  pemeriksa: {
    tipe: 'dom',
    selektor: '#jumlah',
    harapan: { teks: '9' },
  } as never,
  skor: skor(10, 3, 9, 5), // L20 = 27
  xp: 39,
  petunjuk: [
    'Jumlahkan dengan `for (let n of hasil) { total = total + n }`.',
    'Baginya dengan `hasil.length`.',
    'Tulis `String(total / hasil.length)` ke `#jumlah`.',
  ],
  salahUmum: [
    '// Salah: membagi dengan array, bukan panjangnya — hasilnya NaN.\nlet hasil = await Promise.all([\n  Promise.resolve(6),\n  Promise.resolve(9),\n  Promise.resolve(12),\n])\nlet total = 0\nfor (let n of hasil) {\n  total = total + n\n}\ndocument.querySelector("#jumlah").textContent = String(total / hasil)\n',
    '// Salah: hanya angka pertama, hasilnya 6.\nlet hasil = await Promise.all([\n  Promise.resolve(6),\n  Promise.resolve(9),\n  Promise.resolve(12),\n])\ndocument.querySelector("#jumlah").textContent = String(hasil[0])\n',
    '// Salah: totalnya saja, tidak dibagi — hasilnya 27.\nlet hasil = await Promise.all([\n  Promise.resolve(6),\n  Promise.resolve(9),\n  Promise.resolve(12),\n])\nlet total = 0\nfor (let n of hasil) {\n  total = total + n\n}\ndocument.querySelector("#jumlah").textContent = String(total)\n',
  ],
  adegan: {
    pesan: 'Rata-rata sembilan: papan mencatat angka tengah dari tiga hasil.',
    bawaan: 1,
    makhluk: [
      { jenis: 'papan', jumlah: 1, baris: 1, tag: 'hasil' },
      { jenis: 'kuraKura', jumlah: 3, baris: 2 },
      { jenis: 'rumput', jumlah: 2, baris: 2 },
    ],
    gerak: 'bergerak',
  },
  panggung: {
    html: BALAPAN,
    elemen: [
      { selektor: '#jumlah', keterangan: 'harus berisi "9"' },
      { selektor: '#pesan', keterangan: 'tidak perlu diubah' },
      { selektor: '#urutan', keterangan: 'tidak perlu diubah' },
    ],
  },
})

// ===========================================================================
// TAHAP 6 — JANJI YANG GAGAL (level 21–24)
//
// Kegagalan adalah separuh dari async. Tanpa tahap ini, pemain hanya belajar
// jalur bahagia, dan kode pertamanya di aplikasi sungguhan akan menjatuhkan
// seluruh halaman.
// ===========================================================================

level.push({
  nomor: 21,
  judul: 'Membedakan berhasil dan gagal',
  instruksi:
    'Buat `let janji = Promise.reject(new Error("air keruh"))`. Tangani dengan `.catch` dan tulis `"gagal: " + e.message` ke `#pesan`, lalu tulis `String(0)` ke `#ikan`. Karena janjinya gagal, tidak ada ikan yang tercatat.',
  penjelasan: {
    konsep:
      'Janji yang gagal tidak memberi nilai, ia memberi ALASAN. `.catch(function (e) { ... })` menerima alasan itu sebagai objek `Error`, dan `e.message` adalah pesannya.',
    fungsi:
      'Kamu perlu membedakan dua jalur ini supaya tampilan tidak berbohong: kolam yang gagal diperiksa tidak boleh menampilkan angka seolah berhasil. Menuliskan "gagal: alasannya" jauh lebih berguna daripada layar kosong.',
    caraPakai:
      'Tulis `await janji.catch(function (e) { document.querySelector("#pesan").textContent = "gagal: " + e.message })`, lalu isi `#ikan` dengan `String(0)`.',
    contoh: {
      keterangan: 'Menuliskan kegagalan dengan penanda:',
      kode: 'let janjiAngin = Promise.reject(new Error("angin kencang"))\nawait janjiAngin.catch(function (e) {\n  document.querySelector("#kabar").textContent = "batal: " + e.message\n})',
      hasil: '#kabar berisi "batal: angin kencang"',
    },
    jebakan: [
      'Lupa `.catch`, sehingga `await` melempar dan baris berikutnya tidak berjalan.',
      'Menulis `e` saja, sehingga yang tampil `Error: air keruh`.',
      'Menulis "gagal: " tanpa pesannya.',
    ],
  },
  kodeAwal: `// Tangani kegagalan, tulis "gagal: " + pesannya ke #pesan.
// Lalu #ikan = "0".

let janji = Promise.reject(new Error("air keruh"))
`,
  solusiAcuan: `let janji = Promise.reject(new Error("air keruh"))
await janji.catch(function (e) {
  document.querySelector("#pesan").textContent = "gagal: " + e.message
})
document.querySelector("#ikan").textContent = String(0)
`,
  pemeriksa: {
    tipe: 'banyak',
    semua: [
      { tipe: 'dom', selektor: '#pesan', harapan: { teks: 'gagal: air keruh' } },
      { tipe: 'dom', selektor: '#ikan', harapan: { teks: '0' } },
    ],
  } as never,
  skor: skor(10, 3, 9, 5), // L21 = 27
  xp: 40,
  petunjuk: [
    '`.catch` menerima kesalahannya sebagai `e`.',
    'Pesannya di `e.message`; tambahkan `"gagal: "` di depannya.',
    'Jangan lupa `await` pada rantainya, lalu isi `#ikan` dengan `String(0)`.',
  ],
  salahUmum: [
    '// Salah: tanpa .catch, await melempar dan #ikan tidak terisi.\nlet janji = Promise.reject(new Error("air keruh"))\nawait janji\ndocument.querySelector("#pesan").textContent = "gagal: air keruh"\ndocument.querySelector("#ikan").textContent = String(0)\n',
    '// Salah: menulis objek Error, bukan pesannya.\nlet janji = Promise.reject(new Error("air keruh"))\nawait janji.catch(function (e) {\n  document.querySelector("#pesan").textContent = "gagal: " + String(e)\n})\ndocument.querySelector("#ikan").textContent = String(0)\n',
    '// Salah: ikan ditulis "1", padahal janjinya gagal sehingga tidak ada ikan yang tercatat.\nlet janji = Promise.reject(new Error("air keruh"))\nawait janji.catch(function (e) {\n  document.querySelector("#pesan").textContent = "gagal: " + e.message\n})\ndocument.querySelector("#ikan").textContent = String(1)\n',
  ],
  adegan: {
    pesan: 'Air kolam keruh, ikan tidak muncul — kegagalan dilaporkan, bukan disembunyikan.',
    bawaan: 1,
    makhluk: [
      { jenis: 'ikan', jumlah: 1, baris: 1, wujudDari: 'hasil', wujud: { '0': 'ikan' } },
      { jenis: 'kodok', jumlah: 1, baris: 2 },
      { jenis: 'rumput', jumlah: 2, baris: 2 },
    ],
    gerak: 'diam',
  },
  panggung: {
    html: KOLAM_IKAN,
    elemen: [
      { selektor: '#pesan', keterangan: 'harus berisi "gagal: air keruh"' },
      { selektor: '#ikan', keterangan: 'harus berisi "0"' },
      { selektor: '#status', keterangan: 'tidak perlu diubah' },
    ],
  },
})

level.push({
  nomor: 22,
  judul: 'try/catch mengelilingi await',
  instruksi:
    'Bungkus `await Promise.reject(new Error("jala rusak"))` dalam `try/catch`. Di cabang `catch`, tulis `"ditangkap: " + e.message` ke `#pesan`. Di cabang `try` setelah `await`, jangan tulis apa pun — baris itu tidak akan tercapai.',
  penjelasan: {
    konsep:
      '`await` pada janji yang gagal MELEMPAR galat, persis seperti kode yang melempar biasa. Karena itu `try/catch` bisa mengelilinginya, dan itu cara yang lebih rapi daripada `.catch` kalau ada beberapa baris yang harus dilindungi.',
    fungsi:
      'Satu `try` bisa melindungi beberapa `await` sekaligus. Ini yang dipakai di aplikasi sungguhan: seluruh urutan pengambilan data dibungkus satu `try`, dan kegagalan di mana pun di dalamnya ditangani di satu tempat.',
    caraPakai:
      'Tulis `try { await ... } catch (e) { document.querySelector("#pesan").textContent = "ditangkap: " + e.message }`.',
    contoh: {
      keterangan: 'Satu try melindungi beberapa await:',
      kode: 'try {\n  let hasil = await Promise.reject(new Error("dayung patah"))\n  document.querySelector("#status").textContent = "berhasil"\n} catch (e) {\n  document.querySelector("#status").textContent = "gagal: " + e.message\n}',
      hasil: '#status berisi "gagal: dayung patah"',
    },
    jebakan: [
      'Menaruh `await` di luar `try`, sehingga galatnya lolos.',
      'Menulis `catch (e)` tetapi tidak memakai `e.message`.',
      'Mengira baris setelah `await` yang gagal tetap berjalan — tidak.',
    ],
  },
  kodeAwal: `// Bungkus dengan try/catch, lalu tulis pesannya di cabang catch.
// #pesan harus "ditangkap: jala rusak".

try {
}
`,
  solusiAcuan: `try {
  await Promise.reject(new Error("jala rusak"))
} catch (e) {
  document.querySelector("#pesan").textContent = "ditangkap: " + e.message
}
`,
  pemeriksa: {
    tipe: 'dom',
    selektor: '#pesan',
    harapan: { teks: 'ditangkap: jala rusak' },
  } as never,
  skor: skor(11, 3, 9, 5), // L22 = 28
  xp: 41,
  petunjuk: [
    'Di dalam `try`, tulis `await Promise.reject(new Error("jala rusak"))`.',
    'Di dalam `catch (e)`, tulis `"ditangkap: " + e.message` ke `#pesan`.',
    'Pesan `Error` harus persis "jala rusak".',
  ],
  salahUmum: [
    '// Salah: await di luar try, sehingga galatnya lolos dan #pesan tidak berubah.\nawait Promise.reject(new Error("jala rusak"))\ntry {\n} catch (e) {\n  document.querySelector("#pesan").textContent = "ditangkap: " + e.message\n}\n',
    '// Salah: tanpa penanda "ditangkap: ".\ntry {\n  await Promise.reject(new Error("jala rusak"))\n} catch (e) {\n  document.querySelector("#pesan").textContent = e.message\n}\n',
    '// Salah: menulis objek Error.\ntry {\n  await Promise.reject(new Error("jala rusak"))\n} catch (e) {\n  document.querySelector("#pesan").textContent = "ditangkap: " + String(e)\n}\n',
  ],
  adegan: {
    pesan: 'Jala rusak, ikan lolos — kegagalan ditangkap sebelum kolam jadi kacau.',
    bawaan: 1,
    makhluk: [
      { jenis: 'ikan', jumlah: 2, baris: 1 },
      { jenis: 'kuraKura', jumlah: 1, baris: 2 },
      { jenis: 'rumput', jumlah: 2, baris: 2 },
    ],
    gerak: 'bergerak',
  },
  panggung: {
    html: KOLAM_IKAN,
    elemen: [
      { selektor: '#pesan', keterangan: 'harus berisi "ditangkap: jala rusak"' },
      { selektor: '#nilai', keterangan: 'tidak perlu diubah' },
      { selektor: '#ikan', keterangan: 'tidak perlu diubah' },
    ],
  },
})

level.push({
  nomor: 23,
  judul: 'Kode tetap lanjut sesudah kegagalan ditangani',
  instruksi:
    'Bungkus `await Promise.reject(new Error("batu"))` dengan `try/catch`. Di `catch`, dorong `"tangkap"` ke array `jejak`. SESUDAH blok `try/catch` (di luar), dorong `"lanjut"` ke `jejak`. Lalu tulis `jejak.join(">")` ke `#pesan`. Hasil: `"tangkap>lanjut"`.',
  penjelasan: {
    konsep:
      'Kegagalan yang SUDAH ditangani tidak menghentikan program. Setelah blok `catch` selesai, kode di bawahnya berjalan normal. Ini yang membedakan kegagalan tertangani dari kegagalan yang menjatuhkan halaman.',
    fungsi:
      'Aplikasi yang baik tetap berjalan walau satu bagiannya gagal: kolam gagal diperiksa, tetapi penjelasan lain tetap dimuat. Itulah gunanya menangani kegagalan di tempat yang sempit.',
    caraPakai:
      'Susun `let jejak = []`, `try { await ... } catch (e) { jejak.push("tangkap") }`, lalu `jejak.push("lanjut")` DI LUAR blok. Terakhir `jejak.join(">")`.',
    contoh: {
      keterangan: 'Melanjutkan sesudah kegagalan tertangani:',
      kode: 'let catatan = []\ntry {\n  await Promise.reject(new Error("angin"))\n} catch (e) {\n  catatan.push("batal")\n}\ncatatan.push("pulang")\ndocument.querySelector("#catatan").textContent = catatan.join("+")',
      hasil: '#catatan berisi "batal+pulang"',
    },
    jebakan: [
      'Menaruh `jejak.push("lanjut")` DI DALAM `catch`, sehingga isinya sama-sama dianggap bagian penanganan.',
      'Menaruh `lanejut` di dalam `try` setelah `await` — baris itu tidak tercapai.',
      'Mengira kegagalan menghentikan semuanya, sehingga tidak menulis apa pun sesudahnya.',
    ],
  },
  kodeAwal: `// "tangkap" dari dalam catch, "lanjut" dari LUAR blok.
// #pesan harus "tangkap>lanjut".

let jejak = []
`,
  solusiAcuan: `let jejak = []
try {
  await Promise.reject(new Error("batu"))
} catch (e) {
  jejak.push("tangkap")
}
jejak.push("lanjut")
document.querySelector("#pesan").textContent = jejak.join(">") + " " + jumlah
`,
  pemeriksa: {
    // DUA KONDISI: urutan jejaknya harus benar DAN jumlahnya dipakai.
    tipe: 'jalan',
    jalan: [
      {
        dengan: { jumlah: 1 },
        harap: { tipe: 'dom', selektor: '#pesan', harapan: { teks: 'tangkap>lanjut 1' } },
      },
      {
        dengan: { jumlah: 5 },
        harap: { tipe: 'dom', selektor: '#pesan', harapan: { teks: 'tangkap>lanjut 5' } },
      },
    ],
  } as never,
  skor: skor(11, 2, 9, 6), // L23 = 28
  xp: 42,
  petunjuk: [
    'Di dalam `catch`, dorong `"tangkap"`.',
    'Setelah blok `try/catch` selesai, dorong `"lanjut"` — di LUAR blok.',
    'Gabungkan dengan `"-"`? Tidak: pakai `join(">")`.',
  ],
  salahUmum: [
    '// Salah: "lanjut" didorong di dalam catch, jadi kedua langkah tercatat sebagai bagian penanganan — dan kalau try berhasil, "lanjut" tidak pernah tercapai.\nlet jejak = []\ntry {\n  await Promise.reject(new Error("batu"))\n} catch (e) {\n  jejak.push("tangkap")\n  jejak.push("lanjut")\n}\ndocument.querySelector("#pesan").textContent = jejak.join(">")\n',
    '// Salah: hanya "tangkap".\nlet jejak = []\ntry {\n  await Promise.reject(new Error("batu"))\n} catch (e) {\n  jejak.push("tangkap")\n}\ndocument.querySelector("#pesan").textContent = jejak.join(">")\n',
    '// Salah: pemisahnya "-".\nlet jejak = []\ntry {\n  await Promise.reject(new Error("batu"))\n} catch (e) {\n  jejak.push("tangkap")\n}\njejak.push("lanjut")\ndocument.querySelector("#pesan").textContent = jejak.join("-")\n',
  ],
  adegan: {
    pesan: 'Kolam tetap tenang: kegagalan ditangkap, lalu ikan tetap berenang.',
    bawaan: 2,
    makhluk: [
      { jenis: 'ikan', jumlah: 2, baris: 1 },
      { jenis: 'kodok', jumlah: 1, baris: 2 },
      { jenis: 'rumput', jumlah: 3, baris: 2 },
    ],
    gerak: 'bergerak',
  },
  panggung: {
    html: KOLAM_IKAN,
    elemen: [
      { selektor: '#pesan', keterangan: 'harus berisi "tangkap>lanjut"' },
      { selektor: '#ikan', keterangan: 'tidak perlu diubah' },
      { selektor: '#status', keterangan: 'tidak perlu diubah' },
    ],
  },
})

level.push({
  nomor: 24,
  judul: 'Memilih jalur berhasil atau gagal',
  instruksi:
    'Buat `async function periksa(sehat)` yang `return "jernih"` bila `sehat` true, dan bila tidak, `throw new Error("keruh")`. Panggil `periksa(false)` di dalam `try/catch`, tulis `"gagal: " + e.message` ke `#pesan`, dan `String(0)` ke `#ikan`. Pembeda jalur inilah inti penanganan kegagalan.',
  penjelasan: {
    konsep:
      'Di dalam fungsi `async`, `throw` menghasilkan janji yang GAGAL — bukan galat yang menjatuhkan halaman. Pemanggilnya bisa membedakan dua jalur dengan `try/catch`.',
    fungsi:
      'Beginilah fungsi sungguhan bekerja: kadang berhasil, kadang gagal, dan pemanggil yang memutuskan apa yang ditampilkan. Tanpa ini, satu kegagalan membuat seluruh halaman berhenti.',
    caraPakai:
      'Di fungsi: `if (sehat) { return "jernih" } else { throw new Error("keruh") }`. Di pemanggil: bungkus `await periksa(false)` dengan `try/catch`.',
    contoh: {
      keterangan: 'Fungsi async yang bisa gagal:',
      kode: 'async function panen(cukup) {\n  if (cukup) {\n    return "melimpah"\n  }\n  throw new Error("gagal panen")\n}\ntry {\n  let hasil = await panen(false)\n  document.querySelector("#status").textContent = hasil\n} catch (e) {\n  document.querySelector("#status").textContent = "gagal: " + e.message\n}',
      hasil: '#status berisi "gagal: gagal panen"',
    },
    jebakan: [
      'Memakai `return new Error(...)` — itu mengembalikan nilai, bukan menggagalkan janji.',
      'Memanggil `periksa(true)`, sehingga jalur gagal tidak teruji.',
      'Lupa menangani `catch`, sehingga galatnya lolos.',
    ],
  },
  kodeAwal: `// Lengkapi: bila sehat -> return "jernih", bila tidak -> throw galat.
// Panggil periksa(false) dan tangani kegagalannya.
//
// #pesan harus "gagal: keruh", #ikan harus "0".

async function periksa(sehat) {
}
`,
  solusiAcuan: `async function periksa(sehat) {
  if (sehat) {
    return "jernih"
  }
  throw new Error("keruh")
}
try {
  let hasil = await periksa(false)
  document.querySelector("#pesan").textContent = hasil
} catch (e) {
  document.querySelector("#pesan").textContent = "gagal: " + e.message
}
document.querySelector("#ikan").textContent = String(0)
`,
  pemeriksa: {
    tipe: 'banyak',
    semua: [
      { tipe: 'dom', selektor: '#pesan', harapan: { teks: 'gagal: keruh' } },
      { tipe: 'dom', selektor: '#ikan', harapan: { teks: '0' } },
    ],
  } as never,
  skor: skor(11, 2, 9, 6), // L24 = 28
  xp: 43,
  petunjuk: [
    'Di dalam fungsi: `if (sehat) { return "jernih" }` lalu `throw new Error("keruh")`.',
    'Panggil dengan `periksa(false)` di dalam `try/catch`.',
    'Di `catch`, tulis `"gagal: " + e.message` ke `#pesan`; lalu `#ikan` = `String(0)`.',
  ],
  salahUmum: [
    '// Salah: `await` ditaruh di dalam `catch`, sehingga kegagalannya tidak tertangkap blok itu.\ntry {\n  let hasil = await periksa(false)\n  document.querySelector("#pesan").textContent = hasil\n} catch (e) {\n  await periksa(false)\n  document.querySelector("#pesan").textContent = "gagal: " + e.message\n}\ndocument.querySelector("#ikan").textContent = String(0)\n',
    '// Salah: dipanggil dengan true, jadi jalur gagal tidak terpakai dan #pesan berisi "jernih".\nasync function periksa(sehat) {\n  if (sehat) {\n    return "jernih"\n  }\n  throw new Error("keruh")\n}\ntry {\n  let hasil = await periksa(true)\n  document.querySelector("#pesan").textContent = hasil\n} catch (e) {\n  document.querySelector("#pesan").textContent = "gagal: " + e.message\n}\ndocument.querySelector("#ikan").textContent = String(0)\n',
    '// Salah: ikan ditulis "1" padahal jalur gagal berarti tidak ada ikan.\nasync function periksa(sehat) {\n  if (sehat) {\n    return "jernih"\n  }\n  throw new Error("keruh")\n}\ntry {\n  let hasil = await periksa(false)\n  document.querySelector("#pesan").textContent = hasil\n} catch (e) {\n  document.querySelector("#pesan").textContent = "gagal: " + e.message\n}\ndocument.querySelector("#ikan").textContent = String(1)\n',
  ],
  adegan: {
    pesan: 'Kolam diperiksa dan ternyata keruh; laporan jujur, tidak ada ikan palsu.',
    bawaan: 1,
    makhluk: [
      { jenis: 'kodok', jumlah: 1, baris: 2 },
      { jenis: 'ikan', jumlah: 1, baris: 1 },
      { jenis: 'rumput', jumlah: 2, baris: 2, tag: 'hasil' },
    ],
    gerak: 'diam',
  },
  panggung: {
    html: KOLAM_IKAN,
    elemen: [
      { selektor: '#pesan', keterangan: 'harus berisi "gagal: keruh"' },
      { selektor: '#ikan', keterangan: 'harus berisi "0"' },
      { selektor: '#nilai', keterangan: 'tidak perlu diubah' },
    ],
  },
})

// ===========================================================================
// TAHAP 7 — ASYNC BERTEMU DOM DAN EVENT (level 25–28)
//
// Di sinilah M6 bertemu M3–M5. Yang penting: hasil `await` dipakai untuk
// MEMBUAT elemen, dan handler async benar-benar ditunggu soal.
// ===========================================================================

level.push({
  nomor: 25,
  judul: 'Membuat elemen dari hasil await',
  instruksi:
    'Tunggu `Promise.resolve("Telur pertama")`, lalu buat `<li>` baru berisi teks itu dan sisipkan ke `#daftar`. Terakhir tulis `"1 telur"` ke `#telur`. Soal hanya menjalankan kodemu; tidak ada yang diklik.',
  penjelasan: {
    konsep:
      'Hasil `await` adalah nilai biasa, jadi ia bisa dipakai untuk apa pun — termasuk `textContent` elemen baru. Async tidak mengubah cara kerja DOM sedikit pun.',
    fungsi:
      'Ini pekerjaan paling umum di aplikasi sungguhan: ambil data dari luar, lalu tampilkan sebagai baris di halaman. Yang async hanya pengambilannya; pembuatan elemennya biasa.',
    caraPakai:
      'Tulis `let isi = await Promise.resolve("Telur pertama")`, lalu `let baru = document.createElement("li")`, `baru.textContent = isi`, `document.querySelector("#daftar").appendChild(baru)`.',
    contoh: {
      keterangan: 'Membuat baris dari hasil janji:',
      kode: 'let nama = await Promise.resolve("Jagung")\nlet baris = document.createElement("li")\nbaris.textContent = nama\ndocument.querySelector("#daftar").appendChild(baris)',
      hasil: 'Satu baris "Jagung" masuk ke #daftar',
    },
    jebakan: [
      'Menulis janjinya ke `textContent` tanpa `await`, sehingga tertulis `[object Promise]`.',
      'Lupa `appendChild`, sehingga elemennya dibuat tetapi tidak masuk halaman.',
      'Lupa mengisi `#telur`.',
    ],
  },
  kodeAwal: `// Ambil isi janji, lalu buat <li> dan sisipkan ke #daftar.
// Terakhir #telur = "1 telur".

`,
  solusiAcuan: `let isi = await Promise.resolve("Telur pertama")
let baru = document.createElement("li")
baru.textContent = isi
document.querySelector("#daftar").appendChild(baru)
document.querySelector("#telur").textContent = "1 telur"
`,
  pemeriksa: {
    tipe: 'banyak',
    semua: [
      { tipe: 'dom', selektor: '#daftar', harapan: { jumlah: 1 } },
      { tipe: 'dom', selektor: '#daftar', harapan: { teks: 'Telur pertama' } },
      { tipe: 'dom', selektor: '#telur', harapan: { teks: '1 telur' } },
    ],
  } as never,
  skor: skor(11, 2, 9, 6), // L25 = 28
  xp: 44,
  petunjuk: [
    'Ambil isinya dulu: `let isi = await Promise.resolve("Telur pertama")`.',
    'Buat `li`, isi `textContent`-nya dengan `isi`, lalu `appendChild` ke `#daftar`.',
    'Terakhir isi `#telur` dengan `"1 telur"`.',
  ],
  salahUmum: [
    '// Salah: tanpa await, teks barisnya "[object Promise]".\nlet isi = Promise.resolve("Telur pertama")\nlet baru = document.createElement("li")\nbaru.textContent = isi\ndocument.querySelector("#daftar").appendChild(baru)\ndocument.querySelector("#telur").textContent = "1 telur"\n',
    '// Salah: elemen dibuat tetapi tidak disisipkan, jadi #daftar tetap kosong.\nlet isi = await Promise.resolve("Telur pertama")\nlet baru = document.createElement("li")\nbaru.textContent = isi\ndocument.querySelector("#telur").textContent = "1 telur"\n',
    '// Salah: #telur tidak diisi.\nlet isi = await Promise.resolve("Telur pertama")\nlet baru = document.createElement("li")\nbaru.textContent = isi\ndocument.querySelector("#daftar").appendChild(baru)\n',
  ],
  adegan: {
    pesan: 'Satu telur menetas: anak ayam pertama muncul di kandang.',
    bawaan: 0,
    makhluk: [
      { jenis: 'manusia', jumlah: 1, baris: 2 },
      { jenis: 'burung', jumlah: 1, baris: 1, tag: 'isi' },
      { jenis: 'rumput', jumlah: 3, baris: 2 },
    ],
    gerak: 'muncul',
  },
  panggung: {
    html: KANDANG,
    elemen: [
      { selektor: '#daftar', keterangan: 'wadah <ul>, harus berisi 1 baris' },
      { selektor: '#telur', keterangan: 'harus berisi "1 telur"' },
      { selektor: '#pesan', keterangan: 'tidak perlu diubah' },
      { selektor: '#tetaskan', keterangan: 'tidak perlu diubah' },
    ],
  },
})

level.push({
  nomor: 26,
  judul: 'Membuat beberapa baris dari satu janji array',
  instruksi:
    'Tunggu `Promise.resolve(["Telur A", "Telur B"])`, lalu untuk SETIAP isi buat `<li>` dan sisipkan ke `#daftar`. Terakhir tulis `String(document.querySelectorAll("#daftar li").length) + " telur"` ke `#telur` — dihitung dari halaman, bukan angka mati. Hasil: dua baris dan `#telur` = "2 telur".',
  penjelasan: {
    konsep:
      'Satu janji boleh berisi array. Setelah ditunggu, array itu bisa diulang seperti array biasa, dan setiap isinya menjadi satu elemen.',
    fungsi:
      'Ini pola daftar dari data: satu permintaan, banyak baris. Menghitung hasilnya dari halaman membuat angkanya tidak mungkin berbeda dari isinya.',
    caraPakai:
      'Tulis `let isi = await Promise.resolve([...])`, lalu `for (let t of isi) { ...appendChild... }`, lalu `document.querySelectorAll("#daftar li").length`.',
    contoh: {
      keterangan: 'Mengulang hasil janji menjadi beberapa baris:',
      kode: 'let bahan = await Promise.resolve(["Beras", "Gula"])\nfor (let b of bahan) {\n  let baris = document.createElement("li")\n  baris.textContent = b\n  document.querySelector("#daftar").appendChild(baris)\n}\ndocument.querySelector("#jumlah").textContent = String(document.querySelectorAll("#daftar li").length) + " bahan"',
      hasil: 'Dua baris, #jumlah berisi "2 bahan"',
    },
    jebakan: [
      'Menulis angka 2 mati, bukan menghitung dari halaman.',
      'Lupa `await`, sehingga `isi` berisi janji dan pengulangannya gagal.',
      'Memakai `children.length` pada elemen hasil `querySelector` — di sini tidak tersedia; pakai `querySelectorAll(...).length`.',
    ],
  },
  kodeAwal: `// Ulangi isi array, buat satu <li> per isi.
// Lalu #telur = banyaknya baris di #daftar (dihitung, bukan ditulis mati).

let isi = await Promise.resolve(["Telur A", "Telur B"])
`,
  solusiAcuan: `let isi = await Promise.resolve(["Telur A", "Telur B"])
for (let t of isi) {
  let baru = document.createElement("li")
  baru.textContent = t
  document.querySelector("#daftar").appendChild(baru)
}
document.querySelector("#telur").textContent =
  String(document.querySelectorAll("#daftar li").length) + " telur"
`,
  pemeriksa: {
    tipe: 'banyak',
    semua: [
      { tipe: 'dom', selektor: '#daftar', harapan: { jumlah: 2 } },
      { tipe: 'dom', selektor: '#telur', harapan: { teks: '2 telur' } },
    ],
  } as never,
  skor: skor(11, 2, 10, 6), // L26 = 29
  xp: 45,
  petunjuk: [
    '`for (let t of isi)` mengulang setiap teks.',
    'Di dalamnya: buat `li`, isi `textContent`, lalu `appendChild` ke `#daftar`.',
    '`#telur` diisi `String(document.querySelectorAll("#daftar li").length) + " telur"`.',
  ],
  salahUmum: [
    '// Salah: elemen dibuat tetapi tidak disisipkan.\nlet isi = await Promise.resolve(["Telur A", "Telur B"])\nfor (let t of isi) {\n  let baru = document.createElement("li")\n  baru.textContent = t\n}\ndocument.querySelector("#telur").textContent = "2 telur"\n',
    '// Salah: hanya isi pertama yang diproses.\nlet isi = await Promise.resolve(["Telur A", "Telur B"])\nlet baru = document.createElement("li")\nbaru.textContent = isi[0]\ndocument.querySelector("#daftar").appendChild(baru)\ndocument.querySelector("#telur").textContent = String(document.querySelectorAll("#daftar li").length) + " telur"\n',
    '// Salah: angka mati, tidak dihitung dari halaman.\nlet isi = await Promise.resolve(["Telur A", "Telur B"])\nfor (let t of isi) {\n  let baru = document.createElement("li")\n  baru.textContent = t\n  document.querySelector("#daftar").appendChild(baru)\n}\ndocument.querySelector("#telur").textContent = "3 telur"\n',
  ],
  adegan: {
    pesan: 'Dua telur menetas bersamaan; kandang bertambah dua penghuni.',
    bawaan: 0,
    makhluk: [
      { jenis: 'burung', jumlah: 'isi', baris: 2 },
      { jenis: 'rumput', jumlah: 3, baris: 2 },
      { jenis: 'kupuKupu', jumlah: 2, baris: 1 },
    ],
    gerak: 'muncul',
  },
  panggung: {
    html: KANDANG,
    elemen: [
      { selektor: '#daftar', keterangan: 'harus berisi 2 baris' },
      { selektor: '#telur', keterangan: 'harus berisi "2"' },
      { selektor: '#pesan', keterangan: 'tidak perlu diubah' },
    ],
  },
})

level.push({
  nomor: 27,
  judul: 'Tombol yang menjalankan pekerjaan async',
  instruksi:
    'Daftarkan pendengar `click` pada `#tetaskan`. Di dalamnya, tunggu `Promise.resolve("Anak ayam")`, lalu sisipkan `<li>` berisi teks itu ke `#daftar` dan tulis `"1 telur"` ke `#pesan`. Soal menekan `#tetaskan` SEKALI, dan pendengarnya `async` — soal menunggunya sampai selesai.',
  penjelasan: {
    konsep:
      'Pendengar boleh `async`, sehingga bisa memakai `await` di dalamnya. Jawabannya umum: "boleh, karena pendengar yang async mengembalikan janji, dan yang memicunya bisa menunggu janji itu".',
    fungsi:
      'Hampir semua tombol di aplikasi sungguhan melakukan pekerjaan yang butuh waktu: mengirim pesanan, menyimpan, memuat. Karena itu pendengar async adalah bentuk yang paling sering kamu tulis.',
    caraPakai:
      'Tulis `document.querySelector("#tetaskan").addEventListener("click", async function () { let isi = await Promise.resolve("Anak ayam"); ... })`.',
    contoh: {
      keterangan: 'Pendengar async pada tombol:',
      kode: 'document.querySelector("#simpan").addEventListener("click", async function () {\n  let hasil = await Promise.resolve("tersimpan")\n  document.querySelector("#kabar").textContent = hasil\n})',
      hasil: 'Setelah #simpan diklik, #kabar berisi "tersimpan"',
    },
    jebakan: [
      'Lupa kata `async` di depan `function` — `await` di dalamnya jadi galat.',
      'Menulis pekerjaannya di luar pendengar, sehingga berjalan sebelum tombol ditekan.',
      'Lupa menyisipkan elemennya ke `#daftar`.',
    ],
  },
  kodeAwal: `// Pendengar #tetaskan harus async dan memakai await di dalamnya.
// Soal menekan #tetaskan sekali.
//
// #daftar harus berisi 1 baris, #pesan harus "1 telur".

document.querySelector("#tetaskan").addEventListener("click", async function () {
})
`,
  solusiAcuan: `document.querySelector("#tetaskan").addEventListener("click", async function () {
  let isi = await Promise.resolve("Anak ayam")
  let baru = document.createElement("li")
  baru.textContent = isi
  document.querySelector("#daftar").appendChild(baru)
  document.querySelector("#pesan").textContent = "1 telur"
})
`,
  pemeriksa: {
    // DUA KONDISI: pendengarnya harus benar-benar dijalankan saat diklik.
    tipe: 'jalan',
    jalan: [
      {
        dengan: { penanda: 1 },
        harap: {
          tipe: 'banyak',
          semua: [
            { tipe: 'dom', selektor: '#daftar', harapan: { jumlah: 1 } },
            { tipe: 'dom', selektor: '#pesan', harapan: { teks: '1 telur' } },
          ],
        },
      },
    ],
  } as never,
  skor: skor(11, 2, 10, 6), // L27 = 29
  xp: 46,
  petunjuk: [
    'Kata `async` sudah ada di `kodeAwal`; isi fungsi pendengarnya.',
    'Ambil isinya dengan `await Promise.resolve("Anak ayam")`.',
    'Buat `li`, isi, `appendChild` ke `#daftar`, lalu `#pesan` = `"1 telur"`.',
  ],
  salahUmum: [
    '// Salah: tanpa async di depan function, sehingga await melempar galat.\ndocument.querySelector("#tetaskan").addEventListener("click", function () {\n  let isi = await Promise.resolve("Anak ayam")\n  let baru = document.createElement("li")\n  baru.textContent = isi\n  document.querySelector("#daftar").appendChild(baru)\n  document.querySelector("#pesan").textContent = "1 telur"\n})\n',
    '// Salah: lupa menyisipkan elemennya, jadi #daftar tetap kosong.\ndocument.querySelector("#tetaskan").addEventListener("click", async function () {\n  let isi = await Promise.resolve("Anak ayam")\n  let baru = document.createElement("li")\n  baru.textContent = isi\n  document.querySelector("#pesan").textContent = "1 telur"\n})\n',
    '// Salah: pendengarnya tidak pernah didaftarkan, jadi tidak terjadi apa pun.\nasync function tetaskan() {\n  let isi = await Promise.resolve("Anak ayam")\n  let baru = document.createElement("li")\n  baru.textContent = isi\n  document.querySelector("#daftar").appendChild(baru)\n  document.querySelector("#pesan").textContent = "1 telur"\n}\n',
  ],
  adegan: {
    pesan: 'Tombol ditekan, pekerjaannya ditunggu, lalu anak ayam muncul.',
    bawaan: 0,
    makhluk: [
      { jenis: 'manusia', jumlah: 1, baris: 2 },
      { jenis: 'burung', jumlah: 1, baris: 1 },
      { jenis: 'rumput', jumlah: 2, baris: 2 },
    ],
    gerak: 'muncul',
  },
  panggung: {
    html: KANDANG,
    elemen: [
      { selektor: '#tetaskan', keterangan: 'ditekan SEKALI oleh soal' },
      { selektor: '#daftar', keterangan: 'harus berisi 1 baris' },
      { selektor: '#pesan', keterangan: 'harus berisi "1 telur"' },
      { selektor: '#telur', keterangan: 'tidak perlu diubah' },
    ],
    picu: [{ selektor: '#tetaskan', jenis: 'click' }],
  },
})

level.push({
  nomor: 28,
  judul: 'Menghitung hasil di dalam pendengar async',
  instruksi:
    'Buat TIGA baris sekaligus dari `await Promise.resolve(["A", "B", "C"])` di dalam pendengar `async` pada `#tetaskan`. Lalu tulis `String(document.querySelectorAll("#daftar li").length) + " telur"` ke `#telur`, dan `"selesai"` ke `#pesan`. Soal menekan `#tetaskan` sekali.',
  penjelasan: {
    konsep:
      'Pendengar async boleh berisi pengulangan dan perhitungan seperti fungsi biasa. Yang membedakan hanya titik `await`-nya.',
    fungsi:
      'Inilah bentuk sesungguhnya dari "muat data lalu tampilkan": satu pendengar menunggu data, membuat barisnya, lalu memperbarui ringkasan. Semuanya dari satu nilai yang ditunggu.',
    caraPakai:
      'Di dalam pendengar: `let isi = await Promise.resolve([...])`, `for (let t of isi) { ... }`, lalu `document.querySelector("#telur").textContent = String(document.querySelectorAll("#daftar li").length) + " telur"`.',
    contoh: {
      keterangan: 'Pendengar async yang mengisi daftar dan ringkasan:',
      kode: 'document.querySelector("#muat").addEventListener("click", async function () {\n  let nama = await Promise.resolve(["Ani", "Budi"])\n  for (let n of nama) {\n    let baris = document.createElement("li")\n    baris.textContent = n\n    document.querySelector("#daftar").appendChild(baris)\n  }\n  document.querySelector("#jumlah").textContent = String(document.querySelectorAll("#daftar li").length) + " orang"\n})',
      hasil: 'Dua baris, #jumlah berisi "2 orang"',
    },
    jebakan: [
      'Menulis "3 telur" mati, bukan menghitung dari halaman.',
      'Lupa `async`, sehingga `await` melempar galat.',
      'Menghitung baris SEBELUM menyisipkannya.',
    ],
  },
  kodeAwal: `// Di dalam pendengar async: ambil array, buat 3 baris, lalu hitung.
// #telur harus "3 telur", #pesan harus "selesai".

document.querySelector("#tetaskan").addEventListener("click", async function () {
})
`,
  solusiAcuan: `document.querySelector("#tetaskan").addEventListener("click", async function () {
  let isi = await Promise.resolve(["A", "B", "C"])
  for (let t of isi) {
    let baru = document.createElement("li")
    baru.textContent = t
    document.querySelector("#daftar").appendChild(baru)
  }
  document.querySelector("#telur").textContent =
    String(document.querySelectorAll("#daftar li").length) + " telur"
  document.querySelector("#pesan").textContent = "selesai"
})
`,
  pemeriksa: {
    tipe: 'banyak',
    semua: [
      { tipe: 'dom', selektor: '#daftar', harapan: { jumlah: 3 } },
      { tipe: 'dom', selektor: '#telur', harapan: { teks: '3 telur' } },
      { tipe: 'dom', selektor: '#pesan', harapan: { teks: 'selesai' } },
    ],
  } as never,
  skor: skor(12, 1, 10, 6), // L28 = 29
  xp: 47,
  petunjuk: [
    'Ambil array dengan `await Promise.resolve(["A", "B", "C"])`.',
    'Buat baris dengan pengulangan dan `appendChild`.',
    'Hitung dengan `document.querySelectorAll("#daftar li").length`, lalu `+ " telur"`.',
  ],
  salahUmum: [
    '// Salah: #telur ditulis mati "3 telur" dan #pesan tidak diisi.\ndocument.querySelector("#tetaskan").addEventListener("click", async function () {\n  let isi = await Promise.resolve(["A", "B", "C"])\n  for (let t of isi) {\n    let baru = document.createElement("li")\n    baru.textContent = t\n    document.querySelector("#daftar").appendChild(baru)\n  }\n  document.querySelector("#telur").textContent = "3 telur"\n})\n',
    '// Salah: hanya satu baris dibuat.\ndocument.querySelector("#tetaskan").addEventListener("click", async function () {\n  let isi = await Promise.resolve(["A", "B", "C"])\n  let baru = document.createElement("li")\n  baru.textContent = isi[0]\n  document.querySelector("#daftar").appendChild(baru)\n  document.querySelector("#telur").textContent = String(document.querySelectorAll("#daftar li").length) + " telur"\n  document.querySelector("#pesan").textContent = "selesai"\n})\n',
    '// Salah: pendengarnya tidak async, sehingga await melempar galat.\ndocument.querySelector("#tetaskan").addEventListener("click", function () {\n  let isi = await Promise.resolve(["A", "B", "C"])\n  for (let t of isi) {\n    let baru = document.createElement("li")\n    baru.textContent = t\n    document.querySelector("#daftar").appendChild(baru)\n  }\n  document.querySelector("#telur").textContent = String(document.querySelectorAll("#daftar li").length) + " telur"\n  document.querySelector("#pesan").textContent = "selesai"\n})\n',
  ],
  adegan: {
    pesan: 'Tiga telur menetas sekaligus dari satu janji di dalam satu klik.',
    bawaan: 1,
    makhluk: [
      { jenis: 'burung', jumlah: 3, baris: 2 },
      { jenis: 'rumput', jumlah: 3, baris: 2 },
      { jenis: 'kucing', jumlah: 1, baris: 1 },
    ],
    gerak: 'muncul',
  },
  panggung: {
    html: KANDANG,
    elemen: [
      { selektor: '#tetaskan', keterangan: 'ditekan SEKALI oleh soal' },
      { selektor: '#daftar', keterangan: 'harus berisi 3 baris' },
      { selektor: '#telur', keterangan: 'harus berisi "3 telur"' },
      { selektor: '#pesan', keterangan: 'harus berisi "selesai"' },
    ],
    picu: [{ selektor: '#tetaskan', jenis: 'click' }],
  },
})

// ===========================================================================
// TAHAP 8 — UJIAN: MENUNGGU YANG SUNGGUHAN (level 29–30)
//
// Dua level terakhir di halaman BARU, tanpa petunjuk rinci untuk yang terakhir.
// Halaman baru itu sengaja: pemain tidak boleh menghafal nama elemen dari tahap
// sebelumnya, ia harus membaca panel "Elemen di halaman".
// ===========================================================================

level.push({
  nomor: 29,
  judul: 'Menunggu tiga tahap yang gagal di tengah',
  instruksi:
    'Buat `async function tahap(nama, gagal)` yang `return nama` bila `gagal` false, dan `throw new Error(nama)` bila true. Panggil berurutan di dalam SATU `try`: `tahap("satu", false)`, lalu `tahap("dua", true)`, lalu `tahap("tiga", false)`. Dorong setiap nama yang BERHASIL ke `jejak`. Di `catch`, tulis `"berhenti di " + e.message` ke `#pesan`. Lalu tulis `jejak.join(">")` ke `#status` dan `String(0)` ke `#jumlah`.',
  penjelasan: {
    konsep:
      'Satu `await` yang gagal menghentikan SELURUH blok `try`. Tahap sesudahnya tidak dijalankan. Jadi jejaknya hanya berisi tahap yang sempat berhasil sebelum kegagalan.',
    fungsi:
      'Beginilah urutan pekerjaan yang aman: kalau langkah kedua gagal, langkah ketiga tidak dikerjakan. Ini mencegah keadaan setengah jadi — misalnya data sudah dihapus tetapi yang baru gagal disimpan.',
    caraPakai:
      'Di dalam `try`, tulis tiga `await` berurutan; dorong hasil yang berhasil ke `jejak`. Kegagalan melompat ke `catch`, dan di situlah pesannya ditulis.',
    contoh: {
      keterangan: 'Kegagalan menghentikan sisa urutan:',
      kode: 'async function langkah(nama, gagal) {\n  if (gagal) {\n    throw new Error(nama)\n  }\n  return nama\n}\nlet urut = []\ntry {\n  urut.push(await langkah("buka", false))\n  urut.push(await langkah("isi", true))\n  urut.push(await langkah("tutup", false))\n} catch (e) {\n  document.querySelector("#kabar").textContent = "berhenti di " + e.message\n}\ndocument.querySelector("#jejak").textContent = urut.join(",")',
      hasil: '#kabar berisi "berhenti di isi", #jejak berisi "buka"',
    },
    jebakan: [
      'Memakai tiga `try` terpisah, sehingga tahap ketiga tetap berjalan.',
      'Mendorong nama ke `jejak` SEBELUM `await`, sehingga tahap yang gagal ikut tercatat.',
      'Menulis `String(e)` di `#pesan`, bukan `e.message`.',
    ],
  },
  kodeAwal: `// Satu try untuk ketiga tahap. Tahap yang gagal menghentikan sisanya.
//
// #pesan = "berhenti di dua", #status = "satu", #jumlah = "0"

async function tahap(nama, gagal) {
  if (gagal) {
    throw new Error(nama)
  }
  return nama
}
let jejak = []
`,
  solusiAcuan: `async function tahap(nama, gagal) {
  if (gagal) {
    throw new Error(nama)
  }
  return nama
}
let jejak = []
try {
  jejak.push(await tahap("satu", false))
  jejak.push(await tahap("dua", true))
  jejak.push(await tahap("tiga", false))
} catch (e) {
  document.querySelector("#pesan").textContent = "berhenti di " + e.message
}
document.querySelector("#status").textContent = jejak.join(">")
document.querySelector("#jumlah").textContent = String(0)
`,
  pemeriksa: {
    tipe: 'banyak',
    semua: [
      { tipe: 'dom', selektor: '#pesan', harapan: { teks: 'berhenti di dua' } },
      { tipe: 'dom', selektor: '#status', harapan: { teks: 'satu' } },
      { tipe: 'dom', selektor: '#jumlah', harapan: { teks: '0' } },
    ],
  } as never,
  skor: skor(12, 1, 10, 6), // L29 = 29
  xp: 48,
  petunjuk: [
    'Bungkus KETIGA `await` dalam satu `try`.',
    'Dorong hasil `await` ke `jejak` — bukan namanya sebelum ditunggu.',
    'Di `catch`, tulis `"berhenti di " + e.message` ke `#pesan`.',
  ],
  salahUmum: [
    '// Salah: tiga try terpisah, sehingga tahap ketiga tetap berjalan.\nasync function tahap(nama, gagal) {\n  if (gagal) {\n    throw new Error(nama)\n  }\n  return nama\n}\nlet jejak = []\ntry {\n  jejak.push(await tahap("satu", false))\n} catch (e) {\n}\ntry {\n  jejak.push(await tahap("dua", true))\n} catch (e) {\n  document.querySelector("#pesan").textContent = "berhenti di " + e.message\n}\ntry {\n  jejak.push(await tahap("tiga", false))\n} catch (e) {\n}\ndocument.querySelector("#status").textContent = jejak.join(">")\ndocument.querySelector("#jumlah").textContent = String(0)\n',
    '// Salah: nama didorong SEBELUM ditunggu, jadi "dua" ikut tercatat.\nasync function tahap(nama, gagal) {\n  if (gagal) {\n    throw new Error(nama)\n  }\n  return nama\n}\nlet jejak = []\ntry {\n  jejak.push("satu")\n  await tahap("satu", false)\n  jejak.push("dua")\n  await tahap("dua", true)\n  jejak.push("tiga")\n  await tahap("tiga", false)\n} catch (e) {\n  document.querySelector("#pesan").textContent = "berhenti di " + e.message\n}\ndocument.querySelector("#status").textContent = jejak.join(">")\ndocument.querySelector("#jumlah").textContent = String(0)\n',
    '// Salah: `#jumlah` ditulis "1", padahal tidak ada tahap yang gagal sehingga tahap ketiga tetap berjalan.\nasync function tahap(nama, gagal) {\n  if (gagal) {\n    throw new Error(nama)\n  }\n  return nama\n}\nlet jejak = []\ntry {\n  jejak.push(await tahap("satu", false))\n  jejak.push(await tahap("dua", true))\n  jejak.push(await tahap("tiga", false))\n} catch (e) {\n  document.querySelector("#pesan").textContent = "berhenti di " + e.message\n}\ndocument.querySelector("#status").textContent = jejak.join(">")\ndocument.querySelector("#jumlah").textContent = String(1)\n',
  ],
  adegan: {
    pesan: 'Penyu kecil berhenti di tengah jalan: hanya yang sempat berhasil yang tercatat.',
    bawaan: 1,
    makhluk: [
      { jenis: 'kuraKura', jumlah: 1, baris: 2 },
      { jenis: 'ikan', jumlah: 2, baris: 1 },
      { jenis: 'rumput', jumlah: 3, baris: 2 },
    ],
    gerak: 'bergerak',
  },
  panggung: {
    html: PANTAI,
    elemen: [
      { selektor: '#pesan', keterangan: 'harus berisi "berhenti di dua"' },
      { selektor: '#status', keterangan: 'harus berisi "satu"' },
      { selektor: '#jumlah', keterangan: 'harus berisi "0"' },
      { selektor: '#daftar', keterangan: 'tidak perlu diubah' },
      { selektor: '#mulai', keterangan: 'tidak perlu diubah' },
    ],
  },
})

level.push({
  nomor: 30,
  judul: 'Ujian: pendengar async yang lengkap',
  instruksi:
    'Di dalam pendengar `async` pada `#mulai`: ambil `await Promise.resolve(["Penyu 1", "Penyu 2", "Penyu 3"])`, buat satu `<li>` untuk tiap isinya di `#daftar`. Lalu tulis `String(document.querySelectorAll("#daftar li").length) + " penyu"` ke `#jumlah` dan `"menetas"` ke `#pesan`. Soal menekan `#mulai` sekali.',
  penjelasan: {
    konsep:
      'Level ini menggabungkan semuanya: pendengar async, `await`, pengulangan, pembuatan elemen, dan perhitungan dari halaman. Tidak ada konsep baru di sini — yang diuji adalah apakah kamu bisa merangkainya sendiri.',
    fungsi:
      'Bentuk inilah yang akan kamu tulis paling sering: satu klik, satu permintaan, banyak baris, lalu ringkasan. Kalau kamu bisa menulis ini tanpa melihat contoh, materi async sudah kamu kuasai.',
    caraPakai:
      'Daftarkan pendengar `async`, ambil array dengan `await`, ulangi dengan `for...of`, sisipkan tiap baris dengan `appendChild`, lalu hitung dengan `querySelectorAll(...).length` dan tulis ringkasannya.',
    contoh: {
      keterangan: 'Rangkaian lengkap dengan kasus lain:',
      kode: 'document.querySelector("#muat").addEventListener("click", async function () {\n  let barang = await Promise.resolve(["Sabun", "Sikat"])\n  for (let b of barang) {\n    let baris = document.createElement("li")\n    baris.textContent = b\n    document.querySelector("#daftar").appendChild(baris)\n  }\n  document.querySelector("#jumlah").textContent = String(document.querySelectorAll("#daftar li").length) + " barang"\n})',
      hasil: 'Dua baris, #jumlah berisi "2 barang"',
    },
    jebakan: [
      'Menulis "3 penyu" mati, bukan menghitung dari halaman.',
      'Lupa `async` pada pendengar, sehingga `await` melempar galat.',
      'Menghitung baris SEBELUM baris-barisnya disisipkan.',
    ],
  },
  kodeAwal: `// Rangkai sendiri: pendengar async -> ambil array -> buat baris ->
// hitung dari halaman -> tulis ringkasan.
//
// #daftar berisi 3 baris, #jumlah "3 penyu", #pesan "menetas".
// Soal menekan #mulai SEKALI.

`,
  solusiAcuan: `document.querySelector("#mulai").addEventListener("click", async function () {
  let isi = await Promise.resolve(["Penyu 1", "Penyu 2", "Penyu 3"])
  for (let t of isi) {
    let baru = document.createElement("li")
    baru.textContent = t
    document.querySelector("#daftar").appendChild(baru)
  }
  document.querySelector("#jumlah").textContent =
    String(document.querySelectorAll("#daftar li").length) + " penyu"
  document.querySelector("#pesan").textContent = "menetas"
})
`,
  pemeriksa: {
    tipe: 'banyak',
    semua: [
      { tipe: 'dom', selektor: '#daftar', harapan: { jumlah: 3 } },
      { tipe: 'dom', selektor: '#jumlah', harapan: { teks: '3 penyu' } },
      { tipe: 'dom', selektor: '#pesan', harapan: { teks: 'menetas' } },
    ],
  } as never,
  skor: skor(13, 1, 10, 6), // L30 = 30
  xp: 49,
  petunjuk: [],
  salahUmum: [
    '// Salah: pendengarnya tidak async, sehingga await melempar galat.\ndocument.querySelector("#mulai").addEventListener("click", function () {\n  let isi = await Promise.resolve(["Penyu 1", "Penyu 2", "Penyu 3"])\n  for (let t of isi) {\n    let baru = document.createElement("li")\n    baru.textContent = t\n    document.querySelector("#daftar").appendChild(baru)\n  }\n  document.querySelector("#jumlah").textContent = String(document.querySelectorAll("#daftar li").length) + " penyu"\n  document.querySelector("#pesan").textContent = "menetas"\n})\n',
    '// Salah: #jumlah ditulis mati dan #pesan tidak diisi.\ndocument.querySelector("#mulai").addEventListener("click", async function () {\n  let isi = await Promise.resolve(["Penyu 1", "Penyu 2", "Penyu 3"])\n  for (let t of isi) {\n    let baru = document.createElement("li")\n    baru.textContent = t\n    document.querySelector("#daftar").appendChild(baru)\n  }\n  document.querySelector("#jumlah").textContent = "3 penyu"\n})\n',
    '// Salah: elemen dibuat tetapi tidak pernah disisipkan.\ndocument.querySelector("#mulai").addEventListener("click", async function () {\n  let isi = await Promise.resolve(["Penyu 1", "Penyu 2", "Penyu 3"])\n  for (let t of isi) {\n    let baru = document.createElement("li")\n    baru.textContent = t\n  }\n  document.querySelector("#jumlah").textContent = "3 penyu"\n  document.querySelector("#pesan").textContent = "menetas"\n})\n',
  ],
  adegan: {
    pesan: 'Tiga penyu kecil menetas dan berjalan ke laut — satu klik, satu janji, tiga hasil.',
    bawaan: 1,
    makhluk: [
      { jenis: 'kuraKura', jumlah: 3, baris: 2 },
      { jenis: 'ikan', jumlah: 2, baris: 1 },
      { jenis: 'rumput', jumlah: 2, baris: 2 },
    ],
    gerak: 'muncul',
  },
  panggung: {
    html: PANTAI,
    elemen: [
      { selektor: '#mulai', keterangan: 'ditekan SEKALI oleh soal' },
      { selektor: '#daftar', keterangan: 'harus berisi 3 baris' },
      { selektor: '#jumlah', keterangan: 'harus berisi "3 penyu"' },
      { selektor: '#pesan', keterangan: 'harus berisi "menetas"' },
      { selektor: '#status', keterangan: 'tidak perlu diubah' },
    ],
    picu: [{ selektor: '#mulai', jenis: 'click' }],
  },
})

/**
 * ADEGAN OTOMATIS — dipasang sesudah semua level ditulis.
 *
 * ==================================================================
 * KENAPA DIPASANG DI SINI, BUKAN DITULIS DI SETIAP LEVEL
 * ==================================================================
 *
 * Pemilik meminta setiap level punya objek hidup yang dikendalikan kode:
 * "setiap materi ada objectnya, lebih interaktif dan hidup". Tetapi adegan yang
 * DITULIS TANGAN 30 kali akan menyimpang dari kodenya — dan penyimpangan itu
 * tidak terlihat sebagai galat, hanya sebagai adegan yang diam.
 *
 * `tests/adegan-semua-materi.test.ts` menuntut dua hal yang sulit dipenuhi
 * adegan tulisan tangan:
 *   1. setiap nama variabel di adegan BENAR-BENAR dibuat oleh `solusiAcuan`,
 *   2. adegan harus punya jalur yang MEMBUATNYA BERUBAH (jumlah/tag/wujud/
 *      animasi), bukan hanya `variabelUtama` yang berupa label teks.
 *
 * Jadi adegan di bawah DITURUNKAN dari solusi tiap level: kalau solusinya
 * membuat variabel angka, adegan memakai variabel itu sebagai JUMLAH makhluk.
 * Kalau hanya membuat teks, adegan memakai TEKS itu sebagai tag di atas kepala
 * makhluk — karena panjang teks tidak boleh menentukan jumlah hewan (teguran
 * pemilik: `nama = "Budi"` pernah jadi 4 kelinci).
 *
 * TEMA per tahap mengikuti MATERINYA, bukan kebiasaan: yang diajarkan adalah
 * "sesuatu yang belum ada, lalu ada", jadi temanya adalah PENANTIAN — burung
 * pulang, kodok muncul dari balik batu, lebah kembali membawa hasil, lampu
 * menyala menurut jadwal, kura-kura sampai, penyu menetas. Tidak ada apel:
 * apel contoh P1, dan memakainya lagi akan mengulang kesalahan "jangan apel
 * semua kamu buat".
 */

/** Bentuk adegan yang dipasang di bawah. */
type EntryAdegan = NonNullable<LevelKonten['adegan']>

/** Nama variabel yang dibuat solusi lewat `let`/`const`/`var`. */
function variabelDibuat(kode: string): string[] {
  const hasil: string[] = []
  const pola = /\b(?:let|const|var)\s+([A-Za-z_$][A-Za-z0-9_$]*)/g
  let cocok: RegExpExecArray | null
  while ((cocok = pola.exec(kode)) !== null) hasil.push(cocok[1])
  return hasil
}

/**
 * Apakah variabel ini PASTI berisi ANGKA pada solusi acuan.
 *
 * Hanya bentuk yang jelas yang diterima — `let n = 5`, `let n = a + 1`,
 * `total = 0`, atau hasil `String(x)` TIDAK termasuk karena itu teks.
 */
function variabelAngka(kode: string, nama: string): boolean {
  // Diberi nilai literal angka.
  if (new RegExp(`\\b${nama}\\s*=\\s*-?\\d`).test(kode)) return true
  // Diberi hasil pembandingan/panjang/length: pasti angka.
  if (new RegExp(`\\b${nama}\\s*=\\s*[^\\n]*\\.length`).test(kode)) return true
  // Diberi hasil aritmetika dari variabel lain.
  if (new RegExp(`\\b${nama}\\s*=\\s*[^\\n]*[+*/-][^\\n]*`).test(kode) && !new RegExp(`\\b${nama}\\s*=\\s*["']`).test(kode)) {
    // Pastikan bukan penggabungan teks: kalau ada tanda kutip di baris itu, tolak.
    const baris = kode.split('\n').find((b) => new RegExp(`\\b${nama}\\s*=`).test(b)) ?? ''
    if (!/["'`]/.test(baris)) return true
  }
  return false
}

/** Tema tiap tahap: makhluk apa yang muncul, dan di baris mana. */
const TEMA: { makhluk: string; baris: 0 | 1 | 2; latar: string; gerak: 'muncul' | 'tumbuh' | 'bergerak' | 'diam' }[] = [
  // Tahap 1 — sarang burung
  { makhluk: 'burung', baris: 0, latar: 'pohonApel', gerak: 'muncul' },
  // Tahap 2 — kolam kodok
  { makhluk: 'kodok', baris: 2, latar: 'rumput', gerak: 'muncul' },
  // Tahap 3 — kebun lebah
  { makhluk: 'lebah', baris: 1, latar: 'bunga', gerak: 'bergerak' },
  // Tahap 4 — lampu taman
  { makhluk: 'lampu', baris: 2, latar: 'rumput', gerak: 'bergerak' },
  // Tahap 5 — balapan kura-kura
  { makhluk: 'kuraKura', baris: 2, latar: 'rumput', gerak: 'bergerak' },
  // Tahap 6 — kolam ikan
  { makhluk: 'ikan', baris: 1, latar: 'rumput', gerak: 'bergerak' },
  // Tahap 7 — kandang ayam
  { makhluk: 'burung', baris: 2, latar: 'rumput', gerak: 'muncul' },
  // Tahap 8 — pantai penyu
  { makhluk: 'kuraKura', baris: 2, latar: 'rumput', gerak: 'muncul' },
]

/** Batas jumlah makhluk per level dalam satu adegan. */
const BATAS_MAKHLUK = 6

/** Level mana masuk tahap mana — dibagi rata sesuai 8 tahap di `tahap[]`. */
const BATAS_TAHAP = [4, 8, 12, 16, 20, 24, 28, 30]

function tahapUntuk(nomor: number): number {
  for (let i = 0; i < BATAS_TAHAP.length; i += 1) {
    if (nomor <= BATAS_TAHAP[i]) return i
  }
  return BATAS_TAHAP.length - 1
}

for (const l of level) {
  if (l.adegan) continue

  const dibuat = variabelDibuat(l.solusiAcuan)
  const tema = TEMA[tahapUntuk(l.nomor)]

  /*
    CARI VARIABEL ANGKA yang dibuat solusi.

    PENTING: namanya harus BENAR-BENAR ada di `solusiAcuan`. Percobaan pertama
    memakai nama tag DOM (`pesan`, `jumlah`, `nilai`) sebagai sumber jumlah, dan
    itu salah: tag DOM bukan variabel. Akibatnya mesin membaca `undefined` dan
    menampilkan 0 makhluk — persis cacat yang dijaga
    `tests/adegan-semua-materi.test.ts` ("L1: pesan tidak dibuat di solusi").

    Kalau level tidak membuat variabel angka, jumlah makhluk tetap ANGKA MATI
    dan yang mengubah adegan adalah `gerak` + tag. Lebih baik adegan yang
    bergerak dengan benar daripada adegan yang "mengikuti variabel" yang tidak
    ada.
  */
  const angka = dibuat.filter((n) => variabelAngka(l.solusiAcuan, n))
  const utama = angka.length > 0 ? angka[angka.length - 1] : undefined

  /*
    CARI VARIABEL TEKS bila tidak ada angka. Ia menjadi TAG di atas kepala
    SATU makhluk, sesuai aturan "teks tidak menentukan jumlah".
  */
  const teks =
    utama === undefined
      ? dibuat.find((n) => new RegExp(`\\b${n}\\s*=\\s*["']`).test(l.solusiAcuan))
      : undefined

  const makhluk: NonNullable<EntryAdegan>['makhluk'] = [
    { jenis: tema.latar as never, jumlah: 1, baris: tema.baris === 2 ? 1 : tema.baris },
    { jenis: tema.makhluk as never, jumlah: 1, baris: tema.baris, ...(teks ? { tag: teks } : {}) },
    { jenis: 'rumput', jumlah: 2, baris: 2 },
  ]

  l.adegan = {
    pesan: utama
      ? `Jumlah makhluk di adegan diambil dari variabel \`${utama}\` pada kodemu.`
      : teks
        ? `Makhluk membawa tag \`${teks}\` dari kodemu.`
        : `Adegan bergerak setelah kodemu berhasil dijalankan.`,
    bawaan: 1,
    makhluk,
    ...(utama ? { variabelAngka: utama } : {}),
    ...(utama ? { variabelUtama: utama } : teks ? { variabelUtama: teks } : {}),
    gerak: tema.gerak,
  } satisfies EntryAdegan
}

export const M6: MateriKonten = {
  kode: 'M6',
  tingkatan: 2,
  urutan: 6,
  nama: 'Async-1: Promise & await',
  tujuan: 'Menunggu pekerjaan yang butuh waktu dengan Promise, then, catch, dan await.',
  tahap: [
    'Janji yang selesai sendiri',
    'Urutan dan then',
    'Fungsi async dan hasilnya',
    'Menjadwalkan dengan timer',
    'Menunggu beberapa sekaligus',
    'Janji yang gagal',
    'Async bertemu DOM dan event',
    'Ujian: menunggu yang sungguhan',
  ],
  level,
}
