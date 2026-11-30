# TEMUAN MESIN M6 — TIMER MAYA DAN `await`

Semua angka di sini berasal dari skrip yang ikut di-commit, bukan diduga:

| Skrip | Yang diukur |
|---|---|
| `scripts/_cek-api-m6-baru.ts` | 18 bentuk API yang akan dipakai 30 level M6 |
| `scripts/_selidik-await-timer2.ts` | apakah `await` pada timer maya bisa diselesaikan |
| `scripts/_selidik-tanpa-await.ts` | apakah "tanpa await" bisa dibedakan |
| `scripts/_selidik-gantung.ts` | penggantungan pada jalur DOM |

---

## Keadaan mesin setelah perbaikan

Timer maya terpasang di **tiga** jalur:

| Jalur | Berkas | Waktu dimajukan oleh |
|---|---|---|
| peramban (shim) | `shim-dom.ts` | `__majuWaktu(tunggu)` dari `skrip-worker.ts` |
| jsdom (rapor) | `panggung-node.ts` | `waktuMaya.maju(tunggu)` |
| `vm` (pengambil variabel) | `jalankan-uji.ts` | **tidak pernah** — memang tidak perlu |

Urutannya sama di semua jalur: jalankan kode → picu → tunggu pendengar `async` →
majukan waktu → ambil HTML.

`setTimeout` untuk pemain sekarang ADA juga di jalur `vm`. Tanpa itu, lima bentuk uji
M6 berhenti dengan "setTimeout is not defined" padahal jawabannya benar.

---

## TEMUAN 1 — `await` pada timer maya MENGGANTUNG (jalan buntu)

```js
function tunggu(ms) {
  return new Promise(function (selesai) { setTimeout(selesai, ms) })
}
await tunggu(30)     // <- MENGGANTUNG
```

Sebabnya: waktu baru dimajukan **sesudah** kode pemain selesai, sedangkan `await`
menunggu timer yang hanya berjalan kalau waktu dimajukan. Jalan buntu.

**Ini penting karena `tunggu()` adalah pola paling wajar di setiap tutorial.**

## TEMUAN 2 — pemajuan otomatis DISELIDIKI DAN DITOLAK

Dicoba "kemungkinan A": majukan waktu otomatis dari `setImmediate` saat seluruh
microtask habis.

| Kasus | tanpa-auto | auto |
|---|---|---|
| `await tunggu(30)` | `[selesai]` | `[selesai]` |
| `setTimeout` tanpa await (penjadwal) | `[A,B]` | `[]` |
| `await new Promise(() => {})` | `[]` | `[]` |

Pemajuan otomatis **menyelesaikan** `await tunggu(30)` tetapi **menghapus hasil timer
penjadwal** — justru bentuk yang benar. Jadi ia DITOLAK: memperbaiki satu bentuk dengan
merusak bentuk lain bukan perbaikan.

## TEMUAN 3 — "async function tanpa await" TIDAK BISA DIBEDAKAN

```js
async function lambat() { await Promise.resolve(); el.textContent = "berubah" }
lambat()        // tanpa await — seharusnya GAGAL
```

Hasil terukur: **LULUS**. Sebabnya `jalankanDomDiNode` melakukan `await import('jsdom')`
dan pekerjaan async lain yang memberi microtask cukup waktu, sehingga handler yang TIDAK
ditunggu tetap selesai sebelum HTML diambil.

**Akibat untuk penulisan soal: pemeriksa berbasis DOM TIDAK BISA mengajarkan "kamu harus
menunggu" pada Promise yang selesai dalam satu putaran microtask.** Yang bisa dibedakan
hanya jeda yang lebih lama dari itu (yaitu timer).

Kontrol negatif yang mengandalkan microtask saja akan **lolos secara palsu** — dan kontrol
negatif yang lolos lebih berbahaya daripada tidak ada kontrol, karena ia memberi rasa aman.

---

## KEPUTUSAN DESAIN YANG MENGIKUTINYA

Ini yang menentukan bentuk seluruh 30 level M6. Ditulis di sini supaya tidak
diperdebatkan ulang di tengah penulisan.

### 1. DIDUKUNG dan menjadi inti materi

| Bentuk | Catatan |
|---|---|
| `await` pada `Promise.resolve(...)` | selesai sendiri |
| `await` pada `new Promise(r => r(...))` | selesai sendiri |
| `await` pada `async function` | selesai sendiri |
| `await Promise.all([...])` | didukung |
| `try/catch` mengelilingi `await` yang ditolak | didukung |
| `.then` TUNGGAL | didukung |
| `.catch` | didukung |
| `setTimeout` sebagai **penjadwal** (tanpa `await`) | didukung, dengan `panggung.tunggu` |
| `clearTimeout` | didukung |
| timer bersarang | didukung |
| handler `async` di `picu` | didukung (sudah diperbaiki) |

