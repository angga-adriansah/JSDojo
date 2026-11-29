# TEMUAN MESIN UNTUK M6 — Async-1: Promise & await

Diukur dengan skrip, bukan diduga. Semua angka di bawah berasal dari keluaran
skrip yang disebutkan, dan skripnya ikut di-commit supaya bisa dijalankan ulang.

## STATUS: SEMUA CACAT SUDAH DIPERBAIKI

| Cacat | Keadaan | Bukti |
|---|---|---|
| 1. `__tunggu` tidak pernah di-await | **DIPERBAIKI** | `scripts/_selidik-tunggu.ts` |
| 2. Handler `async` tidak ditunggu | **DIPERBAIKI** | `scripts/_uji-handler-async.ts` |
| 3. `setTimeout` tidak ada di shim | **DIPERBAIKI** (timer maya) | `scripts/_uji-timer-maya.ts` |
| 4. Pembungkus pendengar merusak `removeEventListener` | **DIPERBAIKI** | `scripts/_selidik-remove-jsdom.ts` |
| 5. Dokumen tiruan kurang lengkap | **DIPERBAIKI** | `tests/dokumen-tiruan-sepadan.test.ts` |

---

## Cacat 1 — `__tunggu` tidak pernah di-await

**Jauh lebih parah daripada yang tercatat semula.** Catatan lama menyebut hanya
`.then` BERANTAI yang gagal. Terukur dengan `scripts/_selidik-tunggu.ts`:
**SEMUA** `await` dan **SEMUA** `.then` gagal, termasuk yang tunggal.

```
let hasil = 0
await Promise.resolve()
hasil = 7                            ->  "Variabel hasil tidak ditemukan"
```

Sebabnya: `jalankan` menyimpan penunggu ke `kotak.__tunggu`, lalu **langsung
membaca variabel**. Grep menemukan dua penulis dan NOL pembaca.

**Perbaikan:** `jalankan` dijadikan `async`, dan `__tunggu` benar-benar
di-`await`. `__tunggu` menunggu janji `__selesai` itu sendiri (bukan memutar
`setImmediate` dengan jumlah tak tentu), dengan batas waktu nyata supaya
`new Promise(() => {})` tidak menggantung tes selamanya.

**Hasil sekarang:** semua `await` lulus.

### `.then` BERANTAI tetap gagal — dan itu BENAR

Setelah perbaikan, `.then` berantai masih gagal. Sebelum menyebutnya cacat,
dibuktikan dulu dengan `scripts/_selidik-then.ts`, yang menjalankan kode yang
SAMA di Node biasa (tanpa sandbox):

| Bentuk | Node biasa | Sandbox |
|---|---|---|
| `.then` berantai, tidak diawait | `hasil=0` | GAGAL — **SEPAKAT** |
| `.then` berantai, DIAWAIT | `hasil=7` | LULUS — **SEPAKAT** |
| `.then` tunggal, DIAWAIT | `hasil=7` | LULUS — **SEPAKAT** |

**Sandbox sudah berperilaku persis seperti JavaScript.** Jadi `.then` berantai
yang tidak di-await memang tidak dijamin selesai — itu pelajaran, bukan cacat.
**Materi M6 harus mengajarkan `await`**, dan tidak boleh memberi level yang
jawaban benarnya bergantung pada `.then` berantai tanpa `await`.

---

## Cacat 2 — handler `async` tidak ditunggu

`dispatchEvent` mengembalikan `true/false`, BUKAN janji yang dikembalikan
pendengar. Jadi pendengar `async` baru berjalan setelah HTML diambil.

**Perbaikan ada di TIGA jalur, dan ketiganya diuji terpisah** karena satu jalur
yang benar bisa menutupi jalur lain yang rusak:

| Jalur | Berkas | Status |
|---|---|---|
| jsdom (rapor) | `panggung-node.ts` | MENUNGGU |
| shim (peramban) | `shim-dom.ts` + `skrip-worker.ts` | MENUNGGU |
| pemeriksa penuh | `periksa.ts` | MENUNGGU |

Bukti: `scripts/_uji-handler-async.ts` → `SEMUA_JALUR_MENUNGGU`.

### Cacat turunan yang ditemukan saat memperbaikinya

Pembungkus `addEventListener` sempat dipasang **setelah** kode pemain berjalan,
sehingga pemain mendaftar lewat versi asli dan tidak ada janji yang terkumpul.
Gejalanya menyesatkan: tanpa galat, halaman hanya "tidak berubah". Urutannya
sekarang: pasang pembungkus → jalankan kode → picu → tunggu → majukan waktu →
ambil HTML.

### Cacat 4 — pembungkus itu MERUSAK `removeEventListener`

Terukur dengan `scripts/_selidik-remove-jsdom.ts`:

```
tanpa pembungkus  ->  #kotak = "Kotak"   (benar)
dengan pembungkus ->  #kotak = "Merah"   (salah)
```

`removeEventListener` mencocokkan fungsi yang DIDAFTARKAN. Kita mendaftarkan
`bungkus`, bukan `saatMerah`, jadi tidak ada yang dicabut. Akibatnya **M5 level
24 menjadi mustahil** — di rapor saja, karena di peramban jawaban yang sama
BENAR.

**Perbaikan:** `removeEventListener` juga diganti. Ia mencari pembungkus yang
kita daftarkan untuk pendengar itu (dipetakan per simpul + jenis kejadian +
nomor urut identitas, BUKAN `String(fungsi)`) lalu meneruskannya ke versi asli.

Pelajaran umum: **setiap pembungkus yang mengubah argumen pendaftaran HARUS
mengubah pencabutannya juga.**

---

## Cacat 3 — `setTimeout` tidak ada di shim

