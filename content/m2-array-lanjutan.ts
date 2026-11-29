/**
 * M2 — ARRAY & OBJECT LANJUTAN. 25 level, 9 tahap. Tingkatan MID.
 *
 * MATERI (`content/daftar-materi.ts`):
 *   "Mengolah kumpulan data dengan map, filter, find, reduce, sort, dan
 *    Object.keys."
 *
 * ENAM KATA KUNCI: MAP, FILTER, FIND, REDUCE, SORT, OBJECT.KEYS.
 *
 * ==================================================================
 * BEDA DARI P6 DAN P7 — INI INTI SELURUH MATERI
 * ==================================================================
 *
 *   P6 : menyimpan banyak nilai      → `daftar[0]`, `daftar.length`, `push`
 *   P7 : menyimpan nilai berlabel    → `hewan.nama`, object bersarang
 *   M2 : MENGOLAH keduanya sekaligus → map, filter, find, reduce, sort
 *
 * P6 dan P7 mengajarkan cara MENYIMPAN data. M2 mengajarkan cara MENJAWAB
 * PERTANYAAN tentang data itu: mana yang lulus, berapa totalnya, siapa yang
 * terbaik, bagaimana kalau diurutkan.
 *
 * Perbedaan yang harus terlihat di layar:
 *
 *   - P6 menambah JUMLAH benda         → makhluk bertambah satu per satu
 *   - P7 menambah SIFAT satu benda     → tag/angka satu makhluk berubah
 *   - M2 MENGUBAH SUSUNAN kumpulan     → jumlah makhluk mengikuti PANJANG
 *                                        hasil olahan, bukan panjang aslinya
 *
 * ==================================================================
 * KENAPA HASIL OLAHAN YANG MENGGERAKKAN ADEGAN
 * ==================================================================
 *
 * `[4, 11, 7, 20, 15]` berisi 5 angka, tetapi `filter((n) => n > 10)`
 * menghasilkan 3 angka. Kalau adegan menggambar 5 makhluk (panjang ARRAY
 * ASLI), pemain yang benar tetap melihat 5 dan tidak bisa tahu saringannya
 * berhasil. Jadi adegan M2 menggerakkan `variabelUtama` = hasil olahannya,
 * dan jumlah makhluk mengikuti panjang hasil itu.
 *
 * Konsekuensinya: setiap `variabelUtama` di M2 berupa ARRAY HASIL OLAHAN, dan
 * solusi acuan WAJIB benar-benar membuat variabel itu.
 * `tests/adegan-semua-materi.test.ts` menegakkan bagian kedua.
 *
 * ==================================================================
 * SEMUA OPERASI SUDAH DIBUKTIKAN DI SANDBOX SEBELUM MATERI INI DITULIS
 * ==================================================================
 *
 * `scripts/_cek-m1m2-sandbox.ts` menjalankan 33 bentuk lewat pemeriksa
 * sungguhan; 33/33 lulus. Yang relevan untuk M2: `map`, `filter` (termasuk
 * hasil kosong), `find` (termasuk yang tidak ketemu), `reduce` (dengan dan
 * tanpa nilai awal), `sort` angka dan teks (`localeCompare`), `sort` array of
 * object, `some`, `every`, `includes`, rantai `map().filter()`,
 * `Object.keys/values/entries`, dan `forEach` dengan `console.log`.
 *
 * ==================================================================
 * JEBAKAN SORT YANG HARUS DIAJARKAN, BUKAN DISEMBUNYIKAN
 * ==================================================================
 *
 * `[30, 5, 100, 25].sort()` TANPA pembanding menghasilkan
 * `[100, 25, 30, 5]` — karena JavaScript mengubah semuanya jadi TEKS dan
 * membandingkan huruf per huruf. Ini mengejutkan, dan justru itulah yang
 * membuat materi ini bernilai. Ada level khusus untuk memperlihatkannya.
 *
 * ==================================================================
 * ATURAN YANG DIPATUHI SETIAP LEVEL (sama seperti P1–P8 dan M1)
 * ==================================================================
 * 1. `solusiAcuan` WAJIB lulus pemeriksaannya sendiri (§8-1).
 * 2. Tiga `salahUmum`, SEMUANYA gagal (§8-2) karena HASILNYA BERBEDA.
 * 3. Tepat tiga petunjuk; hanya level TERAKHIR tanpa petunjuk (§8-4, §8-5).
 * 4. `penjelasan.contoh` memakai KASUS LAIN dari soal.
 * 5. Setiap variabel yang dipakai adegan BENAR-BENAR dibuat pemain.
 * 6. Skor naik monoton.
 * 7. `kodeAwal` menyebut NAMA dan NILAI variabel yang disiapkan soal.
 * 8. Level ber-`variabelAngka` TIDAK menaruh `papan` di tanah — papan besar
 *    sudah digambar `variabelAngka` sendiri, dua papan membingungkan.
 */
import type { LevelKonten, MateriKonten, Skor } from '@/lib/tipe'

function skor(langkah: number, bantuan: number, konsep: number, kebebasan: number): Skor {
  return { langkah, bantuan, konsep, kebebasan }
}

const level: LevelKonten[] = []

// ---------------------------------------------------------------------------
// TAHAP 1 — MAP: MENGUBAH TIAP ISI (1–3)
// ---------------------------------------------------------------------------

level.push({
  nomor: 1,
  judul: 'map: mengubah setiap isi',
  instruksi:
    'Sudah disiapkan `let harga = [2000, 5000, 3000]`. Pakai `map` untuk menaikkan setiap harga sebesar 500. Simpan hasilnya ke `hargaBaru`.',
  penjelasan: {
    konsep:
      '`map` mengubah setiap isi array dan mengembalikan array BARU dengan panjang yang sama. Ia tidak menyaring dan tidak mengubah array aslinya — semua isi diproses, satu hasil untuk satu isi.',
    fungsi:
      'Menaikkan semua harga, mengubah nilai menjadi huruf, menambahkan gelar ke setiap nama — semuanya pekerjaan `map`. Tanpa `map`, kamu harus menyiapkan array kosong dan mengisinya dalam perulangan.',
    caraPakai:
      'Tulis `namaArray.map((n) => hasilBaru)`. Parameter `n` adalah satu isi. Apa pun yang dikembalikan arrow function menjadi isi array hasil, pada posisi yang sama.',
    contoh: {
      keterangan: 'Menambahkan satu ke setiap nilai:',
      kode: 'let nilai = [10, 20, 30]\nlet naik = nilai.map((n) => n + 1)\nconsole.log(naik.join(","))',
      hasil: '11,21,31',
    },
    jebakan: [
      'Memakai kurung kurawal tanpa `return` di dalam `map`, sehingga isinya undefined.',
      'Memakai `filter` padahal semua isi harus diubah.',
      'Mengira `map` mengubah array asli — array lama tetap utuh.',
    ],
  },
  kodeAwal: `// map: satu isi masuk, satu hasil keluar. Panjangnya tetap.
// kodeAwal sudah menyiapkan: let harga = [2000, 5000, 3000]
let harga = [2000, 5000, 3000]
let hargaBaru = 

`,
  solusiAcuan: `let harga = [2000, 5000, 3000]
let hargaBaru = harga.map((h) => h + 500)
`,
  pemeriksa: { tipe: 'nilai', nama: 'hargaBaru', harapan: [2500, 5500, 3500] } as never,
  skor: skor(2, 1, 1, 1),
  xp: 15,
  petunjuk: [
    'Tulis `harga.map((h) => h + 500)`.',
    '`h` adalah satu harga, berganti tiap putaran: 2000, lalu 5000, lalu 3000.',
    'Hasilnya: [2500, 5500, 3500].',
  ],
  salahUmum: [
    '// Salah: dikurangi, bukan dinaikkan → [1500, 4500, 2500].\nlet harga = [2000, 5000, 3000]\nlet hargaBaru = harga.map((h) => h - 500)\n',
    '// Salah: kurung kurawal tanpa return, jadi isinya undefined.\nlet harga = [2000, 5000, 3000]\nlet hargaBaru = harga.map((h) => { h + 500 })\n',
    '// Salah: memakai filter, jadi isinya harga asli yang lolos, bukan yang dinaikkan.\nlet harga = [2000, 5000, 3000]\nlet hargaBaru = harga.filter((h) => h + 500)\n',
  ],
  adegan: {
    pesan: 'Papan harga baru. Kelinci datang sebanyak harga yang kamu olah.',
    bawaan: 1,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'kelinci', jumlah: 'hargaBaru', baris: 1 },
      { jenis: 'rumput', jumlah: 2, baris: 2 },
      { jenis: 'manusia', jumlah: 1, baris: 2 },
    ],
    variabelUtama: 'hargaBaru',
    gerak: 'muncul',
  },
})

level.push({
  nomor: 2,
  judul: 'map: hasilnya array baru, aslinya utuh',
  instruksi:
    'Sudah disiapkan `let angka = [1, 2, 3, 4]`. Buat `kaliSepuluh` dengan `map` yang mengalikan tiap isi dengan 10. Lalu simpan juga isi array ASLI ke `asli`.',
  penjelasan: {
    konsep:
      '`map` tidak mengubah array aslinya. Ia membuat array baru. Jadi setelah `map` dijalankan, `angka` masih berisi nilai lama, dan `kaliSepuluh` berisi nilai baru.',
    fungsi:
      'Sifat ini penting: data asli tetap bisa dipakai untuk perbandingan atau perhitungan lain. Kalau `map` mengubah aslinya, semua perhitungan berikutnya akan memakai nilai yang sudah tertimpa.',
    caraPakai:
      'Simpan hasil `map` ke variabel baru. Array sumber tidak perlu disalin — ia memang tidak tersentuh.',
    contoh: {
      keterangan: 'Array asli tetap setelah dipetakan:',
      kode: 'let suhu = [10, 20]\nlet duaKali = suhu.map((s) => s * 2)\nconsole.log(suhu.join(","), "|", duaKali.join(","))',
      hasil: '10,20 | 20,40',
    },
    jebakan: [
      'Mengira `angka` ikut berubah setelah `map`.',
      'Menimpa variabel sumbernya, sehingga nilai asli hilang.',
      'Membandingkan dua array dengan `===` — itu membandingkan identitas, bukan isi.',
    ],
  },
  kodeAwal: `// map membuat array BARU. Array sumbernya tidak berubah.
// kodeAwal sudah menyiapkan: let angka = [1, 2, 3, 4]
let angka = [1, 2, 3, 4]
let kaliSepuluh = 
let asli = 

`,
  solusiAcuan: `let angka = [1, 2, 3, 4]
let kaliSepuluh = angka.map((n) => n * 10)
let asli = angka
`,
  pemeriksa: {
    tipe: 'banyak',
    semua: [
      { tipe: 'nilai', nama: 'kaliSepuluh', harapan: [10, 20, 30, 40] } as never,
      { tipe: 'nilai', nama: 'asli', harapan: [1, 2, 3, 4] } as never,
    ],
  },
  skor: skor(2, 1, 2, 1),
  xp: 15,
  petunjuk: [
    'Isi `kaliSepuluh` dengan `angka.map((n) => n * 10)`.',
    'Isi `asli` dengan `angka` — array sumbernya yang tidak tersentuh.',
    'Hasilnya: [10, 20, 30, 40] dan [1, 2, 3, 4].',
  ],
  salahUmum: [
    '// Salah: menimpa angka dengan hasil map, jadi aslinya ikut berubah → [10, 20, 30, 40].\nlet angka = [1, 2, 3, 4]\nlet kaliSepuluh = angka.map((n) => n * 10)\nangka = kaliSepuluh\nlet asli = angka\n',
    '// Salah: ditambah sepuluh, bukan dikali → [11, 12, 13, 14].\nlet angka = [1, 2, 3, 4]\nlet kaliSepuluh = angka.map((n) => n + 10)\nlet asli = angka\n',
    '// Salah: mengambil panjangnya, jadi hasilnya angka 4, bukan array.\nlet angka = [1, 2, 3, 4]\nlet kaliSepuluh = angka.map((n) => n).length\nlet asli = angka\n',
  ],
  adegan: {
    pesan:
      'Dua baris di papan: hasil olahan dan data asli. Keduanya tampil berdampingan.',
    bawaan: 1,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'kelinci', jumlah: 'kaliSepuluh', baris: 1 },
      { jenis: 'rumput', jumlah: 2, baris: 2 },
      { jenis: 'manusia', jumlah: 1, baris: 2 },
    ],
    variabelUtama: 'kaliSepuluh',
    gerak: 'muncul',
  },
})

