# Catatan kerja — JSDojo

Berkas ini menyimpan keputusan yang **mahal ditemukan** dan aturan yang
**mengikat**, supaya tidak perlu diulang dari nol. Bukan dokumen desain;
dokumen resminya `docs/desain-v4.md`, `docs/SRS.md`, `docs/sistem-desain-ui.md`,
dan `docs/panduan-desain-neo-pixel.md`.

---

## Status implementasi

### Sudah ada (Task 1 + iterasi UI)

- **Mode malam + pemandangan di SEMUA halaman** (lihat bagian khusus di bawah).
- **Tombol siang/malam global** di `layout.tsx` (kanan-atas, di bawah tombol
  Masuk). Sebelumnya hanya ada di `Navbar` halaman pembuka.
- **Pemandangan dipasang di `layout.tsx`** sebagai latar `fixed inset-0 z-0`,
  konten di `relative z-10` — otomatis hadir di rute yang belum ditulis.
- Halaman 404 custom `src/app/not-found.tsx` (404 bawaan Next memaksa putih).
- `package.json`: Next.js 16.4.6, React 19.3.0, Prisma 7.10.1 +
  `@prisma/adapter-pg` 7.10.1, Auth.js v5 beta.32, Tailwind 4.3.5,
  Vitest 5.1.2, CodeMirror 6, Playwright, tsx.
- `src/app/{globals.css,layout.tsx,page.tsx}` — halaman pembuka pixel art.
- Komponen: `Tombol`, `Badge`, `PembatasZona`, `Navbar`, `PemandanganPixel`,
  `Maskot` (naga 360° berbasis `<canvas>`).
- `src/lib/naga-pixel.ts` (mesin render naga voxel 80×80),
  `src/lib/hewan-naga.ts` (5 "naga mini" palet berbeda).
- `src/lib/prisma.ts`, `src/lib/auth.ts`, `src/types/next-auth.d.ts`,
  `src/app/api/auth/[...nextauth]/route.ts`, `prisma/schema.prisma`,
  `prisma7.config.ts`, `src/generated/prisma`.

### Sudah ada (Task 2 — konten, pemeriksa, sandbox, rute)

- `src/lib/tipe.ts`, `src/lib/periksa.ts`, `src/lib/periksa-dom.ts`,
  `src/lib/jalankan-uji.ts` (Node `vm`, hanya untuk tes).
- `content/daftar-materi.ts` (16 materi, `TOTAL_LEVEL = 425`),
  `content/p1-variabel.ts` (**25 level P1**), `content/p2-operator.ts`,
  `content/p3-percabangan.ts`, `content/p4-perulangan.ts` (**P1–P4 lengkap,
  100 level**), masing-masing dengan `*-adegan.ts`, `content/index.ts`.
- `src/lib/sandbox/dokumen.ts`, `jalankan.ts`, **`skrip-worker.ts`**.
- `src/lib/progres-browser.ts` (localStorage).
- `src/components/Editor.tsx` (textarea → CodeMirror, tanpa squiggle merah),
  `PanelJalankan.tsx`, `HalamanLevel.tsx`, `PetaLevel.tsx`.
- Rute: `/tingkat`, `/tingkat/[n]`, `/materi/[kode]`, `/level/[id]`.
- Tes: **12 berkas / 164 tes lulus**; `tsc --noEmit` bersih;
  `npm run build` → `✓ Compiled successfully`.

### Bukti terukur (bukan klaim)

| Berkas | Hasil |
|---|---|
| `scripts/_uji-main.mjs` | **LULUS 15 pemeriksaan** — P1 dimainkan di peramban: jawaban salah ditolak, benar diterima, tipe salah (`"17"`) ditolak, `while(true)` dihentikan, progres tersimpan, ujian tanpa petunjuk |
| `scripts/_uji-sandbox-browser.mjs` | **LULUS** — 7 serangan TERKURUNG (cookie, localStorage, alamat induk, DOM induk, `fetch`, gambar, token induk) |
| `scripts/_diagnosa-sandbox.mjs` | 8 perilaku sandbox benar (log, `let`/`const`, galat, batas 3 detik) |
| `tests/adegan-sesuai-materi.test.ts` | **13 tes** — `tag` tidak mengubah jumlah makhluk, `wujud` mengubah rupa (bukan jumlah), `variabelAngka` tidak dipotong `BATAS_MAKHLUK` |
| `tests/adegan-konten-p1.test.ts` | **7 tes** — 25/25 level P1 punya adegan + penjelasan, variabel teks tidak dipakai sebagai jumlah makhluk, kode contoh ≠ solusi acuan |
| `scripts/_uji-tag-jalan.mjs` | **LULUS** — `nama = "Budi"` → tag BUDI, `nama = "Siti"` → tag SITI, jumlah makhluk tetap 6 di kedua kasus |
| `scripts/_uji-p3.mjs` | **LULUS 24 pemeriksaan** — P3 dimainkan di 1440px & 390px, siang & malam: jawaban keliru ditolak, benar diterima, lampu menyala (`#FDE047`), tanpa gulir mendatar |
| `scripts/_uji-p4.mjs` | **LULUS 30 pemeriksaan** — P4 dimainkan di 1440px & 390px, siang & malam: batas mati ditolak, benar diterima, adegan bergerak (7 makhluk), papan angka `15`, `continue` diterima & `break` ditolak |
| `npx vitest run` | **377 tes / 27 berkas lulus** |

### Belum ada

- `.env.local`, migrasi Neon, seed — **butuh kunci dari pemilik**. `/profil`
  sudah memberi pesan jujur bila database belum dikonfigurasi.
- **P5–P8 dan M1–M8 belum ditulis** (P1–P4 sudah, 100 dari 425 level).
  Pola P1–P4 = acuan; rancangan tiap materi ditulis lebih dulu di
  `docs/catatan/rancangan-*.md`.
- Verifikasi ujung-ke-ujung `/profil`, `/masuk`, dan penggabungan progres
  peramban → akun (menunggu database).

---

## Aturan UI yang MENGIKAT (hasil iterasi halaman pembuka)

