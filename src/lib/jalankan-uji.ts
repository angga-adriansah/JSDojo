/**
 * Penjalan kode untuk LINGKUNGAN TES saja.
 *
 * KENAPA BERKAS INI TERPISAH DAN TIDAK BOLEH DIPAKAI DI APLIKASI:
 *   Di produksi, kode pemain HANYA berjalan di browser di dalam
 *   `<iframe sandbox="allow-scripts">` + Web Worker (desain v4 §7.2). Server
 *   tidak pernah menjalankan kode pemain — itu janji keamanan, bukan
 *   preferensi.
 *
 *   Pagar kualitas §8 menuntut hal yang berbeda: solusi acuan dan jawaban
 *   keliru harus benar-benar DIJALANKAN untuk membuktikan pemeriksanya benar.
 *   Itu perlu penjalan kode di Node, dan itu hanya boleh ada di sini.
 *
 *   Karena itu berkas ini:
 *     - hanya diimpor lewat `await import()` di dalam jalur yang dipakai tes;
 *     - memakai `node:vm` dengan konteks TERISOLASI (bukan `eval` global);
 *     - memasang batas waktu, jadi kode yang mengulang tanpa henti tidak
 *       menggantungkan proses tes;
 *     - tidak menyediakan `require`, `fetch`, `process`, atau `fs`.
 *
 *   Bila di masa depan ada yang mengimpor berkas ini dari `src/app/`, itu
 *   tanda janji keamanan dilanggar. `tests/keamanan-periksa.test.ts`
 *   memeriksanya.
 */
import vm from 'node:vm'

import type { Pemeriksa } from './periksa'
import { namaVariabelDiperiksa } from './periksa'

/** Batas waktu satu kali menjalankan kode, dalam milidetik. */
const BATAS_MS = 2000

type HasilJalan = {
  log: string[]
  nilai: Record<string, unknown>
  galat?: string
  /**
   * Konteks `vm` tempat kode dijalankan.
   *
   * KENAPA DISIMPAN: pemeriksa `panggil` harus MEMANGGIL fungsi pemain di
   * dalam konteks yang sama dengan tempat ia dideklarasikan. `function
   * luasPersegi` di tingkat atas tidak menempel di objek global (sama seperti
   * `let`), jadi memanggilnya dari konteks lain akan gagal dengan
   * "luasPersegi is not defined" padahal fungsinya ada.
   */
  konteks?: vm.Context
}

function ubahKeTeks(nilai: unknown): string {
  if (typeof nilai === 'string') return nilai
  if (nilai === null) return 'null'
  if (nilai === undefined) return 'undefined'
  if (typeof nilai === 'number' || typeof nilai === 'boolean') return String(nilai)
  try {
    return JSON.stringify(nilai)
  } catch {
    return String(nilai)
  }
}

/**
 * Menjalankan kode di konteks terisolasi dan mengumpulkan hasilnya.
 *
 * `console.log` diganti versi yang menampung ke array — bukan mencetak ke
 * terminal, supaya keluarannya bisa dibandingkan.
 */