level.push({
  nomor: 3,
  judul: 'map: mengubah angka menjadi teks',
  instruksi:
    'Sudah disiapkan `let nilai = [70, 85, 90]`. Pakai `map` untuk mengubah tiap angka menjadi teks berpola "Nilai: 70". Simpan hasilnya ke `label`.',
  penjelasan: {
    konsep:
      '`map` boleh mengubah JENIS nilai. Angka bisa menjadi teks. Yang penting setiap isi menghasilkan tepat satu isi baru, dengan panjang hasil yang sama seperti aslinya.',
    fungsi:
      'Mengubah data mentah menjadi teks siap tampil adalah pekerjaan sehari-hari: angka menjadi label, kode menjadi nama, tanggal menjadi kalimat.',
    caraPakai:
      'Gabungkan teks dengan nilai memakai tanda plus: `"Nilai: " + n`. Perhatikan spasi setelah titik dua supaya hasilnya enak dibaca.',
    contoh: {
      keterangan: 'Mengubah angka menjadi kalimat berpola:',
      kode: 'let stok = [3, 7]\nlet pesan = stok.map((s) => "Stok: " + s)\nconsole.log(pesan.join(" | "))',
      hasil: 'Stok: 3 | Stok: 7',
    },
    jebakan: [
      'Lupa spasi pada teks, sehingga hasilnya "Nilai:70".',
      'Menulis `"Nilai: n"` sehingga huruf n ikut tertulis, bukan nilainya.',
      'Memakai `filter` sehingga hasilnya angka, bukan teks.',
    ],
  },
  kodeAwal: `// Hasil map boleh berbeda JENIS dari sumbernya.
// kodeAwal sudah menyiapkan: let nilai = [70, 85, 90]
let nilai = [70, 85, 90]
let label = 

`,
  solusiAcuan: `let nilai = [70, 85, 90]
let label = nilai.map((n) => "Nilai: " + n)
`,
  pemeriksa: {
    tipe: 'nilai',
    nama: 'label',
    harapan: ['Nilai: 70', 'Nilai: 85', 'Nilai: 90'],
  } as never,
  skor: skor(2, 1, 2, 1),
  xp: 15,
  petunjuk: [
    'Tulis `nilai.map((n) => "Nilai: " + n)`.',
    'Perhatikan spasi setelah titik dua, sebelum tanda kutip penutup.',
    'Hasilnya: ["Nilai: 70", "Nilai: 85", "Nilai: 90"].',
  ],
  salahUmum: [
    '// Salah: huruf n ikut tertulis karena berada di dalam tanda kutip.\nlet nilai = [70, 85, 90]\nlet label = nilai.map((n) => "Nilai: n")\n',
    '// Salah: tanpa spasi, jadi hasilnya "Nilai:70".\nlet nilai = [70, 85, 90]\nlet label = nilai.map((n) => "Nilai:" + n)\n',
    '// Salah: tidak diubah, jadi isinya tetap angka.\nlet nilai = [70, 85, 90]\nlet label = nilai.map((n) => n)\n',
  ],
  adegan: {
    pesan: 'Label nilai terpasang di papan. Tiap label punya wakilnya.',
    bawaan: 1,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'manusia', jumlah: 'label', baris: 1 },
      { jenis: 'rumput', jumlah: 2, baris: 2 },
      { jenis: 'burung', jumlah: 1, baris: 2 },
    ],
    variabelUtama: 'label',
    gerak: 'muncul',
  },
})

// ---------------------------------------------------------------------------
// TAHAP 2 — FILTER: MENYARING ISI (4–6)
// ---------------------------------------------------------------------------

level.push({
  nomor: 4,
  judul: 'filter: menyaring yang memenuhi syarat',
  instruksi:
    'Sudah disiapkan `let angka = [4, 11, 7, 20, 15]`. Pakai `filter` untuk menyimpan angka yang LEBIH BESAR DARI 10. Simpan hasilnya ke `besar`.',
  penjelasan: {
    konsep:
      '`filter` menerima fungsi yang menghasilkan true atau false. Isi yang menghasilkan true ikut ke array baru, yang false dibuang. Panjang hasilnya boleh lebih pendek dari aslinya.',
    fungsi:
      'Menyaring adalah pekerjaan sehari-hari: menampilkan siswa yang lulus, barang yang stoknya habis, pesanan yang belum dibayar. `filter` membuat niat itu terbaca langsung.',
    caraPakai:
      'Tulis `angka.filter((n) => n > 10)`. Perhatikan hasil fungsi ini adalah PERBANDINGAN, bukan angka — karena `filter` butuh keputusan ikut atau tidak.',
    contoh: {
      keterangan: 'Menyimpan angka yang habis dibagi tiga:',
      kode: 'let angka = [3, 5, 9, 10]\nlet habisTiga = angka.filter((n) => n % 3 === 0)\nconsole.log(habisTiga.join(","))',
      hasil: '3,9',
    },
    jebakan: [
      'Memakai `map` padahal yang diminta menyaring.',
      'Menulis `n >= 10` sehingga 10 ikut masuk, padahal diminta lebih besar dari 10.',
      'Mengembalikan angka padahal `filter` butuh true/false.',
    ],
  },
  kodeAwal: `// filter butuh fungsi yang menghasilkan TRUE atau FALSE.
// kodeAwal sudah menyiapkan: let angka = [4, 11, 7, 20, 15]
let angka = [4, 11, 7, 20, 15]
let besar = 

`,
  solusiAcuan: `let angka = [4, 11, 7, 20, 15]
let besar = angka.filter((n) => n > 10)
`,
  pemeriksa: { tipe: 'nilai', nama: 'besar', harapan: [11, 20, 15] } as never,
  skor: skor(2, 1, 2, 2),
  xp: 15,
  petunjuk: [
    'Tulis `angka.filter((n) => n > 10)`.',
    'Pakai `>` bukan `>=`, karena 10 tidak termasuk.',
    'Hasilnya [11, 20, 15] — urutannya tetap seperti aslinya.',
  ],
  salahUmum: [
    '// Salah: batasnya 15, sehingga 11 ikut tersaring keluar → [20].\nlet angka = [4, 11, 7, 20, 15]\nlet besar = angka.filter((n) => n > 15)\n',
    '// Salah: memakai map, bukan filter, jadi isinya true/false semua.\nlet angka = [4, 11, 7, 20, 15]\nlet besar = angka.map((n) => n > 10)\n',
    '// Salah: syaratnya dibalik, jadi yang diambil yang kecil → [4, 7].\nlet angka = [4, 11, 7, 20, 15]\nlet besar = angka.filter((n) => n < 10)\n',
  ],
  adegan: {
    pesan:
      'Yang lolos saringan berdiri di papan. Yang tersaring tidak ikut digambar.',
    bawaan: 1,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'kelinci', jumlah: 'besar', baris: 1 },
      { jenis: 'rumput', jumlah: 2, baris: 2 },
      { jenis: 'manusia', jumlah: 1, baris: 2 },
    ],
    variabelUtama: 'besar',
    gerak: 'muncul',
  },
})

level.push({
  nomor: 5,
  judul: 'filter: menghitung yang lolos',
  instruksi:
    'Sudah disiapkan `let umur = [12, 17, 21, 15, 30]`. Saring yang berumur 17 KE ATAS, lalu simpan BANYAKNYA yang lolos ke `jumlahDewasa`.',
  penjelasan: {
    konsep:
      '`filter` menghasilkan array, dan array punya `.length`. Jadi menyaring lalu menghitung cukup dengan merangkai keduanya. Hasil akhirnya satu angka, bukan array.',
    fungsi:
      'Menghitung yang memenuhi syarat adalah pertanyaan paling sering pada data: berapa siswa yang lulus, berapa barang yang stoknya menipis, berapa pesanan yang belum dibayar.',
    caraPakai:
      'Rangkai `filter` dengan `.length`: `umur.filter((u) => u >= 17).length`. Tanpa `.length`, hasilnya masih array.',
    contoh: {
      keterangan: 'Menghitung nilai yang tuntas:',
      kode: 'let nilai = [60, 75, 90, 40]\nlet tuntas = nilai.filter((n) => n >= 75).length\nconsole.log(tuntas)',
      hasil: '2',
    },
    jebakan: [
      'Lupa `.length`, sehingga yang tersimpan array, bukan angka.',
      'Memakai `>` padahal diminta 17 ke atas, sehingga yang bernilai tepat 17 hilang.',
      'Menghitung seluruh isi array, bukan yang lolos saringan.',
    ],
  },
  kodeAwal: `// filter menghasilkan ARRAY; .length membuatnya menjadi ANGKA.
// kodeAwal sudah menyiapkan: let umur = [12, 17, 21, 15, 30]
let umur = [12, 17, 21, 15, 30]
let jumlahDewasa = 

`,
  solusiAcuan: `let umur = [12, 17, 21, 15, 30]
let jumlahDewasa = umur.filter((u) => u >= 17).length
`,
  pemeriksa: { tipe: 'nilai', nama: 'jumlahDewasa', harapan: 3 },
  skor: skor(3, 1, 2, 2),
  xp: 15,
  petunjuk: [
    'Saring dulu: `umur.filter((u) => u >= 17)`.',
    'Lalu ambil panjangnya dengan `.length` di belakangnya.',
    'Yang lolos ada 3: 17, 21, dan 30.',
  ],
  salahUmum: [
    '// Salah: lupa .length, jadi yang tersimpan array, bukan angka.\nlet umur = [12, 17, 21, 15, 30]\nlet jumlahDewasa = umur.filter((u) => u >= 17)\n',
    '// Salah: memakai > bukan >=, sehingga 17 hilang → 2.\nlet umur = [12, 17, 21, 15, 30]\nlet jumlahDewasa = umur.filter((u) => u > 17).length\n',
    '// Salah: menghitung seluruh isi array, bukan yang lolos → 5.\nlet umur = [12, 17, 21, 15, 30]\nlet jumlahDewasa = umur.length\n',
  ],
  adegan: {
    pesan:
      'Kupu-kupu datang sebanyak yang lolos saringan umurmu. Papan menulis jumlahnya.',
    bawaan: 1,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'kupuKupu', jumlah: 2, baris: 1 },
      { jenis: 'rumput', jumlah: 2, baris: 2 },
      { jenis: 'manusia', jumlah: 1, baris: 2 },
    ],
    variabelAngka: 'jumlahDewasa',
    gerak: 'muncul',
  },
})

level.push({
  nomor: 6,
  judul: 'filter pada teks',
  instruksi:
    'Sudah disiapkan `let buah = ["apel", "mangga", "jeruk", "pisang"]`. Saring nama buah yang panjangnya LEBIH DARI 5 huruf. Simpan hasilnya ke `panjang`.',
  penjelasan: {
    konsep:
      '`filter` tidak hanya untuk angka. Teks pun punya sifat yang bisa diuji, misalnya panjangnya lewat `.length`. Syaratnya tetap harus menghasilkan true atau false.',
    fungsi:
      'Menyaring teks dipakai saat memvalidasi masukan: nama pengguna yang terlalu pendek, judul yang kepanjangan, komentar yang kosong.',
    caraPakai:
      'Tulis `buah.filter((b) => b.length > 5)`. Isi `b` adalah satu nama buah; `b.length` adalah jumlah hurufnya.',
    contoh: {
      keterangan: 'Menyaring nama hewan yang panjangnya 4 huruf ke atas:',
      kode: 'let hewan = ["kucing", "sapi", "ayam"]\nlet panjang = hewan.filter((h) => h.length >= 4)\nconsole.log(panjang.join(","))',
      hasil: 'kucing,ayam',
    },
    jebakan: [
      'Menulis `b.length()` — `length` itu sifat, bukan fungsi.',
      'Membandingkan `b` dengan angka, padahal yang dibandingkan panjangnya.',
      'Memakai `>= 5` sehingga nama 5 huruf ikut masuk, padahal diminta lebih dari 5.',
    ],
  },
  kodeAwal: `// Teks punya .length — jumlah hurufnya.
// kodeAwal sudah menyiapkan: let buah = ["apel", "mangga", "jeruk", "pisang"]
let buah = ["apel", "mangga", "jeruk", "pisang"]
let panjang = 

`,
  solusiAcuan: `let buah = ["apel", "mangga", "jeruk", "pisang"]
let panjang = buah.filter((b) => b.length > 5)
`,
  pemeriksa: { tipe: 'nilai', nama: 'panjang', harapan: ['mangga', 'pisang'] } as never,
  skor: skor(3, 1, 3, 2),
  xp: 20,
  petunjuk: [
    'Tulis `buah.filter((b) => b.length > 5)`.',
    '`b.length` menghitung huruf: "apel" 4, "mangga" 6, "jeruk" 5, "pisang" 6.',
    'Hasilnya: ["mangga", "pisang"].',
  ],
  salahUmum: [
    '// Salah: memakai >= 5, sehingga "jeruk" ikut masuk → ["mangga", "jeruk", "pisang"].\nlet buah = ["apel", "mangga", "jeruk", "pisang"]\nlet panjang = buah.filter((b) => b.length >= 5)\n',
    '// Salah: memanggil length sebagai fungsi, sehingga galat.\nlet buah = ["apel", "mangga", "jeruk", "pisang"]\nlet panjang = buah.filter((b) => b.length() > 5)\n',
    '// Salah: yang dibandingkan teksnya, bukan panjangnya → hasilnya kosong.\nlet buah = ["apel", "mangga", "jeruk", "pisang"]\nlet panjang = buah.filter((b) => b > 5)\n',
  ],
  adegan: {
    pesan:
      'Buah yang namanya panjang berkumpul di papan. Yang pendek tidak ikut.',
    bawaan: 1,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'kelinci', jumlah: 'panjang', baris: 1 },
      { jenis: 'rumput', jumlah: 2, baris: 2 },
      { jenis: 'manusia', jumlah: 1, baris: 2 },
    ],
    variabelUtama: 'panjang',
    gerak: 'muncul',
  },
})

