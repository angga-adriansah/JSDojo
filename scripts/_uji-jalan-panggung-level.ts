/*
 * MEMBUKTIKAN `jalan` + `panggung` BENAR-BENAR MENGGIGIT DI LEVEL NYATA.
 *
 * ==================================================================
 * MENGAPA PERLU DIBUKTIKAN
 * ==================================================================
 *
 * `scripts/_selidik-jalan-panggung.ts` membuktikan bentuk pemeriksanya bisa
 * membedakan jawaban benar dari "tulis mati" — tetapi itu di halaman percobaan,
 * bukan di level M6 yang sesungguhnya. Yang harus dibuktikan di sini:
 *
 *   1. `solusiAcuan` level itu LULUS dengan pemeriksa barunya.
 *   2. Kode yang MENULIS JAWABANNYA MATI GAGAL.
 *   3. Kode yang menghitung sendiri (tanpa memakai nilai suntikan) GAGAL.
 *
 * Nomor 3 penting: `solusiAcuan` lama L2 menulis `selesai(12)` — benar untuk
 * satu kondisi, tetapi tidak memakai `angka` yang disuntikkan, jadi ia harus
 * GAGAL sesudah pemeriksa memakai dua kondisi. Kalau nomor 3 lulus, berarti
 * suntikannya tidak sampai ke kode pemain.
 *
 * PAKAI: npx tsx scripts/_uji-jalan-panggung-level.ts [M6] [nomorLevel...]
 */
import { jalankanPemeriksa } from '../src/lib/periksa'
import { cariModul } from '../content/index'

async function main() {
  const kodeModul = process.argv[2] ?? 'M6'
  const hanya = process.argv.slice(3).map(Number)
  const modul = cariModul(kodeModul)
  if (!modul) {
    console.log(`modul ${kodeModul} tidak ada`)
    return
  }

  let gagal = 0

  for (const level of modul.level) {
    const p = level.pemeriksa as { tipe?: string }
    if (p?.tipe !== 'jalan') continue
    if (hanya.length && !hanya.includes(level.nomor)) continue
    // Hanya level yang memakai DOM: itulah yang diuji di sini.
    if (!JSON.stringify(level.pemeriksa).includes('"dom"')) continue

    const panggung = level.panggung ?? null
    const acuan = await jalankanPemeriksa(level.pemeriksa, level.solusiAcuan, undefined, panggung)
    if (!acuan.lulus) {
      gagal += 1
      console.log(`  L${level.nomor} solusiAcuan GAGAL — ${acuan.pesan?.slice(0, 110)}`)
      continue
    }

    /*
      SUNTIKAN PERTAMA diambil dari pemeriksa itu sendiri, supaya percobaan ini
      tidak menebak nama variabelnya.
    */
    const jalan = (level.pemeriksa as { jalan: { dengan: Record<string, unknown>; harap: unknown }[] })
      .jalan
    const namaSuntikan = Object.keys(jalan[0].dengan)

    /*
      Jawaban "tulis mati": isi tiap elemen yang diperiksa dengan teks harapan
      pada kondisi PERTAMA. Kalau pemeriksaannya benar, ini harus GAGAL pada
      kondisi kedua.
    */
    const selektorDanTeks: [string, string][] = []
    const jelajah = (v: unknown) => {
      if (v === null || typeof v !== 'object') return
      if (Array.isArray(v)) {
        v.forEach(jelajah)
        return
      }
      const o = v as Record<string, unknown>
      if (o.tipe === 'dom' && typeof o.selektor === 'string') {
        const teks = (o.harapan as { teks?: string })?.teks
        if (typeof teks === 'string') selektorDanTeks.push([o.selektor, teks])
      }
      Object.values(o).forEach(jelajah)
    }
    jelajah(level.pemeriksa)

    if (selektorDanTeks.length) {
      const mati = selektorDanTeks
        .map(([sel, teks]) => `document.querySelector(${JSON.stringify(sel)}).textContent = ${JSON.stringify(teks)}`)
        .join('\n')
      const hMati = await jalankanPemeriksa(level.pemeriksa, mati + '\n', undefined, panggung)
      if (hMati.lulus) {
        gagal += 1
        console.log(`  L${level.nomor} jawaban TULIS MATI masih LULUS (harus gagal)`)
        continue
      }
    }

    /*
      Jawaban yang memakai ANGKA DARI KONDISI PERTAMA saja — untuk membuktikan
      nilai suntikan benar-benar berpengaruh.
    */
    const angka = Object.values(jalan[0].dengan).filter((v) => typeof v === 'number') as number[]
    if (angka.length && namaSuntikan.length === 1 && selektorDanTeks.length === 1) {
      const sendiri = `document.querySelector(${JSON.stringify(selektorDanTeks[0][0])}).textContent = String(${angka[0]})\n`
      const hSendiri = await jalankanPemeriksa(level.pemeriksa, sendiri, undefined, panggung)
      if (hSendiri.lulus) {
        gagal += 1
        console.log(`  L${level.nomor} angka mati ${angka[0]} masih LULUS (harus gagal)`)
        continue
      }
    }

    console.log(`  L${level.nomor} OK — suntikan [${namaSuntikan.join(', ')}] menggigit`)
  }

  console.log('')
  console.log(`total_gagal ${gagal}`)
  console.log(gagal === 0 ? 'SELESAI_JALAN_PANGGUNG' : 'ADA_YANG_TIDAK_MENGGIGIT')
}

main()