1. Kanvas pemandangan **240×320**, `preserveAspectRatio="none"`, pembungkus
   `pointer-events-none absolute inset-0 z-0`. Lebar-sebagai-persen **dilarang**.
2. Kedalaman parallax yang dipakai: **0.15, 0.2, 0.25, 0.8, 1.3, 2.0, 2.6**.
3. **ATURAN BENTUK — yang paling mahal:** kanvas diregangkan ~5.3× horizontal.
   Setiap `<rect>` yang **LEBAR tapi TIPIS** akan terbaca sebagai **garis
   melintang**. Ini sudah menyebabkan **4 cacat nyata** (daratan, awan, rawa,
   riak danau). Batas aman:
   - riak air ≤ 24 unit lebar
   - awan dibentuk **gerombolan** (3–4 balok bertumpuk), bukan pita
   - garis gelap tidak boleh > 100 unit lebar
4. **Tepi atas daratan TIDAK BOLEH punya garis `#141115`.** Daratan `#FCE8F3`
   berbatasan dengan langit `#F8F8FA` — kontrasnya sudah cukup.
5. **Pita y 110..145 adalah SATU-SATUNYA pita kosong** dari teks di semua
   ukuran layar. Judul selesai y=105; gelembung maskot mulai y≈307; puncak
   gunung mulai y=150. Awan, burung, kupu-kupu, capung, **dan matahari**
   ditaruh di pita ini.
6. **Matahari TIDAK BISA ditaruh di navbar.** Tiga percobaan gagal:
   - x 60..76 → menabrak logo "JSDojo" di HP (234–411 px²)
   - x 84..100 → menabrak huruf "Materi" di tablet (11×8 unit)
   - x 156..164 → aman secara kotak (0 px²) **tapi** terbaca sebagai
     "tombol rusak" pada tangkapan layar
   Matahari sekarang di langit tengah **x 113..127, y 106..124**.
7. Kelima hewan = **4 di bawah pohon + 1 di tepi danau**; kaki **tepat** di
   garis tanahnya masing-masing.
8. Maskot: sudut awal **90° (Samping Kiri)**. Gerakan kursor hanya boleh
   memberi **simpangan ±35°** (menoleh), tidak memutar 360°. Pemetaan
   `klienX / window.innerWidth → 0..360°` adalah **bug yang sudah diperbaiki**
   dan dijaga `tests/maskot-kursor.test.tsx`.

---

## Alat ukur di `scripts/` — jangan dihapus sebelum rilis

| Berkas | Yang diukur |
|---|---|
| `_ukur-latar.mjs` | celah latar vs batas section di 5 ukuran layar |
| `_ukur-hewan.mjs` | kaki hewan, tumpang-tindih, keluar kanvas, tutup batang/kanopi |
| `_ukur-tabrakan2.mjs` | tabrakan bentuk pemandangan vs teks (termasuk lapisan 0.25) |
| `_ukur-udara.mjs` | tabrakan awan/burung vs teks & navbar |
| `_cek-piksel-garis.mjs` | membaca **piksel** tangkapan layar, cari baris gelap tipis |
| `_cek-garis-y.mjs` | cakupan gelap per Y dalam kanvas |
| `_cek-pita-lebar.mjs` | deteksi pita lebar-tipis |
| `_cek-kursor-maskot.mjs` | bukti maskot tidak berputar ke belakang |
| `_ukur-putar-naga.mjs` | bukti turntable naga 360° bekerja |
| `_shot-hero.mjs` | tangkapan layar desktop/tablet/HP |
| `_uji-main.mjs` | **memainkan P1 sungguhan di peramban** (15 pemeriksaan) |
| `_uji-editor.mjs` | **editor & petunjuk** (6 pemeriksaan: kode awal tampil, kontras, petunjuk bertahap) |
| `_cek-ujian.mjs` | lebar kotak UJIAN vs level biasa di peta |
| `_uji-sandbox-browser.mjs` | **7 serangan nyata** ke sandbox |
| `_muat-sandbox.mjs` | pemuat dokumen sandbox untuk skrip Playwright |

---

## Pelajaran proses (mahal — jangan diulang)

- Setiap cacat pemandangan ditemukan dari **melihat tangkapan layar**; setiap
  bug penempatan hewan dari **skrip pengukur**. **Jangan** menentukan
  koordinat seni hanya dengan penalaran.
- Pengukur berbasis DOM pernah **3×** menyatakan "tidak ada garis" padahal
  piksel membuktikannya. Bila mata melihatnya, **ukur piksel**.
- PowerShell `Set-Content`/`Out-File`/`>` merusak UTF-8/UTF-16. Pakai:
  `node -e "const{execSync}=require('child_process');const out=execSync('node skrip.mjs',{encoding:'utf8'});require('fs').writeFileSync('hasil.txt','\ufeff'+out,'utf8')"`
- Playwright `waitUntil:'networkidle'` **tidak pernah selesai** (animasi CSS
  tak berujung). Pakai `load` + `waitForTimeout`, dan tunggu 10–14 detik
  setelah server di-restart.
- Maskot ada di y≈880. Viewport 900px membuatnya di luar layar dan
  `mouse.down()` **gagal diam-diam**. Pakai viewport tinggi atau
  `scrollIntoViewIfNeeded`.
- **JANGAN mematikan semua proses node** — pemilik menjalankan 9router di CMD
  lain. Hanya matikan PID yang listen di port 3000 dan `ProcessName -eq 'node'`.
- `CRCRLF` (`\r\r\n`) pernah merusak `PemandanganPixel.tsx` sehingga
  penggantian string gagal diam-diam. Normalisasi `/\r+\n/g → '\r\n'` dulu.
- **Jangan** menaruh `<rect>` atau `<g>` mentah di dalam komentar JSX —
  memicu TS1382/TS1381. Pakai kata "segi empat" / "grup".

### Pelajaran dari sandbox & uji main (sesi ini)

- **Skrip worker TIDAK BOLEH berupa berkas `.js` yang diimpor.** `import w from
  './worker.js?raw'` lolos `tsc` dan Vitest, tetapi `next build` gagal saat
  prerender: `ReferenceError: self is not defined`. Next **tidak** mengubah
  `?raw` menjadi string — berkasnya tetap dieksekusi. Skrip worker sekarang
  berupa template literal di `src/lib/sandbox/skrip-worker.ts`.
