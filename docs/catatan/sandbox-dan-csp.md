# Catatan: sandbox kode pemain & Content-Security-Policy

Status: **selesai dan terbukti di build produksi.**

## Gejala yang ditemukan

Saat uji browser P8 dijalankan terhadap `next start` (build produksi, bukan
`npm run dev`), **setiap level** menjawab:

> Kodemu berhenti karena kesalahan: Evaluating a string as JavaScript violates
> the following Content Security Policy directive because 'unsafe-eval' is not
> an allowed source of script: script-src 'self' 'unsafe-inline'

Artinya seluruh materi tidak bisa dimainkan di produksi, padahal di server
pengembangan semuanya normal. Penyebabnya: CSP hanya dipasang ketika
`NODE_ENV === 'production'` (keputusan lama, karena HSTS di localhost akan
mengunci peramban ke https selamanya).

## Akar masalah — dua lapis

1. Kode pemain dijalankan dengan `new Function(...)` di dalam Web Worker. CSP
   menggolongkan itu sebagai `eval`, jadi sandbox **wajib** punya
   `'unsafe-eval'`. Ini bukan kelonggaran yang bisa dihindari: menjalankan kode
   pemain adalah inti produknya.

2. Halaman situs **haram** punya `'unsafe-eval'` — itu pagar utama terhadap
   skrip sisipan (XSS).

3. Iframe sandbox dulu dimuat lewat `srcdoc`, lalu sempat dicoba lewat `blob:`
   yang dibuat halaman induk. **Keduanya mewarisi policy container halaman
   induk.** CSP hanya bisa *diperketat* oleh dokumen anak, tidak pernah
   *diperlonggar* — jadi `<meta>` CSP di dalam dokumen sandbox tidak berdaya.

## Perbaikan

Dokumen sandbox disajikan sebagai **respons HTTP sungguhan** dari rute
`/sandbox` (`src/app/sandbox/route.ts`). Karena respons sendiri, ia punya
policy container sendiri, sehingga CSP-nya boleh memuat `'unsafe-eval'` tanpa
memberikannya kepada halaman situs mana pun.

- `cspSandbox` (khusus `/sandbox`):
  `default-src 'none'; script-src 'unsafe-inline' 'unsafe-eval' blob:;
  worker-src blob:; connect-src 'none'; img-src 'none';
  style-src 'unsafe-inline'; base-uri 'none'; form-action 'none';
  frame-ancestors 'self'`
- `cspProduksi` (situs): `frame-src 'self'`, **tanpa** `unsafe-eval`, tetap
  `frame-ancestors 'none'`.
- `src/lib/sandbox/jalankan.ts` memakai `el.src = '/sandbox'`.
- Iframe tetap `sandbox="allow-scripts"` **tanpa** `allow-same-origin` →
  bagi kode pemain origin tetap buram: cookie, localStorage, dan DOM induk
  tetap tidak terjangkau.

## Jebakan Next.js yang sempat menipu

Menaruh aturan `{ source: '/sandbox' }` **di atas** `{ source: '/:path*' }`
TIDAK bekerja. Next.js **menggabungkan** header dari **semua** aturan yang
cocok, bukan memakai yang pertama. Akibatnya `/sandbox` tetap menerima
`X-Frame-Options: DENY` (yang justru memblokir iframe-nya sendiri) dan CSP
situs.

Yang berhasil: aturan umum harus **mengecualikan** `/sandbox` lewat regex:

```js
{ source: '/sandbox', headers: headerSandbox },
{ source: '/((?!sandbox).*)', headers: headerKeamanan },
```

## Bukti

| Uji | Hasil |
| --- | --- |
| `scripts/_uji-csp-sandbox.mjs` (produksi) | **LULUS 19 GAGAL 0** |
| `scripts/_diag-sandbox-prod.mjs` | balon "Tepat sekali!", `galat: null` |
| `scripts/_uji-keamanan.mjs` (produksi) | **LULUS 23 GAGAL 0** |

`_uji-csp-sandbox.mjs` membuktikan pembagian dari **dua arah**:

- `/sandbox` **punya** `unsafe-eval` → sandbox bisa menjalankan kode
- halaman situs **tidak** punya `unsafe-eval` → pagar XSS tetap utuh
- `/sandbox` **tidak** kena `X-Frame-Options: DENY` → iframe tidak diblokir
- beranda **tetap** kena `DENY` → anti-clickjacking tetap berlaku

Tanpa uji dua arah itu, "perbaikan" berikutnya bisa saja menambahkan
`unsafe-eval` ke seluruh situs: sandbox jalan, uji lama tetap hijau, padahal
pagarnya sudah jebol.

## Pelajaran

- Uji browser **wajib** dijalankan minimal sekali terhadap `next start`, bukan
  hanya `npm run dev`, untuk apa pun yang menyentuh CSP atau sandbox.
- `X-Frame-Options: DENY` global memblokir iframe milik sendiri. Rute yang
  memang perlu ditanam butuh pengecualian eksplisit.
- `srcdoc` dan `blob:` dari induk sama-sama mewarisi CSP induk. Hanya respons
  HTTP ber-origin sendiri yang bisa punya CSP lebih longgar.
