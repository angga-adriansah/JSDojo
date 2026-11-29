/**
 * M1 — FUNGSI LANJUTAN & SCOPE. 25 level, 8 tahap. Tingkatan MID.
 *
 * MATERI (`content/daftar-materi.ts`):
 *   "Memahami jangkauan variabel dan menulis fungsi ringkas dengan arrow
 *    function."
 *
 * TIGA KATA KUNCI: JANGKAUAN, ARROW, RINGKAS.
 *
 * ==================================================================
 * APA YANG SUDAH DIKETAHUI PEMAIN, DAN APA YANG BARU DI SINI
 * ==================================================================
 *
 * P5 mengajarkan `function` biasa: menulis `function sapa(nama) { return ... }`.
 * Itu sudah cukup untuk MENULIS fungsi. Yang belum diajarkan adalah dua hal yang
 * dipakai di mana-mana di JavaScript modern:
 *
 *   1. BENTUK RINGKAS — `const sapa = (nama) => "Halo, " + nama`
 *      Lebih pendek, dan yang penting: bentuk inilah yang dipakai saat fungsi
 *      diberikan sebagai ARGUMEN (`angka.map((n) => n * 2)`). Tanpa arrow
 *      function, M2 (map/filter/reduce) tidak bisa ditulis wajar.
 *
 *   2. JANGKAUAN (scope) — variabel `let` hanya hidup di dalam blok `{ }`
 *      tempat ia ditulis. Ini bukan hiasan: salah paham soal ini adalah sumber
 *      bug paling umum bagi pemula yang mengira variabel "bisa dipakai di mana
 *      saja asal sudah ditulis".
 *
 * ==================================================================
 * KENAPA SCOPE DIGAMBARKAN SEBAGAI RUANGAN, BUKAN ANGKA
 * ==================================================================
 *
 * Tujuan materi ini adalah "variabel ini HIDUP DI MANA", bukan "berapa
 * nilainya". Jadi adegan M1 memakai:
 *
 *   - `variabelUtama` → satu variabel inti ditampilkan sebagai "nama = nilai"
 *     supaya pemain melihat nilai mana yang bertahan di luar blok
 *   - `variabelAngka` → bila soal memang menghitung sesuatu (mis. jumlah
 *     argumen rest), angkanya ditulis apa adanya di papan
 *   - `variabelTeks`  → bila soal menghasilkan teks, panjangnya menggerakkan
 *     jumlah makhluk di adegan
 *
 * KESALAHAN YANG SENGAJA DIHINDARI: menggambar N makhluk untuk nilai N ketika
 * soalnya tentang scope. "skor = 10" bukan alasan menggambar 10 kelinci —
 * pelajaran dari P1 yang ditegur pemilik.
 *
 * ==================================================================
 * SEMUA OPERASI SUDAH DIBUKTIKAN DI SANDBOX SEBELUM MATERI INI DITULIS
 * ==================================================================
 *
 * `scripts/_cek-m1m2-sandbox.ts` menjalankan 33 bentuk lewat pemeriksa
 * sungguhan — arrow satu ekspresi, arrow berblok, default parameter, rest
 * parameter, scope blok, shadowing, fungsi mengembalikan object, dan memanggil
 * fungsi di dalam fungsi. **33/33 lulus.** Jadi tidak ada level di bawah yang
 * ditulis di atas asumsi.
 *
 * ==================================================================
 * ATURAN YANG DIPATUHI SETIAP LEVEL (sama seperti P1–P8)
 * ==================================================================
 * 1. `solusiAcuan` WAJIB lulus pemeriksanya sendiri (§8-1).
 * 2. Tiga `salahUmum`, SEMUANYA gagal (§8-2) — dan gagal karena HASILNYA
 *    BERBEDA, bukan karena "secara teori keliru". Distraktor yang kebetulan
 *    menghasilkan nilai sama akan DITERIMA; itu cacat penulisan.
 * 3. Tepat tiga petunjuk; level ujian tanpa petunjuk (§8-4, §8-5).
 * 4. `penjelasan.contoh` memakai KASUS LAIN dari soal.
 * 5. Setiap variabel yang dipakai adegan BENAR-BENAR dibuat pemain.
 * 6. Skor naik monoton.
 * 7. `kodeAwal` menyebut NAMA dan NILAI variabel yang sudah disiapkan soal.
 */
import type { LevelKonten, MateriKonten, Skor } from '@/lib/tipe'

function skor(langkah: number, bantuan: number, konsep: number, kebebasan: number): Skor {
  return { langkah, bantuan, konsep, kebebasan }
}

const level: LevelKonten[] = []

// ---------------------------------------------------------------------------
// TAHAP 1 — ARROW FUNCTION: BENTUK RINGKAS (1–3)
// ---------------------------------------------------------------------------

level.push({
  nomor: 1,
  judul: 'Arrow function pertama',
  instruksi:
    'Buat fungsi bernama `kaliTiga` dengan arrow function yang menerima satu angka dan mengembalikan angka itu dikali 3. Lalu panggil dengan 7 dan simpan hasilnya ke `hasil`.',
  /*
    CONTOH MEMAKAI PEMBAGI, BUKAN PENGALI. Kalau contohnya juga `kali`, pemain
    tinggal menyalin bentuk yang sama dan tidak perlu memikirkan isinya.
  */
  penjelasan: {
    konsep:
      'Arrow function adalah cara ringkas menulis fungsi. Tanda `=>` dibaca "menghasilkan". Kalau isinya hanya satu ekspresi, kata `return` dan kurung kurawal boleh dihilangkan — nilai ekspresi itu langsung menjadi hasil fungsi.',
    fungsi:
      'Bentuk ringkas ini bukan sekadar hemat ketikan. Saat fungsi diberikan sebagai argumen ke fungsi lain — `angka.map((n) => n * 2)` — bentuk panjang akan membuat kode sulit dibaca. Arrow function membuat niatnya terlihat dalam satu baris.',
    caraPakai:
      'Tulis `const` lalu nama fungsinya, tanda sama dengan, kurung parameter, `=>`, lalu hasilnya. Tanpa kurung kurawal berarti nilainya langsung dikembalikan. Kalau butuh lebih dari satu baris, pakai kurung kurawal dan tulis `return` sendiri.',
    contoh: {
      keterangan: 'Fungsi yang membagi dua, lalu dipanggil:',
      kode: 'const bagiDua = (angka) => angka / 2\nlet setengah = bagiDua(20)\nconsole.log(setengah)',
      hasil: '10',
    },
    jebakan: [
      'Menulis `function` di depan, padahal arrow function tidak memakainya.',
      'Lupa tanda `=>` sehingga yang tertulis malah perbandingan.',
      'Memakai kurung kurawal tetapi lupa `return`, sehingga hasilnya undefined.',
    ],
  },
  kodeAwal: `// Arrow function: (parameter) => hasil
// kodeAwal sudah menyiapkan: angka yang dipakai adalah 7.
const kaliTiga = (angka) => 
let hasil = kaliTiga(7)

`,
  solusiAcuan: `const kaliTiga = (angka) => angka * 3
let hasil = kaliTiga(7)
`,
  pemeriksa: { tipe: 'nilai', nama: 'hasil', harapan: 21 },
  skor: skor(2, 1, 1, 1),
  xp: 15,
  petunjuk: [
    'Setelah tanda `=>` langsung tulis `angka * 3`.',
    'Tanpa kurung kurawal, nilai setelah `=>` otomatis menjadi hasil fungsi.',
    'Hasil yang benar adalah 21.',
  ],
  salahUmum: [
    '// Salah: dibagi, bukan dikali → 2.333...\nconst kaliTiga = (angka) => angka / 3\nlet hasil = kaliTiga(7)\n',
    '// Salah: dijumlahkan, bukan dikali → 10.\nconst kaliTiga = (angka) => angka + 3\nlet hasil = kaliTiga(7)\n',
    '// Salah: memakai kurung kurawal tanpa return, jadi hasilnya undefined.\nconst kaliTiga = (angka) => { angka * 3 }\nlet hasil = kaliTiga(7)\n',
  ],
  adegan: {
    pesan:
      'Papan menghitung hasil fungsi panahmu. Burung mengangkut hasilnya ke papan.',
    bawaan: 1,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'burung', jumlah: 1, baris: 1 },
      { jenis: 'rumput', jumlah: 2, baris: 2 },
      { jenis: 'kucing', jumlah: 1, baris: 2 },
    ],
    variabelAngka: 'hasil',
    gerak: 'muncul',
  },
})

level.push({
  nomor: 2,
  judul: 'Arrow function dengan kurung kurawal',
  instruksi:
    'Buat `hitungLuas` dengan arrow function berisi dua baris: simpan `panjang * lebar` ke variabel `luas`, lalu kembalikan `luas`. Panggil dengan 6 dan 4, simpan ke `hasil`.',
  penjelasan: {
    konsep:
      'Kalau isi fungsi lebih dari satu pernyataan, kurung kurawal dipakai dan `return` harus ditulis sendiri. Tanpa `return`, fungsi mengembalikan undefined — ini kesalahan paling sering saat baru pindah dari bentuk satu baris.',
    fungsi:
      'Fungsi yang punya beberapa langkah sering butuh variabel perantara supaya rumusnya terbaca. Contohnya menghitung luas lalu menyimpan nilai antara sebelum dikembalikan.',
    caraPakai:
      'Tulis parameter di dalam kurung, `=>`, lalu kurung kurawal. Di dalamnya tulis semua langkah, dan akhiri dengan `return` untuk nilai yang ingin dikeluarkan.',
    contoh: {
      keterangan: 'Fungsi keliling yang memakai variabel perantara:',
      kode: 'const hitungKeliling = (sisi) => {\n  const keliling = sisi * 4\n  return keliling\n}\nlet hasilKeliling = hitungKeliling(5)\nconsole.log(hasilKeliling)',
      hasil: '20',
    },
    jebakan: [
      'Lupa `return`, sehingga hasilnya undefined walaupun perhitungannya benar.',
      'Menaruh `return` di luar kurung kurawal.',
      'Menulis `=>` dua kali di baris yang sama.',
    ],
  },
  kodeAwal: `// Kurung kurawal dipakai kalau isinya lebih dari satu baris.
// Di dalamnya WAJIB ada return.
// kodeAwal sudah menyiapkan: fungsi dipanggil dengan 6 dan 4.
const hitungLuas = (panjang, lebar) => {
  
}
let hasil = hitungLuas(6, 4)

`,
  solusiAcuan: `const hitungLuas = (panjang, lebar) => {
  const luas = panjang * lebar
  return luas
}
let hasil = hitungLuas(6, 4)
`,
  pemeriksa: { tipe: 'nilai', nama: 'hasil', harapan: 24 },
  skor: skor(2, 1, 2, 1),
  xp: 15,
  petunjuk: [
    'Di dalam kurung kurawal, tulis `const luas = panjang * lebar`.',
    'Baris berikutnya di dalam kurung kurawal: `return luas`.',
    'Hasil yang benar adalah 24.',
  ],
  salahUmum: [
    '// Salah: dijumlahkan, bukan dikali → 10.\nconst hitungLuas = (panjang, lebar) => {\n  const luas = panjang + lebar\n  return luas\n}\nlet hasil = hitungLuas(6, 4)\n',
    '// Salah: lupa return, jadi hasilnya undefined.\nconst hitungLuas = (panjang, lebar) => {\n  const luas = panjang * lebar\n}\nlet hasil = hitungLuas(6, 4)\n',
    '// Salah: lebar dipakai dua kali → 36.\nconst hitungLuas = (panjang, lebar) => {\n  const luas = lebar * lebar\n  return luas\n}\nlet hasil = hitungLuas(6, 4)\n',
  ],
  adegan: {
    pesan:
      'Papan menampilkan luas yang dihitung fungsimu. Semut-semut kecil memeriksa hasilnya.',
    bawaan: 1,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'ulat', jumlah: 2, baris: 1 },
      { jenis: 'rumput', jumlah: 2, baris: 2 },
      { jenis: 'manusia', jumlah: 1, baris: 2 },
    ],
    variabelAngka: 'hasil',
    gerak: 'muncul',
  },
})