// ---------------------------------------------------------------------------
// TAHAP 3 — FIND: MENGAMBIL SATU BENDA (7–9)
// ---------------------------------------------------------------------------

level.push({
  nomor: 7,
  judul: 'find: mengambil satu yang pertama cocok',
  instruksi:
    'Sudah disiapkan `let siswa = [{ nama: "Ani", nilai: 70 }, { nama: "Budi", nilai: 92 }, { nama: "Cici", nilai: 85 }]`. Pakai `find` untuk mengambil siswa yang nilainya 90 KE ATAS dan simpan ke `terpilih`. Lalu simpan NAMA siswa itu ke `namaTerpilih`.',
  penjelasan: {
    konsep:
      '`find` mengembalikan SATU benda — yang PERTAMA memenuhi syarat — lalu berhenti mencari. Bedanya dengan `filter`: `filter` mengumpulkan semua yang cocok, `find` hanya mengambil satu.',
    fungsi:
      'Saat kamu mencari "siapa pemilik nomor ini" atau "siswa bernama Budi", yang dibutuhkan satu benda, bukan daftar. `find` menyatakan niat itu dengan tepat.',
    caraPakai:
      'Tulis `siswa.find((s) => s.nilai >= 90)`. Hasilnya satu object siswa, atau `undefined` bila tidak ada yang cocok. Propertinya dibaca dengan titik: `.nama`.',
    contoh: {
      keterangan: 'Mencari satu barang yang stoknya habis:',
      kode: 'let barang = [{ nama: "pensil", stok: 5 }, { nama: "buku", stok: 0 }]\nlet habis = barang.find((b) => b.stok === 0)\nconsole.log(habis.nama)',
      hasil: 'buku',
    },
    jebakan: [
      'Memakai `filter` sehingga hasilnya array, bukan satu object.',
      'Menulis `s.nilai >= 90` di luar arrow function.',
      'Lupa membaca `.nama`, sehingga nama siswanya tidak pernah tersimpan.',
    ],
  },
  kodeAwal: `// find mengembalikan SATU benda (object), bukan array.
// Nama siswa diambil dari hasil itu dengan titik: terpilih.nama
// kodeAwal sudah menyiapkan: let siswa = [{ nama: "Ani", nilai: 70 }, { nama: "Budi", nilai: 92 }, { nama: "Cici", nilai: 85 }]
let siswa = [{ nama: "Ani", nilai: 70 }, { nama: "Budi", nilai: 92 }, { nama: "Cici", nilai: 85 }]
let terpilih = 
let namaTerpilih = 

`,
  solusiAcuan: `let siswa = [{ nama: "Ani", nilai: 70 }, { nama: "Budi", nilai: 92 }, { nama: "Cici", nilai: 85 }]
let terpilih = siswa.find((s) => s.nilai >= 90)
let namaTerpilih = terpilih.nama
`,
  pemeriksa: {
    tipe: 'banyak',
    semua: [
      { tipe: 'nilai', nama: 'terpilih', harapan: { nama: 'Budi', nilai: 92 } } as never,
      { tipe: 'nilai', nama: 'namaTerpilih', harapan: 'Budi' },
    ],
  },
  skor: skor(3, 1, 3, 2),
  xp: 20,
  petunjuk: [
    'Tulis `siswa.find((s) => s.nilai >= 90)` — `find` berhenti pada yang pertama cocok, yaitu Budi.',
    'Hasilnya satu object: { nama: "Budi", nilai: 92 }.',
    'Lalu ambil namanya: `let namaTerpilih = terpilih.nama` → "Budi".',
  ],
  salahUmum: [
    '// Salah: memakai filter, jadi hasilnya array berisi satu object, bukan object-nya.\nlet siswa = [{ nama: "Ani", nilai: 70 }, { nama: "Budi", nilai: 92 }, { nama: "Cici", nilai: 85 }]\nlet terpilih = siswa.filter((s) => s.nilai >= 90)\nlet namaTerpilih = terpilih.nama\n',
    '// Salah: syaratnya 95 ke atas, jadi tidak ada yang cocok → undefined.\nlet siswa = [{ nama: "Ani", nilai: 70 }, { nama: "Budi", nilai: 92 }, { nama: "Cici", nilai: 85 }]\nlet terpilih = siswa.find((s) => s.nilai >= 95)\nlet namaTerpilih = terpilih.nama\n',
    '// Salah: mengambil yang nilainya di bawah 80, jadi yang terpilih Ani → "Ani".\nlet siswa = [{ nama: "Ani", nilai: 70 }, { nama: "Budi", nilai: 92 }, { nama: "Cici", nilai: 85 }]\nlet terpilih = siswa.find((s) => s.nilai < 80)\nlet namaTerpilih = terpilih.nama\n',
  ],
  adegan: {
    pesan:
      'Satu siswa terpilih berdiri paling depan, namanya tertulis di atas kepalanya.',
    bawaan: 1,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'manusia', jumlah: 1, baris: 1, tag: 'namaTerpilih' },
      { jenis: 'rumput', jumlah: 2, baris: 2 },
      { jenis: 'kucing', jumlah: 1, baris: 2 },
    ],
    variabelUtama: 'terpilih',
    gerak: 'muncul',
  },
})

level.push({
  nomor: 8,
  judul: 'find: membaca properti hasilnya',
  instruksi:
    'Sudah disiapkan `let hewan = [{ nama: "Moli", jenis: "kucing" }, { nama: "Kiki", jenis: "burung" }]`. Pakai `find` untuk mengambil hewan berjenis "burung", lalu simpan NAMA-nya ke `namaHewan`.',
  penjelasan: {
    konsep:
      'Hasil `find` adalah object, jadi propertinya bisa langsung dibaca. Ini pola yang sangat sering dipakai: cari dulu, lalu ambil satu keterangan dari hasilnya.',
    fungsi:
      'Mencari lalu membaca satu properti adalah inti pencarian data: cari kode pos, ambil namanya; cari nomor pesanan, ambil statusnya.',
    caraPakai:
      'Rangkai `find` dengan titik dan nama properti: `hewan.find((h) => h.jenis === "burung").nama`.',
    contoh: {
      keterangan: 'Mencari barang lalu membaca harganya:',
      kode: 'let barang = [{ nama: "pensil", harga: 2000 }, { nama: "buku", harga: 8000 }]\nlet hargaBuku = barang.find((b) => b.nama === "buku").harga\nconsole.log(hargaBuku)',
      hasil: '8000',
    },
    jebakan: [
      'Lupa membaca `.nama`, sehingga yang tersimpan object, bukan teks.',
      'Memakai satu tanda sama dengan `=` di dalam syarat, padahal membandingkan butuh `===`.',
      'Mencari jenis yang tidak ada, sehingga hasilnya `undefined`.',
    ],
  },
  kodeAwal: `// Hasil find berupa OBJECT, jadi propertinya bisa langsung dibaca.
// kodeAwal sudah menyiapkan: let hewan = [{ nama: "Moli", jenis: "kucing" }, { nama: "Kiki", jenis: "burung" }]
let hewan = [{ nama: "Moli", jenis: "kucing" }, { nama: "Kiki", jenis: "burung" }]
let namaHewan = 

`,
  solusiAcuan: `let hewan = [{ nama: "Moli", jenis: "kucing" }, { nama: "Kiki", jenis: "burung" }]
let namaHewan = hewan.find((h) => h.jenis === "burung").nama
`,
  pemeriksa: { tipe: 'nilai', nama: 'namaHewan', harapan: 'Kiki' },
  skor: skor(3, 1, 3, 2),
  xp: 20,
  petunjuk: [
    'Cari dulu: `hewan.find((h) => h.jenis === "burung")`.',
    'Tambahkan `.nama` di belakangnya untuk mengambil teks namanya.',
    'Hasil yang benar: Kiki.',
  ],
  salahUmum: [
    '// Salah: lupa .nama, jadi yang tersimpan object, bukan teks.\nlet hewan = [{ nama: "Moli", jenis: "kucing" }, { nama: "Kiki", jenis: "burung" }]\nlet namaHewan = hewan.find((h) => h.jenis === "burung")\n',
    '// Salah: mencari jenis yang tidak ada, jadi undefined.\nlet hewan = [{ nama: "Moli", jenis: "kucing" }, { nama: "Kiki", jenis: "burung" }]\nlet namaHewan = hewan.find((h) => h.jenis === "ikan").nama\n',
    '// Salah: memakai satu tanda sama dengan, sehingga syaratnya selalu true → Moli.\nlet hewan = [{ nama: "Moli", jenis: "kucing" }, { nama: "Kiki", jenis: "burung" }]\nlet namaHewan = hewan.find((h) => (h.jenis = "burung")).nama\n',
  ],
  adegan: {
    pesan: 'Burung yang kamu cari terbang ke papan. Namanya tertulis di sana.',
    bawaan: 1,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'burung', jumlah: 2, baris: 1 },
      { jenis: 'rumput', jumlah: 2, baris: 2 },
      { jenis: 'kucing', jumlah: 1, baris: 2 },
    ],
    variabelUtama: 'namaHewan',
    variabelTeks: 'namaHewan',
    gerak: 'muncul',
  },
})

level.push({
  nomor: 9,
  judul: 'find: hasil kosong harus diperiksa',
  instruksi:
    'Sudah disiapkan `let siswa = [{ nama: "Ani", nilai: 70 }, { nama: "Budi", nilai: 92 }]`. Cari siswa bernama "Dodi". Bila tidak ketemu, isi `keterangan` dengan teks "tidak ada"; bila ketemu, isi dengan namanya.',
  penjelasan: {
    konsep:
      '`find` mengembalikan `undefined` bila tidak ada yang cocok. Sebelum membaca propertinya, hasilnya harus diperiksa — kalau tidak, membaca `.nama` pada `undefined` akan menghentikan kode dengan galat.',
    fungsi:
      'Pencarian yang tidak selalu berhasil adalah hal biasa. Memeriksa hasilnya mencegah aplikasi berhenti hanya karena satu data yang dicari memang tidak ada.',
    caraPakai:
      'Simpan hasilnya dulu ke variabel, lalu periksa dengan `if` atau tanda tanya: `hasil === undefined ? "tidak ada" : hasil.nama`.',
    contoh: {
      keterangan: 'Memeriksa hasil pencarian barang:',
      kode: 'let barang = [{ nama: "pensil" }]\nlet cari = barang.find((b) => b.nama === "buku")\nlet info = cari === undefined ? "kosong" : cari.nama\nconsole.log(info)',
      hasil: 'kosong',
    },
    jebakan: [
      'Langsung membaca `.nama` pada hasil `find` yang kosong — itu galat.',
      'Membandingkan hasilnya dengan teks kosong `""`, padahal nilainya `undefined`.',
      'Mengira `find` mengembalikan `null`, padahal `undefined`.',
    ],
  },
  kodeAwal: `// Hasil find bisa UNDEFINED. Periksa dulu sebelum membaca propertinya.
// kodeAwal sudah menyiapkan: let siswa = [{ nama: "Ani", nilai: 70 }, { nama: "Budi", nilai: 92 }]
let siswa = [{ nama: "Ani", nilai: 70 }, { nama: "Budi", nilai: 92 }]
let cari = siswa.find((s) => s.nama === "Dodi")
let keterangan = 

`,
  solusiAcuan: `let siswa = [{ nama: "Ani", nilai: 70 }, { nama: "Budi", nilai: 92 }]
let cari = siswa.find((s) => s.nama === "Dodi")
let keterangan = cari === undefined ? "tidak ada" : cari.nama
`,
  pemeriksa: { tipe: 'nilai', nama: 'keterangan', harapan: 'tidak ada' },
  skor: skor(3, 2, 3, 2),
  xp: 20,
  petunjuk: [
    'Periksa apakah `cari` bernilai `undefined`.',
    'Kalau ya, isi dengan "tidak ada"; kalau tidak, isi dengan `cari.nama`.',
    'Karena Dodi tidak ada di daftar, hasil yang benar: tidak ada.',
  ],
  salahUmum: [
    '// Salah: langsung membaca .nama pada undefined, sehingga kode berhenti dengan galat.\nlet siswa = [{ nama: "Ani", nilai: 70 }, { nama: "Budi", nilai: 92 }]\nlet cari = siswa.find((s) => s.nama === "Dodi")\nlet keterangan = cari.nama\n',
    '// Salah: syaratnya dibalik, jadi yang diambil cabang "tidak ada" untuk hasil yang ada —\n// di sini hasilnya justru "Ani" karena yang dicari Dodi tidak ada.\nlet siswa = [{ nama: "Ani", nilai: 70 }, { nama: "Budi", nilai: 92 }]\nlet cari = siswa.find((s) => s.nama === "Ani")\nlet keterangan = cari === undefined ? "tidak ada" : cari.nama\n',
    '// Salah: memakai null sebagai pembanding, padahal find menghasilkan undefined → membaca .nama pada undefined.\nlet siswa = [{ nama: "Ani", nilai: 70 }, { nama: "Budi", nilai: 92 }]\nlet cari = siswa.find((s) => s.nama === "Dodi")\nlet keterangan = cari === null ? "tidak ada" : cari.nama\n',
  ],
  adegan: {
    pesan:
      'Papan menulis hasil pencarianmu. Kodok menunggu di tepi kolam, ikut mencari.',
    bawaan: 1,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'kodok', jumlah: 1, baris: 1 },
      { jenis: 'rumput', jumlah: 2, baris: 2 },
      { jenis: 'manusia', jumlah: 1, baris: 2 },
    ],
    variabelUtama: 'keterangan',
    variabelTeks: 'keterangan',
    gerak: 'diam',
  },
})

