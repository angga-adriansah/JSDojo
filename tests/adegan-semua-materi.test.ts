/*
 * TES KONTEN ADEGAN — UNTUK SEMUA MATERI, BUKAN HANYA P1.
 *
 * ==================================================================
 * KENAPA BERKAS INI DIPISAH DARI `adegan-konten-p1.test.ts`
 * ==================================================================
 *
 * Berkas P1 itu memeriksa aturan khusus P1: daftar variabel teks yang ditulis
 * tangan untuk 25 level pertama. Saat P2 ditambahkan, aturan yang SAMA
 * (setiap level punya adegan, teks ditampilkan sebagai tag, angka besar tidak
 * dipotong jadi hewan) perlu berlaku juga — tetapi daftar variabel teksnya
 * berbeda.
 *
 * Menyalin seluruh berkas P1 lalu mengganti namanya adalah cara yang salah:
 * dua salinan aturan yang sama akan menyimpang. Jadi yang umum diperiksa di
 * sini untuk SEMUA materi, dan yang khusus tetap di berkas P1.
 *
 * CARA MEMERIKSA TANPA MENEBak RASA:
 *   Mesin hanya bisa memeriksa aturan yang BISA SALAH SECARA OBJEKTIF:
 *
 *   1. Tidak ada level tanpa adegan.
 *   2. `jumlah` berupa nama variabel HARUS variabel yang memang ada di level
 *      itu (dibuat di `solusiAcuan`). Kalau tidak, mesin membaca `undefined`
 *      dan adegan tampil kosong tanpa satu pun pesan galat.
 *   3. Variabel yang dipakai sebagai `jumlah` harus berupa ANGKA, bukan teks —
 *      teks akan dihitung panjang hurufnya dan menghasilkan hewan yang tidak
 *      ada hubungannya dengan soal (pola lama yang ditegur pemilik).
 *   4. Variabel yang dipakai `variabelAngka`/`tag` juga harus ada.
 *   5. Jumlah tetap tidak boleh melebihi BATAS_MAKHLUK.
 */
import { describe, expect, it } from 'vitest'

import { semuaModul } from '@konten/index'
import { BATAS_MAKHLUK } from '@/lib/adegan'

/** Semua nama variabel yang DIBUAT di kode solusi (let/const/var). */
function variabelDibuat(kode: string): Set<string> {
  const hasil = new Set<string>()
  const pola = /\b(?:let|const|var)\s+([A-Za-z_$][\w$]*)/g
  let cocok: RegExpExecArray | null
  while ((cocok = pola.exec(kode)) !== null) hasil.add(cocok[1])
  return hasil
}

/**
 * Variabel yang DISIAPKAN SOAL lewat pemeriksa `jalan`.
 *
 * ==================================================================
 * KENAPA ADA — DAN KENAPA BUKAN SEKADAR PELONGGARAN
 * ==================================================================
 *
 * P1/P2 hanya punya pemeriksa `console`/`nilai`, jadi satu-satunya sumber data
 * level adalah kode pemain sendiri: kalau adegan memakai `apel`, `solusiAcuan`
 * WAJIB membuat `apel`. Aturan itu benar dan tetap berlaku.
 *
 * P3 (Percabangan) memakai pemeriksa `jalan`, yang MENYUNTIKKAN nilai awal
 * (`dengan: { umur: 20 }`) supaya kode bisa diuji di beberapa keadaan. Variabel
 * itu justru DILARANG dibuat pemain — kalau dibuat, nilai suntikan tertimpa dan
 * kedua jalan jadi sama, sehingga pemeriksaan cabang tidak bermakna.
 *
 * Karena itu variabel `dengan` ikut dihitung sebagai "tersedia" untuk adegan.
 * Tanpa pengecualian ini, aturan lama akan memaksa penulis konten membuat
 * variabel yang dilarang mesin — dan yang lebih berbahaya, ia akan "memperbaiki"
 * tesnya dengan menghapus pemeriksaannya, bukan dengan memahami sebabnya.
 */
function variabelDisuntik(level: { pemeriksa: unknown }): Set<string> {
  const hasil = new Set<string>()
  const p = level.pemeriksa as { tipe?: string; jalan?: { dengan?: Record<string, unknown> }[] }
  if (p?.tipe !== 'jalan' || !Array.isArray(p.jalan)) return hasil
  for (const j of p.jalan) {
    for (const nama of Object.keys(j.dengan ?? {})) hasil.add(nama)
  }
  return hasil
}