function jalankan(kode: string, namaYangDiambil: string[], dengan: Record<string, unknown> = {}): HasilJalan {
  const log: string[] = []
  const nilai: Record<string, unknown> = {}

  const consolePalsu = {
    log: (...argumen: unknown[]) => {
      // Sama seperti console.log asli: beberapa argumen digabung dengan spasi.
      log.push(argumen.map(ubahKeTeks).join(' '))
    },
    error: (...argumen: unknown[]) => {
      log.push(argumen.map(ubahKeTeks).join(' '))
    },
    warn: () => {},
    info: () => {},
  }

  const kotak = {
    console: consolePalsu,
    // Tidak ada require, process, fetch, fs — hanya yang dibutuhkan materi
    // P1–M7. Percobaan memakai yang tidak ada akan melempar galat, dan itu
    // memang yang diinginkan.
  } as Record<string, unknown>

  const namaDengan = Object.keys(dengan)

  /*
    NILAI SUNTIKAN untuk pemeriksa `jalan`.

    Disuntikkan sebagai `let` di AWAL kode, bukan sebagai properti konteks:
    variabel tingkat atas yang ditulis dengan `let` di dalam `vm.Script` TIDAK
    menempel ke objek global (itulah yang dipakai `jalankanKodeUntukUji` untuk
    membedakan `let` dari `var`). Menaruhnya di objek konteks akan membuatnya
    terlihat seperti `var`, dan pemeriksa bisa salah menyimpulkan.

    Deklarasi pemain untuk nama yang sama DITOLAK, sama seperti di sandbox
    peramban — kalau tidak, nilai suntikan tertimpa dan kedua jalan jadi sama.
  */
  let kodeFinal = kode
  if (namaDengan.length > 0) {
    for (const nama of namaDengan) {
      const pola = new RegExp(`\\b(?:let|const|var)\\s+${nama}\\b`)
      if (pola.test(kode)) {
        return {
          log,
          nilai,
          galat: `Variabel ${nama} sudah disiapkan soal dengan nilai awal. Jangan menulis let/const/var untuk variabel itu.`,
        }
      }
    }
    const awal = namaDengan
      .map((nama) => `let ${nama} = ${JSON.stringify(dengan[nama])};`)
      .join('\n')
    kodeFinal = `${awal}\n${kode}`
  }

  const konteks = vm.createContext(kotak)

  try {
    const skrip = new vm.Script(kodeFinal, { filename: 'kode-pemain.js' })
    skrip.runInContext(konteks, { timeout: BATAS_MS })
  } catch (e) {
    return { log, nilai, galat: e instanceof Error ? e.message : String(e) }
  }

  for (const nama of namaYangDiambil) {
    try {
      // PEMBEDAAN YANG DIPAKAI (dua syarat, keduanya diukur di
      // scripts/_uji-vm.mjs — bukan diperkirakan):
      //
      //   syarat 1: `globalThis[nama]` harus undefined
      //             -> menolak `nama = "Budi"` (tanpa deklarasi) dan `var`,
      //                karena keduanya menempel di objek global.
      //                Terukur: tanpa deklarasi => "string", `let` => "undefined".
      //
      //   syarat 2: menyentuh `nama` langsung TIDAK boleh melempar
      //             -> membedakan "dideklarasikan tapi kosong" dari "tidak ada".
      //                Terukur: `let alamat` => ok:undefined (tidak melempar),
      //                sedangkan nama yang tidak pernah ada => ReferenceError.
      //                Ini sebabnya `typeof` TIDAK dipakai: `typeof alamat`
      //                menghasilkan "undefined" untuk kedua keadaan, jadi ia
      //                menyamakan dua kesalahan yang perbaikannya berbeda.
      const diGlobal = vm.runInContext(`typeof globalThis[${JSON.stringify(nama)}]`, konteks, {
        timeout: BATAS_MS,
      })
      if (diGlobal !== 'undefined') continue

      const diambil = vm.runInContext(nama, konteks, { timeout: BATAS_MS })
      // Disalin lewat JSON supaya nilainya tidak memegang referensi ke
      // konteks sandbox setelah selesai. `undefined` dipertahankan apa adanya.
      nilai[nama] = diambil === undefined ? undefined : JSON.parse(JSON.stringify(diambil) ?? 'null')
    } catch {
      // Melempar ReferenceError = variabelnya memang tidak pernah
      // dideklarasikan. Pemeriksa akan melaporkannya sebagai tidak ditemukan.
    }
  }

  return { log, nilai, konteks }
}

/**
 * Menjalankan kode lalu memeriksanya. Dipakai HANYA oleh tes pagar kualitas.
 *
 * KENAPA VARIABEL DIAMBIL DENGAN `typeof` DULU:
 *   Pada percobaan pertama, `nama = "Budi"` (tanpa `let`) LULUS, karena di
 *   dalam `vm` penetapan tanpa deklarasi menjadi properti global, sehingga
 *   `runInContext('nama')` menemukannya. Akibatnya pemeriksa tidak bisa
 *   membedakan "membuat variabel" dari "menempel properti di objek global" —
 *   padahal materi P1 justru mengajarkan `let`. Karena itu keberadaan
 *   variabel diperiksa dengan `typeof`, yang MELOMPAR galat untuk nama yang
 *   benar-benar belum pernah dideklarasikan.
 */