// ---------------------------------------------------------------------------
// TAHAP 4 — REDUCE: MERINGKAS MENJADI SATU NILAI (10–12)
// ---------------------------------------------------------------------------

level.push({
  nomor: 10,
  judul: 'reduce: menjumlahkan seluruh isi',
  instruksi:
    'Sudah disiapkan `let angka = [12, 8, 25, 5]`. Pakai `reduce` untuk menjumlahkan seluruh isinya, dimulai dari 0. Simpan hasilnya ke `total`.',
  penjelasan: {
    konsep:
      '`reduce` mengubah SELURUH isi array menjadi SATU nilai. Ia menerima fungsi dengan dua parameter: penampung (hasil sejauh ini) dan isi yang sedang diproses. Nilai awal penampung ditulis setelah fungsi.',
    fungsi:
      'Menjumlah harga belanjaan, menghitung total stok, menggabungkan teks — semuanya `reduce`. Ia jawaban untuk pertanyaan "kalau semua ini diringkas, jadi apa?"',
    caraPakai:
      'Tulis `angka.reduce((jumlah, n) => jumlah + n, 0)`. Angka `0` di akhir adalah nilai awal penampung. Tanpa nilai awal, isi pertama dipakai sebagai penampung.',
    contoh: {
      keterangan: 'Menjumlahkan seluruh stok:',
      kode: 'let stok = [4, 6, 10]\nlet total = stok.reduce((jumlah, s) => jumlah + s, 0)\nconsole.log(total)',
      hasil: '20',
    },
    jebakan: [
      'Mengembalikan isi (`n`) saja, bukan penjumlahan dengan penampung.',
      'Lupa nilai awal, padahal itu yang menjaga penampung mulai dari nol.',
      'Memakai `map` padahal hasil yang diminta satu angka.',
    ],
  },
  kodeAwal: `// reduce: dua parameter — penampung dan isi. Nilai awal di akhir.
// kodeAwal sudah menyiapkan: let angka = [12, 8, 25, 5]
let angka = [12, 8, 25, 5]
let total = 

`,
  solusiAcuan: `let angka = [12, 8, 25, 5]
let total = angka.reduce((jumlah, n) => jumlah + n, 0)
`,
  pemeriksa: { tipe: 'nilai', nama: 'total', harapan: 50 },
  skor: skor(3, 2, 4, 2),
  xp: 20,
  petunjuk: [
    'Tulis `angka.reduce((jumlah, n) => jumlah + n, 0)`.',
    '`jumlah` adalah penampung; `n` adalah isi yang sedang diproses.',
    'Hasil yang benar: 50.',
  ],
  salahUmum: [
    '// Salah: mengembalikan isi terakhir saja, bukan penjumlahannya → 5.\nlet angka = [12, 8, 25, 5]\nlet total = angka.reduce((jumlah, n) => n, 0)\n',
    '// Salah: dikalikan, bukan dijumlahkan → 12000.\nlet angka = [12, 8, 25, 5]\nlet total = angka.reduce((jumlah, n) => jumlah * n, 1)\n',
    '// Salah: memakai map, jadi hasilnya array, bukan satu angka.\nlet angka = [12, 8, 25, 5]\nlet total = angka.map((n) => n)\n',
  ],
  adegan: {
    pesan:
      'Papan menampilkan total hitunganmu. Tumpukan hasilnya tampak di sebelah papan.',
    bawaan: 1,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'tumpukan', jumlah: 1, baris: 1 },
      { jenis: 'rumput', jumlah: 2, baris: 2 },
      { jenis: 'manusia', jumlah: 1, baris: 2 },
    ],
    variabelAngka: 'total',
    gerak: 'tumbuh',
  },
})

level.push({
  nomor: 11,
  judul: 'reduce: menjumlah properti object',
  instruksi:
    'Sudah disiapkan `let belanja = [{ harga: 5000 }, { harga: 12000 }, { harga: 3000 }]`. Pakai `reduce` untuk menjumlahkan semua `harga` dari 0. Simpan ke `totalBayar`.',
  penjelasan: {
    konsep:
      'Saat array berisi object, yang dijumlahkan adalah SALAH SATU propertinya. Penampung tetap angka, sedangkan isi yang diproses adalah object — jadi perlu titik untuk mengambil harganya.',
    fungsi:
      'Inilah bentuk paling nyata dari `reduce`: keranjang belanja berisi barang, dan yang dibutuhkan satu angka total. Pola ini ada di setiap aplikasi kasir.',
    caraPakai:
      'Tulis `belanja.reduce((jumlah, b) => jumlah + b.harga, 0)`. Perhatikan `b.harga`, bukan `b`.',
    contoh: {
      keterangan: 'Menjumlahkan seluruh stok barang:',
      kode: 'let barang = [{ stok: 3 }, { stok: 7 }]\nlet total = barang.reduce((jumlah, b) => jumlah + b.stok, 0)\nconsole.log(total)',
      hasil: '10',
    },
    jebakan: [
      'Menjumlahkan `b` (object), bukan `b.harga` — hasilnya teks aneh.',
      'Lupa nilai awal sehingga penampung mulai dari object, bukan angka.',
      'Memakai `.length` padahal yang diminta total harganya.',
    ],
  },
  kodeAwal: `// Yang dijumlahkan propertinya: b.harga, bukan b.
// kodeAwal sudah menyiapkan: let belanja = [{ harga: 5000 }, { harga: 12000 }, { harga: 3000 }]
let belanja = [{ harga: 5000 }, { harga: 12000 }, { harga: 3000 }]
let totalBayar = 

`,
  solusiAcuan: `let belanja = [{ harga: 5000 }, { harga: 12000 }, { harga: 3000 }]
let totalBayar = belanja.reduce((jumlah, b) => jumlah + b.harga, 0)
`,
  pemeriksa: { tipe: 'nilai', nama: 'totalBayar', harapan: 20000 },
  skor: skor(3, 2, 4, 2),
  xp: 20,
  petunjuk: [
    'Tulis `belanja.reduce((jumlah, b) => jumlah + b.harga, 0)`.',
    'Yang ditambahkan adalah `b.harga`, bukan `b`.',
    'Hasil yang benar: 20000.',
  ],
  salahUmum: [
    '// Salah: menjumlahkan object-nya, bukan harganya → hasilnya teks gabungan.\nlet belanja = [{ harga: 5000 }, { harga: 12000 }, { harga: 3000 }]\nlet totalBayar = belanja.reduce((jumlah, b) => jumlah + b, 0)\n',
    '// Salah: hanya mengambil harga terakhir → 3000.\nlet belanja = [{ harga: 5000 }, { harga: 12000 }, { harga: 3000 }]\nlet totalBayar = belanja.reduce((jumlah, b) => b.harga, 0)\n',
    '// Salah: menghitung banyak barang, bukan total harganya → 3.\nlet belanja = [{ harga: 5000 }, { harga: 12000 }, { harga: 3000 }]\nlet totalBayar = belanja.reduce((jumlah, b) => jumlah + 1, 0)\n',
  ],
  adegan: {
    pesan:
      'Keranjang belanja dan papan totalnya. Tumpukan barang bertambah di samping.',
    bawaan: 1,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'keranjang', jumlah: 1, baris: 1 },
      { jenis: 'manusia', jumlah: 1, baris: 1 },
      { jenis: 'rumput', jumlah: 2, baris: 2 },
    ],
    variabelAngka: 'totalBayar',
    gerak: 'bergerak',
  },
})

level.push({
  nomor: 12,
  judul: 'reduce: mencari nilai terbesar',
  instruksi:
    'Sudah disiapkan `let nilai = [72, 95, 81, 95, 60]`. Pakai `reduce` untuk mencari nilai TERTINGGI. Mulai dari isi pertama array. Simpan ke `tertinggi`.',
  penjelasan: {
    konsep:
      '`reduce` tidak hanya untuk menjumlah. Pola "bandingkan penampung dengan isi, simpan yang lebih baik" mencari nilai ekstrem dengan satu lintasan. Hasilnya satu nilai, seperti `reduce` pada umumnya.',
    fungsi:
      'Mencari yang terbaik, termahal, atau terlama adalah pertanyaan yang sama bentuknya: ringkas seluruh data jadi satu wakil.',
    caraPakai:
      'Tulis `nilai.reduce((terbaik, n) => (n > terbaik ? n : terbaik), nilai[0])`. Nilai awalnya `nilai[0]` supaya pembandingnya masuk akal sejak awal.',
    contoh: {
      keterangan: 'Mencari nilai terendah dari data lain:',
      kode: 'let nilai = [8, 3, 12]\nlet terendah = nilai.reduce((kecil, n) => (n < kecil ? n : kecil), nilai[0])\nconsole.log(terendah)',
      hasil: '3',
    },
    jebakan: [
      'Memakai `<` padahal mencari yang terbesar, sehingga hasilnya yang terkecil.',
      'Memulai dari 0, sehingga semua nilai negatif tidak akan terpilih.',
      'Menjumlahkan semua nilai, padahal yang diminta satu nilai tertinggi.',
    ],
  },
  kodeAwal: `// Bandingkan penampung dengan isi, simpan yang lebih BESAR.
// kodeAwal sudah menyiapkan: let nilai = [72, 95, 81, 95, 60]
let nilai = [72, 95, 81, 95, 60]
let tertinggi = 

`,
  solusiAcuan: `let nilai = [72, 95, 81, 95, 60]
let tertinggi = nilai.reduce((terbaik, n) => (n > terbaik ? n : terbaik), nilai[0])
`,
  pemeriksa: { tipe: 'nilai', nama: 'tertinggi', harapan: 95 },
  skor: skor(3, 2, 4, 3),
  xp: 20,
  petunjuk: [
    'Tulis `nilai.reduce((terbaik, n) => (n > terbaik ? n : terbaik), nilai[0])`.',
    'Tanda `?` di sini berarti "kalau lebih besar, pakai n; kalau tidak, tetap terbaik".',
    'Nilai tertinggi pada data ini adalah 95.',
  ],
  salahUmum: [
    '// Salah: memakai < sehingga yang tersimpan TERKECIL → 60.\nlet nilai = [72, 95, 81, 95, 60]\nlet tertinggi = nilai.reduce((terbaik, n) => (n < terbaik ? n : terbaik), nilai[0])\n',
    '// Salah: menjumlahkan semua nilai, bukan mengambil yang tertinggi → 403.\nlet nilai = [72, 95, 81, 95, 60]\nlet tertinggi = nilai.reduce((terbaik, n) => terbaik + n, 0)\n',
    '// Salah: memakai isi pertama sebagai nilai awal dan tidak pernah berganti → 72.\nlet nilai = [72, 95, 81, 95, 60]\nlet tertinggi = nilai.reduce((terbaik, n) => terbaik, nilai[0])\n',
  ],
  adegan: {
    pesan:
      'Papan menampilkan nilai tertinggi. Kura-kura membawa papan itu pelan-pelan.',
    bawaan: 1,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'kuraKura', jumlah: 1, baris: 1 },
      { jenis: 'rumput', jumlah: 2, baris: 2 },
      { jenis: 'manusia', jumlah: 1, baris: 2 },
    ],
    variabelAngka: 'tertinggi',
    gerak: 'bergerak',
  },
})

// ---------------------------------------------------------------------------
// TAHAP 5 — SORT: MENGURUTKAN (13–15)
// ---------------------------------------------------------------------------