Shim tidak pernah menyediakan `setTimeout`, sehingga materi async melempar
`setTimeout is not defined` di **peramban**, sementara di Node (jsdom) fungsi
itu ADA dan tesnya hijau. Kelas cacat "lulus di tes, gagal di peramban".

**Perbaikan: TIMER MAYA, bukan timer nyata.**

KENAPA MAYA: PERIKSA harus di bawah 50 ms dan hasilnya harus sama setiap kali.
Timer nyata membuat keduanya mustahil — kode "tunggu 200 ms" akan memakan 200 ms
dan bisa berlomba dengan pengambilan HTML.

Cara kerja: `setTimeout` hanya MENCATAT tugas pada waktu maya. Saat
`panggung.tunggu` dimajukan, tugas yang jatuh tempo dijalankan berurutan menurut
waktu lalu urutan pendaftaran — deterministik dan 0 ms.

Diimplementasikan di DUA tempat (`shim-dom.ts` dan `panggung-node.ts`) karena
jalurnya memang terpisah, dan **dibuktikan sepakat** oleh
`scripts/_dua-jalur-timer.ts` → `DUA_JALUR_TIMER_SEPAKAT` (5 kasus: satu timer,
urutan, bersarang, `clearTimeout`, setelah `await`).

Perilaku yang diuji (`scripts/_uji-timer-maya.ts` → `SEMUA_TIMER_SESUAI`):
tersedia, tidak berjalan sendiri, urutan menurut waktu, FIFO saat waktu sama,
timer bersarang, `clearTimeout`, dan timer berulang tidak menggantung
(batas 1000 putaran).

**AKIBAT YANG HARUS DIKATAKAN TERBUKA DI MATERI:** tidak ada waktu sungguhan
yang berjalan. Yang diajarkan adalah URUTAN, bukan durasi. Contoh tidak boleh
mengklaim "tunggu 2 detik" seolah waktu nyata berlalu.

`Date.now` TIDAK diganti: mengganti jam membuat `Date.now()` pemain melompat
tanpa sebab yang terlihat.

---

## Cacat 5 — dokumen tiruan jalur `vm` kurang lengkap

`buatDokumenTiruan()` di `jalankan-uji.ts` dipakai supaya baris DOM pemain tidak
melempar sebelum pengambil variabel berjalan. Ia tidak bisa mengimpor
`shim-dom.ts` (bentuknya string JS untuk Web Worker), jadi daftar metodenya
ditulis ulang — dan menyimpang.

Terukur, **empat level mustahil** dibaca sebagai "kode pemain salah" padahal
jawabannya benar:

| Level | Galat |
|---|---|
| M3 L11 | `classList.toggle is not a function` |
| M3 L20 | `Cannot set properties of undefined (setting 'textContent')` |
| M4 L7 | `menu.insertBefore is not a function` |
| M5 L24 | `#kotak` berubah "Merah" — `removeEventListener` tidak mencabut |

Dua perbaikan:
1. Daftar metode dilengkapi, dan **simpul diingat per selektor** (`simpulUntuk`)
   supaya `querySelector("#merah")` dua kali memberi objek yang SAMA — syarat
   agar pasang-lalu-lepas pendengar bekerja.
2. Pagar permanen `tests/dokumen-tiruan-sepadan.test.ts` membandingkan daftar
   metode **dari objek sungguhan** (bukan dari teks berkas) antara shim dan
   dokumen tiruan.

### Pagar pertama TIDAK BERGIGI — dan itu tertangkap

Versi pertama pagar itu membaca sumber dengan regex. Hasilnya selalu lulus,
termasuk ketika sebuah metode sengaja dihapus. `scripts/_uji-pagar-tiruan.mjs`
menyuntikkan cacat ke salinan berkas dan memastikan pagar GAGAL; di situlah
ternyata pagarnya tidak bergigi.

Versi sekarang membandingkan objek, dan skrip itu membuktikannya:
`PAGAR_BERGIGI` (3/3 metode yang dihapus tertangkap).

**Pelajaran yang berlaku untuk semua pagar di proyek ini: pagar harus dibuktikan
bisa gagal. Pagar yang tidak pernah gagal tidak menjaga apa pun.**

---

## Yang tetap TIDAK didukung — dan tidak akan diajarkan di M6

| Bentuk | Sebab |
|---|---|
| `fetch` / jaringan | tidak ada di sandbox; tidak deterministik |
| `setInterval` | belum ada di shim; timer berulang memakai `setTimeout` bersarang |
| `.then` berantai tanpa `await` | perilaku JavaScript yang benar; mengajarkannya sebagai "boleh" akan menyesatkan |
| janji yang tidak pernah selesai | mesin berhenti di batas waktu; BUKAN galat pemain |
| waktu nyata (`Date.now` maju) | timer maya; yang diajarkan urutan, bukan durasi |

---

## Gerbang yang dipakai untuk M6

| Gerbang | Perintah | Harus |
|---|---|---|
| timer maya | `npx tsx scripts/_uji-timer-maya.ts` | `SEMUA_TIMER_SESUAI` |
| dua jalur timer | `npx tsx scripts/_dua-jalur-timer.ts` | `DUA_JALUR_TIMER_SEPAKAT` |
| handler async | `npx tsx scripts/_uji-handler-async.ts` | `SEMUA_JALUR_MENUNGGU` |
| await ditunggu | `npx tsx scripts/_selidik-tunggu.ts` | semua `await` LULUS |
| shim vs Node | `npx tsx scripts/_selidik-then.ts` | semua SEPAKAT |
| pagar tiruan | `node scripts/_uji-pagar-tiruan.mjs` | `PAGAR_BERGIGI` |
| seluruh tes | `npx vitest run` | 33 berkas lulus |
| tipe | `npx tsc --noEmit` | bersih |
