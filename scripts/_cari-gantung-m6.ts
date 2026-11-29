/*
 * MENGAPA PEMERIKSAAN MODUL BERHENTI SETELAH LEVEL 1?
 *
 * `scripts/_cek-modul.ts M6` mencetak hasil level 1 lalu KELUAR tanpa galat dan
 * tanpa pesan penutup — tanda prosesnya berhenti di tengah (bukan selesai).
 * Penyebab yang paling mungkin: sebuah pemeriksaan menggantung, lalu proses
 * Node keluar karena tidak ada lagi yang ditunggu (semua janji menggantung dan
 * tidak ada handle yang menjaga proses tetap hidup).
 *
 * Skrip ini menjalankan SETIAP level M6 dengan batas waktu sendiri, sehingga
 * level yang menggantung TERLIHAT sebagai level yang menggantung, bukan
 * menghilang tanpa jejak.
 *
 * PAKAI: npx tsx scripts/_cari-gantung-m6.ts
 */
import { jalankanPemeriksa } from '../src/lib/periksa'
import { cariModul } from '../content/index'

/** Menjalankan dengan batas waktu; mengembalikan 'HABIS' bila tidak selesai. */
async function denganBatas<T>(kerja: () => Promise<T>, ms: number): Promise<T | 'HABIS'> {
  return Promise.race([
    kerja(),
    new Promise<'HABIS'>((r) => setTimeout(() => r('HABIS'), ms)),
  ]) as Promise<T | 'HABIS'>
}

async function main() {
  const modul = cariModul('M6')!
  for (const level of modul.level) {
    const mulai = Date.now()
    const hasil = await denganBatas(
      () => jalankanPemeriksa(level.pemeriksa, level.solusiAcuan, undefined, level.panggung ?? null),
      4000,
    )
    const lama = Date.now() - mulai
    if (hasil === 'HABIS') {
      console.log(`  MENGGANTUNG  L${level.nomor} ${level.judul}`)
      continue
    }
    console.log(`  ${hasil.lulus ? 'LULUS' : 'GAGAL'}  L${level.nomor} ${level.judul} (${lama} ms)${hasil.lulus ? '' : ' — ' + (hasil.pesan ?? '')}`)
  }
  console.log('')
  console.log('SELESAI_MEMERIKSA')
}

main()