level.push({
  nomor: 13,
  judul: 'sort: jebakan urutan sebagai teks',
  instruksi:
    'Sudah disiapkan `let angka = [30, 5, 100, 25]`. Urutkan dari KECIL ke BESAR memakai `sort` DENGAN pembanding. Simpan hasilnya ke `naik`.',
  penjelasan: {
    konsep:
      '`sort` TANPA pembanding mengubah semua isi menjadi teks lalu membandingkan huruf per huruf. Akibatnya `[30, 5, 100, 25]` menjadi `[100, 25, 30, 5]` — salah secara angka. Untuk angka, pembanding wajib ditulis.',
    fungsi:
      'Menampilkan daftar terurut adalah kebutuhan tampilan sehari-hari: harga termurah dulu, nilai tertinggi dulu, nama sesuai abjad. Tanpa pembanding, hasilnya mengejutkan dan salah.',
    caraPakai:
      'Tulis `angka.sort((a, b) => a - b)` untuk naik, atau `b - a` untuk turun. Pembanding mengembalikan angka negatif bila `a` harus lebih dulu.',
    contoh: {
      keterangan: 'Mengurutkan dari besar ke kecil:',
      kode: 'let nilai = [40, 7, 90]\nnilai.sort((a, b) => b - a)\nconsole.log(nilai.join(","))',
      hasil: '90,40,7',
    },
    jebakan: [
      'Menulis `sort()` tanpa pembanding, sehingga urutannya menurut teks.',
      'Menulis `a + b`, padahal pembanding butuh selisih.',
      'Memakai `b - a` padahal diminta dari kecil ke besar.',
    ],
  },
  kodeAwal: `// Tanpa pembanding, sort membandingkan sebagai TEKS.
// kodeAwal sudah menyiapkan: let angka = [30, 5, 100, 25]
let angka = [30, 5, 100, 25]
let naik = 

`,
  solusiAcuan: `let angka = [30, 5, 100, 25]
let naik = angka.slice().sort((a, b) => a - b)
`,
  pemeriksa: { tipe: 'nilai', nama: 'naik', harapan: [5, 25, 30, 100] } as never,
  skor: skor(3, 2, 4, 3),
  xp: 20,
  petunjuk: [
    'Tulis `angka.sort((a, b) => a - b)` untuk urutan naik.',
    'Pembanding mengembalikan selisih, bukan hasil penjumlahan.',
    'Hasilnya: [5, 25, 30, 100].',
  ],
  salahUmum: [
    '// Salah: tanpa pembanding, jadi diurutkan sebagai TEKS → [100, 25, 30, 5].\nlet angka = [30, 5, 100, 25]\nlet naik = angka.sort()\n',
    '// Salah: memakai b - a, jadi urutannya terbalik → [100, 30, 25, 5].\nlet angka = [30, 5, 100, 25]\nlet naik = angka.sort((a, b) => b - a)\n',
    '// Salah: pembandingnya menjumlah, bukan mencari selisih, sehingga urutannya tidak berubah.\nlet angka = [30, 5, 100, 25]\nlet naik = angka.sort((a, b) => a + b)\n',
  ],
  adegan: {
    pesan:
      'Angka berbaris rapi di papan dari kecil ke besar. Burung mengawal barisan.',
    bawaan: 1,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'burung', jumlah: 'naik', baris: 1 },
      { jenis: 'rumput', jumlah: 2, baris: 2 },
      { jenis: 'manusia', jumlah: 1, baris: 2 },
    ],
    variabelUtama: 'naik',
    gerak: 'bergerak',
  },
})

level.push({
  nomor: 14,
  judul: 'sort pada teks',
  instruksi:
    'Sudah disiapkan `let nama = ["Budi", "Ani", "Cici", "Dodi"]`. Urutkan sesuai abjad memakai `sort` dengan `localeCompare`. Simpan hasilnya ke `abjad`.',
  penjelasan: {
    konsep:
      'Untuk teks, pembanding yang tepat adalah `a.localeCompare(b)`. Ini membandingkan huruf sesuai aturan bahasa, sehingga huruf besar-kecil dan tanda baca diurutkan wajar — bukan menurut kode karakter.',
    fungsi:
      'Daftar nama, judul, atau kota hampir selalu perlu urut abjad. `localeCompare` membuat urutannya sesuai yang diharapkan pembaca.',
    caraPakai:
      'Tulis `nama.sort((a, b) => a.localeCompare(b))`. Untuk urutan terbalik, tukar menjadi `b.localeCompare(a)`.',
    contoh: {
      keterangan: 'Mengurutkan nama kota sesuai abjad:',
      kode: 'let kota = ["Surabaya", "Bandung", "Medan"]\nkota.sort((a, b) => a.localeCompare(b))\nconsole.log(kota.join(", "))',
      hasil: 'Bandung, Medan, Surabaya',
    },
    jebakan: [
      'Menulis `a - b` untuk teks — hasilnya bukan urutan abjad.',
      'Menukar arah sehingga urutannya terbalik.',
      'Menulis `localeCompare` tanpa memanggilnya (tanpa kurung).',
    ],
  },
  kodeAwal: `// Untuk TEKS, pembandingnya localeCompare.
// kodeAwal sudah menyiapkan: let nama = ["Budi", "Ani", "Cici", "Dodi"]
let nama = ["Budi", "Ani", "Cici", "Dodi"]
let abjad = 

`,
  solusiAcuan: `let nama = ["Budi", "Ani", "Cici", "Dodi"]
let abjad = nama.slice().sort((a, b) => a.localeCompare(b))
`,
  pemeriksa: { tipe: 'nilai', nama: 'abjad', harapan: ['Ani', 'Budi', 'Cici', 'Dodi'] } as never,
  skor: skor(3, 2, 4, 3),
  xp: 20,
  petunjuk: [
    'Tulis `nama.sort((a, b) => a.localeCompare(b))`.',
    '`localeCompare` mengembalikan angka yang menunjukkan urutan kedua teks.',
    'Hasilnya: ["Ani", "Budi", "Cici", "Dodi"].',
  ],
  salahUmum: [
    '// Salah: mengurangkan teks, sehingga hasilnya bukan urutan abjad.\nlet nama = ["Budi", "Ani", "Cici", "Dodi"]\nlet abjad = nama.sort((a, b) => a - b)\n',
    '// Salah: arahnya dibalik, jadi urutannya dari Z ke A → ["Dodi", "Cici", "Budi", "Ani"].\nlet nama = ["Budi", "Ani", "Cici", "Dodi"]\nlet abjad = nama.sort((a, b) => b.localeCompare(a))\n',
    '// Salah: memakai b - a pada teks, sehingga urutannya tidak sesuai abjad.\nlet nama = ["Budi", "Ani", "Cici", "Dodi"]\nlet abjad = nama.sort((a, b) => b - a)\n',
  ],
  adegan: {
    pesan:
      'Nama berbaris sesuai abjad di papan. Manusia membaca daftarnya dari kiri.',
    bawaan: 1,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'manusia', jumlah: 'abjad', baris: 1 },
      { jenis: 'rumput', jumlah: 2, baris: 2 },
    ],
    variabelUtama: 'abjad',
    gerak: 'muncul',
  },
})

level.push({
  nomor: 15,
  judul: 'sort pada array object',
  instruksi:
    'Sudah disiapkan `let siswa = [{ nama: "Ani", nilai: 70 }, { nama: "Budi", nilai: 95 }, { nama: "Cici", nilai: 82 }]`. Urutkan dari nilai TERTINGGI ke terendah. Simpan hasilnya ke `ranking`.',
  penjelasan: {
    konsep:
      'Saat array berisi object, pembanding membandingkan SALAH SATU propertinya. Untuk turun, tulis `b.nilai - a.nilai` — perhatikan urutan `b` di depan.',
    fungsi:
      'Peringkat kelas, daftar produk termahal, papan skor permainan — semuanya mengurutkan object menurut satu propertinya.',
    caraPakai:
      'Tulis `siswa.sort((a, b) => b.nilai - a.nilai)`. Pakai `b - a` untuk turun dan `a - b` untuk naik.',
    contoh: {
      keterangan: 'Mengurutkan barang dari yang termurah:',
      kode: 'let barang = [{ nama: "buku", harga: 8000 }, { nama: "pensil", harga: 2000 }]\nbarang.sort((a, b) => a.harga - b.harga)\nconsole.log(barang[0].nama)',
      hasil: 'pensil',
    },
    jebakan: [
      'Memakai `a.nilai - b.nilai` padahal diminta dari tertinggi.',
      'Membandingkan object-nya langsung tanpa properti.',
      'Menulis `a.nilai` saja tanpa selisih.',
    ],
  },
  kodeAwal: `// Turun: b.nilai - a.nilai.  Naik: a.nilai - b.nilai.
// kodeAwal sudah menyiapkan: let siswa = [{ nama: "Ani", nilai: 70 }, { nama: "Budi", nilai: 95 }, { nama: "Cici", nilai: 82 }]
let siswa = [{ nama: "Ani", nilai: 70 }, { nama: "Budi", nilai: 95 }, { nama: "Cici", nilai: 82 }]
let ranking = 

`,
  solusiAcuan: `let siswa = [{ nama: "Ani", nilai: 70 }, { nama: "Budi", nilai: 95 }, { nama: "Cici", nilai: 82 }]
let ranking = siswa.slice().sort((a, b) => b.nilai - a.nilai)
`,
  pemeriksa: {
    tipe: 'nilai',
    nama: 'ranking',
    harapan: [
      { nama: 'Budi', nilai: 95 },
      { nama: 'Cici', nilai: 82 },
      { nama: 'Ani', nilai: 70 },
    ],
  } as never,
  skor: skor(4, 2, 5, 3),
  xp: 25,
  petunjuk: [
    'Tulis `siswa.sort((a, b) => b.nilai - a.nilai)`.',
    'Perhatikan `b` di depan, karena yang diinginkan urutan menurun.',
    'Hasilnya: Budi 95, Cici 82, Ani 70.',
  ],
  salahUmum: [
    '// Salah: memakai a - b, jadi urutannya naik bukan turun.\nlet siswa = [{ nama: "Ani", nilai: 70 }, { nama: "Budi", nilai: 95 }, { nama: "Cici", nilai: 82 }]\nlet ranking = siswa.slice().sort((a, b) => a.nilai - b.nilai)\n',
    '// Salah: tanpa pembanding, jadi urutannya menurut teks object dan tidak berubah.\nlet siswa = [{ nama: "Ani", nilai: 70 }, { nama: "Budi", nilai: 95 }, { nama: "Cici", nilai: 82 }]\nlet ranking = siswa.slice().sort()\n',
    '// Salah: pembanding mengembalikan properti, bukan selisih, sehingga urutannya tidak sesuai nilai.\nlet siswa = [{ nama: "Ani", nilai: 70 }, { nama: "Budi", nilai: 95 }, { nama: "Cici", nilai: 82 }]\nlet ranking = siswa.slice().sort((a, b) => b.nilai)\n',
  ],
  adegan: {
    pesan:
      'Peringkat terbaca di papan. Manusia berdiri berurutan sesuai nilainya.',
    bawaan: 1,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'manusia', jumlah: 'ranking', baris: 1 },
      { jenis: 'rumput', jumlah: 2, baris: 2 },
    ],
    variabelUtama: 'ranking',
    gerak: 'muncul',
  },
})

// ---------------------------------------------------------------------------
// TAHAP 6 — OBJECT.KEYS / VALUES / ENTRIES (16–18)
// ---------------------------------------------------------------------------

level.push({
  nomor: 16,
  judul: 'Object.keys: daftar nama properti',
  instruksi:
    'Sudah disiapkan `let hewan = { nama: "Moli", umur: 3, jenis: "kucing" }`. Ambil daftar NAMA PROPERTINYA memakai `Object.keys`, lalu simpan banyaknya ke `jumlahProperti`.',
  penjelasan: {
    konsep:
      '`Object.keys` mengubah object menjadi array berisi nama-nama propertinya. Ini cara "membuka" object supaya bisa dihitung atau diulang seperti array biasa.',
    fungsi:
      'Menghitung berapa banyak isian sebuah object dipakai saat memeriksa kelengkapan data: berapa kolom yang terisi, berapa field yang belum diisi.',
    caraPakai:
      'Tulis `Object.keys(hewan)` untuk mendapatkan arraynya, lalu `.length` untuk banyaknya. Perhatikan `Object.keys` ditulis dengan `O` besar.',
    contoh: {
      keterangan: 'Menghitung properti sebuah barang:',
      kode: 'let barang = { nama: "buku", harga: 8000 }\nlet kunci = Object.keys(barang)\nconsole.log(kunci.join(","), "|", kunci.length)',
      hasil: 'nama,harga | 2',
    },
    jebakan: [
      'Menulis `hewan.keys()` — object tidak punya method `keys`.',
      'Memakai `O` kecil: `object.keys` sehingga galat.',
      'Lupa `.length` sehingga yang tersimpan array, bukan jumlahnya.',
    ],
  },
  kodeAwal: `// Object.keys(object) menghasilkan ARRAY berisi nama properti.
// kodeAwal sudah menyiapkan: let hewan = { nama: "Moli", umur: 3, jenis: "kucing" }
let hewan = { nama: "Moli", umur: 3, jenis: "kucing" }
let kunci = 
let jumlahProperti = 

`,
  solusiAcuan: `let hewan = { nama: "Moli", umur: 3, jenis: "kucing" }
let kunci = Object.keys(hewan)
let jumlahProperti = kunci.length
`,
  pemeriksa: {
    tipe: 'banyak',
    semua: [
      { tipe: 'nilai', nama: 'kunci', harapan: ['nama', 'umur', 'jenis'] } as never,
      { tipe: 'nilai', nama: 'jumlahProperti', harapan: 3 },
    ],
  },
  skor: skor(4, 2, 5, 3),
  xp: 20,
  petunjuk: [
    'Tulis `let kunci = Object.keys(hewan)`.',
    'Lalu `let jumlahProperti = kunci.length`.',
    'Ada 3 properti: nama, umur, jenis.',
  ],
  salahUmum: [
    '// Salah: object tidak punya method keys, sehingga galat.\nlet hewan = { nama: "Moli", umur: 3, jenis: "kucing" }\nlet kunci = hewan.keys()\nlet jumlahProperti = kunci.length\n',
    '// Salah: O kecil, jadi bukan Object bawaan JavaScript → galat.\nlet hewan = { nama: "Moli", umur: 3, jenis: "kucing" }\nlet kunci = object.keys(hewan)\nlet jumlahProperti = kunci.length\n',
    '// Salah: hanya mengambil nilainya, bukan nama propertinya.\nlet hewan = { nama: "Moli", umur: 3, jenis: "kucing" }\nlet kunci = Object.values(hewan)\nlet jumlahProperti = kunci.length\n',
  ],
  adegan: {
    pesan:
      'Papan menampilkan berapa isian yang dimiliki object-mu. Kucing duduk di dekatnya.',
    bawaan: 1,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'kucing', jumlah: 1, baris: 1 },
      { jenis: 'rumput', jumlah: 2, baris: 2 },
      { jenis: 'manusia', jumlah: 1, baris: 2 },
    ],
    variabelAngka: 'jumlahProperti',
    gerak: 'diam',
  },
})