### 2. TIDAK DIDUKUNG — dinyatakan terbuka di materi, tidak dipakai di level

| Bentuk | Sebab |
|---|---|
| `await` pada `setTimeout` | jalan buntu (temuan 1) |
| `.then` BERANTAI tanpa `await` | perilaku JavaScript yang benar; mengajarkannya sebagai "boleh" menyesatkan |
| `await` pada Promise yang tidak pernah selesai | mesin berhenti di batas waktu; bukan galat pemain |
| `setInterval` | belum ada di shim |
| `fetch` | tidak ada di sandbox |
| waktu nyata (`Date.now` maju) | timer maya; yang diajarkan URUTAN, bukan durasi |

### 3. Batas yang harus dinyatakan di materi, bukan disembunyikan

Materi M6 wajib menyebut sekali, dengan bahasa pemain:

- Timer di sini **maya**. Yang diajarkan adalah URUTAN ("yang lebih kecil berjalan lebih
  dulu"), bukan durasi ("tunggu 2 detik"). Contoh tidak boleh mengklaim waktu nyata.
- `await` dipakai untuk menunggu **pekerjaan yang menyelesaikan dirinya**, bukan untuk
  menunggu timer. Untuk menjadwalkan sesuatu, pakai `setTimeout` tanpa `await`.

### 4. Bentuk level "kamu harus menunggu" — dan batasnya yang terukur

Pertanyaan ini dijawab tuntas oleh `scripts/_selidik-bisa-dibedakan.ts`, yang
menguji SETIAP pasangan (benar vs salah) yang mungkin diajarkan:

| Pasangan | Bisa dibedakan? | Terukur |
|---|---|---|
| `await f()` vs `f()` pada `async function` | **BISA** | benar `"isi"`, salah `"[object Promise]"` |
| `await p` vs `p.then()` saja (nilai dibaca sesudahnya) | **BISA** | benar `"terisi"`, salah `"awal"` |
| `setTimeout` lalu `tulis langsung` vs `tulis di dalam timer` | TIDAK | keduanya `"terisi"` |
| handler `async` dengan `await` vs tanpa `await` | TIDAK | keduanya `"dua"` |

**Jadi cara menguji "menunggu" adalah NILAI, bukan WAKTU.** `await` menghasilkan
nilai; kalau pemain tidak menunggu, ia memegang Promise (`[object Promise]`) atau
nilai lama. Itu terlihat di DOM dan tidak bergantung pada waktu dinding.

Kontrol negatif berbasis handler timer DITOLAK karena tidak membedakan apa pun —
dan kontrol negatif yang lolos lebih berbahaya daripada tidak ada kontrol, karena
ia memberi rasa aman palsu.

Bentuk yang BEKERJA untuk level "menunggu" (terukur di `_cek-api-m6-baru.ts`):

```js
// pemain HARUS menunggu, karena nilainya dipakai
async function ambilNilai() {
  return 42
}
let hasil = await ambilNilai()
document.querySelector("#nilai").textContent = String(hasil)
```

Tanpa `await`, `String(hasil)` menjadi `"[object Promise]"` — terlihat jelas di
layar, dan dijelaskan di materi sebagai itulah yang terjadi.

Bentuk yang TIDAK membedakan (jangan dipakai sebagai kontrol negatif):

```js
async function lambat() { await Promise.resolve(); el.textContent = "x" }
lambat()      // LULUS juga — tidak bisa dibedakan
```

---

## Gerbang yang harus dijalankan untuk M6

| Gerbang | Perintah | Harus |
|---|---|---|
| API | `npx tsx scripts/_cek-api-m6-baru.ts` | semua bentuk sesuai harapan |
| timer maya | `npx tsx scripts/_uji-timer-maya.ts` | `SEMUA_TIMER_SESUAI` |
| dua jalur timer | `npx tsx scripts/_dua-jalur-timer.ts` | `DUA_JALUR_TIMER_SEPAKAT` |
| handler async | `npx tsx scripts/_uji-handler-async.ts` | `SEMUA_JALUR_MENUNGGU` |
| await ditunggu | `npx tsx scripts/_selidik-tunggu.ts` | semua `await` LULUS |
| pagar tiruan | `node scripts/_uji-pagar-tiruan.mjs` | `PAGAR_BERGIGI` |
| seluruh tes | `npx vitest run` | semua lulus |
| tipe | `npx tsc --noEmit` | bersih |
