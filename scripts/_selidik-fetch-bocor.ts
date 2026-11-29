/*
 * APAKAH PEMAIN BISA MEMANGGIL `fetch` SUNGGUHAN DARI SANDBOX `vm`?
 *
 * ==================================================================
 * YANG BARU TERLIHAT (scripts/_selidik-fetch-tiruan.ts, kasus 5)
 * ==================================================================
 *
 * Tanpa suntikan, kode pemain yang memanggil `fetch("/api/burung")` TIDAK
 * berhenti dengan "fetch is not defined" — ia berhenti dengan
 *
 *     Failed to parse URL from /api/burung
 *
 * Kalimat itu berasal dari `fetch` MILIK NODE, bukan dari galat "tidak ada".
 * Artinya `fetch` SUNGGUHAN TERJANGKAU dari dalam kotak `vm` — padahal
 * `jalankan-uji.ts:330` menyatakan dengan tegas:
 *
 *     // Tidak ada require, process, fetch, fs
 *
 * ==================================================================
 * MENGAPA INI PENTING UNTUK DEPLOY
 * ==================================================================
 *
 * `vm` BUKAN kotak pasir keamanan. Konteks `vm` mewarisi sebagian besar global
 * Node kecuali yang ditimpa. Kalau `fetch` benar-benar terjangkau, maka:
 *
 *   - kode pemain bisa menghubungi alamat sembarang dari server;
 *   - pemeriksaan bergantung jaringan (melanggar syarat PERIKSA < 50 ms dan
 *     hasil yang sama setiap kali);
 *   - itu risiko SSRF bila aplikasi ini di-deploy.
 *
 * Dan yang paling merepotkan: pemeriksa yang menentukan "menangkap kegagalan
 * jaringan" tidak bisa membedakan kegagalan TIRUAN dari kegagalan SUNGGUHAN.
 *
 * ==================================================================
 * YANG DIUKUR DI SINI
 * ==================================================================
 *
 *   1. Apakah `fetch` terdefinisi di dalam `vm`?
 *   2. Apakah `require`, `process`, `globalThis` juga terjangkau? (kebocoran
 *      yang lebih berbahaya daripada `fetch`)
 *   3. Apakah menyuntikkan `fetch` TIRUAN benar-benar MENIMPA yang sungguhan?
 *
 * Nomor 3 menentukan apakah rancangan M7 aman: kalau tiruan menang, sandbox
 * tidak pernah menyentuh jaringan selama soal M7 berjalan.
 *
 * PAKAI: npx tsx scripts/_selidik-fetch-bocor.ts
 */
import vm from 'node:vm'

async function coba(nama: string, kode: string) {
  const kotak: Record<string, unknown> = {}
  vm.createContext(kotak)
  let hasil = ''
  try {
    const nilai = await vm.runInContext(kode, kotak, { timeout: 2000 })
    hasil = String(nilai)
  } catch (e) {
    hasil = `MELEMPAR: ${e instanceof Error ? e.message : String(e)}`
  }
  console.log(`  ${nama.padEnd(38)} ${hasil.slice(0, 100)}`)
}

async function main() {
  console.log('== 1. apa saja yang terjangkau di dalam kotak `vm`? ==')
  await coba('typeof fetch', 'typeof fetch')
  await coba('typeof require', 'typeof require')
  await coba('typeof process', 'typeof process')
  await coba('typeof globalThis.fetch', 'typeof globalThis.fetch')
  await coba('typeof Promise', 'typeof Promise')
  await coba('typeof JSON', 'typeof JSON')

  console.log('')
  console.log('== 2. apakah kotak yang diberi KUNCI EKSPLISIT menutupnya? ==')
  {
    const kotak: Record<string, unknown> = {}
    vm.createContext(kotak)
    try {
      const nilai = await vm.runInContext('typeof (this.fetch)', kotak)
      console.log(`  this.fetch di kotak kosong             ${nilai}`)
    } catch (e) {
      console.log(`  this.fetch di kotak kosong             MELEMPAR: ${(e as Error).message}`)
    }
  }

  console.log('')
  console.log('== 3. apakah tiruan MENIMPA yang sungguhan bila disuntikkan? ==')
  {
    const kotak: Record<string, unknown> = {}
    vm.createContext(kotak)
    kotak.fetch = async () => ({ ok: true, status: 200, json: async () => ({ nama: 'TIRUAN' }) })
    try {
      const nilai = await vm.runInContext(
        '(async () => { const r = await fetch("/x"); const d = await r.json(); return d.nama })()',
        kotak,
      )
      console.log(`  fetch tiruan sebagai properti kotak     ${String(nilai)}`)
    } catch (e) {
      console.log(`  fetch tiruan sebagai properti kotak     MELEMPAR: ${(e as Error).message}`)
    }
  }

  console.log('')
  console.log('SELESAI_FETCH_BOCOR')
}

main()