level.push({
  nomor: 17,
  judul: 'Object.values: daftar isi properti',
  instruksi:
    'Sudah disiapkan `let nilai = { ani: 70, budi: 90, cici: 82 }`. Ambil semua ISINYA memakai `Object.values`, lalu jumlahkan memakai `reduce`. Simpan hasilnya ke `total`.',
  penjelasan: {
    konsep:
      '`Object.values` menghasilkan array berisi ISI propertinya, tanpa namanya. Begitu menjadi array, semua method array seperti `reduce` bisa dipakai.',
    fungsi:
      'Sering namanya tidak dibutuhkan, hanya angkanya: total nilai semua siswa, rata-rata penjualan harian. `Object.values` membuka jalan ke perhitungan itu.',
    caraPakai:
      'Rangkai `Object.values(nilai).reduce((jumlah, n) => jumlah + n, 0)`. `Object.values` dulu, lalu dijumlahkan.',
    contoh: {
      keterangan: 'Menjumlahkan seluruh stok dari object:',
      kode: 'let stok = { apel: 5, jeruk: 3 }\nlet total = Object.values(stok).reduce((j, n) => j + n, 0)\nconsole.log(total)',
      hasil: '8',
    },
    jebakan: [
      'Memakai `Object.keys`, sehingga yang dijumlahkan nama propertinya.',
      'Lupa nilai awal `0` pada `reduce`.',
      'Menulis `Object.value` (tanpa s) sehingga galat.',
    ],
  },
  kodeAwal: `// Object.values menghasilkan array berisi ISINYA.
// kodeAwal sudah menyiapkan: let nilai = { ani: 70, budi: 90, cici: 82 }
let nilai = { ani: 70, budi: 90, cici: 82 }
let daftar = 
let total = 

`,
  solusiAcuan: `let nilai = { ani: 70, budi: 90, cici: 82 }
let daftar = Object.values(nilai)
let total = daftar.reduce((jumlah, n) => jumlah + n, 0)
`,
  pemeriksa: {
    tipe: 'banyak',
    semua: [
      { tipe: 'nilai', nama: 'daftar', harapan: [70, 90, 82] } as never,
      { tipe: 'nilai', nama: 'total', harapan: 242 },
    ],
  },
  skor: skor(4, 2, 5, 3),
  xp: 25,
  petunjuk: [
    'Tulis `let daftar = Object.values(nilai)`.',
    'Lalu jumlahkan: `daftar.reduce((jumlah, n) => jumlah + n, 0)`.',
    'Hasil yang benar: 242.',
  ],
  salahUmum: [
    '// Salah: memakai Object.keys, sehingga yang dijumlahkan nama propertinya → teks gabungan.\nlet nilai = { ani: 70, budi: 90, cici: 82 }\nlet daftar = Object.keys(nilai)\nlet total = daftar.reduce((jumlah, n) => jumlah + n, 0)\n',
    '// Salah: Object.value tidak ada (kurang huruf s), sehingga galat.\nlet nilai = { ani: 70, budi: 90, cici: 82 }\nlet daftar = Object.value(nilai)\nlet total = daftar.reduce((jumlah, n) => jumlah + n, 0)\n',
    '// Salah: reduce mengembalikan isi terakhir, bukan jumlah → 82.\nlet nilai = { ani: 70, budi: 90, cici: 82 }\nlet daftar = Object.values(nilai)\nlet total = daftar.reduce((jumlah, n) => n, 0)\n',
  ],
  adegan: {
    pesan:
      'Tiga angka di papan: nilai tiap siswa dan totalnya. Burung membawa angka-angkanya.',
    bawaan: 1,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'burung', jumlah: 3, baris: 1 },
      { jenis: 'rumput', jumlah: 2, baris: 2 },
      { jenis: 'manusia', jumlah: 1, baris: 2 },
    ],
    variabelAngka: 'total',
    gerak: 'bergerak',
  },
})

level.push({
  nomor: 18,
  judul: 'Object.entries: pasangan nama dan isi',
  instruksi:
    'Sudah disiapkan `let nilai = { ani: 70, budi: 90 }`. Pakai `Object.entries` lalu `map` untuk membentuk teks berpola "ani: 70". Simpan hasilnya ke `pasangan`.',
  penjelasan: {
    konsep:
      '`Object.entries` menghasilkan array berisi PASANGAN [nama, isi]. Karena setiap pasangan itu array kecil, ia bisa dibongkar langsung di parameter arrow function: `([nama, angka]) => ...`.',
    fungsi:
      'Saat nama properti ikut ditampilkan, `entries` yang dipakai: daftar harga berlabel, rekap per kelas, ringkasan per kategori.',
    caraPakai:
      'Tulis `Object.entries(nilai).map(([nama, angka]) => nama + ": " + angka)`. Kurung siku di parameter membongkar pasangannya.',
    contoh: {
      keterangan: 'Membentuk label dari pasangan properti:',
      kode: 'let stok = { apel: 5, jeruk: 3 }\nlet label = Object.entries(stok).map(([buah, n]) => buah + "=" + n)\nconsole.log(label.join(", "))',
      hasil: 'apel=5, jeruk=3',
    },
    jebakan: [
      'Menulis parameter `(nama, angka)` tanpa kurung siku, sehingga yang diterima hanya satu pasangan.',
      'Lupa spasi setelah titik dua, sehingga hasilnya "ani:70".',
      'Memakai `Object.values` sehingga namanya hilang.',
    ],
  },
  kodeAwal: `// entries menghasilkan PASANGAN [nama, isi].
// kodeAwal sudah menyiapkan: let nilai = { ani: 70, budi: 90 }
let nilai = { ani: 70, budi: 90 }
let pasangan = 

`,
  solusiAcuan: `let nilai = { ani: 70, budi: 90 }
let pasangan = Object.entries(nilai).map(([nama, angka]) => nama + ": " + angka)
`,
  pemeriksa: { tipe: 'nilai', nama: 'pasangan', harapan: ['ani: 70', 'budi: 90'] } as never,
  skor: skor(4, 2, 5, 3),
  xp: 25,
  petunjuk: [
    'Tulis `Object.entries(nilai).map(([nama, angka]) => nama + ": " + angka)`.',
    'Kurung siku `[nama, angka]` membongkar pasangannya.',
    'Hasilnya: ["ani: 70", "budi: 90"].',
  ],
  salahUmum: [
    '// Salah: hanya mengambil isinya, sehingga namanya hilang → ["70", "90"].\nlet nilai = { ani: 70, budi: 90 }\nlet pasangan = Object.values(nilai).map((n) => n + "")\n',
    '// Salah: tanpa kurung siku, jadi yang diterima satu pasangan → teks berisi koma.\nlet nilai = { ani: 70, budi: 90 }\nlet pasangan = Object.entries(nilai).map((nama, angka) => nama + ": " + angka)\n',
    '// Salah: memakai keys, sehingga yang tertulis namanya saja.\nlet nilai = { ani: 70, budi: 90 }\nlet pasangan = Object.keys(nilai).map((nama) => nama)\n',
  ],
  adegan: {
    pesan:
      'Pasangan nama dan angka tertulis di papan. Manusia membacanya satu per satu.',
    bawaan: 1,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'manusia', jumlah: 'pasangan', baris: 1 },
      { jenis: 'rumput', jumlah: 2, baris: 2 },
      { jenis: 'papan', jumlah: 1, baris: 2 },
    ],
    variabelUtama: 'pasangan',
    gerak: 'muncul',
  },
})

// ---------------------------------------------------------------------------
// TAHAP 7 — SOME / EVERY / INCLUDES (19–21)
// ---------------------------------------------------------------------------

level.push({
  nomor: 19,
  judul: 'some: apakah ada yang memenuhi',
  instruksi:
    'Sudah disiapkan `let nilai = [65, 72, 58, 90]`. Pakai `some` untuk memeriksa apakah ADA nilai di atas 85. Simpan hasilnya ke `adaBesar`.',
  penjelasan: {
    konsep:
      '`some` menjawab pertanyaan "apakah PALING SEDIKIT SATU memenuhi?" dengan true atau false. Ia berhenti pada yang pertama cocok, jadi lebih cepat dari `filter` bila yang dibutuhkan hanya keputusan.',
    fungsi:
      'Pemeriksaan seperti ini dipakai untuk memberi peringatan: apakah ada stok yang habis, apakah ada pembayaran yang belum masuk, apakah ada siswa yang perlu remedial.',
    caraPakai:
      'Tulis `nilai.some((n) => n > 85)`. Hasilnya `true` bila ada satu saja yang cocok, `false` bila tidak ada.',
    contoh: {
      keterangan: 'Memeriksa apakah ada barang yang stoknya kosong:',
      kode: 'let stok = [4, 0, 7]\nlet adaKosong = stok.some((s) => s === 0)\nconsole.log(adaKosong)',
      hasil: 'true',
    },
    jebakan: [
      'Memakai `filter` lalu membandingkan dengan array — hasilnya bukan boolean.',
      'Memakai `every`, yang menuntut SEMUA memenuhi.',
      'Memakai `>= 90` padahal diminta di atas 85, sehingga 90 ikut tetapi batasnya berbeda.',
    ],
  },
  kodeAwal: `// some: true bila PALING SEDIKIT SATU memenuhi.
// kodeAwal sudah menyiapkan: let nilai = [65, 72, 58, 90]
let nilai = [65, 72, 58, 90]
let adaBesar = 

`,
  solusiAcuan: `let nilai = [65, 72, 58, 90]
let adaBesar = nilai.some((n) => n > 85)
`,
  pemeriksa: { tipe: 'nilai', nama: 'adaBesar', harapan: true },
  skor: skor(4, 2, 5, 4),
  xp: 25,
  petunjuk: [
    'Tulis `nilai.some((n) => n > 85)`.',
    '`some` menghasilkan true/false, bukan daftar.',
    'Karena ada 90, hasilnya true.',
  ],
  salahUmum: [
    '// Salah: memakai filter, jadi hasilnya array, bukan true/false.\nlet nilai = [65, 72, 58, 90]\nlet adaBesar = nilai.filter((n) => n > 85)\n',
    '// Salah: memakai every, yang menuntut SEMUA di atas 85 — tidak terpenuhi → false.\nlet nilai = [65, 72, 58, 90]\nlet adaBesar = nilai.every((n) => n > 85)\n',
    '// Salah: batasnya 95, sehingga tidak ada yang cocok → false.\nlet nilai = [65, 72, 58, 90]\nlet adaBesar = nilai.some((n) => n > 95)\n',
  ],
  adegan: {
    pesan:
      'Lampu di adegan menyala bila ada satu saja yang memenuhi syaratmu.',
    bawaan: 1,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      {
        jenis: 'lampu',
        jumlah: 1,
        baris: 1,
        wujud: { true: 'lampuNyala', false: 'lampuMati' },
        tag: 'adaBesar',
      },
      { jenis: 'kucing', jumlah: 1, baris: 1 },
      { jenis: 'rumput', jumlah: 2, baris: 2 },
      { jenis: 'manusia', jumlah: 1, baris: 2 },
    ],
    variabelUtama: 'adaBesar',
    gerak: 'diam',
  },
})

