# Temuan: global Node terjangkau dari kode pemain (cacat keamanan)

Cacat ke-9, dan satu-satunya yang berdampak pada **keamanan deploy**, bukan
hanya pada penilaian jawaban.

## Gejala

`jalankan-uji.ts` menyatakan dengan tegas:

```js
// Tidak ada require, process, fetch, fs — hanya yang dibutuhkan materi P1–M7
```

Jalur `vm` memang benar (terukur bersih). Tetapi **jalur jsdom** tidak.
`panggung-node.ts` menjalankan kode pemain lewat `new Function`, yang tidak
punya kotak sendiri — ia melihat global proses Node.

Terukur (`scripts/_selidik-fetch-jsdom.ts`, `_selidik-fetch-parah.ts`):

| Yang dilihat kode pemain | Nilai | Akibatnya |
|---|---|---|
| `typeof fetch` | `function` | `fetch("http://127.0.0.1:1/x")` menjawab **"fetch failed"** — permintaan BENAR-BENAR dikirim. Itu SSRF. |
| `typeof process.exit` | `function` | satu baris **mematikan server** |
| `typeof process.env` | `object` | **82 kunci terbaca** — kredensial deploy, token DB |
| `typeof process.binding` | `function` | bisa menembus ke native |
| `typeof require` | `undefined` | satu-satunya yang tertutup |

Ini bukan risiko teoretis: kode pemain datang dari kolom editor, dan aplikasi
ini akan di-deploy.

## Kenapa baru ketahuan sekarang

Tidak ada tes yang pernah menanyakan "apa yang TIDAK boleh terlihat". Semua pagar
yang ada memeriksa apakah jawaban BENAR dinilai benar dan jawaban SALAH dinilai
salah. Kebocoran tidak mengubah keduanya — ia hanya menambah kemampuan yang
tidak seharusnya ada, sehingga 556 tes tetap hijau.

Ketemu justru dari efek samping: saat mengukur `fetch` tiruan untuk M7, kode
pembanding tanpa tiruan berhenti dengan `Failed to parse URL from /api/burung`.
Kalimat itu berasal dari `fetch` Node, bukan dari "tidak ada fetch" — dan itulah
petunjuknya.

## Perbaikan

Nama berbahaya dijadikan **parameter `new Function` bernilai `undefined`**.
Parameter membayangi global, jadi di dalam badan fungsi nama itu benar-benar
tidak ada:

```js
process, require, global, globalThis, Buffer, module,
__dirname, __filename, setImmediate, queueMicrotask,
fetch, XMLHttpRequest, WebSocket, navigator
```

Sesudah perbaikan, terukur:

```
typeof process   -> undefined
process.env      -> "Cannot read properties of undefined"
fetch(url)       -> "fetch is not a function"      (bukan lagi "fetch failed")
```

Bedanya penting: **"fetch failed"** berarti jaringan sudah tersentuh;
**"fetch is not a function"** berarti tidak pernah ada permintaan.

## Kenapa bukan `vm`

Memindahkan seluruh jalur DOM ke `vm` akan mengubah perilaku jsdom yang sudah
dijaga 556 tes, dan jsdom butuh `window` sungguhan. Menutup nama yang berbahaya
jauh lebih kecil risikonya, dan cukup berdasarkan pengukuran.

## `require` tetap didaftarkan walau sudah `undefined`

Supaya perilakunya tidak bergantung pada versi Node. Kalau suatu saat Node
mengeksposnya lagi, parameter ini tetap menutupnya.

## M7 tetap bisa mengajarkan `fetch`

`suntikan` **menang** atas daftar terlarang: bila soal mengirim `fetch` tiruan,
nama itu dikeluarkan dari daftar dan tiruannya yang dipakai. Jadi yang tertutup
hanya `fetch` **sungguhan** — tepat seperti yang diputuskan di
`docs/_keputusan-m7-fetch.md`. Terukur: `fetch` tiruan tetap bekerja.

## Pagar

`tests/sandbox-global-tertutup.test.ts` — 6 tes, dan `scripts/_uji-pagar-global.ts`
membuktikan pagarnya **bergigi**: dengan tambalan dicabut, **4 dari 6** tes
menjadi merah; dipulihkan, 6 hijau lagi.

Tes itu juga memastikan penutupan ini **tidak berlebihan**: `document` dan
`setTimeout` tetap tersedia, dan `fetch` tiruan tetap bisa dipasang.