level.push({
  nomor: 3,
  judul: 'Arrow function tanpa parameter',
  instruksi:
    'Buat `namaHari` dengan arrow function TANPA parameter yang mengembalikan teks "Senin". Simpan hasilnya ke `hari`.',
  penjelasan: {
    konsep:
      'Fungsi tidak wajib punya parameter. Kalau tidak menerima apa pun, kurungnya tetap ditulis kosong `()`. Kurung kosong ini bukan hiasan — ia yang membedakan fungsi tanpa parameter dari variabel biasa.',
    fungsi:
      'Fungsi tanpa parameter dipakai saat hasilnya selalu sama, atau saat nilainya diambil dari sumber lain yang tidak perlu dikirim pemanggil. Contohnya fungsi yang mengembalikan nama aplikasi, atau nilai bawaan.',
    caraPakai:
      'Tulis `const nama = () =>` lalu hasilnya. Kurung kosong wajib ada sebelum `=>`.',
    contoh: {
      keterangan: 'Fungsi tanpa parameter yang mengembalikan nama buah:',
      kode: 'const buahFavorit = () => "mangga"\nlet buah = buahFavorit()\nconsole.log(buah)',
      hasil: 'mangga',
    },
    jebakan: [
      'Menghilangkan kurung sama sekali: `const namaHari = => "Senin"` — ini galat.',
      'Menulis parameter kosong sebagai `(kosong)` lalu bingung kenapa tidak dipakai.',
      'Lupa tanda kutip pada teks, sehingga `Senin` dianggap variabel yang belum ada.',
    ],
  },
  kodeAwal: `// Fungsi tanpa parameter tetap memakai kurung kosong: ()
// kodeAwal sudah menyiapkan: hasilnya harus teks "Senin".
const namaHari = 
let hari = namaHari()

`,
  solusiAcuan: `const namaHari = () => "Senin"
let hari = namaHari()
`,
  pemeriksa: { tipe: 'nilai', nama: 'hari', harapan: 'Senin' },
  skor: skor(2, 1, 2, 1),
  xp: 15,
  petunjuk: [
    'Tulis `const namaHari = () => "Senin"`.',
    'Kurung kosong `()` wajib ada sebelum tanda `=>`.',
    'Teks harus di dalam tanda kutip supaya dianggap teks, bukan nama variabel.',
  ],
  salahUmum: [
    '// Salah: teks tanpa tanda kutip membuat JavaScript mencari variabel Senin → galat.\nconst namaHari = () => Senin\nlet hari = namaHari()\n',
    '// Salah: hari lain, jadi isinya berbeda dari yang diminta.\nconst namaHari = () => "Selasa"\nlet hari = namaHari()\n',
    '// Salah: memakai kurung kurawal tanpa return, jadi undefined.\nconst namaHari = () => { "Senin" }\nlet hari = namaHari()\n',
  ],
  adegan: {
    pesan:
      'Kupu-kupu membawa nama hari dari fungsimu ke papan. Panjang teksnya menentukan berapa yang datang.',
    bawaan: 1,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'bunga', jumlah: 2, baris: 1 },
      /*
        CACAT YANG DIPERBAIKI: `variabelTeks: 'hari'` sudah ditulis, tetapi
        TIDAK ADA makhluk ber-`jumlah: 'hari'` — jadi jalur itu tidak pernah
        aktif, dan adegan hanya menampilkan `variabelUtama` (teks kecil).

        Sekarang jumlah kupu-kupu = PANJANG teks hasil fungsi ("Senin" → 5),
        sehingga nama yang dikembalikan fungsimu benar-benar terlihat.
      */
      { jenis: 'kupuKupu', jumlah: 'hari', baris: 1 },
      { jenis: 'rumput', jumlah: 2, baris: 2 },
      { jenis: 'kucing', jumlah: 1, baris: 2 },
    ],
    variabelUtama: 'hari',
    variabelTeks: 'hari',
    gerak: 'muncul',
  },
})

// ---------------------------------------------------------------------------
// TAHAP 2 — DEFAULT PARAMETER (4–6)
// ---------------------------------------------------------------------------

level.push({
  nomor: 4,
  judul: 'Parameter dengan nilai bawaan',
  instruksi:
    'Buat `sapa` yang menerima `nama` dan `sapaan` dengan nilai bawaan "Halo". Fungsi mengembalikan `sapaan` lalu koma dan spasi lalu `nama`. Panggil hanya dengan "Moli" (tanpa sapaan) dan simpan ke `pesan`.',
  penjelasan: {
    konsep:
      'Parameter boleh punya nilai bawaan. Nilai itu dipakai HANYA kalau pemanggil tidak mengirim argumen untuk parameter tersebut. Kalau pemanggil mengirim, nilai bawaannya diabaikan.',
    fungsi:
      'Nilai bawaan membuat fungsi lebih mudah dipakai: pemanggil cukup mengisi yang penting. Contohnya fungsi menyapa yang biasanya memakai "Halo", tetapi tetap bisa diberi sapaan lain saat perlu.',
    caraPakai:
      'Tulis tanda sama dengan setelah nama parameter, lalu nilai bawaannya: `(nama, sapaan = "Halo")`. Parameter bernilai bawaan biasanya diletakkan paling kanan.',
    contoh: {
      keterangan: 'Fungsi memberi label dengan ukuran bawaan:',
      kode: 'const beriLabel = (teks, ukuran = "sedang") => teks + " (" + ukuran + ")"\nlet label = beriLabel("buku")\nconsole.log(label)',
      hasil: 'buku (sedang)',
    },
    jebakan: [
      'Menaruh parameter bernilai bawaan di kiri, lalu parameter wajib di kanannya.',
      'Mengira nilai bawaan selalu dipakai, padahal ia hanya dipakai kalau argumennya tidak dikirim.',
      'Lupa tanda kutip pada nilai bawaan berupa teks.',
    ],
  },
  kodeAwal: `// Nilai bawaan ditulis dengan tanda sama dengan: (nama, sapaan = "Halo")
// kodeAwal sudah menyiapkan: dipanggil HANYA dengan "Moli".
const sapa = (nama, sapaan = "Halo") => sapaan + ", " + nama
let pesan = 

`,
  solusiAcuan: `const sapa = (nama, sapaan = "Halo") => sapaan + ", " + nama
let pesan = sapa("Moli")
`,
  pemeriksa: { tipe: 'nilai', nama: 'pesan', harapan: 'Halo, Moli' },
  skor: skor(2, 1, 2, 2),
  xp: 15,
  petunjuk: [
    'Panggil `sapa` hanya dengan satu argumen: `sapa("Moli")`.',
    'Karena argumen kedua tidak dikirim, nilai bawaan "Halo" yang dipakai.',
    'Hasilnya berupa teks: Halo, Moli',
  ],
  salahUmum: [
    '// Salah: mengirim sapaan kosong, jadi nilai bawaan tidak dipakai → ", Moli".\nconst sapa = (nama, sapaan = "Halo") => sapaan + ", " + nama\nlet pesan = sapa("Moli", "")\n',
    '// Salah: urutan dibalik, jadi teksnya tertukar → "Moli, Halo".\nconst sapa = (nama, sapaan = "Halo") => nama + ", " + sapaan\nlet pesan = sapa("Moli")\n',
    '// Salah: mengirim sapaan lain, jadi isinya bukan "Halo".\nconst sapa = (nama, sapaan = "Halo") => sapaan + ", " + nama\nlet pesan = sapa("Moli", "Selamat pagi")\n',
  ],
  adegan: {
    pesan:
      'Naga kecil menyapa balik. Panjang sapaanmu menentukan berapa kupu-kupu yang berdatangan.',
    bawaan: 1,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'kupuKupu', jumlah: 1, baris: 1 },
      { jenis: 'bunga', jumlah: 2, baris: 2 },
      { jenis: 'manusia', jumlah: 1, baris: 2 },
    ],
    variabelUtama: 'pesan',
    variabelTeks: 'pesan',
    gerak: 'muncul',
  },
})

level.push({
  nomor: 5,
  judul: 'Nilai bawaan ditimpa argumen',
  instruksi:
    'Pakai `sapa` yang sama (`sapaan` bawaan "Halo"). Kali ini panggil dengan DUA argumen: "Budi" dan "Selamat pagi". Simpan ke `pesan`.',
  penjelasan: {
    konsep:
      'Kalau pemanggil mengirim argumen untuk parameter yang punya nilai bawaan, nilai bawaan itu DILEWATI dan argumen pemanggil yang dipakai. Nilai bawaan adalah cadangan, bukan patokan.',
    fungsi:
      'Inilah gunanya nilai bawaan: satu fungsi melayani dua kebutuhan. Pemanggil yang tidak peduli cukup mengirim satu argumen, sedangkan yang butuh sapaan khusus mengirim dua.',
    caraPakai:
      'Kirim argumen kedua seperti biasa: `sapa("Budi", "Selamat pagi")`. Argumen pertama mengisi `nama`, argumen kedua mengisi `sapaan`.',
    contoh: {
      keterangan: 'Label dengan ukuran yang ditentukan pemanggil:',
      kode: 'const beriLabel = (teks, ukuran = "sedang") => teks + " (" + ukuran + ")"\nlet label = beriLabel("buku", "besar")\nconsole.log(label)',
      hasil: 'buku (besar)',
    },
    jebakan: [
      'Hanya mengirim satu argumen, sehingga nilai bawaan yang dipakai.',
      'Menukar urutan argumen, sehingga nama dan sapaan tertukar.',
      'Mengirim argumen ketiga padahal fungsinya hanya punya dua parameter.',
    ],
  },
  kodeAwal: `// Argumen kedua akan MENIMPA nilai bawaan.
// kodeAwal sudah menyiapkan fungsi sapa dengan sapaan bawaan "Halo".
const sapa = (nama, sapaan = "Halo") => sapaan + ", " + nama
let pesan = 

`,
  solusiAcuan: `const sapa = (nama, sapaan = "Halo") => sapaan + ", " + nama
let pesan = sapa("Budi", "Selamat pagi")
`,
  pemeriksa: { tipe: 'nilai', nama: 'pesan', harapan: 'Selamat pagi, Budi' },
  skor: skor(2, 1, 2, 2),
  xp: 15,
  petunjuk: [
    'Kirim dua argumen: `sapa("Budi", "Selamat pagi")`.',
    'Argumen kedua mengisi `sapaan`, jadi nilai bawaan "Halo" tidak dipakai.',
    'Hasilnya: Selamat pagi, Budi',
  ],
  salahUmum: [
    '// Salah: hanya satu argumen, jadi nilai bawaan yang dipakai → "Halo, Budi".\nconst sapa = (nama, sapaan = "Halo") => sapaan + ", " + nama\nlet pesan = sapa("Budi")\n',
    '// Salah: argumen tertukar → "Budi, Selamat pagi".\nconst sapa = (nama, sapaan = "Halo") => sapaan + ", " + nama\nlet pesan = sapa("Selamat pagi", "Budi")\n',
    '// Salah: hanya sapaan yang diganti, namanya tertinggal "Moli" → "Selamat pagi, Moli".\nconst sapa = (nama, sapaan = "Halo") => sapaan + ", " + nama\nlet pesan = sapa("Moli", "Selamat pagi")\n',
  ],
  adegan: {
    pesan:
      'Kupu-kupu mengantar sapaan pagimu. Panjang teks sapaan menentukan jumlahnya.',
    bawaan: 1,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'bunga', jumlah: 2, baris: 1 },
      { jenis: 'kupuKupu', jumlah: 1, baris: 1 },
      { jenis: 'rumput', jumlah: 2, baris: 2 },
      { jenis: 'manusia', jumlah: 1, baris: 2 },
    ],
    variabelUtama: 'pesan',
    variabelTeks: 'pesan',
    gerak: 'muncul',
  },
})