level.push({
  nomor: 20,
  judul: 'every: apakah semua memenuhi',
  instruksi:
    'Sudah disiapkan `let umur = [19, 22, 17, 25]`. Pakai `every` untuk memeriksa apakah SEMUA berumur 18 ke atas. Simpan hasilnya ke `semuaDewasa`.',
  penjelasan: {
    konsep:
      '`every` menjawab "apakah SEMUA memenuhi?" dengan true atau false. Ia berhenti pada yang pertama TIDAK cocok. Satu saja yang gagal sudah cukup membuat hasilnya false.',
    fungsi:
      'Ini pemeriksaan kelayakan: semua kolom formulir sudah diisi, semua pembayaran sudah lunas, semua siswa sudah mengumpulkan tugas.',
    caraPakai:
      'Tulis `umur.every((u) => u >= 18)`. Hasilnya `true` hanya bila seluruh isi lolos.',
    contoh: {
      keterangan: 'Memeriksa apakah semua stok masih ada:',
      kode: 'let stok = [4, 2, 7]\nlet semuaAda = stok.every((s) => s > 0)\nconsole.log(semuaAda)',
      hasil: 'true',
    },
    jebakan: [
      'Memakai `some`, yang hanya menuntut satu memenuhi.',
      'Menulis `> 18` padahal diminta 18 ke atas, sehingga yang berumur tepat 18 gagal.',
      'Mengira `every` pada array kosong menghasilkan false — sebenarnya true.',
    ],
  },
  kodeAwal: `// every: true hanya bila SEMUA memenuhi.
// kodeAwal sudah menyiapkan: let umur = [19, 22, 17, 25]
let umur = [19, 22, 17, 25]
let semuaDewasa = 

`,
  solusiAcuan: `let umur = [19, 22, 17, 25]
let semuaDewasa = umur.every((u) => u >= 18)
`,
  pemeriksa: { tipe: 'nilai', nama: 'semuaDewasa', harapan: false },
  skor: skor(4, 2, 5, 4),
  xp: 25,
  petunjuk: [
    'Tulis `umur.every((u) => u >= 18)`.',
    'Ada satu yang berumur 17, dan itu sudah cukup membuat hasilnya false.',
    'Jadi hasil yang benar: false.',
  ],
  salahUmum: [
    '// Salah: memakai some, yang hanya menuntut satu memenuhi → true.\nlet umur = [19, 22, 17, 25]\nlet semuaDewasa = umur.some((u) => u >= 18)\n',
    '// Salah: batasnya 16, sehingga yang berumur 17 lolos → true.\nlet umur = [19, 22, 17, 25]\nlet semuaDewasa = umur.every((u) => u >= 16)\n',
    '// Salah: memakai filter, jadi hasilnya array, bukan true/false.\nlet umur = [19, 22, 17, 25]\nlet semuaDewasa = umur.filter((u) => u >= 18)\n',
  ],
  adegan: {
    pesan:
      'Lampu hanya menyala bila semua penjaga lolos pemeriksaanmu. Kura-kura mengawasi.',
    bawaan: 1,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      {
        jenis: 'lampu',
        jumlah: 1,
        baris: 1,
        wujud: { true: 'lampuNyala', false: 'lampuMati' },
        tag: 'semuaDewasa',
      },
      { jenis: 'kuraKura', jumlah: 2, baris: 1 },
      { jenis: 'rumput', jumlah: 2, baris: 2 },
    ],
    variabelUtama: 'semuaDewasa',
    gerak: 'diam',
  },
})

level.push({
  nomor: 21,
  judul: 'includes: apakah isinya ada',
  instruksi:
    'Sudah disiapkan `let hobi = ["membaca", "menari", "melukis"]`. Pakai `includes` untuk memeriksa apakah "menari" ada di dalamnya. Simpan hasilnya ke `adaMenari`.',
  penjelasan: {
    konsep:
      '`includes` memeriksa apakah SATU NILAI TERTENTU ada di dalam array, dan menghasilkan true atau false. Berbeda dengan `some`, di sini tidak ada fungsi syarat — yang dicari adalah nilai yang persis sama.',
    fungsi:
      'Memeriksa keanggotaan dipakai untuk validasi: apakah warna ini tersedia, apakah kata ini ada di daftar terlarang, apakah menu ini ada di hak akses pengguna.',
    caraPakai:
      'Tulis `hobi.includes("menari")`. Teksnya harus ditulis persis sama, termasuk huruf besar-kecilnya.',
    contoh: {
      keterangan: 'Memeriksa apakah suatu warna tersedia:',
      kode: 'let warna = ["merah", "biru"]\nlet adaHijau = warna.includes("hijau")\nconsole.log(adaHijau)',
      hasil: 'false',
    },
    jebakan: [
      'Menulis `includes` dengan huruf besar `Includes`.',
      'Memakai `some` dengan pembanding `===` padahal `includes` lebih ringkas.',
      'Salah menulis teks sehingga tidak ada yang cocok.',
    ],
  },
  kodeAwal: `// includes: mencari NILAI yang persis sama.
// kodeAwal sudah menyiapkan: let hobi = ["membaca", "menari", "melukis"]
let hobi = ["membaca", "menari", "melukis"]
let adaMenari = 

`,
  solusiAcuan: `let hobi = ["membaca", "menari", "melukis"]
let adaMenari = hobi.includes("menari")
`,
  pemeriksa: { tipe: 'nilai', nama: 'adaMenari', harapan: true },
  skor: skor(4, 2, 5, 4),
  xp: 25,
  petunjuk: [
    'Tulis `hobi.includes("menari")`.',
    'Teks yang dicari harus persis sama dengan isi array.',
    'Karena "menari" ada di daftar, hasilnya true.',
  ],
  salahUmum: [
    '// Salah: huruf besar pada Includes, sehingga galat.\nlet hobi = ["membaca", "menari", "melukis"]\nlet adaMenari = hobi.Includes("menari")\n',
    '// Salah: teks yang dicari tidak ada di daftar → false.\nlet hobi = ["membaca", "menari", "melukis"]\nlet adaMenari = hobi.includes("menyanyi")\n',
    '// Salah: memakai find, yang mengembalikan teksnya (atau undefined), bukan true/false.\nlet hobi = ["membaca", "menari", "melukis"]\nlet adaMenari = hobi.find((h) => h === "menari")\n',
  ],
  adegan: {
    pesan:
      'Lampu menyala bila yang kamu cari memang ada. Bunga bermekaran di sekitarnya.',
    bawaan: 1,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      {
        jenis: 'lampu',
        jumlah: 1,
        baris: 1,
        wujud: { true: 'lampuNyala', false: 'lampuMati' },
        tag: 'adaMenari',
      },
      { jenis: 'bunga', jumlah: 2, baris: 1 },
      { jenis: 'rumput', jumlah: 2, baris: 2 },
      { jenis: 'manusia', jumlah: 1, baris: 2 },
    ],
    variabelUtama: 'adaMenari',
    gerak: 'diam',
  },
})

// ---------------------------------------------------------------------------
// TAHAP 8 — MENGGABUNG: RANTAI OLAHAN (22–24)
// ---------------------------------------------------------------------------

level.push({
  nomor: 22,
  judul: 'Rantai map lalu filter',
  instruksi:
    'Sudah disiapkan `let angka = [1, 2, 3, 4, 5]`. Kalikan tiap isi dengan 2 memakai `map`, lalu saring yang lebih besar dari 4 memakai `filter`. Simpan hasilnya ke `hasil`.',
  penjelasan: {
    konsep:
      'Method array bisa dirangkai karena `map` mengembalikan array baru yang langsung bisa dipanggil `.filter`. Urutannya penting: dikali dulu, baru disaring — bukan sebaliknya.',
    fungsi:
      'Rangkaian seperti ini menggambarkan alur data dengan jelas, dibaca dari kiri ke kanan sama dengan urutan pengerjaannya.',
    caraPakai:
      'Tulis `angka.map((n) => n * 2).filter((n) => n > 4)`. Kalau bingung, pecah jadi dua variabel sementara — hasilnya sama.',
    contoh: {
      keterangan: 'Menambah satu lalu menyaring yang genap:',
      kode: 'let nilai = [1, 2, 3, 4]\nlet hasil = nilai.map((n) => n + 1).filter((n) => n % 2 === 0)\nconsole.log(hasil.join(","))',
      hasil: '2,4',
    },
    jebakan: [
      'Menukar urutan: menyaring dulu baru mengalikan — hasilnya berbeda.',
      'Lupa menulis `.filter` setelah `map`.',
      'Memakai `>= 4` pada filter, sehingga hasilnya lebih banyak.',
    ],
  },
  kodeAwal: `// Dibaca kiri ke kanan: kalikan dulu, saring kemudian.
// kodeAwal sudah menyiapkan: let angka = [1, 2, 3, 4, 5]
let angka = [1, 2, 3, 4, 5]
let hasil = 

`,
  solusiAcuan: `let angka = [1, 2, 3, 4, 5]
let hasil = angka.map((n) => n * 2).filter((n) => n > 4)
`,
  pemeriksa: { tipe: 'nilai', nama: 'hasil', harapan: [6, 8, 10] } as never,
  skor: skor(4, 2, 5, 4),
  xp: 25,
  petunjuk: [
    'Tulis `angka.map((n) => n * 2).filter((n) => n > 4)`.',
    'Setelah dikali dua, isinya [2, 4, 6, 8, 10].',
    'Yang lebih besar dari 4: [6, 8, 10].',
  ],
  salahUmum: [
    '// Salah: urutannya dibalik — saring dulu dengan >= 4, baru dikali dua → [8, 10].\nlet angka = [1, 2, 3, 4, 5]\nlet hasil = angka.filter((n) => n >= 4).map((n) => n * 2)\n',
    '// Salah: hanya map, tanpa filter → [2, 4, 6, 8, 10].\nlet angka = [1, 2, 3, 4, 5]\nlet hasil = angka.map((n) => n * 2)\n',
    '// Salah: hanya filter pada nilai asli, tanpa dikali → [5].\nlet angka = [1, 2, 3, 4, 5]\nlet hasil = angka.filter((n) => n > 4)\n',
  ],
  adegan: {
    pesan:
      'Rangkaian dua langkah terlihat di papan. Kelinci datang untuk tiap isi yang lolos.',
    bawaan: 1,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'kelinci', jumlah: 'hasil', baris: 1 },
      { jenis: 'bunga', jumlah: 2, baris: 2 },
      { jenis: 'manusia', jumlah: 1, baris: 2 },
    ],
    variabelUtama: 'hasil',
    gerak: 'bergerak',
  },
})

level.push({
  nomor: 23,
  judul: 'Rantai filter lalu map lalu reduce',
  instruksi:
    'Sudah disiapkan `let belanja = [{ harga: 5000, lunas: true }, { harga: 12000, lunas: false }, { harga: 8000, lunas: true }]`. Ambil yang LUNAS saja, ambil harganya, lalu jumlahkan. Simpan ke `totalLunas`.',
  penjelasan: {
    konsep:
      'Tiga langkah berurutan menjawab satu pertanyaan: saring dulu (mana yang lunas), ambil yang dibutuhkan (harganya), lalu ringkas menjadi satu angka (totalnya). Setiap langkah mengembalikan array baru, sehingga bisa dirangkai.',
    fungsi:
      'Inilah bentuk nyata laporan keuangan sederhana: total pemasukan yang benar-benar sudah dibayar. Pola saring–ambil–jumlahkan muncul di hampir semua laporan.',
    caraPakai:
      'Tulis `belanja.filter((b) => b.lunas).map((b) => b.harga).reduce((j, h) => j + h, 0)`.',
    contoh: {
      keterangan: 'Menjumlahkan stok barang yang tersedia:',
      kode: 'let barang = [{ stok: 4, ada: true }, { stok: 9, ada: false }]\nlet total = barang.filter((b) => b.ada).map((b) => b.stok).reduce((j, s) => j + s, 0)\nconsole.log(total)',
      hasil: '4',
    },
    jebakan: [
      'Lupa `filter`, sehingga yang belum lunas ikut terjumlah.',
      'Lupa `map`, sehingga `reduce` menerima object dan hasilnya teks gabungan.',
      'Membalik syaratnya, sehingga yang diambil justru yang belum lunas.',
    ],
  },
  kodeAwal: `// Tiga langkah: saring yang lunas, ambil harganya, jumlahkan.
// kodeAwal sudah menyiapkan: let belanja = [{ harga: 5000, lunas: true }, { harga: 12000, lunas: false }, { harga: 8000, lunas: true }]
let belanja = [{ harga: 5000, lunas: true }, { harga: 12000, lunas: false }, { harga: 8000, lunas: true }]
let totalLunas = 

`,
  solusiAcuan: `let belanja = [{ harga: 5000, lunas: true }, { harga: 12000, lunas: false }, { harga: 8000, lunas: true }]
let totalLunas = belanja.filter((b) => b.lunas).map((b) => b.harga).reduce((j, h) => j + h, 0)
`,
  pemeriksa: { tipe: 'nilai', nama: 'totalLunas', harapan: 13000 },
  skor: skor(5, 2, 5, 4),
  xp: 25,
  petunjuk: [
    'Saring dulu: `belanja.filter((b) => b.lunas)`.',
    'Ambil harganya: tambahkan `.map((b) => b.harga)`.',
    'Jumlahkan: `.reduce((j, h) => j + h, 0)` → 13000.',
  ],
  salahUmum: [
    '// Salah: tanpa filter, jadi yang belum lunas ikut terjumlah → 25000.\nlet belanja = [{ harga: 5000, lunas: true }, { harga: 12000, lunas: false }, { harga: 8000, lunas: true }]\nlet totalLunas = belanja.map((b) => b.harga).reduce((j, h) => j + h, 0)\n',
    '// Salah: syaratnya dibalik, jadi yang dijumlahkan yang BELUM lunas → 12000.\nlet belanja = [{ harga: 5000, lunas: true }, { harga: 12000, lunas: false }, { harga: 8000, lunas: true }]\nlet totalLunas = belanja.filter((b) => !b.lunas).map((b) => b.harga).reduce((j, h) => j + h, 0)\n',
    '// Salah: tanpa map, sehingga reduce menerima object → hasilnya teks gabungan.\nlet belanja = [{ harga: 5000, lunas: true }, { harga: 12000, lunas: false }, { harga: 8000, lunas: true }]\nlet totalLunas = belanja.filter((b) => b.lunas).reduce((j, b) => j + b, 0)\n',
  ],
  adegan: {
    pesan:
      'Papan menampilkan total yang sudah lunas. Manusia mencatat, keranjang di sisinya.',
    bawaan: 1,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'manusia', jumlah: 1, baris: 1 },
      { jenis: 'keranjang', jumlah: 1, baris: 1 },
      { jenis: 'rumput', jumlah: 2, baris: 2 },
    ],
    variabelAngka: 'totalLunas',
    gerak: 'bergerak',
  },
})