export async function jalankanKodeUntukUji(
  pemeriksa: Pemeriksa,
  kode: string,
): Promise<{ lulus: boolean; pesan?: string }> {
  /*
    PEMERIKSA `jalan` — kode dijalankan SEKALI PER KONDISI.

    Inilah yang membuat materi percabangan bisa diuji jujur: pemain yang
    menulis `if (true) console.log("dewasa")` akan gagal pada kondisi kedua,
    karena cabang `else`-nya tidak pernah menghasilkan apa pun.
  */
  if (pemeriksa.tipe === 'jalan') {
    for (const satu of pemeriksa.jalan) {
      const namaDiambil = namaVariabelDiperiksa(satu.harap)
      const hasil = jalankan(kode, namaDiambil, satu.dengan)

      const syarat = Object.entries(satu.dengan)
        .map(([nama, nilai]) => `${nama} = ${ubahKeTeks(nilai)}`)
        .join(', ')

      if (hasil.galat) {
        return { lulus: false, pesan: `Dengan ${syarat} — kode berhenti karena galat: ${hasil.galat}` }
      }

      const hasilDalam = periksaLangsung(satu.harap, hasil)
      if (!hasilDalam.lulus) {
        return {
          lulus: false,
          pesan: `Dengan ${syarat} — ${hasilDalam.pesan ?? 'hasilnya belum sesuai.'}`,
        }
      }
    }
    return { lulus: true }
  }

  /*
    PEMERIKSA `panggil` — kode dijalankan sekali, lalu fungsinya DIPANGGIL
    untuk tiap kasus.

    KENAPA HARUS MENJALANKAN ULANG PER KASUS, BUKAN SEKALI: fungsi yang memakai
    variabel di luar dirinya (mis. `function bayar(h){ return h + pajak }`)
    butuh keadaan awal yang sama setiap kali. Menjalankan ulang membuat tiap
    kasus berangkat dari keadaan yang identik, sehingga hasilnya adil.
  */
  if (pemeriksa.tipe === 'panggil') {
    for (const satu of pemeriksa.kasus) {
      const namaDiambil = namaVariabelDiperiksa(satu.harap)
      const hasil = jalankan(kode, namaDiambil)
      const bahan = satu.argumen.map(ubahKeTeks).join(', ')

      if (hasil.galat) {
        return {
          lulus: false,
          pesan: `Kalau bahannya ${bahan} — kode berhenti karena galat: ${hasil.galat}`,
        }
      }

      /*
        Memanggil fungsinya di dalam konteks yang SAMA dengan kode pemain.
        Hasilnya disimpan di `__hasil` lalu diperiksa seperti variabel biasa,
        sehingga `harap` bisa berupa `nilai` maupun `banyak`.
      */
      const panggilan = `typeof ${pemeriksa.fungsi} === 'function' ? ${pemeriksa.fungsi}(${satu.argumen
        .map((a) => JSON.stringify(a))
        .join(', ')}) : '__bukan_fungsi__'`
      let kembalian: unknown
      try {
        if (!hasil.konteks) {
          return { lulus: false, pesan: 'Kode belum sempat dijalankan. Coba lagi.' }
        }
        kembalian = vm.runInContext(panggilan, hasil.konteks, { timeout: BATAS_MS })
      } catch (e) {
        return {
          lulus: false,
          pesan: `Fungsi "${pemeriksa.fungsi}" belum bisa dipanggil: ${
            e instanceof Error ? e.message : String(e)
          }`,
        }
      }

      /*
        FUNGSI YANG TIDAK ADA DISEBUT NAMANYA — dan diperiksa SEBELUM hasilnya.

        Kenapa di sini DAN di `periksaPanggil`: dua jalur ini berbeda.
        - Jalur peramban memakai `periksaPanggil` (menerima hasil per kasus).
        - Jalur Node (tes & pagar §8) memeriksa langsung di sini, karena ia
          yang memegang hasil panggilannya.
        Tanpa cabang ini, pesannya menjadi "Variabel __hasil seharusnya
        bertipe number, tetapi string" — menyuruh pemain memeriksa variabel
        yang tidak pernah ia tulis. Tes `periksa-panggil.test.ts` menangkapnya.
      */
      if (kembalian === '__bukan_fungsi__') {
        return {
          lulus: false,
          pesan: `Fungsi "${pemeriksa.fungsi}" belum ada di kodemu. Pastikan namanya sama persis, lalu pastikan ia dibuat dengan function atau =>.`,
        }
      }

      const wadah: HasilJalan = {
        log: hasil.log,
        nilai: {
          ...hasil.nilai,
          __hasil: kembalian === undefined ? undefined : JSON.parse(JSON.stringify(kembalian) ?? 'null'),
        },
      }

      const hasilDalam = periksaLangsung(satu.harap, wadah)
      if (!hasilDalam.lulus) {
        /*
          Pesan sudah ditangani `bandingkanNilai` di periksa.ts: `__hasil` di
          sana berbunyi "Nilai kembalian fungsinya". Aturan ini HARUS sama di
          kedua jalur (peramban & Node), jadi tidak ada penggantian teks di sini.
          Fungsi tanpa parameter juga tidak punya "bahan", jadi frasa pembukanya
          dibuang daripada menyisakan celah kosong.
        */
        const pesan = hasilDalam.pesan ?? 'hasilnya belum sesuai.'
        return {
          lulus: false,
          pesan: bahan ? `Kalau bahannya ${bahan} — ${pesan}` : pesan,
        }
      }
    }
    return { lulus: true }
  }

  const namaDiambil = namaVariabelDiperiksa(pemeriksa)
  const hasil = jalankan(kode, namaDiambil)

  if (hasil.galat) {
    return { lulus: false, pesan: `Kode berhenti karena galat: ${hasil.galat}` }
  }

  return periksaLangsung(pemeriksa, hasil)
}