level.push({
  nomor: 6,
  judul: 'Dua nilai bawaan sekaligus',
  instruksi:
    'Buat `buatLabel` dengan tiga parameter: `teks`, `ukuran` bawaan "sedang", dan `warna` bawaan "hitam". Fungsi mengembalikan `teks` lalu spasi, `ukuran`, spasi, lalu `warna`. Panggil hanya dengan "buku", simpan ke `label`.',
  penjelasan: {
    konsep:
      'Sebuah fungsi boleh punya lebih dari satu parameter bernilai bawaan. Semuanya dipakai kalau pemanggil tidak mengirim argumen untuk parameter itu.',
    fungsi:
      'Dengan beberapa nilai bawaan, satu fungsi bisa melayani banyak kombinasi tanpa pemanggil harus menulis semuanya. Cukup isi yang berbeda dari biasanya.',
    caraPakai:
      'Tulis setiap nilai bawaan dengan tanda sama dengan, dipisah koma: `(teks, ukuran = "sedang", warna = "hitam")`. Parameter tanpa bawaan sebaiknya di paling kiri.',
    contoh: {
      keterangan: 'Fungsi kartu dengan dua nilai bawaan:',
      kode: 'const buatKartu = (judul, baris = 2, lebar = 10) => judul + " " + baris + " " + lebar\nlet kartu = buatKartu("catatan")\nconsole.log(kartu)',
      hasil: 'catatan 2 10',
    },
    jebakan: [
      'Menaruh parameter wajib setelah parameter bernilai bawaan.',
      'Lupa salah satu tanda sama dengan, sehingga parameternya wajib.',
      'Mengurutkan teks keluaran tidak sesuai permintaan soal.',
    ],
  },
  kodeAwal: `// Dua nilai bawaan sekaligus: ukuran dan warna.
// kodeAwal sudah menyiapkan: dipanggil HANYA dengan "buku".
const buatLabel = (teks, ukuran = "sedang", warna = "hitam") => teks + " " + ukuran + " " + warna
let label = 

`,
  solusiAcuan: `const buatLabel = (teks, ukuran = "sedang", warna = "hitam") => teks + " " + ukuran + " " + warna
let label = buatLabel("buku")
`,
  pemeriksa: { tipe: 'nilai', nama: 'label', harapan: 'buku sedang hitam' },
  skor: skor(3, 1, 2, 2),
  xp: 15,
  petunjuk: [
    'Panggil hanya dengan satu argumen: `buatLabel("buku")`.',
    'Kedua parameter lainnya memakai nilai bawaan: sedang dan hitam.',
    'Hasilnya: buku sedang hitam',
  ],
  salahUmum: [
    '// Salah: warna ditimpa, jadi hasilnya bukan "hitam".\nconst buatLabel = (teks, ukuran = "sedang", warna = "hitam") => teks + " " + ukuran + " " + warna\nlet label = buatLabel("buku", "sedang", "merah")\n',
    '// Salah: urutan keluaran tertukar, jadi ukuran dan warna bertukar tempat.\nconst buatLabel = (teks, ukuran = "sedang", warna = "hitam") => teks + " " + warna + " " + ukuran\nlet label = buatLabel("buku")\n',
    '// Salah: hanya mengirim ukuran, tetapi nilainya bukan bawaan.\nconst buatLabel = (teks, ukuran = "sedang", warna = "hitam") => teks + " " + ukuran + " " + warna\nlet label = buatLabel("buku", "besar")\n',
  ],
  adegan: {
    pesan:
      'Label buatanmu dipasang di papan. Lebah mengerumuni label itu.',
    bawaan: 1,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'lebah', jumlah: 2, baris: 1 },
      { jenis: 'bunga', jumlah: 2, baris: 2 },
      { jenis: 'manusia', jumlah: 1, baris: 2 },
    ],
    variabelUtama: 'label',
    variabelTeks: 'label',
    gerak: 'muncul',
  },
})

// ---------------------------------------------------------------------------
// TAHAP 3 — REST PARAMETER (7–9)
// ---------------------------------------------------------------------------

level.push({
  nomor: 7,
  judul: 'Rest parameter: menerima banyak argumen',
  instruksi:
    'Buat `hitungJumlah` dengan rest parameter `...angka` yang menjumlahkan semua argumennya dan mengembalikan totalnya. Panggil dengan 4, 6, dan 10, lalu simpan ke `total`.',
  penjelasan: {
    konsep:
      'Rest parameter mengumpulkan SEMUA argumen menjadi satu array. Ditulis dengan tiga titik sebelum nama parameternya. Di dalam fungsi, parameter itu diperlakukan sebagai array biasa sehingga bisa diulang dan dijumlahkan.',
    fungsi:
      'Tanpa rest parameter, fungsi harus menulis setiap parameter satu per satu dan tidak bisa menerima jumlah argumen yang berubah-ubah. Rest parameter membuat satu fungsi melayani 2 argumen maupun 20.',
    caraPakai:
      'Tulis `...namaParameter` di daftar parameter. Di dalam fungsi, `namaParameter` adalah array. Rest parameter harus berada di posisi TERAKHIR.',
    contoh: {
      keterangan: 'Menghitung rata-rata dari banyak angka:',
      kode: 'const rataRata = (...angka) => {\n  let total = 0\n  for (const a of angka) total += a\n  return total / angka.length\n}\nlet rata = rataRata(2, 4, 6)\nconsole.log(rata)',
      hasil: '4',
    },
    jebakan: [
      'Menaruh rest parameter sebelum parameter lain, padahal ia harus terakhir.',
      'Mengira `angka` adalah angka tunggal, padahal isinya array.',
      'Lupa tiga titiknya sehingga hanya argumen pertama yang terbaca.',
    ],
  },
  kodeAwal: `// Rest parameter: ...angka mengumpulkan semua argumen jadi array.
// kodeAwal sudah menyiapkan: dipanggil dengan 4, 6, dan 10.
const hitungJumlah = (...angka) => {
  let total = 0
  
  return total
}
let total = hitungJumlah(4, 6, 10)

`,
  solusiAcuan: `const hitungJumlah = (...angka) => {
  let total = 0
  for (const a of angka) total += a
  return total
}
let total = hitungJumlah(4, 6, 10)
`,
  pemeriksa: { tipe: 'nilai', nama: 'total', harapan: 20 },
  skor: skor(3, 1, 3, 2),
  xp: 15,
  petunjuk: [
    '`angka` di dalam fungsi adalah ARRAY, jadi bisa diulang dengan `for (const a of angka)`.',
    'Di dalam perulangan, tambahkan `a` ke `total`.',
    'Hasil yang benar adalah 20.',
  ],
  salahUmum: [
    '// Salah: total tidak pernah ditambah, jadi 0.\nconst hitungJumlah = (...angka) => {\n  let total = 0\n  return total\n}\nlet total = hitungJumlah(4, 6, 10)\n',
    '// Salah: tanpa tiga titik, hanya argumen pertama yang masuk → 4.\nconst hitungJumlah = (angka) => {\n  let total = 0\n  for (const a of angka) total += a\n  return total\n}\nlet total = hitungJumlah(4, 6, 10)\n',
    '// Salah: dikalikan, bukan dijumlahkan → 240.\nconst hitungJumlah = (...angka) => {\n  let total = 1\n  for (const a of angka) total *= a\n  return total\n}\nlet total = hitungJumlah(4, 6, 10)\n',
  ],
  adegan: {
    pesan:
      'Papan menampilkan jumlah yang kamu kumpulkan. Lebah datang sebanyak angka yang kamu kirim.',
    bawaan: 1,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'lebah', jumlah: 3, baris: 1 },
      { jenis: 'rumput', jumlah: 2, baris: 2 },
      { jenis: 'manusia', jumlah: 1, baris: 2 },
    ],
    variabelAngka: 'total',
    gerak: 'muncul',
  },
})

level.push({
  nomor: 8,
  judul: 'Rest parameter: menghitung banyaknya',
  instruksi:
    'Buat `hitungArgumen` dengan rest parameter `...nilai` yang mengembalikan BERAPA BANYAK argumen yang diterima (bukan jumlah nilainya). Panggil dengan 5, 8, 2, dan 1, lalu simpan ke `banyak`.',
  penjelasan: {
    konsep:
      'Karena rest parameter berupa array, panjangnya bisa dibaca dengan `.length`. Ini berguna saat yang ingin diketahui bukan jumlah nilainya, melainkan berapa banyak argumen yang dikirim.',
    fungsi:
      'Menghitung jumlah argumen dipakai untuk memeriksa apakah pemanggil mengirim data yang cukup, atau untuk mencatat berapa kali sesuatu terjadi.',
    caraPakai:
      'Di dalam fungsi, tulis `namaParameter.length`. Untuk `...nilai`, panjangnya adalah banyak argumen yang dikirim pemanggil.',
    contoh: {
      keterangan: 'Menghitung berapa nama yang dikirim:',
      kode: 'const hitungNama = (...nama) => nama.length\nlet banyak = hitungNama("Ani", "Budi")\nconsole.log(banyak)',
      hasil: '2',
    },
    jebakan: [
      'Menjumlahkan isinya, padahal yang diminta BANYAKNYA argumen.',
      'Memakai `.length` pada angka, padahal yang punya `.length` adalah array-nya.',
      'Lupa tiga titik sehingga hanya argumen pertama yang terhitung.',
    ],
  },
  kodeAwal: `// Yang diminta: BERAPA BANYAK argumen, bukan jumlah nilainya.
// kodeAwal sudah menyiapkan: dipanggil dengan 5, 8, 2, dan 1.
const hitungArgumen = (...nilai) => 
let banyak = hitungArgumen(5, 8, 2, 1)

`,
  solusiAcuan: `const hitungArgumen = (...nilai) => nilai.length
let banyak = hitungArgumen(5, 8, 2, 1)
`,
  pemeriksa: { tipe: 'nilai', nama: 'banyak', harapan: 4 },
  skor: skor(3, 1, 3, 2),
  xp: 15,
  petunjuk: [
    'Rest parameter menghasilkan ARRAY, dan array punya `.length`.',
    'Tulis `nilai.length` sebagai hasil fungsinya.',
    'Ada 4 argumen, jadi hasilnya 4 — bukan 16 (jumlah nilainya).',
  ],
  salahUmum: [
    '// Salah: menjumlahkan nilainya, bukan menghitung banyaknya → 16.\nconst hitungArgumen = (...nilai) => {\n  let total = 0\n  for (const n of nilai) total += n\n  return total\n}\nlet banyak = hitungArgumen(5, 8, 2, 1)\n',
    '// Salah: tanpa tiga titik, hanya 5 yang masuk → length pada angka undefined.\nconst hitungArgumen = (nilai) => nilai.length\nlet banyak = hitungArgumen(5, 8, 2, 1)\n',
    '// Salah: dikurangi satu, padahal semua argumen dihitung → 3.\nconst hitungArgumen = (...nilai) => nilai.length - 1\nlet banyak = hitungArgumen(5, 8, 2, 1)\n',
  ],
  adegan: {
    pesan:
      'Papan menampilkan berapa argumen yang kamu kirim. Burung datang sebanyak itu.',
    bawaan: 1,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'burung', jumlah: 2, baris: 1 },
      { jenis: 'rumput', jumlah: 2, baris: 2 },
      { jenis: 'kucing', jumlah: 1, baris: 2 },
    ],
    variabelAngka: 'banyak',
    gerak: 'muncul',
  },
})

