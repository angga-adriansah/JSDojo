/*
 * MEMPERBAIKI ADEGAN M2 YANG TIDAK BISA BERUBAH.
 *
 * ==================================================================
 * CACAT YANG DIPERBAIKI
 * ==================================================================
 *
 * Lima belas level M2 memakai `variabelUtama` saja. Masalahnya,
 * `variabelUtama` HANYA menuliskan nilai sebagai teks kecil di kepala adegan
 * (AdeganMakhluk.tsx baris ~443). Ia tidak menambah/mengurangi makhluk, tidak
 * mengubah tag, dan tidak mengubah papan angka.
 *
 * Akibatnya di peramban: pemain menulis kode BENAR, maskot memuji, dan adegan
 * TETAP SAMA PERSIS. Ditemukan oleh `scripts/_uji-browser-m1m2.mjs`
 * (8 GAGAL), bukan oleh tes Node — karena pemeriksanya memang benar.
 *
 * ==================================================================
 * CARA MEMPERBAIKI, SESUAI JENIS HASIL TIAP LEVEL
 * ==================================================================
 *
 *   a. Hasilnya ARRAY  → makhluk utamanya diberi `jumlah: '<namaArray>'`,
 *      sehingga BANYAKNYA makhluk mengikuti PANJANG HASIL OLAHAN. Inilah yang
 *      membuat M2 berbeda dari P6 secara visual: yang digambar bukan panjang
 *      data asli, melainkan panjang hasil saringannya.
 *
 *   b. Hasilnya BOOLEAN → lampu dengan `wujud` (pola yang sudah terbukti di
 *      P1-4, P2-8/11/12/13, P3, P6-20, P7-21, P8-18).
 *
 *   c. Hasilnya OBJECT  → makhluk itu diberi `tag`, sehingga namanya tertulis
 *      di atas kepalanya.
 *
 * PAKAI: npx tsx scripts/_perbaiki-adegan-m2.ts
 */
import { readFileSync, writeFileSync } from 'node:fs'

const BERKAS = 'content/m2-array-lanjutan.ts'

/*
  Setiap entri: nomor level → daftar penggantian.
  `lama` harus UNIK di dalam berkas; kalau tidak, skrip berhenti daripada
  mengganti tempat yang salah (pelajaran dari "blanket rename" yang pernah
  merusak impor).
*/
type Ganti = { nomor: number; lama: string; baru: string }