- **Escape bersarang di template literal = bug tak terlihat.** Versi pertama
  menyusun skrip worker sebagai string; `\\u0022` sampai ke peramban sebagai
  dua karakter dan hanya muncul sebagai `Invalid or unexpected token` saat
  dijalankan. Bila skrip hasil bangunan berperilaku aneh, **cetak dulu isi
  yang sebenarnya dikirim** (`scripts/_periksa-pengambil.mjs`).
- **Worker HARUS `async`.** Tanpa itu, seluruh `console.log` sesudah `await`
  hilang (terukur: log kosong). Pengumpulan variabel diletakkan **di dalam**
  fungsi pemain, sesudah kodenya — `let`/`const` tidak terlihat dari fungsi
  lain.
- **`BOCOR -> undefined` hampir selalu berarti pengukuran gagal, bukan
  kebocoran.** Dua jebakan nyata:
  1. `;(async () => {...})()` sebagai pernyataan pertama → ASI membuatnya
     tidak ditunggu worker, hasil selalu kosong. Await hasilnya di tingkat
     atas, jangan pakai `;` di depan.
  2. Skrip uji mencetak **LULUS** ketika semua serangan "TIDAK TERBACA".
     "Tidak terbaca" sekarang dihitung **GAGAL**.
- **`innerText()` pada `locator('[role=status]').first()` hanya membaca satu
  panel.** Halaman level punya DUA wilayah `aria-live` (keluaran & penilaian).
  Uji yang membaca satu panel menyimpulkan "penilaian tidak jalan" padahal
  jalan. Pakai `allInnerTexts()`.
- **Tunggu editor muncul sebelum `count()`.** `count()` mengembalikan 0
  sebelum hidrasi, lalu `fill()` menunggu elemen yang tak akan pernah ada.
  Tunggu `textarea#kode-pemain, .cm-content`, baru pilih.