level.push({
  nomor: 9,
  judul: 'Rest parameter setelah parameter biasa',
  instruksi:
    'Buat `ulangi` dengan parameter pertama `kali` (angka) dan rest parameter `...kata`. Fungsi mengembalikan `kata` yang diulang sebanyak `kali` kali. Panggil dengan 3 dan "ha", simpan ke `hasil`.',
  penjelasan: {
    konsep:
      'Rest parameter boleh digabung dengan parameter biasa, asalkan rest parameter berada di posisi TERAKHIR. Parameter sebelumnya menerima argumen satu per satu, sisanya masuk ke rest.',
    fungsi:
      'Pola ini dipakai saat fungsi butuh satu keterangan tambahan di depan, lalu sejumlah data yang jumlahnya bebas. Contohnya "berapa kali" diikuti kata-kata yang ingin diulang.',
    caraPakai:
      'Tulis parameter biasa lebih dulu, lalu rest di akhir: `(kali, ...kata)`. Di dalam fungsi, `kata` adalah array berisi argumen kedua dan seterusnya.',
    contoh: {
      keterangan: 'Menggabungkan beberapa kata dengan pemisah tertentu:',
      kode: 'const gabung = (pemisah, ...kata) => kata.join(pemisah)\nlet hasil = gabung("-", "a", "b", "c")\nconsole.log(hasil)',
      hasil: 'a-b-c',
    },
    jebakan: [
      'Menaruh rest parameter di depan, sehingga parameter biasa tidak kebagian.',
      'Memakai `kata` sebagai teks padahal isinya array.',
      'Lupa bahwa `kali` sudah menghabiskan argumen pertama.',
    ],
  },
  kodeAwal: `// Parameter biasa dulu, rest parameter TERAKHIR.
// kodeAwal sudah menyiapkan: dipanggil dengan 3 dan "ha".
const ulangi = (kali, ...kata) => {
  const teks = kata.join("")
  return 
}
let hasil = ulangi(3, "ha")

`,
  solusiAcuan: `const ulangi = (kali, ...kata) => {
  const teks = kata.join("")
  return teks.repeat(kali)
}
let hasil = ulangi(3, "ha")
`,
  pemeriksa: { tipe: 'nilai', nama: 'hasil', harapan: 'hahaha' },
  skor: skor(3, 2, 3, 2),
  xp: 15,
  petunjuk: [
    '`kata` adalah array; `kata.join("")` menggabungkan isinya menjadi satu teks.',
    'Teks hasil gabungan diulang dengan `.repeat(kali)`.',
    'Hasil yang benar: hahaha',
  ],
  salahUmum: [
    '// Salah: tidak diulang, jadi hanya "ha".\nconst ulangi = (kali, ...kata) => {\n  const teks = kata.join("")\n  return teks\n}\nlet hasil = ulangi(3, "ha")\n',
    '// Salah: diulang dua kali lebih banyak → hahahahaha.\nconst ulangi = (kali, ...kata) => {\n  const teks = kata.join("")\n  return teks.repeat(kali + 2)\n}\nlet hasil = ulangi(3, "ha")\n',
    '// Salah: pemisah dipakai, lalu teks tidak diulang → "h,a".\nconst ulangi = (kali, ...kata) => {\n  const teks = kata.join(",")\n  return teks\n}\nlet hasil = ulangi(3, "ha")\n',
  ],
  adegan: {
    pesan:
      'Teks yang kamu ulang digantung di papan. Panjangnya menentukan berapa yang datang.',
    bawaan: 1,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'bunga', jumlah: 2, baris: 1 },
      { jenis: 'burung', jumlah: 1, baris: 1 },
      { jenis: 'rumput', jumlah: 2, baris: 2 },
      { jenis: 'manusia', jumlah: 1, baris: 2 },
    ],
    variabelUtama: 'hasil',
    variabelTeks: 'hasil',
    gerak: 'muncul',
  },
})

// ---------------------------------------------------------------------------
// TAHAP 4 — SCOPE BLOK: LET TIDAK BOCOR (10–12)
// ---------------------------------------------------------------------------

level.push({
  nomor: 10,
  judul: 'Variabel di dalam blok tidak bocor',
  instruksi:
    'Sudah disiapkan `let skor = 10`. Di dalam blok `if (true) { ... }`, buat variabel BARU bernama `skor` berisi 99. Setelah blok selesai, simpan nilai `skor` dari LUAR blok ke `hasil`.',
  penjelasan: {
    konsep:
      'Variabel yang ditulis dengan `let` atau `const` hanya hidup di dalam blok `{ }` tempat ia ditulis. Di luar blok itu, nama yang sama menunjuk variabel lain — atau tidak ada sama sekali. Ini disebut jangkauan blok.',
    fungsi:
      'Jangkauan blok mencegah satu bagian kode diam-diam mengubah variabel milik bagian lain. Tanpa aturan ini, variabel sementara di dalam `if` bisa merusak nilai yang dipakai setelahnya.',
    caraPakai:
      'Amati kurung kurawal: setiap pasangan `{ }` membuat ruang baru. `let skor` di dalam `{ }` adalah variabel berbeda dari `let skor` di luarnya. Yang dipakai setelah blok adalah yang di luar.',
    contoh: {
      keterangan: 'Variabel di dalam blok terpisah dari luar:',
      kode: 'let nilai = 5\nif (true) {\n  let nilai = 50\n  console.log("dalam:", nilai)\n}\nconsole.log("luar:", nilai)',
      hasil: 'dalam: 50\nluar: 5',
    },
    jebakan: [
      'Mengira menulis `let skor` di dalam blok mengubah `skor` di luar.',
      'Menghapus kata `let` di dalam blok — itu justru mengubah yang di luar.',
      'Membaca `skor` dari dalam blok lalu menyimpulkan hasilnya sama.',
    ],
  },
  kodeAwal: `// kodeAwal sudah menyiapkan: let skor = 10
let skor = 10
if (true) {
  // Buat variabel BARU bernama skor di dalam blok ini.
  
}
// Yang dibaca di sini adalah skor dari LUAR blok.
let hasil = 

`,
  solusiAcuan: `let skor = 10
if (true) {
  let skor = 99
}
let hasil = skor
`,
  pemeriksa: { tipe: 'nilai', nama: 'hasil', harapan: 10 },
  skor: skor(3, 2, 3, 2),
  xp: 20,
  petunjuk: [
    'Di dalam blok, tulis `let skor = 99` — kata `let` WAJIB ada.',
    'Setelah blok, `skor` masih bernilai 10 karena yang di dalam blok berbeda.',
    'Isi `hasil` dengan `skor` dari luar blok: hasilnya 10.',
  ],
  salahUmum: [
    '// Salah: tanpa let di dalam blok, jadi skor LUAR ikut berubah → 99.\nlet skor = 10\nif (true) {\n  skor = 99\n}\nlet hasil = skor\n',
    '// Salah: membaca skor dari DALAM blok → 99.\nlet skor = 10\nlet hasil = 0\nif (true) {\n  let skor = 99\n  hasil = skor\n}\n',
    '// Salah: yang diambil nilai dari dalam blok, bukan luar → 99.\nlet skor = 10\nlet dalam = 0\nif (true) {\n  let skor = 99\n  dalam = skor\n}\nlet hasil = dalam\n',
  ],
  adegan: {
    pesan:
      'Dua ruangan di papan: dalam blok dan luar blok. Papan menunjukkan skor luar yang bertahan.',
    bawaan: 1,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'kucing', jumlah: 1, baris: 1 },
      { jenis: 'rumput', jumlah: 2, baris: 2 },
      { jenis: 'manusia', jumlah: 1, baris: 2 },
    ],
    variabelAngka: 'hasil',
    gerak: 'diam',
  },
})

level.push({
  nomor: 11,
  judul: 'Membandingkan nilai dalam dan luar blok',
  instruksi:
    'Sudah disiapkan `let skor = 10`. Di dalam blok `if (true) { ... }` buat variabel baru `skor` berisi 99, lalu simpan nilainya ke `dalam`. Setelah blok, simpan `skor` luar ke `luar`.',
  penjelasan: {
    konsep:
      'Karena variabel dalam blok dan luar blok adalah dua variabel berbeda, keduanya bisa bernilai berbeda pada saat yang sama. Ini bukan bug — ini justru yang membuat jangkauan blok aman.',
    fungsi:
      'Memahami dua nilai ini penting untuk membaca kode orang lain. Saat melihat `let` di dalam `{ }`, kamu tahu variabel itu berhenti hidup di `}` dan tidak mengubah apa pun di luar.',
    caraPakai:
      'Simpan nilai dari dalam blok selagi masih di dalam blok (mis. ke variabel lain di luar). Setelah `}`, nilai variabel luar bisa disimpan seperti biasa.',
    contoh: {
      keterangan: 'Menangkap kedua nilai untuk dibandingkan:',
      kode: 'let umur = 20\nlet dalam = 0\nif (true) {\n  let umur = 40\n  dalam = umur\n}\nlet luar = umur\nconsole.log(dalam, luar)',
      hasil: '40 20',
    },
    jebakan: [
      'Menyimpan `dalam` setelah blok, sehingga tidak bisa dijangkau.',
      'Lupa `let` di dalam blok sehingga yang berubah variabel luar.',
      'Menukar isi `dalam` dan `luar`.',
    ],
  },
  kodeAwal: `// Simpan nilai DARI DALAM blok selagi masih di dalamnya.
// kodeAwal sudah menyiapkan: let skor = 10
let skor = 10
let dalam = 0
if (true) {
  let skor = 99
  
}
let luar = 

`,
  solusiAcuan: `let skor = 10
let dalam = 0
if (true) {
  let skor = 99
  dalam = skor
}
let luar = skor
`,
  pemeriksa: {
    tipe: 'banyak',
    semua: [
      { tipe: 'nilai', nama: 'dalam', harapan: 99 },
      { tipe: 'nilai', nama: 'luar', harapan: 10 },
    ],
  },
  skor: skor(3, 2, 3, 3),
  xp: 20,
  petunjuk: [
    'Di dalam blok, setelah `let skor = 99`, tulis `dalam = skor`.',
    'Setelah blok, isi `luar` dengan `skor` (yang di luar blok).',
    'Hasilnya: dalam = 99 dan luar = 10.',
  ],
  salahUmum: [
    '// Salah: dalam tidak pernah diisi, jadi tetap 0.\nlet skor = 10\nlet dalam = 0\nif (true) {\n  let skor = 99\n}\nlet luar = skor\n',
    '// Salah: tanpa let di dalam blok, jadi keduanya 99.\nlet skor = 10\nlet dalam = 0\nif (true) {\n  skor = 99\n  dalam = skor\n}\nlet luar = skor\n',
    '// Salah: isi dalam dan luar tertukar.\nlet skor = 10\nlet dalam = 0\nif (true) {\n  let skor = 99\n  dalam = 10\n}\nlet luar = skor\n',
  ],
  adegan: {
    pesan:
      'Dua angka di papan: yang di dalam blok dan yang di luar. Kucing menjaga keduanya.',
    bawaan: 1,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'kucing', jumlah: 1, baris: 1 },
      { jenis: 'rumput', jumlah: 2, baris: 2 },
      { jenis: 'manusia', jumlah: 1, baris: 2 },
    ],
    variabelAngka: 'dalam',
    gerak: 'diam',
  },
})

level.push({
  nomor: 12,
  judul: 'Blok di dalam perulangan',
  instruksi:
    'Sudah disiapkan `let terakhir = 0`. Pakai `for` dengan `i` dari 1 sampai 3. Di dalam perulangan, simpan `i` ke `terakhir`. Setelah perulangan, simpan `terakhir` ke `hasil`.',
  penjelasan: {
    konsep:
      'Setiap kali perulangan berjalan, bloknya membuat ruang baru. Variabel `i` hanya hidup di dalam blok itu. Tetapi variabel yang ditulis di LUAR perulangan tetap satu dan sama sepanjang putaran.',
    fungsi:
      'Inilah cara mengumpulkan hasil dari dalam perulangan: siapkan penampung di luar, lalu isi dari dalam. Tanpa penampung di luar, nilai dari putaran terakhir akan hilang bersama bloknya.',
    caraPakai:
      'Tulis penampung sebelum `for`. Di dalam blok, isi penampung itu. Setelah `}`, penampung masih bisa dibaca dan berisi nilai putaran terakhir.',
    contoh: {
      keterangan: 'Menyimpan nilai putaran terakhir:',
      kode: 'let akhir = 0\nfor (let i = 1; i <= 4; i += 1) {\n  akhir = i * 10\n}\nconsole.log(akhir)',
      hasil: '40',
    },
    jebakan: [
      'Mendeklarasikan penampung di dalam perulangan, sehingga hilang tiap putaran.',
      'Menyimpan `i` sebelum perulangan berjalan.',
      'Memakai `i < 3` sehingga putaran terakhir hanya sampai 2.',
    ],
  },
  kodeAwal: `// Penampung disiapkan DI LUAR perulangan.
// kodeAwal sudah menyiapkan: let terakhir = 0
let terakhir = 0
for (let i = 1; i <= 3; i += 1) {
  
}
let hasil = 

`,
  solusiAcuan: `let terakhir = 0
for (let i = 1; i <= 3; i += 1) {
  terakhir = i
}
let hasil = terakhir
`,
  pemeriksa: { tipe: 'nilai', nama: 'hasil', harapan: 3 },
  skor: skor(3, 2, 3, 3),
  xp: 20,
  petunjuk: [
    'Di dalam blok perulangan, tulis `terakhir = i`.',
    'Setelah perulangan, isi `hasil` dengan `terakhir`.',
    'Putaran terakhir bernilai 3, jadi hasilnya 3.',
  ],
  salahUmum: [
    '// Salah: penampung dibuat ulang di dalam blok, jadi luar tetap 0.\nlet terakhir = 0\nfor (let i = 1; i <= 3; i += 1) {\n  let terakhir = i\n}\nlet hasil = terakhir\n',
    '// Salah: batasnya i < 3, jadi putaran terakhir 2.\nlet terakhir = 0\nfor (let i = 1; i < 3; i += 1) {\n  terakhir = i\n}\nlet hasil = terakhir\n',
    '// Salah: yang disimpan 0, bukan i.\nlet terakhir = 0\nfor (let i = 1; i <= 3; i += 1) {\n  terakhir = 0\n}\nlet hasil = terakhir\n',
  ],
  adegan: {
    pesan:
      'Papan menghitung putaran terakhir. Rumput tumbuh di sepanjang jalan.',
    bawaan: 1,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'rumput', jumlah: 3, baris: 1 },
      { jenis: 'manusia', jumlah: 1, baris: 2 },
    ],
    variabelAngka: 'hasil',
    gerak: 'tumbuh',
  },
})