for (const modul of semuaModul) {
  describe(`adegan ${modul.kode} — ${modul.nama}`, () => {
    it('tidak ada level tanpa adegan', () => {
      /*
        Pemilik: "setiap materi ada objectnya". Level tanpa adegan tampil
        sebagai soal teks biasa — persis yang diminta untuk dihindari.
      */
      const tanpa = modul.level.filter((l) => !l.adegan).map((l) => l.nomor)
      expect(tanpa).toEqual([])
    })

    it('setiap adegan punya pesan yang menjelaskan hubungannya dengan kode', () => {
      const rusak = modul.level
        .filter((l) => !l.adegan || !l.adegan.pesan.trim() || l.adegan.makhluk.length === 0)
        .map((l) => l.nomor)
      expect(rusak).toEqual([])
    })

    it('setiap nama variabel di adegan BENAR-BENAR dibuat oleh solusi acuan', () => {
      /*
        CACAT YANG DICEGAH: `jumlah: 'sisa'` padahal variabelnya bernama
        `sisaBarang`. Mesin membaca `undefined`, lalu menampilkan 0 makhluk —
        tanpa galat, tanpa peringatan. Pemain menulis kode benar dan melihat
        adegan kosong, persis keluhan yang pernah dilaporkan.
      */
      const salah: string[] = []
      for (const l of modul.level) {
        if (!l.adegan) continue
        // "Tersedia" = dibuat pemain sendiri ATAU disuntikkan soal lewat `jalan`.
        const dibuat = new Set([...variabelDibuat(l.solusiAcuan), ...variabelDisuntik(l)])
        const dipakai: string[] = []
        for (const m of l.adegan.makhluk) {
          if (typeof m.jumlah === 'string') dipakai.push(m.jumlah)
          if (m.tag) dipakai.push(m.tag)
          if (m.wujud) {
            // wujud memetakan nilai ke rupa; tidak memakai nama variabel, tetapi
            // tag/wujud sering berpasangan. Tidak ada yang perlu diperiksa.
          }
        }
        if (l.adegan.variabelUtama) dipakai.push(l.adegan.variabelUtama)
        if (l.adegan.variabelAngka) dipakai.push(l.adegan.variabelAngka)
        if (l.adegan.variabelTeks) dipakai.push(l.adegan.variabelTeks)
        for (const nama of dipakai) {
          if (!dibuat.has(nama)) salah.push(`L${l.nomor}: "${nama}" tidak dibuat di solusi`)
        }
      }
      expect(salah).toEqual([])
    })

    it('variabel yang dipakai sebagai JUMLAH berisi angka, bukan teks', () => {
      /*
        Aturan dari teguran pemilik: "jangan apel semua kamu buat". Kasus
        konkretnya: `nama = "Budi"` dipakai sebagai jumlah → panjang 4 →
        empat kelinci. Teks tidak boleh menentukan jumlah makhluk.
      */
      const salah: string[] = []
      for (const l of modul.level) {
        if (!l.adegan) continue
        const dibuat = variabelDibuat(l.solusiAcuan)
        for (const m of l.adegan.makhluk) {
          if (typeof m.jumlah !== 'string') continue
          if (!dibuat.has(m.jumlah)) continue // sudah dilaporkan tes di atas
          // Nilai teks dikenali dari tanda kutip sesudah tanda sama dengan.
          const polaTeks = new RegExp(`\\b(?:let|const|var)\\s+${m.jumlah}\\s*=\\s*["'\`]`)
          if (polaTeks.test(l.solusiAcuan)) {
            salah.push(`L${l.nomor}: ${m.jenis}×${m.jumlah} — variabel teks dipakai sebagai jumlah`)
          }
        }
      }
      expect(salah).toEqual([])
    })

    it('adegan tidak menaruh papan tanah saat sudah ada papan angka besar', () => {
      /*
        CACAT YANG DICEGAH (ditemukan di P2-1 lewat tangkapan layar, bukan tes).

        `variabelAngka` sudah menggambar PAPAN BESAR sendiri di langit untuk
        menulis hasil hitungan. Kalau resep adegan juga menaruh makhluk `papan`
        di tanah tanpa label, pemain melihat DUA papan sekaligus: satu berisi
        angka jawabannya, satu lagi kosong bergaris. Pemain wajar mengira yang
        kosong itulah yang seharusnya terisi.

        Papan tanah tetap boleh ada bila ia memang membawa keterangan sendiri
        (`label` atau `tag`) — mis. papan "MIN 17" di level syarat umur.
      */
      const ganda: string[] = []
      for (const l of modul.level) {
        if (!l.adegan?.variabelAngka) continue
        for (const m of l.adegan.makhluk) {
          if (m.jenis === 'papan' && !m.label && !m.tag) {
            ganda.push(`L${l.nomor}: papan tanah kosong di samping papan angka besar`)
          }
        }
      }
      expect(ganda).toEqual([])
    })

    it('jumlah tetap tidak melebihi BATAS_MAKHLUK', () => {
      const berlebih: string[] = []
      for (const l of modul.level) {
        for (const m of l.adegan?.makhluk ?? []) {
          if (typeof m.jumlah === 'number' && m.jumlah > BATAS_MAKHLUK) {
            berlebih.push(`L${l.nomor}: ${m.jenis}×${m.jumlah}`)
          }
        }
      }
      expect(berlebih).toEqual([])
    })

    it('setiap level punya penjelasan, dan contohnya BUKAN jawabannya', () => {
      const tanpaPenjelasan = modul.level.filter((l) => !l.penjelasan).map((l) => l.nomor)
      expect(tanpaPenjelasan).toEqual([])

      /*
        Pemilik: penjelasan memakai kasus LAIN supaya pemain menerapkan
        polanya, bukan menyalin. Kalau kode contoh sama persis dengan solusi,
        level itu kehilangan latihannya.
      */
      const sama = modul.level
        .filter((l) => (l.penjelasan?.contoh?.kode ?? '').trim() === l.solusiAcuan.trim())
        .map((l) => l.nomor)
      expect(sama).toEqual([])
    })

    it('variabel adegan HARUS mengubah yang TERLIHAT di layar', () => {
      /*
        ================================================================
        CACAT YANG DICEGAH — LOLOS KE LAYAR DAN BARU KETAHUAN SAAT UJI PERAMBAN
        ================================================================

        Level M1-3, M1-16, M2-1, M2-7, dan M2-13 memakai `variabelUtama` berupa
        ARRAY HASIL OLAHAN (`hari`, `kali`, `hargaBaru`, `terpilih`, `naik`).
        Niatnya bagus: "adegan mengikuti hasil olahan". Tetapi `variabelUtama`
        hanya menuliskan `kali = 20,50,80` sebagai TEKS KECIL di kepala adegan
        (AdeganMakhluk.tsx baris ~443). Ia TIDAK mengubah jumlah makhluk, tidak
        mengubah tag, dan tidak mengubah papan angka.

        Akibatnya, di peramban, pemain menulis kode yang benar dan adegan
        tetap SAMA PERSIS seperti sebelum dijalankan. `tests/konten.test.ts`
        §8-1/§8-2 tetap hijau karena pemeriksanya memang benar — yang mati hanya
        ADEGANNYA, yaitu justru permintaan inti pemilik ("setiap materi ada
        objectnya, lebih hidup").

        Semua tes di berkas ini lolos untuk level-level itu, karena tes-tesnya
        memeriksa "variabelnya dibuat", bukan "adegannya bergerak". Celah itulah
        yang ditutup di sini.

        ATURAN YANG DITEGAKKAN: adegan harus memberi DAMPAK YANG BISA DILIHAT
        setelah JALANKAN, lewat salah satu jalur yang memang dibaca mesin:

          1. `jumlah: '<nama>'`    → menentukan BANYAKNYA makhluk (harus angka)
          2. `tag: '<nama>'`       → teks di atas kepala satu makhluk
          3. `variabelAngka`       → papan angka besar di langit
          4. `variabelTeks`        → jumlah ditentukan panjang teks
          5. makhluk `wujud`/`wujudDari` → RUPA makhluk berubah
          6. `gerak: 'bergerak'|'muncul'` → ANIMASI aktif setelah JALANKAN

        Catatan penting soal jalur 6: `HalamanLevel.tsx` mengirim
        `belumJalan={pesan === null}` ke `AdeganMakhluk`, dan komponen itu
        mematikan animasi selama `belumJalan`. Jadi `gerak` BUKAN hiasan —
        makhluk benar-benar mulai berdenyut/muncul hanya setelah kode berjalan,
        dan itu terlihat di layar. Karena itu `gerak` dihitung sebagai dampak
        yang sah. Level yang `gerak: 'diam'` (atau tanpa `gerak`) tetap harus
        punya salah satu jalur 1–5, karena pada level seperti itu layar benar-
        benar tidak berubah sama sekali.

        `variabelUtama` SENDIRI TIDAK CUKUP, karena ia hanya label teks.
      */
      const mati: string[] = []
      for (const l of modul.level) {
        const a = l.adegan
        if (!a) continue

        const punyaJumlah = a.makhluk.some((m) => typeof m.jumlah === 'string')
        const punyaTag = a.makhluk.some((m) => Boolean(m.tag))
        const punyaWujud = a.makhluk.some((m) => Boolean(m.wujud) || Boolean(m.wujudDari))
        const beranimasi = Boolean(a.gerak) && a.gerak !== 'diam'
        const hidup =
          punyaJumlah ||
          punyaTag ||
          punyaWujud ||
          beranimasi ||
          Boolean(a.variabelAngka) ||
          Boolean(a.variabelTeks)

        if (!hidup) {
          const disebut = a.variabelUtama ? ` (hanya variabelUtama="${a.variabelUtama}")` : ''
          mati.push(`L${l.nomor}: adegan tidak bisa berubah${disebut}`)
        }
      }
      expect(mati).toEqual([])
    })

    it('setiap adegan punya makhluk yang benar-benar dikenal mesin', async () => {
      /*
        `jenis` adalah string yang divalidasi TypeScript, tetapi konten juga
        disimpan ke database sebagai Json — di sana tipenya hilang. Tes ini
        memastikan tidak ada salah tulis yang lolos ke pemain, karena makhluk
        yang tidak dikenal akan digambar sebagai apa pun yang jatuh ke `default`.
      */
      const { gambarMakhluk } = await import('@/lib/makhluk')
      const kosong: string[] = []
      for (const l of modul.level) {
        for (const m of l.adegan?.makhluk ?? []) {
          const kotak = gambarMakhluk(m.jenis, 0, 0, 1)
          if (!kotak.length) kosong.push(`L${l.nomor}: "${m.jenis}"`)
        }
      }
      expect(kosong).toEqual([])
    })
  })
}