const GANTI: Ganti[] = [
  // ---------------------------------------------------------------- ARRAY
  {
    nomor: 1,
    lama: `      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'kelinci', jumlah: 3, baris: 1 },
      { jenis: 'rumput', jumlah: 2, baris: 2 },
      { jenis: 'manusia', jumlah: 1, baris: 2 },
    ],
    variabelUtama: 'hargaBaru',`,
    baru: `      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'kelinci', jumlah: 'hargaBaru', baris: 1 },
      { jenis: 'rumput', jumlah: 2, baris: 2 },
      { jenis: 'manusia', jumlah: 1, baris: 2 },
    ],
    variabelUtama: 'hargaBaru',`,
  },
  {
    nomor: 2,
    lama: `      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'kelinci', jumlah: 4, baris: 1 },
      { jenis: 'rumput', jumlah: 2, baris: 2 },
      { jenis: 'manusia', jumlah: 1, baris: 2 },
    ],
    variabelUtama: 'kaliSepuluh',`,
    baru: `      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'kelinci', jumlah: 'kaliSepuluh', baris: 1 },
      { jenis: 'rumput', jumlah: 2, baris: 2 },
      { jenis: 'manusia', jumlah: 1, baris: 2 },
    ],
    variabelUtama: 'kaliSepuluh',`,
  },
  {
    nomor: 3,
    lama: `      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'manusia', jumlah: 3, baris: 1 },
      { jenis: 'rumput', jumlah: 2, baris: 2 },
      { jenis: 'burung', jumlah: 1, baris: 2 },
    ],
    variabelUtama: 'label',`,
    baru: `      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'manusia', jumlah: 'label', baris: 1 },
      { jenis: 'rumput', jumlah: 2, baris: 2 },
      { jenis: 'burung', jumlah: 1, baris: 2 },
    ],
    variabelUtama: 'label',`,
  },
  {
    nomor: 4,
    lama: `      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'kelinci', jumlah: 3, baris: 1 },
      { jenis: 'rumput', jumlah: 2, baris: 2 },
      { jenis: 'manusia', jumlah: 1, baris: 2 },
    ],
    variabelUtama: 'besar',`,
    baru: `      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'kelinci', jumlah: 'besar', baris: 1 },
      { jenis: 'rumput', jumlah: 2, baris: 2 },
      { jenis: 'manusia', jumlah: 1, baris: 2 },
    ],
    variabelUtama: 'besar',`,
  },
  {
    nomor: 6,
    lama: `      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'kelinci', jumlah: 3, baris: 1 },
      { jenis: 'rumput', jumlah: 2, baris: 2 },
      { jenis: 'manusia', jumlah: 1, baris: 2 },
    ],
    variabelUtama: 'panjang',`,
    baru: `      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'kelinci', jumlah: 'panjang', baris: 1 },
      { jenis: 'rumput', jumlah: 2, baris: 2 },
      { jenis: 'manusia', jumlah: 1, baris: 2 },
    ],
    variabelUtama: 'panjang',`,
  },
  {
    nomor: 13,
    lama: `      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'burung', jumlah: 4, baris: 1 },
      { jenis: 'rumput', jumlah: 2, baris: 2 },
      { jenis: 'manusia', jumlah: 1, baris: 2 },
    ],
    variabelUtama: 'naik',`,
    baru: `      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'burung', jumlah: 'naik', baris: 1 },
      { jenis: 'rumput', jumlah: 2, baris: 2 },
      { jenis: 'manusia', jumlah: 1, baris: 2 },
    ],
    variabelUtama: 'naik',`,
  },
  {
    nomor: 14,
    lama: `      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'manusia', jumlah: 4, baris: 1 },
      { jenis: 'rumput', jumlah: 2, baris: 2 },
    ],
    variabelUtama: 'abjad',`,
    baru: `      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'manusia', jumlah: 'abjad', baris: 1 },
      { jenis: 'rumput', jumlah: 2, baris: 2 },
    ],
    variabelUtama: 'abjad',`,
  },
  {
    nomor: 15,
    lama: `      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'manusia', jumlah: 3, baris: 1 },
      { jenis: 'rumput', jumlah: 2, baris: 2 },
    ],
    variabelUtama: 'ranking',`,
    baru: `      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'manusia', jumlah: 'ranking', baris: 1 },
      { jenis: 'rumput', jumlah: 2, baris: 2 },
    ],
    variabelUtama: 'ranking',`,
  },
  {
    nomor: 18,
    lama: `      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'manusia', jumlah: 2, baris: 1 },
      { jenis: 'rumput', jumlah: 2, baris: 2 },
      { jenis: 'papan', jumlah: 1, baris: 2 },
    ],
    variabelUtama: 'pasangan',`,
    baru: `      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'manusia', jumlah: 'pasangan', baris: 1 },
      { jenis: 'rumput', jumlah: 2, baris: 2 },
      { jenis: 'papan', jumlah: 1, baris: 2 },
    ],
    variabelUtama: 'pasangan',`,
  },
  {
    nomor: 22,
    lama: `      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'kelinci', jumlah: 3, baris: 1 },
      { jenis: 'bunga', jumlah: 2, baris: 2 },
      { jenis: 'manusia', jumlah: 1, baris: 2 },
    ],
    variabelUtama: 'hasil',`,
    baru: `      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'kelinci', jumlah: 'hasil', baris: 1 },
      { jenis: 'bunga', jumlah: 2, baris: 2 },
      { jenis: 'manusia', jumlah: 1, baris: 2 },
    ],
    variabelUtama: 'hasil',`,
  },
  {
    nomor: 24,
    lama: `      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'manusia', jumlah: 3, baris: 1 },
      { jenis: 'rumput', jumlah: 2, baris: 2 },
      { jenis: 'papan', jumlah: 1, baris: 2 },
    ],
    variabelUtama: 'tigaTerbaik',`,
    baru: `      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'manusia', jumlah: 'tigaTerbaik', baris: 1 },
      { jenis: 'rumput', jumlah: 2, baris: 2 },
      { jenis: 'papan', jumlah: 1, baris: 2 },
    ],
    variabelUtama: 'tigaTerbaik',`,
  },

  // -------------------------------------------------------------- BOOLEAN
  {
    nomor: 19,
    lama: `      { jenis: 'lampu', jumlah: 1, baris: 1 },
      { jenis: 'kucing', jumlah: 1, baris: 1 },`,
    baru: `      {
        jenis: 'lampu',
        jumlah: 1,
        baris: 1,
        wujud: { true: 'lampuNyala', false: 'lampuMati' },
        tag: 'adaBesar',
      },
      { jenis: 'kucing', jumlah: 1, baris: 1 },`,
  },
  {
    nomor: 20,
    lama: `      { jenis: 'lampu', jumlah: 1, baris: 1 },
      { jenis: 'kuraKura', jumlah: 2, baris: 1 },`,
    baru: `      {
        jenis: 'lampu',
        jumlah: 1,
        baris: 1,
        wujud: { true: 'lampuNyala', false: 'lampuMati' },
        tag: 'semuaDewasa',
      },
      { jenis: 'kuraKura', jumlah: 2, baris: 1 },`,
  },
  {
    nomor: 21,
    lama: `      { jenis: 'lampu', jumlah: 1, baris: 1 },
      { jenis: 'bunga', jumlah: 2, baris: 1 },`,
    baru: `      {
        jenis: 'lampu',
        jumlah: 1,
        baris: 1,
        wujud: { true: 'lampuNyala', false: 'lampuMati' },
        tag: 'adaMenari',
      },
      { jenis: 'bunga', jumlah: 2, baris: 1 },`,
  },
]

/** Level 7 sudah diperbaiki langsung di berkas (butuh tag + solusi baru). */
const GANTI_OBJEK: Ganti[] = []

function main() {
  const semula = readFileSync(BERKAS, 'utf8')
  let teks = semula

  /*
    Level 7 sudah dikerjakan langsung di berkas: hasil `find` adalah OBJECT,
    sedangkan `tag` hanya menerima nilai SKALAR, jadi level itu juga perlu
    variabel teks `namaTerpilih` plus pemeriksa `banyak`.
  */
  const gantiSemua = [...GANTI, ...GANTI_OBJEK]

  for (const g of gantiSemua) {
    const jml = teks.split(g.lama).length - 1
    if (jml !== 1) {
      console.error(
        `BERHENTI: pola untuk level ${g.nomor} ditemukan ${jml} kali (harus tepat 1). Tidak ada yang ditulis.`,
      )
      process.exit(1)
    }
    teks = teks.replace(g.lama, g.baru)
    console.log(`  L${g.nomor}: diganti`)
  }

  if (teks === semula) {
    console.error('BERHENTI: tidak ada perubahan.')
    process.exit(1)
  }

  writeFileSync(BERKAS, teks, 'utf8')
  console.log(`\nSelesai. ${gantiSemua.length} adegan diperbaiki di ${BERKAS}.`)
}

main()