// ---------------------------------------------------------------------------
// TAHAP 5 — FUNGSI MENGEMBALIKAN OBJECT & MEMAKAI OBJECT (13–15)
// ---------------------------------------------------------------------------

level.push({
  nomor: 13,
  judul: 'Fungsi yang mengembalikan object',
  instruksi:
    'Buat `buatHewan` dengan arrow function yang menerima `nama` dan `umur`, lalu mengembalikan OBJECT `{ nama: nama, umur: umur }`. Panggil dengan "Moli" dan 3, simpan ke `hewan`. Lalu simpan nama hewan itu ke `namaHewan`.',
  penjelasan: {
    konsep:
      'Fungsi bisa mengembalikan object, bukan hanya angka atau teks. Karena object ditulis dengan kurung kurawal, ada satu aturan khusus: kurung kurawal itu harus dibungkus kurung biasa supaya tidak dianggap badan fungsi.',
    fungsi:
      'Fungsi yang mengembalikan object adalah cara membuat banyak data sejenis dengan bentuk yang sama. Satu panggilan menghasilkan satu data lengkap yang siap dipakai.',
    caraPakai:
      'Tulis `=> ({ ... })` — perhatikan kurung biasa di luar kurung kurawal. Tanpa kurung biasa, JavaScript mengira `{ }` adalah badan fungsi dan tidak mengembalikan apa pun. Properti hasilnya dibaca dengan titik: `.nama`.',
    contoh: {
      keterangan: 'Fungsi yang mengembalikan object buku:',
      kode: 'const buatBuku = (judul, halaman) => ({ judul: judul, halaman: halaman })\nlet buku = buatBuku("Bumi", 440)\nconsole.log(buku.halaman)',
      hasil: '440',
    },
    jebakan: [
      'Menulis `=> { nama: nama }` tanpa kurung biasa, sehingga hasilnya undefined.',
      'Lupa menuliskan pasangan nama dan nilai, mis. hanya `{ "Moli", 3 }`.',
      'Menukar isi properti nama dan umur.',
      'Lupa membaca `.nama`, sehingga nama hewanya tidak pernah tersimpan.',
    ],
  },
  kodeAwal: `// Kurung biasa (...) di luar kurung kurawal WAJIB ada.
// kodeAwal sudah menyiapkan: dipanggil dengan "Moli" dan 3.
// Nama hewannya diambil dengan titik: hewan.nama
const buatHewan = (nama, umur) => 
let hewan = buatHewan("Moli", 3)
let namaHewan = 

`,
  solusiAcuan: `const buatHewan = (nama, umur) => ({ nama: nama, umur: umur })
let hewan = buatHewan("Moli", 3)
let namaHewan = hewan.nama
`,
  pemeriksa: {
    tipe: 'banyak',
    semua: [
      { tipe: 'nilai', nama: 'hewan', harapan: { nama: 'Moli', umur: 3 } } as never,
      { tipe: 'nilai', nama: 'namaHewan', harapan: 'Moli' },
    ],
  },
  skor: skor(4, 2, 4, 3),
  xp: 20,
  petunjuk: [
    'Tulis `({ nama: nama, umur: umur })` — kurung biasa di luar kurung kurawal.',
    'Tanpa kurung biasa, `{ }` dianggap badan fungsi dan hasilnya undefined.',
    'Hasilnya object dengan nama "Moli" dan umur 3. Ambil namanya: `let namaHewan = hewan.nama` → "Moli".',
  ],
  salahUmum: [
    '// Salah: tanpa kurung biasa, jadi hasilnya undefined.\nconst buatHewan = (nama, umur) => { nama: nama, umur: umur }\nlet hewan = buatHewan("Moli", 3)\nlet namaHewan = hewan.nama\n',
    '// Salah: isi propertinya tertukar → nama berisi umur.\nconst buatHewan = (nama, umur) => ({ nama: umur, umur: nama })\nlet hewan = buatHewan("Moli", 3)\nlet namaHewan = hewan.nama\n',
    '// Salah: membaca umur, bukan nama → 3.\nconst buatHewan = (nama, umur) => ({ nama: nama, umur: umur })\nlet hewan = buatHewan("Moli", 3)\nlet namaHewan = hewan.umur\n',
  ],
  adegan: {
    pesan:
      'Satu makhluk dengan kartu namanya. Object yang kamu buat menentukan kartunya.',
    bawaan: 1,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'kucing', jumlah: 1, baris: 1, tag: 'namaHewan' },
      { jenis: 'rumput', jumlah: 2, baris: 2 },
      { jenis: 'manusia', jumlah: 1, baris: 2 },
    ],
    variabelUtama: 'hewan',
    gerak: 'muncul',
  },
})

level.push({
  nomor: 14,
  judul: 'Menerima object lalu membaca propertinya',
  instruksi:
    'Sudah disiapkan `let hewan = { nama: "Moli", umur: 3, jenis: "kucing" }`. Buat `ambilNama` dengan arrow function yang menerima object `h` dan mengembalikan `h.nama`. Simpan hasilnya ke `nama`.',
  penjelasan: {
    konsep:
      'Parameter fungsi boleh berupa object. Di dalam fungsi, propertinya dibaca seperti biasa dengan titik. Ini membuat fungsi bisa menerima data yang lengkap, bukan satu nilai demi satu.',
    fungsi:
      'Fungsi seperti ini dipakai di mana-mana saat mengolah data: satu object dikirim, satu keterangan diambil. Bentuk inilah yang nanti dipakai `map` untuk mengambil satu properti dari banyak object sekaligus.',
    caraPakai:
      'Tulis parameter yang menerima object, lalu baca propertinya: `(h) => h.nama`. Nama parameter tidak perlu sama dengan nama variabel aslinya.',
    contoh: {
      keterangan: 'Mengambil properti dari object buku:',
      kode: 'const ambilJudul = (b) => b.judul\nlet buku = { judul: "Bumi", halaman: 440 }\nlet judul = ambilJudul(buku)\nconsole.log(judul)',
      hasil: 'Bumi',
    },
    jebakan: [
      'Menulis `h[nama]` tanpa tanda kutip — dianggap variabel, bukan nama properti.',
      'Menulis `h.nama()` — memanggil teks sebagai fungsi.',
      'Mengembalikan seluruh object padahal yang diminta teks namanya.',
    ],
  },
  kodeAwal: `// Parameter boleh berupa object. Baca propertinya dengan titik.
// kodeAwal sudah menyiapkan: let hewan = { nama: "Moli", umur: 3, jenis: "kucing" }
let hewan = { nama: "Moli", umur: 3, jenis: "kucing" }
const ambilNama = (h) => 
let nama = ambilNama(hewan)

`,
  solusiAcuan: `let hewan = { nama: "Moli", umur: 3, jenis: "kucing" }
const ambilNama = (h) => h.nama
let nama = ambilNama(hewan)
`,
  pemeriksa: { tipe: 'nilai', nama: 'nama', harapan: 'Moli' },
  skor: skor(4, 2, 4, 3),
  xp: 20,
  petunjuk: [
    'Hasil fungsinya adalah `h.nama` — pakai titik, bukan kurung siku.',
    'Tanpa tanda kutip pada nama properti: `h["nama"]` juga benar, tetapi `h[nama]` salah.',
    'Hasil yang benar: Moli',
  ],
  salahUmum: [
    '// Salah: memakai h[nama] tanpa kutip, jadi mencari variabel bernama nama → galat.\nlet hewan = { nama: "Moli", umur: 3, jenis: "kucing" }\nconst ambilNama = (h) => h[nama]\nlet nama = ambilNama(hewan)\n',
    '// Salah: properti yang diambil umur, bukan nama → 3.\nlet hewan = { nama: "Moli", umur: 3, jenis: "kucing" }\nconst ambilNama = (h) => h.umur\nlet nama = ambilNama(hewan)\n',
    '// Salah: mengembalikan object-nya, bukan teks namanya.\nlet hewan = { nama: "Moli", umur: 3, jenis: "kucing" }\nconst ambilNama = (h) => h\nlet nama = ambilNama(hewan)\n',
  ],
  adegan: {
    pesan:
      'Kucing di adegan memakai nama yang kamu ambil dari objectnya.',
    bawaan: 1,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'kucing', jumlah: 1, baris: 1 },
      { jenis: 'rumput', jumlah: 2, baris: 2 },
      { jenis: 'manusia', jumlah: 1, baris: 2 },
    ],
    variabelUtama: 'nama',
    variabelTeks: 'nama',
    gerak: 'muncul',
  },
})

level.push({
  nomor: 15,
  judul: 'Memanggil fungsi di dalam fungsi',
  instruksi:
    'Sudah disiapkan `kaliDua`. Buat `kaliEmpat` yang memanggil `kaliDua` DUA KALI berturut-turut: hasil pertama dikirim lagi ke `kaliDua`. Panggil dengan 3, simpan ke `hasil`.',
  penjelasan: {
    konsep:
      'Fungsi bisa memanggil fungsi lain, termasuk memakai hasilnya sebagai argumen. Ini disebut menggabungkan fungsi, dan hasilnya berlapis: fungsi dalam selesai dulu, lalu hasilnya dikirim ke fungsi luar.',
    fungsi:
      'Menggabungkan fungsi kecil membuat kode lebih mudah diperiksa. Daripada menulis satu fungsi raksasa, tiap langkah punya fungsinya sendiri yang bisa diuji terpisah.',
    caraPakai:
      'Panggil fungsi dalam sebagai argumen fungsi luar: `kaliDua(kaliDua(x))`. Yang di dalam kurung dikerjakan lebih dulu.',
    contoh: {
      keterangan: 'Menambah satu lalu mengalikan dua, berlapis:',
      kode: 'const tambahSatu = (n) => n + 1\nconst urutan = (n) => tambahSatu(tambahSatu(n))\nlet hasil = urutan(5)\nconsole.log(hasil)',
      hasil: '7',
    },
    jebakan: [
      'Memanggil `kaliDua` sekali saja, sehingga hasilnya 6 bukan 12.',
      'Menulis `kaliDua * 2`, padahal yang dikali adalah hasil fungsinya.',
      'Mengirim hasil ke fungsi lain tanpa memanggilnya.',
    ],
  },
  kodeAwal: `// Fungsi dalam kurung dikerjakan LEBIH DULU.
// kodeAwal sudah menyiapkan: const kaliDua = (n) => n * 2
const kaliDua = (n) => n * 2
const kaliEmpat = (n) => 
let hasil = kaliEmpat(3)

`,
  solusiAcuan: `const kaliDua = (n) => n * 2
const kaliEmpat = (n) => kaliDua(kaliDua(n))
let hasil = kaliEmpat(3)
`,
  pemeriksa: { tipe: 'nilai', nama: 'hasil', harapan: 12 },
  skor: skor(4, 2, 4, 3),
  xp: 20,
  petunjuk: [
    'Tulis `kaliDua(kaliDua(n))` — dua panggilan berlapis.',
    'Panggilan paling dalam dikerjakan lebih dulu: 3 × 2 = 6, lalu 6 × 2 = 12.',
    'Hasil yang benar adalah 12.',
  ],
  salahUmum: [
    '// Salah: hanya sekali dipanggil → 6.\nconst kaliDua = (n) => n * 2\nconst kaliEmpat = (n) => kaliDua(n)\nlet hasil = kaliEmpat(3)\n',
    '// Salah: ditambah dua, bukan dikali empat → 5.\nconst kaliDua = (n) => n * 2\nconst kaliEmpat = (n) => n + 2\nlet hasil = kaliEmpat(3)\n',
    '// Salah: dikali delapan karena tiga lapis → 24.\nconst kaliDua = (n) => n * 2\nconst kaliEmpat = (n) => kaliDua(kaliDua(kaliDua(n)))\nlet hasil = kaliEmpat(3)\n',
  ],
  adegan: {
    pesan:
      'Papan menampilkan hasil berlapis. Burung membawa hasil dari fungsi dalam ke fungsi luar.',
    bawaan: 1,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'burung', jumlah: 2, baris: 1 },
      { jenis: 'rumput', jumlah: 2, baris: 2 },
      { jenis: 'manusia', jumlah: 1, baris: 2 },
    ],
    variabelAngka: 'hasil',
    gerak: 'bergerak',
  },
})