level.push({
  nomor: 24,
  judul: 'Rantai sort lalu ambil tiga teratas',
  instruksi:
    'Sudah disiapkan `let siswa = [{ nama: "Ani", nilai: 70 }, { nama: "Budi", nilai: 95 }, { nama: "Cici", nilai: 82 }, { nama: "Dodi", nilai: 60 }]`. Urutkan dari tertinggi, lalu simpan TIGA nama teratas ke `tigaTerbaik`.',
  penjelasan: {
    konsep:
      'Mengurutkan lalu memotong adalah pola peringkat. Setelah `sort`, hasilnya array urut; `.slice(0, 3)` mengambil tiga yang pertama tanpa mengubah array aslinya.',
    fungsi:
      'Papan peringkat, daftar produk terlaris, dan ringkasan "top 3" semuanya memakai pola yang sama: urutkan, potong, ambil nama.',
    caraPakai:
      'Rangkai `siswa.slice().sort((a, b) => b.nilai - a.nilai).slice(0, 3).map((s) => s.nama)`.',
    contoh: {
      keterangan: 'Mengambil dua nama teratas dari data lain:',
      kode: 'let lomba = [{ nama: "Eka", poin: 30 }, { nama: "Fani", poin: 50 }, { nama: "Gita", poin: 20 }]\nlet juara = lomba.slice().sort((a, b) => b.poin - a.poin).slice(0, 2).map((l) => l.nama)\nconsole.log(juara.join(", "))',
      hasil: 'Fani, Eka',
    },
    jebakan: [
      'Memakai `slice(0, 2)` padahal diminta tiga.',
      'Urutannya naik (a - b), sehingga yang terambil justru nilai terendah.',
      'Lupa `.map((s) => s.nama)`, sehingga yang tersimpan object, bukan nama.',
    ],
  },
  kodeAwal: `// Urutkan turun, potong tiga, ambil namanya.
// kodeAwal sudah menyiapkan: let siswa = [{ nama: "Ani", nilai: 70 }, { nama: "Budi", nilai: 95 }, { nama: "Cici", nilai: 82 }, { nama: "Dodi", nilai: 60 }]
let siswa = [{ nama: "Ani", nilai: 70 }, { nama: "Budi", nilai: 95 }, { nama: "Cici", nilai: 82 }, { nama: "Dodi", nilai: 60 }]
let tigaTerbaik = 

`,
  solusiAcuan: `let siswa = [{ nama: "Ani", nilai: 70 }, { nama: "Budi", nilai: 95 }, { nama: "Cici", nilai: 82 }, { nama: "Dodi", nilai: 60 }]
let tigaTerbaik = siswa.slice().sort((a, b) => b.nilai - a.nilai).slice(0, 3).map((s) => s.nama)
`,
  pemeriksa: { tipe: 'nilai', nama: 'tigaTerbaik', harapan: ['Budi', 'Cici', 'Ani'] } as never,
  skor: skor(5, 2, 5, 4),
  xp: 30,
  petunjuk: [
    'Urutkan turun: `.sort((a, b) => b.nilai - a.nilai)`.',
    'Potong tiga: `.slice(0, 3)`.',
    'Ambil namanya: `.map((s) => s.nama)` → ["Budi", "Cici", "Ani"].',
  ],
  salahUmum: [
    '// Salah: urutannya naik, sehingga yang terambil justru tiga nilai terendah.\nlet siswa = [{ nama: "Ani", nilai: 70 }, { nama: "Budi", nilai: 95 }, { nama: "Cici", nilai: 82 }, { nama: "Dodi", nilai: 60 }]\nlet tigaTerbaik = siswa.slice().sort((a, b) => a.nilai - b.nilai).slice(0, 3).map((s) => s.nama)\n',
    '// Salah: hanya dua diambil, bukan tiga.\nlet siswa = [{ nama: "Ani", nilai: 70 }, { nama: "Budi", nilai: 95 }, { nama: "Cici", nilai: 82 }, { nama: "Dodi", nilai: 60 }]\nlet tigaTerbaik = siswa.slice().sort((a, b) => b.nilai - a.nilai).slice(0, 2).map((s) => s.nama)\n',
    '// Salah: tanpa map, sehingga yang tersimpan object, bukan nama.\nlet siswa = [{ nama: "Ani", nilai: 70 }, { nama: "Budi", nilai: 95 }, { nama: "Cici", nilai: 82 }, { nama: "Dodi", nilai: 60 }]\nlet tigaTerbaik = siswa.slice().sort((a, b) => b.nilai - a.nilai).slice(0, 3)\n',
  ],
  adegan: {
    pesan:
      'Tiga nama teratas berdiri di papan. Yang lain menonton dari belakang.',
    bawaan: 1,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'manusia', jumlah: 'tigaTerbaik', baris: 1 },
      { jenis: 'rumput', jumlah: 2, baris: 2 },
      { jenis: 'papan', jumlah: 1, baris: 2 },
    ],
    variabelUtama: 'tigaTerbaik',
    gerak: 'muncul',
  },
})

// ---------------------------------------------------------------------------
// TAHAP 9 — UJIAN (25): tanpa petunjuk
// ---------------------------------------------------------------------------

level.push({
  nomor: 25,
  judul: 'Ujian akhir: laporan toko',
  instruksi:
    'Sudah disiapkan `let barang = [{ nama: "pensil", harga: 2000, stok: 10 }, { nama: "buku", harga: 8000, stok: 0 }, { nama: "pulpen", harga: 3000, stok: 5 }, { nama: "tas", harga: 50000, stok: 2 }]`. Hitung: `namaTermahal` = nama barang dengan harga tertinggi, dan `jumlahHabis` = banyak barang yang stoknya 0.',
  penjelasan: {
    konsep:
      'Ini gabungan seluruh materi: `filter` untuk menghitung yang stoknya habis, dan `sort` atau `reduce` untuk menemukan yang termahal. Dua pertanyaan berbeda dijawab dari satu data yang sama.',
    fungsi:
      'Laporan toko seperti ini adalah bentuk paling sederhana dari pengolahan data: apa yang perlu dipesan ulang, dan apa yang paling bernilai.',
    caraPakai:
      'Untuk yang habis: `barang.filter((b) => b.stok === 0).length`. Untuk yang termahal: urutkan menurun lalu ambil nama yang pertama.',
    contoh: {
      keterangan: 'Menghitung yang perlu dipesan ulang dari data lain:',
      kode: 'let stok = [{ nama: "kertas", sisa: 0 }, { nama: "tinta", sisa: 3 }]\nlet habis = stok.filter((s) => s.sisa === 0).length\nconsole.log(habis)',
      hasil: '1',
    },
    jebakan: [
      'Menghitung semua barang, bukan hanya yang stoknya 0.',
      'Mengambil barang pertama, bukan yang harganya tertinggi.',
      'Memakai syarat `<= 0`, yang pada data ini sama saja — jadi perhatikan pula urutan pengurutan.',
    ],
  },
  kodeAwal: `// Dua pertanyaan: yang termahal, dan yang stoknya habis.
// kodeAwal sudah menyiapkan: let barang = [{ nama: "pensil", harga: 2000, stok: 10 }, { nama: "buku", harga: 8000, stok: 0 }, { nama: "pulpen", harga: 3000, stok: 5 }, { nama: "tas", harga: 50000, stok: 2 }]
let barang = [{ nama: "pensil", harga: 2000, stok: 10 }, { nama: "buku", harga: 8000, stok: 0 }, { nama: "pulpen", harga: 3000, stok: 5 }, { nama: "tas", harga: 50000, stok: 2 }]
let namaTermahal = 
let jumlahHabis = 

`,
  solusiAcuan: `let barang = [{ nama: "pensil", harga: 2000, stok: 10 }, { nama: "buku", harga: 8000, stok: 0 }, { nama: "pulpen", harga: 3000, stok: 5 }, { nama: "tas", harga: 50000, stok: 2 }]
let namaTermahal = barang.slice().sort((a, b) => b.harga - a.harga)[0].nama
let jumlahHabis = barang.filter((b) => b.stok === 0).length
`,
  pemeriksa: {
    tipe: 'banyak',
    semua: [
      { tipe: 'nilai', nama: 'namaTermahal', harapan: 'tas' },
      { tipe: 'nilai', nama: 'jumlahHabis', harapan: 1 },
    ],
  },
  skor: skor(5, 3, 5, 4),
  xp: 30,
  petunjuk: [],
  salahUmum: [
    '// Salah: mengambil barang PERTAMA, bukan yang harganya tertinggi → "pensil".\nlet barang = [{ nama: "pensil", harga: 2000, stok: 10 }, { nama: "buku", harga: 8000, stok: 0 }, { nama: "pulpen", harga: 3000, stok: 5 }, { nama: "tas", harga: 50000, stok: 2 }]\nlet namaTermahal = barang[0].nama\nlet jumlahHabis = barang.filter((b) => b.stok === 0).length\n',
    '// Salah: menghitung SEMUA barang, bukan hanya yang stoknya habis → 4.\nlet barang = [{ nama: "pensil", harga: 2000, stok: 10 }, { nama: "buku", harga: 8000, stok: 0 }, { nama: "pulpen", harga: 3000, stok: 5 }, { nama: "tas", harga: 50000, stok: 2 }]\nlet namaTermahal = barang.slice().sort((a, b) => b.harga - a.harga)[0].nama\nlet jumlahHabis = barang.length\n',
    '// Salah: mengurutkan naik, jadi yang terambil justru yang TERMURAH → "pensil".\nlet barang = [{ nama: "pensil", harga: 2000, stok: 10 }, { nama: "buku", harga: 8000, stok: 0 }, { nama: "pulpen", harga: 3000, stok: 5 }, { nama: "tas", harga: 50000, stok: 2 }]\nlet namaTermahal = barang.slice().sort((a, b) => a.harga - b.harga)[0].nama\nlet jumlahHabis = barang.filter((b) => b.stok === 0).length\n',
  ],
  adegan: {
    pesan:
      'Laporan toko di papan: barang termahal dan yang perlu dipesan ulang. Naga ikut mencatat.',
    bawaan: 1,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'manusia', jumlah: 1, baris: 1 },
      { jenis: 'keranjang', jumlah: 1, baris: 1 },
      { jenis: 'tumpukan', jumlah: 1, baris: 1 },
      { jenis: 'rumput', jumlah: 2, baris: 2 },
    ],
    variabelAngka: 'jumlahHabis',
    gerak: 'diam',
  },
})

export const M2: MateriKonten = {
  kode: 'M2',
  tingkatan: 2,
  urutan: 2,
  nama: 'Array & Object lanjutan',
  tujuan:
    'Mengolah kumpulan data dengan map, filter, find, reduce, sort, dan Object.keys.',
  tahap: [
    'map: mengubah tiap isi',
    'filter: menyaring isi',
    'find: mengambil satu benda',
    'reduce: meringkas jadi satu nilai',
    'sort: mengurutkan',
    'Object.keys / values / entries',
    'some / every / includes',
    'Menggabung: rantai olahan',
    'Ujian',
  ],
  level,
}