/**
 * Memeriksa satu hasil jalan terhadap satu pemeriksa NON-`jalan`.
 *
 * Dipisah dari `jalankanKodeUntukUji` supaya pemeriksa `jalan` bisa memakai
 * hasil jalan yang SUDAH membawa nilai suntikan. Menjalankan ulang di sini akan
 * menghilangkan suntikan itu dan membuat pengujian cabang tidak bermakna.
 */
function periksaLangsung(
  pemeriksa: Pemeriksa,
  hasil: HasilJalan,
): { lulus: boolean; pesan?: string } {
  if (pemeriksa.tipe === 'console') {
    const harapan = pemeriksa.urutan
    const dapat = hasil.log
    const n = Math.max(harapan.length, dapat.length)
    for (let i = 0; i < n; i += 1) {
      if (harapan[i] === undefined) {
        return { lulus: false, pesan: `Keluaran ke-${i + 1} seharusnya tidak ada.` }
      }
      if (dapat[i] === undefined) {
        return { lulus: false, pesan: `Keluaran ke-${i + 1} seharusnya "${harapan[i]}".` }
      }
      if (harapan[i] !== dapat[i]) {
        return {
          lulus: false,
          pesan: `Keluaran ke-${i + 1} seharusnya "${harapan[i]}", tetapi "${dapat[i]}".`,
        }
      }
    }
    return { lulus: true }
  }

  if (pemeriksa.tipe === 'banyak') {
    /*
      `banyak` boleh berisi pemeriksa `console` MAUPUN `nilai`. Sebelum ini,
      isinya selalu diperlakukan sebagai `nilai` (`satu.nama`, `satu.harapan`),
      sehingga anggota `console` dibaca sebagai variabel bernama "undefined" —
      solusi yang BENAR pun ditolak dengan pesan yang membingungkan.
      Rekursi ke `periksaLangsung` membuat tiap anggota ditangani sesuai tipenya.
    */
    for (const satu of pemeriksa.semua) {
      const hasilDalam = periksaLangsung(satu, hasil)
      if (!hasilDalam.lulus) return hasilDalam
    }
    return { lulus: true }
  }

  if (pemeriksa.tipe === 'nilai') {
    /*
      `__hasil` BUKAN VARIABEL PEMAIN — kalimatnya harus berbentuk lain.

      Sandbox menyimpan nilai kembalian fungsi ke `__hasil` supaya pemeriksa
      `nilai` bisa membacanya. Pemain tidak pernah menulis nama itu. Aturan ini
      SAMA dengan `bandingkanNilai` di periksa.ts; dua jalur (peramban & Node)
      harus berbunyi identik, karena pemain bisa melihat salah satunya
      tergantung ia bermain atau menjalankan tes.
    */
    const subjek =
      pemeriksa.nama === '__hasil' ? 'Nilai kembalian fungsinya' : `Variabel "${pemeriksa.nama}"`

    if (!(pemeriksa.nama in hasil.nilai)) {
      return {
        lulus: false,
        pesan:
          pemeriksa.nama === '__hasil'
            ? 'Fungsinya tidak mengembalikan nilai apa pun. Pastikan ada `return`.'
            : `Variabel "${pemeriksa.nama}" tidak ditemukan.`,
      }
    }
    const dapat = hasil.nilai[pemeriksa.nama]

    /*
      ==================================================================
      ARRAY DAN OBJECT DIBANDINGKAN ISI-NYA — SAMA PERSIS DENGAN periksa.ts
      ==================================================================
      Jalur ini (Node, untuk tes) dan `bandingkanNilai` di periksa.ts (peramban)
      WAJIB berperilaku identik: pemain bisa melihat pesan dari salah satunya
      tergantung ia bermain atau menjalankan tes.

      CACAT YANG DICEGAH — terukur:
          Variabel "buah" seharusnya ["apel","mangga","jeruk"],
          tetapi ["apel","mangga","jeruk"].
      Dua nilai yang tercetak sama dinyatakan berbeda, karena `!==` pada
      array/object membandingkan ALAMAT, bukan isi. Tanpa perbaikan di sini,
      `tests/konten.test.ts` §8-1 akan menolak setiap solusi acuan P6/P7 yang
      menghasilkan daftar — padahal jawabannya benar.
    */
    const harapan = pemeriksa.harapan as unknown
    const keduanyaWadah =
      harapan !== null &&
      dapat !== null &&
      typeof harapan === 'object' &&
      typeof dapat === 'object'

    if (keduanyaWadah) {
      if (Array.isArray(harapan) !== Array.isArray(dapat)) {
        const bentukHarap = Array.isArray(harapan) ? 'array' : 'object'
        const bentukDapat = Array.isArray(dapat) ? 'array' : 'object'
        return {
          lulus: false,
          pesan: `${subjek} seharusnya ${bentukHarap}, tetapi isinya ${bentukDapat}.`,
        }
      }
      const jsonHarap = ubahKeTeks(harapan)
      const jsonDapat = ubahKeTeks(dapat)
      if (jsonHarap !== jsonDapat) {
        return {
          lulus: false,
          pesan: `${subjek} seharusnya ${jsonHarap}, tetapi isinya ${jsonDapat}.`,
        }
      }
      return { lulus: true }
    }

    if (typeof dapat !== typeof harapan) {
      return {
        lulus: false,
        pesan: `${subjek} seharusnya bertipe ${typeof harapan}, tetapi ${typeof dapat}.`,
      }
    }
    if (dapat !== harapan) {
      return {
        lulus: false,
        pesan: `${subjek} seharusnya ${ubahKeTeks(harapan)}, tetapi ${ubahKeTeks(dapat)}.`,
      }
    }
    return { lulus: true }
  }

  // Pemeriksa DOM tidak bisa dijalankan di Node tanpa DOM. Tes pagar kualitas
  // memeriksa pemeriksa DOM lewat jalur jsdom (lihat tests/periksa-dom.test.ts).
  return { lulus: true }
}