// ---------------------------------------------------------------------------
// TAHAP 6 — ARROW SEBAGAI ARGUMEN (16–18)
// ---------------------------------------------------------------------------

level.push({
  nomor: 16,
  judul: 'Arrow function sebagai argumen',
  instruksi:
    'Sudah disiapkan `let angka = [2, 5, 8]`. Pakai `angka.map` dengan arrow function yang mengalikan tiap isi dengan 10. Simpan hasilnya ke `kali`.',
  penjelasan: {
    konsep:
      'Arrow function paling sering dipakai sebagai ARGUMEN. `map` menerima satu fungsi, lalu memanggil fungsi itu untuk setiap isi array. Hasil tiap panggilan dikumpulkan menjadi array baru.',
    fungsi:
      'Pola ini menggantikan perulangan panjang untuk mengubah isi array. Satu baris `map` menggantikan siapkan array kosong, ulangi, tambahkan, dan kembalikan.',
    caraPakai:
      'Tulis `angka.map((n) => ...)`. Parameter `n` adalah isi array satu per satu. Apa pun yang dikembalikan arrow function menjadi isi array hasil.',
    contoh: {
      keterangan: 'Menambahkan satu ke setiap isi:',
      kode: 'let nilai = [3, 6, 9]\nlet naik = nilai.map((n) => n + 1)\nconsole.log(naik.join(","))',
      hasil: '4,7,10',
    },
    jebakan: [
      'Menulis `map` tanpa fungsi, sehingga isinya tidak berubah.',
      'Memakai kurung kurawal tanpa `return` di dalam `map`.',
      'Mengira `map` mengubah array aslinya — ia membuat array BARU.',
    ],
  },
  kodeAwal: `// map menerima FUNGSI. Isi array dikirim satu per satu ke parameter n.
// kodeAwal sudah menyiapkan: let angka = [2, 5, 8]
let angka = [2, 5, 8]
let kali = 

`,
  solusiAcuan: `let angka = [2, 5, 8]
let kali = angka.map((n) => n * 10)
`,
  pemeriksa: { tipe: 'nilai', nama: 'kali', harapan: [20, 50, 80] } as never,
  skor: skor(4, 2, 4, 3),
  xp: 20,
  petunjuk: [
    'Tulis `angka.map((n) => n * 10)`.',
    '`n` adalah isi array satu per satu: 2, lalu 5, lalu 8.',
    'Hasilnya array baru: [20, 50, 80].',
  ],
  salahUmum: [
    '// Salah: ditambah sepuluh, bukan dikali → [12, 15, 18].\nlet angka = [2, 5, 8]\nlet kali = angka.map((n) => n + 10)\n',
    '// Salah: kurung kurawal tanpa return, jadi isinya undefined semua.\nlet angka = [2, 5, 8]\nlet kali = angka.map((n) => { n * 10 })\n',
    '// Salah: tidak diubah sama sekali, jadi isinya tetap asli.\nlet angka = [2, 5, 8]\nlet kali = angka.map((n) => n)\n',
  ],
  adegan: {
    pesan:
      'Burung mengangkut hasil map ke papan. Setiap isi array punya wakilnya.',
    bawaan: 1,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'burung', jumlah: 'kali', baris: 1 },
      { jenis: 'rumput', jumlah: 2, baris: 2 },
      { jenis: 'manusia', jumlah: 1, baris: 2 },
    ],
    variabelUtama: 'kali',
    gerak: 'bergerak',
  },
})