- **Kotak editor "kosong" punya TIGA penyebab yang tampak sama.** Diukur
  satu per satu:
  1. `oneDark` → teks abu terang (#ABB2BF) di atas latar terang: **kode ada
     tapi tak terbaca**. Sekarang memakai tema terang sendiri.
  2. `kodeAwal: '\n'` → level memang minta pemain menulis dari nol. **Bukan
     bug.** Jangan "memperbaiki" ini.
  3. `doc: nilai` pada efek `[]` → menangkap nilai render pertama; kalau
     kosong, editor tidak pernah terisi. Sekarang memakai `nilaiRef`.
- **`col-span-2` harus dipasang pada ANAK LANGSUNG grid**, bukan pada `<a>` di
  dalam `<li>`. Terukur: kelas terpasang & aktif (`span 2 / span 2`) tetapi
  lebarnya tetap 84px karena grid item-nya `<li>`. Sesudah dipindah: 175px.
- **Bilah kemajuan 0% berlatar `bg-kertas` terbaca sebagai bilah PENUH** pada
  tangkapan layar (kertas #F8F8FA ≈ putih). Latar harus putih dan elemen
  pengisi tidak dirender saat 0%.
- **Bahasa sapaan harus seragam.** "Bapak/Ibu" muncul di tengah UI yang
  menyapa "kamu"; pemilik meminta bahasa Indonesia yang konsisten untuk pemain
  PEMULA. Sekarang seragam "kamu".
- **`tahap[]` HANYA untuk level biasa, bukan ujian.** Daftar `tahap` di
  `content/p1-variabel.ts` sempat berisi "Ujian akhir" sebagai tahap ke-8,
  sehingga level 22–24 tampil di bawah judul "UJIAN AKHIR" — pemain mengira
  ujiannya di sana, padahal ujian baru di level 25. Ujian kini dipisah
  `kelompokkan()` dan dijaga `tests/peta-level.test.ts`.
- **Setiap perubahan pada peta level WAJIB dilihat lewat tangkapan layar.**
  Dua cacat di sesi ini (bilah 0% tampak penuh, kotak UJIAN selebar 1 kolom)
  lolos dari semua tes dan hanya terlihat di gambar.

### Pelajaran dari lapisan objek/makhluk & asisten

- **Tanah yang digambar lebih dulu MENIMBUN makhluk.** Pita tanah (`gundukan`)
  mengisi sampai dasar kanvas, jadi menggambar tiga pita tanah lalu semua
  makhluk membuat pita belakang menutupi makhluk yang berdiri di atasnya. Di
  level 1 pohon kedua **hilang sama sekali** — hanya tersisa bayangan pucat —
  padahal datanya 2 pohon, dan DOM menyatakan keduanya ada. Yang membuktikan
  bukan jumlah `<rect>`, melainkan **melihat gambarnya**.
  Perbaikan: gambar BERGANDA per baris — tanah baris 0 → makhluk baris 0 →
  tanah baris 1 → makhluk baris 1 → dst. Pita belakang diberi `dasar` =
  `TANAH[baris+1]`, bukan dasar kanvas.
- **Membagi ruang dengan tebakan selalu gagal.** Tiga percobaan berurutan
  ("lajur utama + ruang hiasan", "bagian tetap 62/38", "bagian dari jumlah
  hiasan") menghasilkan tiga cacat berbeda: apel & bunga bertumpuk (P1-3),
  gumpalan di kanan (P1-25), rumput keluar tepi 9 unit (P1-1/P1-5).
  Yang akhirnya benar: **pencarian tempat dengan kotak yang tidak boleh
  bertumpuk** (`terpakai`), bukan pembagian ruang. Kalau tidak ada tempat,
  makhluk memang tidak muat — dan itu sudah dilaporkan panel "digambar N dari M".
- **Asisten yang berbunyi saat pemain mengetik akan dimatikan.** Setiap temuan
  punya `tunda` sendiri; penghitung diulang pada setiap ketikan, jadi pesan
  hanya muncul pada jeda alami.
- **CodeMirror menutup kutip & kurung otomatis.** Menguji keadaan "belum
  ditutup" lewat `keyboard.type()` mustahil: `let nama = "Budi` berakhir menjadi
  `let nama = "Budi"` — kode SAH, jadi asisten BENAR diam. Uji harus memakai
  `keyboard.insertText()` (meniru tempel). Terbukti di
  `scripts/_cek-autoclose.mjs`; dua "kegagalan" sebelumnya adalah salah uji,
  bukan salah aplikasi.
- **Kunci object bukan variabel.** `{ nama: "Rina" }` membuat pemeriksa realtime
  menegur "variabel nama belum pernah kamu buat". Harus dibuang sebelum
  mencari nama yang dipakai.
- **`Maskot` selalu merender gelembungnya dengan `role="status"`.** Dipakai
  sebagai asisten, itu menghasilkan DUA `aria-live` dan gelembung kosong.
  Gelembung kini hanya dirender bila `label` tidak kosong, dan gelembung
  asisten ditandai `data-asisten`.

### Pelajaran: adegan harus mengikuti TUJUAN SOAL, bukan contoh pemilik

- **Contoh dari pemilik adalah penunjuk TEMPAT, bukan spesifikasi OBJEK.**
  Pemilik menulis "buat object apel ini jadi 6" sebagai ILUSTRASI di mana hasil
  kode harus muncul. Yang dibangun: **semua level memakai apel dan kelinci**.
  Tegurannya: "jangan gunakan apa yang saya bilang, bilang apel, apel semua
  kamu buat". Kerugiannya besar — 25 level harus ditulis ulang.
  **Aturan sekarang:** untuk setiap level, tanyakan dulu *"soal ini meminta
  pemain menampilkan apa?"*, lalu *"kalau kodenya benar, apa yang harus
  terlihat?"*, baru tentukan objeknya. Tulis jawabannya sebagai komentar
  `TUJUAN / HARUS TERLIHAT / OBJEK` di atas setiap resep adegan.
- **Panjang teks/angka BUKAN jumlah makhluk.** Pola lama memakai
  `jumlah: 'nama'` (atau `variabelTeks`), sehingga `"Budi"` → 4 kelinci dan
  `total = 45000` → 10 ulat. Tiga akibat: (a) hewannya tidak ada hubungannya
  dengan soal, (b) angka besar dipotong `BATAS_MAKHLUK` sehingga **angkanya
  salah**, (c) `false` dibaca `0` sehingga adegan **kosong padahal kode benar**.
  Penggantinya: `tag` (teks sebagai label), `wujud` (boolean mengubah rupa),
  `variabelAngka` (hasil hitung ditulis apa adanya).
- **Adegan kosong lebih berbahaya daripada adegan salah.** Level boolean yang
  memakai `jumlah: 'sudahLogin'` membuat pemain menulis kode BENAR lalu melihat
  kanvas kosong — ia akan mengira aplikasinya rusak, bukan kodenya kurang.
  Karena itu `wujud` menjaga makhluknya selalu ada satu.
- **Skrip penyunting massal merusak berkas kalau tidak menghitung konteks.**
  Menghapus blok `adegan: { ... }` dari 25 level butuh TIGA perbaikan berturut:
  (1) `},` penutup objek level ikut terbuang karena tertukar dengan `},` penutup
  adegan; (2) hanya baris pembuka `/*` yang dibuang sehingga sisa komentar
  menjadi kode liar; (3) indentasi `nomor:` ternyata 2 spasi, bukan 4.
  **Selalu `Copy-Item` berkas ke `.bak` dulu, dan jalankan `tsc` setelah setiap
  skrip penyunting** — bukan setelah semuanya selesai.
- **Keputusan visual sebaiknya dipisahkan dari isi soal.** Resep adegan kini
  tinggal di `content/p1-adegan.ts` (satu blok per level, dengan komentar
  alasan), dan disambungkan sekali lewat `map` di `p1-variabel.ts`. Selama
  resep menempel di dalam objek soal, ia mudah ditulis dengan pola yang sama
  berulang tanpa pernah ditanya "objek apa yang mewakili soal ini?".

---

## Mode malam + pemandangan di semua halaman

Permintaan pemilik: *"maskot dan background awal terapkan di semua halaman,
serta buat toggle mode dark, jika dark, maka akan menjadi malam."* Pemilik
memilih bentuk terlengkap: **latar pemandangan penuh di setiap halaman**,
dengan adegan soal tetap paling depan di halaman level. Siang tetap bawaan.

### Yang sudah selesai dan terbukti di peramban

- **Mode malam bukan sekadar latar hitam.** Langit jadi biru gelap berbintang,
  matahari jadi bulan sabit + pantulan di danau, tanah jadi hijau gelap, plus
  kunang-kunang yang hanya muncul malam.
- **Token CSS, bukan kelas `dark:`.** `[data-tema='malam']` menimpa nilai token.
  Ratusan elemen ikut berubah tanpa disentuh, dan pemandangan ikut berganti
  tanpa file gambar kedua. Merek pink `#EC268F` tidak berubah; bayangan jadi
  TERANG karena bayangan hitam tak terlihat di latar gelap.
- **Pemandangan dipasang di `layout.tsx`**, jadi otomatis ada di semua rute.
  Menempelkannya di tiap `page.tsx` berarti lima salinan yang pasti berbeda
  diam-diam begitu salah satunya diperbaiki.
- **Panel konten diberi bidang solid `bg-canvas`** (`/tingkat`, `/tingkat/[n]`,
  `/materi/[kode]`, kepala halaman level, 404). Teks yang duduk langsung di atas
  bulan dan gunung sulit dibaca — terbukti lewat screenshot.

### Pelajaran proses yang mahal

- **`nextjs-portal` menangkap klik di pojok kiri-bawah.** Tombol tema yang
  diletakkan `fixed bottom-3 left-3` ADA di DOM, lolos pemeriksaan "jumlah
  elemen", dan **tidak bisa ditekan di keenam halaman**. Penyebabnya terukur
  dengan `document.elementFromPoint`: elemen teratas di titik tengah tombol
  adalah `nextjs-portal` berukuran 0x0. Hanya **uji klik sungguhan** yang
  menemukannya; memeriksa keberadaan elemen tidak akan pernah.
- **Posisi `fixed` harus dinilai lewat screenshot, bukan logika.** Percobaan
  berikutnya (kiri-atas) menutupi logo JSDojo di beranda. Yang akhirnya benar:
  kanan-atas, 68px dari atas, tepat di bawah tombol Masuk.
- **Tag `<script>` mentah di dalam komponen tidak dieksekusi React.** Mode malam
  gagal total: `data-tema` tidak pernah terpasang dan halaman **memuat ulang
  berulang-ulang** (21 kali dalam 6 detik) tanpa pesan galat. Pakai
  `next/script strategy="beforeInteractive"`.
- **Muat ulang berulang = cache `.next` rusak.** Gejalanya `HMR hash mismatch`
  di websocket. Hentikan proses node di port 3000, hapus `.next`, jalankan lagi.
  Normalnya 2 navigasi per halaman.
- **Satu token yang dipinjam bersama membuat efek samping aneh.** Kanopi pohon
  memakai token matahari; ketika matahari jadi bulan pucat, keempat pohon
  memutih menyala. Pohon sekarang punya token sendiri (`--pemandangan-pohon*`).
- **Screenshot yang salah label lebih buruk daripada tidak ada.** Skrip pertama
  menulis `/tingkat` dan `/level` ke path yang sama, sehingga dua "bukti"
  sebenarnya gambar identik. Satu rute, satu nama berkas.
- **Berkas tes `.ts` tidak boleh berisi JSX.** `render(<Komponen />)` membuat
  esbuild gagal mem-parse seluruh berkas. Ganti nama ke `.tsx`.
- **Pembaca blok CSS harus melewati komentar.** `css.indexOf(':root')` menemukan
  `:root` di dalam komentar penjelasan lalu mengambil blok yang salah — tes
  gagal atau LULUS dengan alasan keliru. `:root` di berkas ini juga berisi
  komentar yang memuat `}`, jadi `indexOf('}')` berhenti terlalu awal.
- **`--color-brand` hidup di `@theme`, bukan `:root`** (Tailwind 4). Menarinya
  di `:root` hanya akan menemukan `undefined`.

### Penjaga yang sekarang ada

- `tests/mode-malam.test.tsx` — 13 tes token tema (langit malam lebih gelap,
  pink tidak berubah, bayangan terang, tanpa hex mentah di pemandangan, pohon
  tidak memakai token matahari, aturan sembunyi CSS, tanpa `bg-white`, token
  editor, `next/script`).
- `tests/latar-semua-halaman.test.ts` — 7 tes: pemandangan & tombol tema
  dipasang di `layout.tsx`, tombol TIDAK di kiri-bawah/kiri-atas, pembungkus
  tidak menghalangi klik.
- `scripts/_uji-tombol-tema-semua.mjs` — 6 rute × (tepat 1 tombol + benar-benar
  ditekan).
- `scripts/_uji-tema-hp.mjs` — sama, di 390px dan 768px.
- `scripts/_shot-semua-halaman.mjs` — screenshot siang & malam per rute.
- `tests/layout-kolom-kode.test.ts` — 13 tes: kolom kode dibatasi setinggi adegan
  dan menggulir sendiri, baris panjang dibungkus (bukan gulir samping), maskot di
  kiri bawah (2rem bawah, 1rem kiri), tanah maskot selebar kanvas naganya, dan
  balon pesan selebar tanah juga (bukan `16rem`).

## Kolom kode & maskot — tiga keluhan pemilik (30 Nov 2026)

Tiga perbaikan yang saling terkait, semuanya soal hal yang MENUTUPI atau
MERUSAK tempat pemain menulis.

### 1. Enter berulang merusak layout → kolom kanan digulir, batasnya adegan

Keluhan: *"di kolom penulisan, kalau kita klik enter terus, bakalan terus
menurun dimana itu akan merusak layout … buat kolom itu bisa di scroll jika
sudah melewati batas tertentu, dalam hal ini sejajar dengan batas bawah adegan
adalah batasnya"*, lalu ditegaskan: *"bukan hanya kolom editor tapi semua yang
ada pada kolom ini"*.

TERUKUR sebelum diperbaiki (`scripts/_uji-editor-tinggi.mjs`): 40 kali Enter
membuat `.cm-editor` 65px → 960px, dokumen 1801px → 2697px, **dan adegan ikut
melar 607px → 1026px**. Jadi satu tekanan Enter merusak dua kolom.

KENAPA ADEGAN IKUT MELAR: `AdeganMakhluk` mengukur tingginya dengan
`ResizeObserver` pada `document.documentElement` (supaya pas berapa pun tinggi
kepala halaman). Dokumen memanjang karena editor → pengukuran diulang → adegan
memakai angka baru. Kesimpulan: **membatasi editor saja tidak cukup**; dokumen
harus berhenti tumbuh.

PERBAIKAN: pembungkus kolom kanan (`data-kolom-kode`) diberi `height` hasil
ukur kolom KIRI + `overflow-y-auto overscroll-contain`. Tingginya diukur dari
elemen adegan yang sudah ada, BUKAN dihitung ulang dari `innerHeight` — dua
perhitungan hampir sama akan menyimpang beberapa piksel, dan dua kolom yang
tepi bawahnya tidak rata terbaca sebagai tampilan rusak.
Hasil terukur: selisih tepi bawah **0px**, dokumen tidak tumbuh sama sekali
(1771px → 1771px), di siang dan malam, PC dan tablet.

### 2. Baris panjang → turun ke bawah, bukan gulir samping

Keluhan: *"jangan gunakan scroll kesamping apabila kode melebihi batas tapi buat
kode turun kebaris bawah agar lebih rapi"*.

PERBAIKAN: `EditorView.lineWrapping`, `overflowX: hidden` pada `.cm-scroller`,
dan `wrap="soft"` pada textarea cadangan (sebelumnya `wrap="off"`).

JEBakan YANG MENGHABISKAN WAKTU: `@codemirror/view` versi terpasang **tidak
mengekspor `lineWrapping`** — mengimpornya menghasilkan
`TS2339: Property 'lineWrapping' does not exist`. Diperiksa langsung: paket itu
punya 51 ekspor, tidak ada yang bernama `lineWrapping`. Yang ada adalah
properti statis `EditorView.lineWrapping` (sebuah `FacetProvider`, menyisipkan
kelas `cm-lineWrapping`). **Jangan mengimpornya sebagai nama mandiri.**

Juga: textarea cadangan tampil LEBIH DULU daripada CodeMirror, jadi kalau ia
tidak dibatasi, layout rusak selama ±1 detik pada SETIAP pemuatan halaman —
tepat saat pemain pertama kali melihatnya. Batas yang sama
(`max-h-[22rem]`) dipakai di angka baris, textarea, dan wadah CodeMirror supaya
tidak ada lompatan tinggi saat CodeMirror menggantikannya. `resize-y` dibuang:
pemain bisa menyeretnya melewati batas dan mengembalikan cacatnya.

### 3. Maskot menutupi kolom kode → pindah ke kiri bawah, jarak 2rem

Keluhan: *"ubah posisi maskot di pojok kiri bawah bukan kanan karena itu
manggagu penulisa dan penjelasan kode"*, lalu *"jarak antara maskot dan bawah
hanya 2rem"*, lalu *"buat jarak 1rem ke sisi kiri"*.

PERBAIKAN: `fixed bottom-8 left-4 … items-start`.
- `bottom-8` = 2rem (32px), `left-4` = 1rem (16px), terukur sama di PC dan HP.
- Pembeda `sm:` DIBUANG dari sisi kiri. Sebelumnya `left-3 sm:left-4` — 12px
  lalu 16px — sehingga naga bergeser saat jendela dilebarkan.
- `items-start` WAJIB ikut diganti — kalau hanya `right`→`left` yang diubah
  sementara `items-end` dibiarkan, balon melebar ke KIRI dan keluar layar.

Catatan: `bottom-8` (2rem) juga menjauhkan naga dari sudut kiri-bawah tempat
`nextjs-portal` (indikator Next dev) menelan klik. Indikator itu TIDAK ADA di
produksi; pada tangkapan layar bukti ia disembunyikan lewat
`addStyleTag({ content: 'nextjs-portal { display: none !important; }' })`.

### 4. Tanah maskot selebar naganya

Keluhan: *"buat ukuran lebar maskotnya sama dengan tanahnya"*.

TERUKUR sebelum diperbaiki: tanah `ukuran * 1.15` = **159px**, kanvas naga
**138px**, dan tanah digeser `-8px` agar meluber ke kiri-kanan. Maksud aslinya
"naga berdiri di tengah taman kecil"; yang terlihat justru kaki 138px di atas
tanah 159px — ada rumput kosong di kiri-kanan kaki, dan naganya terbaca
mengambang.

PERBAIKAN: `<PijakanTanah lebar={ukuran} />` (tanpa pengali) dan
`marginLeft: 0` (tanpa geseran — geseran hanya masuk akal bila tanah LEBIH
LEBAR dari kanvas). Terukur sesudahnya: kanvas 138px dan pijakan 138px,
keduanya mulai di x yang sama, di siang, malam, PC, dan HP.

### 5. Balon pesan selebar tanah juga

Keluhan: *"lebar gelembungnya dibuat lebih kecil lagi hingga sama seperti lebar
tanah, karena kalau gak jaraknya lumayan jauh, nah setelah lebar sama baru
geser ke kiri dengan margin 1rem"*.

TERUKUR sebelum diperbaiki: balon memakai `max-w-[16rem]` = **256px**, sedangkan
naga dan tanah 138px. Karena naga berada di kiri, balon yang lebih lebar
menjorok **118px ke kanan** — terlihat seperti kotak terpisah yang mengambang,
bukan ucapan naga.

PERBAIKAN: `style={{ width: ukuran, maxWidth: ukuran }}` — `ukuran` adalah nilai
yang SAMA dengan lebar kanvas dan lebar `<PijakanTanah lebar={ukuran} />`, jadi
tidak mungkin menyimpang lagi. Terukur sesudahnya: balon, naga, dan tanah
sama-sama **138px** dan mulai di **x=16** (1rem dari sisi kiri).

IKUTAN YANG HARUS DIPERHATIKAN: balon yang dipersempit membuat kata panjang bisa
didorong keluar tepinya. `overflow-wrap: anywhere` akan memotongnya di tengah
("JALA-NKAN"), yang lebih membingungkan pemula daripada balon yang sedikit lebih
tinggi. Jadi ada `pecahKataPanjang()` yang menyisipkan zero-width space setiap
N huruf, dengan N dihitung dari lebar balon. Pesan galat terpanjang terukur:
balon 138×158px, tetap di dalam layar, dan tumbuh ke ATAS (bukan ke samping).



### Pelajaran proses

- **Membatasi satu elemen tidak menyelesaikan masalah tata letak.** Yang
  memperbaikinya adalah menghentikan DOKUMEN tumbuh — karena ada pengukur lain
  (`ResizeObserver` adegan) yang bereaksi pada tinggi dokumen.
- **Ukur, jangan tebak, dan ambil acuan dari elemen yang sudah ada.** Kolom
  kanan memakai tinggi kolom kiri apa adanya, sehingga tidak mungkin meleset
  dan tidak perlu dijaga terpisah.
- **Tes yang membaca seluruh isi berkas akan menghukum dokumentasi.** Dua kali
  tes gagal karena `wrap="off"` dan `resize-y` hanya disebut di komentar yang
  menjelaskan bahwa keduanya DIBUANG. Periksa atribut/kelas yang benar-benar
  dipasang (`className="…"`), bukan kata yang muncul di mana saja.
- **Jangan percaya angka tanpa screenshot, dan jangan percaya screenshot tanpa
  membaca keadaannya.** Satu tangkapan layar awal tampak "sudah benar" padahal
  halaman masih tersimpan di posisi gulir dari klik sebelumnya. Ambil ulang
  dengan `window.scrollTo(0, 0)`.



## P3 (Percabangan) — mesin `jalan` dan cacat lintas-perbatasan

P3 memperkenalkan cara menilai yang baru: kode pemain dijalankan **sekali per
kondisi**, dan SEMUA kondisi harus benar. Ini perlu karena pemeriksa lama hanya
menjalankan kode sekali, sehingga `if (true)` atau `console.log("dewasa")` bisa
lolos sebagai jawaban.

### Yang ditambahkan ke mesin

| Bagian | Berkas | Gunanya |
| --- | --- | --- |
| `Pemeriksa` tipe `jalan` | `src/lib/periksa.ts` | `{ jalan: [{ dengan, harap }] }` — satu kondisi satu jalan |
| `daftarJalan()` | `src/lib/periksa.ts` | Daftar nilai suntikan, dipakai halaman dan pengawas |
| `periksaJalan()` | `src/lib/periksa.ts` | Membandingkan hasil yang sudah ada, menyebut kondisi ke berapa |
| `ResepAdegan.jalanTampil` | `src/lib/adegan.ts` | Label "dengan umur = 20" di adegan → `[data-kondisi-adegan]` |
| `MakhlukAdegan.wujudDari` | `src/lib/adegan.ts` | Menunjuk variabel penentu wujud secara eksplisit |
| `...__nilai` di worker | `src/lib/sandbox/skrip-worker.ts` | Nilai suntikan menjadi PARAMETER fungsi pemain |
| `dengan` di postMessage | `src/lib/sandbox/dokumen.ts` | Meneruskan nilai itu melewati perbatasan iframe → worker |

`...__nilai` sengaja berupa ARRAY yang disebar, bukan parameter tersebar, supaya
jumlah parameter fungsi pembungkusnya selalu dua berapa pun banyaknya variabel.
Kalau pemain menulis `let umur = 20` untuk variabel yang disuntik, kode itu
DITOLAK — kalau tidak, deklarasinya menutupi parameter dan kedua kondisi jadi
sama, sehingga pemeriksa kehilangan maknanya.

### Cacat 1 — `dengan` hilang di perbatasan postMessage

Ini cacat paling mahal di sesi ini, dan pelajarannya umum: **data harus
diperiksa di SETIAP persimpangan, bukan hanya di ujung-ujungnya.**

Data untuk kode pemain melewati dua perbatasan:

```
halaman induk  --postMessage-->  iframe  --postMessage-->  worker
              (jalankan.ts)             (dokumen.ts)
```

`jalankan.ts` sudah mengirim `dengan`. Skrip worker sudah menerapkannya. Tetapi
`dokumen.ts` meneruskan `{ kode, namaAmbil }` saja — `dengan` tidak disebut.

Akibatnya berantai dan menyesatkan:

1. Worker menerima `dengan` kosong → `Object.keys(dengan)` kosong.
2. Tidak ada variabel soal yang menjadi parameter → `umur` selalu `undefined`.
3. `if (umur >= 17)` selalu `false` → `console.log` di dalamnya tidak tercetak,
   `status` tetap `"padam"`.
4. Pemeriksa menyatakan jawaban BENAR sebagai salah, dengan pesan
   "variabel umur belum dibuat" — pesan yang menunjuk ke tempat yang salah.

Mengapa 360 tes LULUS: tes sandbox memanggil skrip worker LANGSUNG, jadi tidak
ada satu pun yang melewati perbatasan iframe → worker; dan tes render (jsdom)
tidak menjalankan sandbox sama sekali.

Pencegahannya `tests/sandbox-perbatasan-pesan.test.ts` — sebuah tes yang tidak
menguji perilaku JavaScript, melainkan memeriksa bahwa TIDAK ADA DATA YANG
HILANG DI PERSIMPANGAN. Sudah dibuktikan: kalau perbaikannya dikembalikan, dua
tes langsung gagal.

### Cacat 2 — pengawas menegur jawaban yang benar

`variabelDariLevel()` hanya membaca `kodeAwal`. P3 sengaja ber-`kodeAwal` kosong
(variabelnya disiapkan soal), sehingga pengawas realtime melaporkan "Variabel
`umur` belum pernah kamu buat" SEBELUM sandbox berjalan — pemain tidak punya
cara melewatinya. Sekarang ia juga membaca `daftarJalan(level.pemeriksa)`.
Sengaja TIDAK memakai `namaVariabelDiperiksa`, karena itu juga memutihkan
variabel yang justru harus dibuat pemain.

### Cacat 3 — `kondisi` terkunci di closure lama

`PanelJalankan` memakai `useCallback` dengan dependensi
`[kode, namaAmbil, onHasil, sedangJalan]` — `kondisi` tidak ikut. Fungsi
`jalankan` mengunci nilai `kondisi` dari render PERTAMA (masih kosong) dan
memakainya selamanya. Gejalanya menipu: soal menampilkan "Kode dicoba pada 3
kondisi berbeda" karena teks itu dibaca dari scope komponen yang benar.

### Cacat 4 — penguji memakai penanda karangan

Skrip uji mencari `[data-lampu-nyala]`, penanda yang TIDAK PERNAH ADA di
aplikasi. Selama itu hasilnya selalu "0" dan aplikasi yang sebenarnya benar
terlihat rusak. Penanda nyata: `svg g[data-makhluk]` + warna `#FDE047` untuk
lampu menyala. **Periksa penanda ke kode sumber sebelum memakainya di tes.**

### Komentar `kodeAwal` harus menyebut nama dan nilai variabel

Keluhan pemilik: "alangkah baiknya jika ada kasus seperti ini, keterangan
variabelnya kamu tulis menggunakan komen, agar user tidak bingung."

Versi pertama hanya berbunyi "Variabel soal sudah disiapkan — jangan ditulis
ulang". Pemain melihat dua baris tanpa tahu variabel APA yang tersedia dan
isinya berapa, lalu menebak dengan `let umur = 20` — dan ditolak. Sekarang
`ingatSuntikan(nilai, tugas)` menulis keduanya per level:

```
// Variabel soal sudah disiapkan — JANGAN ditulis ulang:
//   umur = 20 (lalu diuji juga 17 dan 15)
// Tulis percabangannya saja. Tugasmu: buat `status` berisi "nyala"/"padam"...
```

### Pelajaran proses

- **Cacat lintas-perbatasan tidak bisa ditemukan dengan membaca satu berkas.**
  Tiga berkas terlihat benar sendirian; yang salah adalah apa yang TIDAK
  disebut di antaranya. Jejaki data dari ujung ke ujung.
- **Pesan galat bisa menunjuk ke tempat yang salah.** "variabel umur belum
  dibuat" terdengar seperti masalah kode pemain, padahal penyebabnya satu
  properti yang hilang di dalam sandbox.
- **Dev server memegang modul dari saat ia mulai.** Setelah menyunting berkas
  sandbox, restart server dan hapus `.next` sebelum menyimpulkan perbaikan
  gagal — dua kali di sesi ini "perbaikan tidak bekerja" ternyata server lama.
- **Jangan menaruh komentar atau backtick di dalam template literal
  `dokumen.ts`/`skrip-worker.ts`.** Isinya dikirim sebagai teks ke peramban,
  jadi komentar yang sah di TypeScript bisa menjadi galat sintaks di sana.
- **Perbaiki dulu penyebab yang bisa dibuktikan, jangan menumpuk dugaan.**
  Beberapa jam terbuang karena menyalahkan cache, `namaAmbil`, dan `closure`,
  padahal satu baris `dengan` yang hilang menjelaskan SEMUA gejala sekaligus.


## P4 (Perulangan) — batas jujur "periksa dari keluaran"

P4 **tidak** menambah mesin baru. Perulangan menghasilkan DERETAN nilai, dan
pemeriksa `console` sudah membandingkan urutan — jadi ia justru alat yang tepat.
Yang ditambahkan hanyalah cara memakai `jalan` untuk tujuan berbeda: bukan
"keadaan berbeda", melainkan **jumlah putaran berbeda**.

```ts
jalan: [
  { dengan: { jumlah: 5 }, harap: { tipe: 'console', urutan: ['1','2','3','4','5'] } },
  { dengan: { jumlah: 3 }, harap: { tipe: 'console', urutan: ['1','2','3'] } },
  { dengan: { jumlah: 1 }, harap: { tipe: 'console', urutan: ['1'] } },
]
```

Batas mati (`i <= 5`) lolos kondisi pertama dan GAGAL dua kondisi berikutnya.

### Batas yang diakui terang-terangan

Lima baris `console.log` ditulis tangan TIDAK bisa dibedakan dari `for` yang
benar, oleh pemeriksa mana pun yang membaca KELUARAN. Menolaknya butuh pemeriksa
yang membaca KODE SUMBER — rapuh dan mudah diakali, jadi tidak dibuat.

Gantinya, jumlah putaran SELALU berasal dari variabel suntikan, sehingga menulis
tangan berarti harus menyesuaikan tiga kali — pekerjaan yang jelas lebih besar
daripada satu `for`. Untuk akumulasi, `break`, `continue`, dan faktorial, hasilnya
satu angka sehingga pemeriksa `nilai` sudah ketat dan penulisan tangan mustahil.

### Empat jawaban keliru yang TIDAK benar-benar salah

Ini temuan yang paling berguna, dan semuanya ditangkap `tests/konten.test.ts`
§8-2 ("minimal 3 jawaban keliru, SEMUANYA gagal"):

| Level | Jawaban "keliru" | Kenapa hasilnya sama |
| --- | --- | --- |
| L16 | `while (total < batas) { total += i }` tanpa `i++` | Menambah `i` yang tetap 1 = menambah 1. Hasilnya tepat sama. |
| L18 | periksa SEBELUM menaikkan; `while (berhentiDi < target)` | Semua berakhir di angka target, hanya berbeda jumlah putaran. |
| L21 | `for (let i…) { for (let i…) }` | `let` membuat variabel BARU di lingkup dalam — bukan kesalahan. |
| L17 | (skor) | Bukan salah, hanya turun dari 11 ke 10. |

Pelajaran: **kalau `salahUmum` gagal ditolak, jangan dulu menuduh pemeriksa
longgar.** Periksa apakah soalnya memang membedakan kedua jawaban. Di L16 dan
L18 jawabannya TIDAK — dan itu cacat SOAL, bukan cacat mesin. Perbaikannya:
ganti ke penjumlahan kuadrat (L16), dan pakai target ganjil agar langkah `+= 2`
melompati nilainya (L18).

Batas jujur yang tersisa: urutan "periksa dulu, baru naikkan" tidak terlihat dari
hasil akhir. Soal L18 tidak mengklaim mengujinya, dan komentar di berkasnya
mengatakan begitu.

### Adegan P4 dipilih dari sifat materi

Perulangan adalah **satu pekerjaan diulang, hasilnya bertambah**. Empat pola saja:

1. **Berkelipatan** — makhluk sebanyak jumlah putaran (tahap 1–2).
2. **Wadah yang terisi** — papan angka besar, untuk akumulasi (tahap 3).
3. **Berhenti lebih awal** — deretan panjang yang berhenti di tengah (`break`).
4. **Yang dilewati** — makhluk yang TIDAK muncul di antara yang muncul (`continue`).

`variabelAngka` sengaja hanya dipakai di level akumulasi. Memasang papan angka di
25 level akan membuat P4 terlihat seperti P2.

Agar adegan benar-benar bergerak, variabel yang menggerakkannya HARUS dibuat
solusi dan ikut diperiksa: L7 memakai `banyakLebah`, L25 memakai `petani`. Tanpa
itu adegan diam walau jawabannya benar.

### Pelajaran pengujian: jangan nilai balon dengan `/tepat/`

Balon penolakan berbunyi **"Belum tepat. Dengan jumlah = 3 — …"**. Regex
`/tepat/` cocok dengan kata di dalamnya, sehingga enam penolakan yang BENAR
dilaporkan sebagai "jawaban keliru diterima". Nilailah dari AWALAN pesan:

```js
function diterima(p) { return /^(tepat sekali|hebat|mantap|lulus|benar sekali)/i.test(p.trim()) }
function ditolak(p)  { return /^belum/i.test(p.trim()) }
```

Ini kesalahan kedua dari jenis yang sama setelah `[data-lampu-nyala]` karangan:
**penguji yang salah membuat aplikasi yang benar terlihat rusak.**