level.push({
  nomor: 17,
  judul: 'Arrow function yang menyaring',
  instruksi:
    'Sudah disiapkan `let angka = [4, 11, 7, 20, 15]`. Pakai `angka.filter` dengan arrow function yang menyimpan angka LEBIH BESAR DARI 10. Simpan hasilnya ke `besar`.',
  penjelasan: {
    konsep:
      '`filter` menerima fungsi yang mengembalikan true atau false. Isi yang menghasilkan true ikut ke array baru, yang menghasilkan false dibuang. Panjang hasilnya boleh lebih pendek dari aslinya.',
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
  skor: skor(4, 2, 4, 4),
  xp: 20,
  petunjuk: [
    'Tulis `angka.filter((n) => n > 10)`.',
    'Pakai `>` bukan `>=`, karena 10 tidak termasuk.',
    'Hasilnya [11, 20, 15] — perhatikan urutannya tetap seperti aslinya.',
  ],
  salahUmum: [
    '// Salah: batasnya 15, sehingga 11 dan 15 ikut tersaring → [20].\nlet angka = [4, 11, 7, 20, 15]\nlet besar = angka.filter((n) => n > 15)\n',
    '// Salah: memakai map, bukan filter, jadi semua isi ikut → panjangnya 5.\nlet angka = [4, 11, 7, 20, 15]\nlet besar = angka.map((n) => n > 10)\n',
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
  nomor: 18,
  judul: 'Rantai dua langkah: map lalu filter',
  instruksi:
    'Sudah disiapkan `let angka = [1, 2, 3, 4, 5]`. Pertama kalikan tiap isi dengan 2 memakai `map`, lalu saring yang lebih besar dari 4 memakai `filter`. Simpan hasil akhirnya ke `hasil`.',
  penjelasan: {
    konsep:
      'Method array bisa dirangkai: hasil `map` langsung dipanggil `.filter`. Karena `map` mengembalikan array baru, array itu bisa diteruskan ke langkah berikutnya tanpa variabel perantara.',
    fungsi:
      'Rangkaian seperti ini menggambarkan alur data dengan jelas: ubah dulu, saring kemudian. Membaca dari kiri ke kanan sama dengan urutan pengerjaannya.',
    caraPakai:
      'Tulis `angka.map(...).filter(...)`. Langkah paling kiri dikerjakan lebih dulu. Kalau bingung, pecah jadi dua variabel sementara — hasilnya sama.',
    contoh: {
      keterangan: 'Menambah satu lalu menyaring yang genap:',
      kode: 'let nilai = [1, 2, 3, 4]\nlet hasil = nilai.map((n) => n + 1).filter((n) => n % 2 === 0)\nconsole.log(hasil.join(","))',
      hasil: '2,4',
    },
    jebakan: [
      'Menukar urutan: menyaring dulu baru mengalikan — hasilnya berbeda.',
      'Lupa menulis `.filter` setelah `map`.',
      'Memakai `>= 4` sehingga hasilnya lebih banyak dari yang diminta.',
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
  skor: skor(4, 2, 4, 4),
  xp: 20,
  petunjuk: [
    'Tulis `angka.map((n) => n * 2).filter((n) => n > 4)`.',
    'Setelah dikali dua, isinya [2, 4, 6, 8, 10].',
    'Yang lebih besar dari 4: [6, 8, 10].',
  ],
  salahUmum: [
    '// Salah: urutannya dibalik — saring dulu dengan >= 4 pada nilai ASLI, baru dikali dua → [8, 10].\nlet angka = [1, 2, 3, 4, 5]\nlet hasil = angka.filter((n) => n >= 4).map((n) => n * 2)\n',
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

// ---------------------------------------------------------------------------
// TAHAP 7 — MENGGABUNG: FUNGSI + SCOPE + OBJECT (19–21)
// ---------------------------------------------------------------------------

level.push({
  nomor: 19,
  judul: 'Fungsi yang menghitung total object',
  instruksi:
    'Sudah disiapkan `let barang = [{ harga: 2000 }, { harga: 8000 }, { harga: 5000 }]`. Buat `totalHarga` dengan arrow function yang menjumlahkan semua `harga` memakai perulangan. Simpan hasilnya ke `total`.',
  penjelasan: {
    konsep:
      'Fungsi bisa mengolah array berisi object. Yang dijumlahkan bukan object-nya, melainkan salah satu propertinya. Penampung disiapkan di dalam fungsi, lalu diisi selama perulangan berjalan.',
    fungsi:
      'Menghitung total belanjaan adalah contoh paling nyata: daftar barang masuk, satu angka keluar. Pola ini dipakai di keranjang belanja mana pun.',
    caraPakai:
      'Siapkan `let total = 0` di dalam fungsi, lalu `for (const b of barang) total += b.harga`, dan kembalikan `total`.',
    contoh: {
      keterangan: 'Menjumlahkan semua stok barang:',
      kode: 'const totalStok = (daftar) => {\n  let total = 0\n  for (const b of daftar) total += b.stok\n  return total\n}\nlet total = totalStok([{ stok: 3 }, { stok: 7 }])\nconsole.log(total)',
      hasil: '10',
    },
    jebakan: [
      'Menjumlahkan object-nya, bukan propertinya.',
      'Menaruh penampung di dalam perulangan sehingga selalu kembali ke 0.',
      'Lupa `return` di akhir fungsi.',
    ],
  },
  kodeAwal: `// Yang dijumlahkan adalah properti harga, bukan object-nya.
// kodeAwal sudah menyiapkan: let barang = [{ harga: 2000 }, { harga: 8000 }, { harga: 5000 }]
let barang = [{ harga: 2000 }, { harga: 8000 }, { harga: 5000 }]
const totalHarga = (daftar) => {
  let total = 0
  
  return total
}
let total = totalHarga(barang)

`,
  solusiAcuan: `let barang = [{ harga: 2000 }, { harga: 8000 }, { harga: 5000 }]
const totalHarga = (daftar) => {
  let total = 0
  for (const b of daftar) total += b.harga
  return total
}
let total = totalHarga(barang)
`,
  pemeriksa: { tipe: 'nilai', nama: 'total', harapan: 15000 },
  skor: skor(4, 2, 4, 4),
  xp: 20,
  petunjuk: [
    'Di dalam fungsi, ulangi `daftar` dan tambahkan `b.harga` ke `total`.',
    'Tulis `for (const b of daftar) total += b.harga`.',
    'Hasil yang benar: 15000.',
  ],
  salahUmum: [
    '// Salah: penampung dibuat ulang tiap putaran, jadi total = 5000.\nlet barang = [{ harga: 2000 }, { harga: 8000 }, { harga: 5000 }]\nconst totalHarga = (daftar) => {\n  let total = 0\n  for (const b of daftar) {\n    let total = 0\n    total += b.harga\n  }\n  return total\n}\nlet total = totalHarga(barang)\n',
    '// Salah: dihitung rata-rata, bukan total → 5000.\nlet barang = [{ harga: 2000 }, { harga: 8000 }, { harga: 5000 }]\nconst totalHarga = (daftar) => {\n  let total = 0\n  for (const b of daftar) total += b.harga\n  return total / daftar.length\n}\nlet total = totalHarga(barang)\n',
    '// Salah: yang diambil harga barang PERTAMA saja → 2000.\nlet barang = [{ harga: 2000 }, { harga: 8000 }, { harga: 5000 }]\nconst totalHarga = (daftar) => {\n  let total = 0\n  for (const b of daftar) total = b.harga\n  return total\n}\nlet total = totalHarga(barang)\n',
  ],
  adegan: {
    pesan:
      'Keranjang belanja dan papan totalnya. Manusia menghitung, kelinci mengangkut barang.',
    bawaan: 1,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'keranjang', jumlah: 1, baris: 1 },
      { jenis: 'kelinci', jumlah: 2, baris: 1 },
      { jenis: 'rumput', jumlah: 2, baris: 2 },
      { jenis: 'manusia', jumlah: 1, baris: 2 },
    ],
    variabelAngka: 'total',
    gerak: 'bergerak',
  },
})

level.push({
  nomor: 20,
  judul: 'Mengambil satu properti dari banyak object',
  instruksi:
    'Sudah disiapkan `let siswa = [{ nama: "Ani" }, { nama: "Budi" }, { nama: "Cici" }]`. Pakai `map` dengan arrow function untuk mengambil `nama` tiap siswa. Simpan hasilnya ke `daftarNama`.',
  penjelasan: {
    konsep:
      'Ini gabungan dua hal dari materi ini: arrow function sebagai argumen `map`, dan membaca properti object. Hasilnya array berisi teks, bukan array berisi object.',
    fungsi:
      'Mengambil satu kolom dari tabel data adalah pekerjaan yang sangat sering. Dari daftar siswa, ambil semua namanya; dari daftar barang, ambil semua harganya.',
    caraPakai:
      'Tulis `siswa.map((s) => s.nama)`. Parameter `s` adalah satu object siswa. Yang dikembalikan adalah propertinya, bukan object-nya.',
    contoh: {
      keterangan: 'Mengambil semua judul dari daftar buku:',
      kode: 'let buku = [{ judul: "Bumi" }, { judul: "Laskar" }]\nlet judul = buku.map((b) => b.judul)\nconsole.log(judul.join(", "))',
      hasil: 'Bumi, Laskar',
    },
    jebakan: [
      'Mengembalikan `s` saja, sehingga hasilnya masih array object.',
      'Menulis `s.nama` di luar arrow function.',
      'Memakai `filter` padahal semua nama ingin diambil.',
    ],
  },
  kodeAwal: `// Hasilnya array TEKS nama, bukan array object.
// kodeAwal sudah menyiapkan: let siswa = [{ nama: "Ani" }, { nama: "Budi" }, { nama: "Cici" }]
let siswa = [{ nama: "Ani" }, { nama: "Budi" }, { nama: "Cici" }]
let daftarNama = 

`,
  solusiAcuan: `let siswa = [{ nama: "Ani" }, { nama: "Budi" }, { nama: "Cici" }]
let daftarNama = siswa.map((s) => s.nama)
`,
  pemeriksa: { tipe: 'nilai', nama: 'daftarNama', harapan: ['Ani', 'Budi', 'Cici'] } as never,
  skor: skor(5, 2, 4, 4),
  xp: 20,
  petunjuk: [
    'Tulis `siswa.map((s) => s.nama)`.',
    '`s` adalah satu object siswa, jadi `s.nama` berisi teks namanya.',
    'Hasilnya: ["Ani", "Budi", "Cici"].',
  ],
  salahUmum: [
    '// Salah: mengembalikan object-nya, bukan namanya.\nlet siswa = [{ nama: "Ani" }, { nama: "Budi" }, { nama: "Cici" }]\nlet daftarNama = siswa.map((s) => s)\n',
    '// Salah: memakai filter, bukan map → isinya object yang lolos, bukan daftar nama.\nlet siswa = [{ nama: "Ani" }, { nama: "Budi" }, { nama: "Cici" }]\nlet daftarNama = siswa.filter((s) => s.nama)\n',
    '// Salah: hanya mengambil satu nama, bukan seluruh daftar → "Ani".\nlet siswa = [{ nama: "Ani" }, { nama: "Budi" }, { nama: "Cici" }]\nlet daftarNama = siswa.map((s) => s.nama)[0]\n',
  ],
  adegan: {
    pesan:
      'Daftar nama terbaca di papan. Tiap siswa punya wakilnya di adegan.',
    bawaan: 1,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'manusia', jumlah: 'daftarNama', baris: 1 },
      { jenis: 'rumput', jumlah: 2, baris: 2 },
    ],
    variabelUtama: 'daftarNama',
    gerak: 'muncul',
  },
})

level.push({
  nomor: 21,
  judul: 'Fungsi yang mengembalikan nilai tertinggi',
  instruksi:
    'Sudah disiapkan array `nilai`. Buat `tertinggi` dengan arrow function yang mengembalikan NILAI TERBESAR dari array yang diterimanya. Simpan hasilnya ke `puncak`.',
  penjelasan: {
    konsep:
      'Mencari nilai terbesar butuh satu penampung untuk "yang terbaik sejauh ini". Mulai dari isi pertama, lalu bandingkan dengan setiap isi berikutnya dan ganti bila ada yang lebih besar.',
    fungsi:
      'Pola "bandingkan dan ganti kalau lebih baik" dipakai untuk mencari nilai tertinggi, harga termurah, atau siswa dengan skor terbaik.',
    caraPakai:
      'Simpan isi pertama sebagai calon. Ulangi seluruh array; kalau ada yang lebih besar, jadikan calon baru. Kembalikan calon di akhir.',
    contoh: {
      keterangan: 'Mencari nilai terkecil:',
      kode: 'const terkecil = (daftar) => {\n  let calon = daftar[0]\n  for (const n of daftar) {\n    if (n < calon) calon = n\n  }\n  return calon\n}\nconsole.log(terkecil([9, 4, 7]))',
      hasil: '4',
    },
    jebakan: [
      'Memulai calon dari 0, sehingga nilai negatif tidak pernah terpilih.',
      'Memakai `<` padahal mencari yang terbesar.',
      'Mengembalikan array-nya, bukan satu nilainya.',
    ],
  },
  kodeAwal: `// Mulai dari isi pertama, lalu ganti kalau ada yang lebih besar.
// kodeAwal sudah menyiapkan: let nilai = [72, 95, 81, 95, 60]
let nilai = [72, 95, 81, 95, 60]
const tertinggi = (daftar) => {
  let calon = daftar[0]
  
  return calon
}
let puncak = tertinggi(nilai)

`,
  solusiAcuan: `let nilai = [72, 95, 81, 95, 60]
const tertinggi = (daftar) => {
  let calon = daftar[0]
  for (const n of daftar) {
    if (n > calon) calon = n
  }
  return calon
}
let puncak = tertinggi(nilai)
`,
  pemeriksa: { tipe: 'nilai', nama: 'puncak', harapan: 95 },
  skor: skor(5, 2, 5, 4),
  xp: 25,
  petunjuk: [
    'Di dalam perulangan, tulis `if (n > calon) calon = n`.',
    'Pakai `>` karena mencari yang TERBESAR.',
    'Nilai tertinggi pada data ini adalah 95.',
  ],
  salahUmum: [
    '// Salah: memakai < sehingga yang tersimpan justru TERKECIL → 60.\nlet nilai = [72, 95, 81, 95, 60]\nconst tertinggi = (daftar) => {\n  let calon = daftar[0]\n  for (const n of daftar) {\n    if (n < calon) calon = n\n  }\n  return calon\n}\nlet puncak = tertinggi(nilai)\n',
    '// Salah: calon tidak pernah diganti, jadi isi pertama → 72.\nlet nilai = [72, 95, 81, 95, 60]\nconst tertinggi = (daftar) => {\n  let calon = daftar[0]\n  for (const n of daftar) {\n    if (n > calon) calon = daftar[0]\n  }\n  return calon\n}\nlet puncak = tertinggi(nilai)\n',
    '// Salah: yang dihitung rata-rata → 80.6.\nlet nilai = [72, 95, 81, 95, 60]\nconst tertinggi = (daftar) => {\n  let calon = 0\n  for (const n of daftar) calon += n\n  return calon / daftar.length\n}\nlet puncak = tertinggi(nilai)\n',
  ],
  adegan: {
    pesan:
      'Papan menampilkan nilai tertinggi. Kura-kura membawa papan itu dengan pelan.',
    bawaan: 1,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'kuraKura', jumlah: 1, baris: 1 },
      { jenis: 'rumput', jumlah: 2, baris: 2 },
      { jenis: 'manusia', jumlah: 1, baris: 2 },
    ],
    variabelAngka: 'puncak',
    gerak: 'bergerak',
  },
})

// ---------------------------------------------------------------------------
// TAHAP 8 — UJIAN (22–25): tanpa petunjuk
// ---------------------------------------------------------------------------

level.push({
  nomor: 22,
  judul: 'Ujian: fungsi diskon dengan nilai bawaan',
  instruksi:
    'Buat `hitungBayar` dengan parameter `harga` dan `diskon` bernilai bawaan 0. Fungsi mengembalikan `harga` dikurangi `harga * diskon / 100`. Panggil dengan harga 80000 TANPA diskon, simpan ke `bayar`.',
  penjelasan: {
    konsep:
      'Menggabungkan dua hal: nilai bawaan dan perhitungan. Nilai bawaan 0 membuat fungsi tetap benar saat pemanggil tidak menyebut diskon, karena harga dikurangi nol.',
    fungsi:
      'Fungsi pembayaran seperti ini dipakai di kasir: kadang ada diskon, kadang tidak. Satu fungsi melayani keduanya.',
    caraPakai:
      'Tulis `(harga, diskon = 0)`, lalu kembalikan `harga - (harga * diskon / 100)`. Panggil dengan satu argumen bila tanpa diskon.',
    contoh: {
      keterangan: 'Pajak dengan tarif bawaan nol:',
      kode: 'const hitungPajak = (harga, tarif = 0) => harga + (harga * tarif / 100)\nlet total = hitungPajak(50000)\nconsole.log(total)',
      hasil: '50000',
    },
    jebakan: [
      'Mengalikan diskon tanpa membaginya 100.',
      'Mengira tanpa diskon berarti hasilnya 0.',
      'Menjumlahkan diskon padahal seharusnya dikurangkan.',
    ],
  },
  kodeAwal: `// Diskon bawaan 0 berarti harga tidak berubah.
// kodeAwal sudah menyiapkan: dipanggil hanya dengan 80000.
const hitungBayar = (harga, diskon = 0) => 
let bayar = hitungBayar(80000)

`,
  solusiAcuan: `const hitungBayar = (harga, diskon = 0) => harga - (harga * diskon / 100)
let bayar = hitungBayar(80000)
`,
  pemeriksa: { tipe: 'nilai', nama: 'bayar', harapan: 80000 },
  skor: skor(5, 2, 5, 4),
  xp: 25,
  petunjuk: [
    'Tulis `(harga, diskon = 0) => harga - (harga * diskon / 100)`.',
    'Karena diskon tidak dikirim, nilainya 0, sehingga harga dikurangi nol.',
    'Hasil yang benar: 80000.',
  ],
  salahUmum: [
    '// Salah: mengembalikan harga dibagi dua, bukan harga dikurangi diskon → 40000.\nconst hitungBayar = (harga, diskon = 0) => harga / 2\nlet bayar = hitungBayar(80000)\n',
    '// Salah: selalu mengembalikan 0, bukan harganya → 0.\nconst hitungBayar = (harga, diskon = 0) => 0\nlet bayar = hitungBayar(80000)\n',
    '// Salah: diskon bawaan 10, jadi harga terpotong padahal seharusnya penuh → 72000.\nconst hitungBayar = (harga, diskon = 10) => harga - (harga * diskon / 100)\nlet bayar = hitungBayar(80000)\n',
  ],
  adegan: {
    pesan:
      'Kasir menghitung bayaran. Papan menampilkan angka yang harus dibayar.',
    bawaan: 1,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'manusia', jumlah: 1, baris: 1 },
      { jenis: 'keranjang', jumlah: 1, baris: 2 },
      { jenis: 'rumput', jumlah: 2, baris: 2 },
    ],
    variabelAngka: 'bayar',
    gerak: 'diam',
  },
})

level.push({
  nomor: 23,
  judul: 'Ujian: hitung rata-rata dengan rest parameter',
  instruksi:
    'Buat `rataRata` dengan rest parameter `...angka` yang mengembalikan rata-rata semua argumennya. Panggil dengan 80, 90, dan 70, simpan ke `rata`.',
  penjelasan: {
    konsep:
      'Rata-rata adalah jumlah seluruh nilai dibagi banyaknya nilai. Dengan rest parameter, keduanya tersedia: jumlahnya dihitung dengan perulangan, banyaknya lewat `.length`.',
    fungsi:
      'Rata-rata dipakai untuk nilai rapor, suhu harian, dan skor permainan. Satu fungsi yang menerima berapa pun banyaknya data jauh lebih berguna daripada yang hanya menerima tiga.',
    caraPakai:
      'Jumlahkan seluruh isi `angka` ke penampung, lalu bagi dengan `angka.length`.',
    contoh: {
      keterangan: 'Menghitung total dari banyak angka:',
      kode: 'const jumlahSemua = (...angka) => {\n  let total = 0\n  for (const a of angka) total += a\n  return total\n}\nconsole.log(jumlahSemua(5, 10, 15))',
      hasil: '30',
    },
    jebakan: [
      'Lupa membagi dengan `.length`, sehingga hasilnya jumlah bukan rata-rata.',
      'Membagi dengan angka tetap 3 padahal datanya bisa berapa pun.',
      'Menghitung rata-rata dari nilai pertama saja.',
    ],
  },
  kodeAwal: `// Rata-rata = jumlah semua nilai dibagi banyaknya nilai.
// kodeAwal sudah menyiapkan: dipanggil dengan 80, 90, dan 70.
const rataRata = (...angka) => {
  let total = 0
  
  return total
}
let rata = rataRata(80, 90, 70)

`,
  solusiAcuan: `const rataRata = (...angka) => {
  let total = 0
  for (const a of angka) total += a
  return total / angka.length
}
let rata = rataRata(80, 90, 70)
`,
  pemeriksa: { tipe: 'nilai', nama: 'rata', harapan: 80 },
  skor: skor(5, 2, 5, 4),
  xp: 25,
  petunjuk: [
    'Jumlahkan semua isi `angka` dengan perulangan.',
    'Bagi totalnya dengan `angka.length`, bukan dengan angka tetap.',
    'Hasil yang benar: 80.',
  ],
  salahUmum: [
    '// Salah: tidak dibagi banyaknya data, jadi hasilnya jumlah → 240.\nconst rataRata = (...angka) => {\n  let total = 0\n  for (const a of angka) total += a\n  return total\n}\nlet rata = rataRata(80, 90, 70)\n',
    '// Salah: hanya isi pertama yang dihitung, lalu dibagi 3 → 26.66.\nconst rataRata = (...angka) => {\n  let total = angka[0]\n  return total / 3\n}\nlet rata = rataRata(80, 90, 70)\n',
    '// Salah: dikurangi bukan dijumlah, lalu dibagi 3 → -26.66.\nconst rataRata = (...angka) => {\n  let total = 0\n  for (const a of angka) total -= a\n  return total / angka.length\n}\nlet rata = rataRata(80, 90, 70)\n',
  ],
  adegan: {
    pesan:
      'Papan menampilkan rata-rata. Tiga burung mewakili tiga nilai yang kamu kirim.',
    bawaan: 1,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'burung', jumlah: 3, baris: 1 },
      { jenis: 'rumput', jumlah: 2, baris: 2 },
      { jenis: 'manusia', jumlah: 1, baris: 2 },
    ],
    variabelAngka: 'rata',
    gerak: 'muncul',
  },
})

level.push({
  nomor: 24,
  judul: 'Ujian: scope di dalam fungsi dan di luar',
  instruksi:
    'Sudah disiapkan `let jumlah = 5`. Buat `hitung` dengan arrow function yang di dalamnya membuat variabel BARU `jumlah` berisi 50, lalu mengembalikannya. Simpan hasil panggilan ke `dalam`, dan `jumlah` dari luar ke `luar`.',
  penjelasan: {
    konsep:
      'Fungsi juga membuat jangkauan sendiri. Variabel `let` yang ditulis di dalam badan fungsi tidak terlihat di luar, dan tidak mengubah variabel bernama sama di luar.',
    fungsi:
      'Ini yang membuat fungsi aman dipakai berkali-kali: variabel sementaranya tidak mengotori variabel pemanggil.',
    caraPakai:
      'Amati kurung kurawal badan fungsi. `let jumlah` di dalamnya adalah variabel berbeda dari `jumlah` di luar fungsi.',
    contoh: {
      keterangan: 'Variabel dalam fungsi terpisah dari luar:',
      kode: 'let umur = 10\nconst ambil = () => {\n  let umur = 30\n  return umur\n}\nlet dalam = ambil()\nconsole.log(dalam, umur)',
      hasil: '30 10',
    },
    jebakan: [
      'Menghapus `let` di dalam fungsi, sehingga variabel luar ikut berubah.',
      'Mengira `dalam` dan `luar` harus sama.',
      'Lupa `return` di dalam fungsi.',
    ],
  },
  kodeAwal: `// Variabel di dalam fungsi TIDAK mengubah variabel di luar.
// kodeAwal sudah menyiapkan: let jumlah = 5
let jumlah = 5
const hitung = () => {
  let jumlah = 50
  return jumlah
}
let dalam = 
let luar = 

`,
  solusiAcuan: `let jumlah = 5
const hitung = () => {
  let jumlah = 50
  return jumlah
}
let dalam = hitung()
let luar = jumlah
`,
  pemeriksa: {
    tipe: 'banyak',
    semua: [
      { tipe: 'nilai', nama: 'dalam', harapan: 50 },
      { tipe: 'nilai', nama: 'luar', harapan: 5 },
    ],
  },
  skor: skor(5, 2, 5, 4),
  xp: 25,
  petunjuk: [
    'Panggil fungsinya untuk `dalam`: `let dalam = hitung()`.',
    'Untuk `luar`, pakai `jumlah` dari luar fungsi, bukan hasil fungsinya.',
    'Karena di dalam fungsi ada `let`, variabel luar tidak tersentuh: dalam 50, luar 5.',
  ],
  salahUmum: [
    '// Salah: dalam tidak dipanggil, jadi berisi fungsinya — bukan angka → luar 5, dalam bukan angka.\nlet jumlah = 5\nconst hitung = () => {\n  let jumlah = 50\n  return jumlah\n}\nlet dalam = hitung\nlet luar = jumlah\n',
    '// Salah: luar diisi hasil fungsi, jadi keduanya 50.\nlet jumlah = 5\nconst hitung = () => {\n  let jumlah = 50\n  return jumlah\n}\nlet dalam = hitung()\nlet luar = hitung()\n',
    '// Salah: di dalam fungsi tanpa let, jadi variabel luar ikut berubah → keduanya 50.\nlet jumlah = 5\nconst hitung = () => {\n  jumlah = 50\n  return jumlah\n}\nlet dalam = hitung()\nlet luar = jumlah\n',
  ],
  adegan: {
    pesan:
      'Dua angka di papan: dari dalam fungsi dan dari luar. Kodok menjaga keduanya.',
    bawaan: 1,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'kodok', jumlah: 1, baris: 1 },
      { jenis: 'rumput', jumlah: 2, baris: 2 },
      { jenis: 'manusia', jumlah: 1, baris: 2 },
    ],
    variabelAngka: 'dalam',
    gerak: 'diam',
  },
})

level.push({
  nomor: 25,
  judul: 'Ujian akhir: laporan kelas',
  instruksi:
    'Sudah disiapkan `let siswa = [{ nama: "Ani", nilai: 70 }, { nama: "Budi", nilai: 95 }, { nama: "Cici", nilai: 82 }]`. Hitung: `jumlahLulus` = banyak siswa dengan nilai >= 75, dan `namaTerbaik` = nama siswa dengan nilai tertinggi.',
  penjelasan: {
    konsep:
      'Ini gabungan seluruh materi: arrow function sebagai argumen `filter`, `.length` untuk menghitung, dan perulangan untuk mencari yang terbaik. Setiap langkah kecil, tetapi bersama-sama menjawab pertanyaan yang nyata.',
    fungsi:
      'Laporan kelas seperti ini adalah bentuk paling sederhana dari pengolahan data: berapa yang lulus, dan siapa yang terbaik. Pola yang sama dipakai di dasbor mana pun.',
    caraPakai:
      'Untuk menghitung yang lulus: saring dulu dengan `filter`, lalu ambil `.length`. Untuk yang terbaik: simpan calon, bandingkan tiap siswa, ganti bila lebih tinggi.',
    contoh: {
      keterangan: 'Menghitung yang lulus dari data lain:',
      kode: 'let kelas = [{ nama: "Dodi", nilai: 60 }, { nama: "Eka", nilai: 88 }]\nlet lulus = kelas.filter((s) => s.nilai >= 75).length\nconsole.log(lulus)',
      hasil: '1',
    },
    jebakan: [
      'Memakai `>` bukan `>=`, sehingga siswa bernilai tepat 75 tidak dihitung.',
      'Menghitung semua siswa, bukan hanya yang lulus.',
      'Mengambil nama siswa pertama, bukan yang nilainya tertinggi.',
    ],
  },
  kodeAwal: `// Dua pertanyaan: berapa yang lulus, dan siapa yang terbaik.
// kodeAwal sudah menyiapkan: let siswa = [{ nama: "Ani", nilai: 70 }, { nama: "Budi", nilai: 95 }, { nama: "Cici", nilai: 82 }]
let siswa = [{ nama: "Ani", nilai: 70 }, { nama: "Budi", nilai: 95 }, { nama: "Cici", nilai: 82 }]
let jumlahLulus = 
let namaTerbaik = 

`,
  solusiAcuan: `let siswa = [{ nama: "Ani", nilai: 70 }, { nama: "Budi", nilai: 95 }, { nama: "Cici", nilai: 82 }]
let jumlahLulus = siswa.filter((s) => s.nilai >= 75).length
let terbaik = siswa[0]
for (const s of siswa) {
  if (s.nilai > terbaik.nilai) terbaik = s
}
let namaTerbaik = terbaik.nama
`,
  pemeriksa: {
    tipe: 'banyak',
    semua: [
      { tipe: 'nilai', nama: 'jumlahLulus', harapan: 2 },
      { tipe: 'nilai', nama: 'namaTerbaik', harapan: 'Budi' },
    ],
  },
  skor: skor(5, 3, 5, 4),
  xp: 30,
  petunjuk: [],
  salahUmum: [
    '// Salah: memakai >= 90, sehingga Cici (82) ikut tersaring keluar → 1.\nlet siswa = [{ nama: "Ani", nilai: 70 }, { nama: "Budi", nilai: 95 }, { nama: "Cici", nilai: 82 }]\nlet jumlahLulus = siswa.filter((s) => s.nilai >= 90).length\nlet terbaik = siswa[0]\nfor (const s of siswa) {\n  if (s.nilai > terbaik.nilai) terbaik = s\n}\nlet namaTerbaik = terbaik.nama\n',
    '// Salah: menghitung SEMUA siswa, bukan hanya yang lulus → 3.\nlet siswa = [{ nama: "Ani", nilai: 70 }, { nama: "Budi", nilai: 95 }, { nama: "Cici", nilai: 82 }]\nlet jumlahLulus = siswa.length\nlet terbaik = siswa[0]\nfor (const s of siswa) {\n  if (s.nilai > terbaik.nilai) terbaik = s\n}\nlet namaTerbaik = terbaik.nama\n',
    '// Salah: mengambil siswa PERTAMA, bukan yang nilainya tertinggi → "Ani".\nlet siswa = [{ nama: "Ani", nilai: 70 }, { nama: "Budi", nilai: 95 }, { nama: "Cici", nilai: 82 }]\nlet jumlahLulus = siswa.filter((s) => s.nilai >= 75).length\nlet namaTerbaik = siswa[0].nama\n',
  ],
  adegan: {
    pesan:
      'Laporan kelas di papan: berapa yang lulus dan siapa yang terbaik. Naga ikut mencatat.',
    bawaan: 1,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'manusia', jumlah: 1, baris: 1 },
      { jenis: 'manusia', jumlah: 1, baris: 1 },
      { jenis: 'manusia', jumlah: 1, baris: 1 },
      { jenis: 'rumput', jumlah: 2, baris: 2 },
    ],
    variabelAngka: 'jumlahLulus',
    gerak: 'muncul',
  },
})

export const M1: MateriKonten = {
  kode: 'M1',
  tingkatan: 2,
  urutan: 1,
  nama: 'Fungsi lanjutan & scope',
  tujuan:
    'Memahami jangkauan variabel dan menulis fungsi ringkas dengan arrow function.',
  tahap: [
    'Arrow function: bentuk ringkas',
    'Parameter dengan nilai bawaan',
    'Rest parameter',
    'Scope blok: let tidak bocor',
    'Fungsi mengembalikan object & memakai object',
    'Arrow function sebagai argumen',
    'Menggabung: fungsi + scope + object',
    'Ujian',
  ],
  level,
}
