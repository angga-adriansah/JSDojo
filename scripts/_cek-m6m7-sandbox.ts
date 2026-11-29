/*
 * MEMASTIKAN OPERASI M6 (async) & M7 (fetch/JSON) DIDUKUNG SEBELUM 55 LEVEL DITULIS.
 *
 * M6 (Async-1: Promise & await) memakai:
 *   - Promise dasar: new Promise((resolve, reject) => ...)
 *   - .then(...) / .catch(...)
 *   - async function + await
 *   - await pada nilai BUKAN promise (harus jalan apa adanya)
 *   - try/catch mengelilingi await yang reject
 *   - Promise.all
 *   - console.log SESUDAH await (dulu hilang — lihat catatan di skrip-worker.ts)
 *
 * M7 (Async-2: fetch/JSON/error) memakai:
 *   - JSON.parse / JSON.stringify
 *   - pola try/catch + response.ok
 *   - objek tiruan pengganti fetch (karena jaringan tidak tersedia di sandbox)
 *
 * KENAPA HARUS DIUJI DULU: sandbox menjalankan kode pemain lewat new Function
 * di dalam Web Worker. Kalau await tidak benar-benar didukung di jalur yang
 * dipakai pemeriksa, 55 level akan ditulis di atas asumsi yang salah, dan
 * gejalanya menipu: console kosong, bukan galat.
 *
 * PAKAI: npx tsx scripts/_cek-m6m7-sandbox.ts
 */
import { jalankanPemeriksa } from '../src/lib/periksa'

type Kasus = {
  nama: string
  kode: string
  pemeriksa: Parameters<typeof jalankanPemeriksa>[0]
}

const kasus: Kasus[] = [
  // ---------------------------------------------------------------- M6: Promise dasar
  {
    nama: 'M6 new Promise + resolve lalu dibaca lewat nilai',
    kode: 'let janji = new Promise((resolve) => resolve(42))\nlet hasil = await janji',
    pemeriksa: { tipe: 'nilai', nama: 'hasil', harapan: 42 },
  },
  {
    nama: 'M6 new Promise reject lalu ditangkap catch',
    kode: 'let janji = new Promise((resolve, reject) => reject(new Error("gagal")))\nlet pesan = ""\ntry {\n  await janji\n} catch (e) {\n  pesan = e.message\n}',
    pemeriksa: { tipe: 'nilai', nama: 'pesan', harapan: 'gagal' },
  },
  {
    nama: 'M6 async function mengembalikan nilai',
    kode: 'async function ambilAngka() {\n  return 7\n}\nlet hasil = await ambilAngka()',
    pemeriksa: { tipe: 'nilai', nama: 'hasil', harapan: 7 },
  },
  {
    nama: 'M6 async arrow function',
    kode: 'const ambilTeks = async () => "halo"\nlet hasil = await ambilTeks()',
    pemeriksa: { tipe: 'nilai', nama: 'hasil', harapan: 'halo' },
  },
  {
    nama: 'M6 await pada nilai biasa (bukan promise)',
    kode: 'let hasil = await 5',
    pemeriksa: { tipe: 'nilai', nama: 'hasil', harapan: 5 },
  },
  {
    nama: 'M6 await pada fungsi biasa yang mengembalikan angka',
    kode: 'function tambah(a, b) {\n  return a + b\n}\nlet hasil = await tambah(3, 4)',
    pemeriksa: { tipe: 'nilai', nama: 'hasil', harapan: 7 },
  },
  {
    nama: 'M6 console.log SESUDAH await tetap tercatat',
    kode: 'async function beriAngka() {\n  return 9\n}\nlet angka = await beriAngka()\nconsole.log("dapat", angka)',
    pemeriksa: { tipe: 'console', urutan: ['dapat 9'] },
  },
  {
    nama: 'M6 console.log sebelum DAN sesudah await berurutan',
    kode: 'console.log("mulai")\nlet n = await Promise.resolve(3)\nconsole.log("selesai", n)',
    pemeriksa: { tipe: 'console', urutan: ['mulai', 'selesai 3'] },
  },

  // ---------------------------------------------------------------- M6: .then/.catch
  {
    nama: 'M6 .then mengubah nilai',
    kode: 'let hasil = 0\nawait Promise.resolve(10).then((n) => {\n  hasil = n * 2\n})',
    pemeriksa: { tipe: 'nilai', nama: 'hasil', harapan: 20 },
  },
  {
    nama: 'M6 .catch menangkap dan memberi nilai cadangan',
    kode: 'let hasil = await Promise.reject(new Error("rusak")).catch(() => "cadangan")',
    pemeriksa: { tipe: 'nilai', nama: 'hasil', harapan: 'cadangan' },
  },
  {
    nama: 'M6 rantai .then dua langkah',
    kode: 'let hasil = await Promise.resolve(2).then((n) => n + 3).then((n) => n * 10)',
    pemeriksa: { tipe: 'nilai', nama: 'hasil', harapan: 50 },
  },

  // ---------------------------------------------------------------- M6: Promise.all
  {
    nama: 'M6 Promise.all menggabungkan dua janji',
    kode: 'let hasil = await Promise.all([Promise.resolve(1), Promise.resolve(2)])',
    pemeriksa: { tipe: 'nilai', nama: 'hasil', harapan: [1, 2] } as never,
  },
  {
    nama: 'M6 Promise.all lalu reduce',
    kode: 'let bagian = await Promise.all([Promise.resolve(10), Promise.resolve(20), Promise.resolve(30)])\nlet total = bagian.reduce((a, b) => a + b, 0)',
    pemeriksa: { tipe: 'nilai', nama: 'total', harapan: 60 },
  },
  {
    nama: 'M6 Promise.all tetap berurutan sesuai masukan',
    kode: 'let hasil = await Promise.all([\n  Promise.resolve("a"),\n  Promise.resolve("b"),\n])\nlet gabung = hasil.join("-")',
    pemeriksa: { tipe: 'nilai', nama: 'gabung', harapan: 'a-b' },
  },

  // ---------------------------------------------------------------- M6: gabungan
  {
    nama: 'M6 async function memanggil async function lain',
    kode: 'async function satu() {\n  return 2\n}\nasync function dua() {\n  let n = await satu()\n  return n * 5\n}\nlet hasil = await dua()',
    pemeriksa: { tipe: 'nilai', nama: 'hasil', harapan: 10 },
  },
  {
    nama: 'M6 try/catch di dalam async function',
    kode: 'async function ambil(gagal) {\n  if (gagal) throw new Error("tidak ada")\n  return "ada"\n}\nlet hasil = ""\ntry {\n  hasil = await ambil(true)\n} catch (e) {\n  hasil = "ditangkap: " + e.message\n}',
    pemeriksa: { tipe: 'nilai', nama: 'hasil', harapan: 'ditangkap: tidak ada' },
  },
  {
    nama: 'M6 async + object hasil',
    kode: 'async function buatSiswa(nama, nilai) {\n  return { nama: nama, nilai: nilai }\n}\nlet siswa = await buatSiswa("Ani", 90)',
    pemeriksa: { tipe: 'nilai', nama: 'siswa', harapan: { nama: 'Ani', nilai: 90 } } as never,
  },
  {
    nama: 'M6 async + array hasil lalu filter',
    kode: 'async function beriAngka() {\n  return [5, 12, 8, 20]\n}\nlet angka = await beriAngka()\nlet besar = angka.filter((n) => n >= 10)',
    pemeriksa: { tipe: 'nilai', nama: 'besar', harapan: [12, 20] } as never,
  },

  // ---------------------------------------------------------------- M7: JSON
  {
    nama: 'M7 JSON.parse teks menjadi object',
    kode: 'let teks = \'{"nama":"Ani","nilai":90}\'\nlet data = JSON.parse(teks)',
    pemeriksa: { tipe: 'nilai', nama: 'data', harapan: { nama: 'Ani', nilai: 90 } } as never,
  },
  {
    nama: 'M7 JSON.parse lalu baca properti',
    kode: 'let teks = \'{"nama":"Ani","nilai":90}\'\nlet data = JSON.parse(teks)\nlet nama = data.nama',
    pemeriksa: { tipe: 'nilai', nama: 'nama', harapan: 'Ani' },
  },
  {
    nama: 'M7 JSON.stringify object menjadi teks',
    kode: 'let siswa = { nama: "Ani", nilai: 90 }\nlet teks = JSON.stringify(siswa)',
    pemeriksa: { tipe: 'nilai', nama: 'teks', harapan: '{"nama":"Ani","nilai":90}' },
  },
  {
    nama: 'M7 JSON.parse array',
    kode: 'let teks = "[10,20,30]"\nlet angka = JSON.parse(teks)\nlet total = angka.reduce((a, b) => a + b, 0)',
    pemeriksa: { tipe: 'nilai', nama: 'total', harapan: 60 },
  },
  {
    nama: 'M7 JSON.parse gagal ditangkap try/catch',
    kode: 'let hasil = ""\ntry {\n  let data = JSON.parse("bukan json")\n  hasil = "berhasil"\n} catch (e) {\n  hasil = "json rusak"\n}',
    pemeriksa: { tipe: 'nilai', nama: 'hasil', harapan: 'json rusak' },
  },
  {
    nama: 'M7 JSON.parse lalu map pada array object',
    kode: 'let teks = \'[{"nama":"Ani"},{"nama":"Budi"}]\'\nlet data = JSON.parse(teks)\nlet daftar = data.map((s) => s.nama)',
    pemeriksa: { tipe: 'nilai', nama: 'daftar', harapan: ['Ani', 'Budi'] } as never,
  },

  // ---------------------------------------------------------------- M7: pola fetch tiruan
  {
    nama: 'M7 pola ambilData memakai objek tiruan (async + JSON)',
    kode: 'async function ambilData(server) {\n  let balasan = await server.ambil()\n  if (!balasan.ok) {\n    throw new Error("gagal " + balasan.status)\n  }\n  return JSON.parse(balasan.teks)\n}\nlet server = {\n  ambil: async () => ({ ok: true, status: 200, teks: \'{"nilai":7}\' }),\n}\nlet data = await ambilData(server)',
    pemeriksa: { tipe: 'nilai', nama: 'data', harapan: { nilai: 7 } } as never,
  },
  {
    nama: 'M7 pola fetch tiruan: status tidak ok melempar galat',
    kode: 'async function ambilData(server) {\n  let balasan = await server.ambil()\n  if (!balasan.ok) {\n    throw new Error("gagal " + balasan.status)\n  }\n  return JSON.parse(balasan.teks)\n}\nlet server = { ambil: async () => ({ ok: false, status: 404, teks: "" }) }\nlet pesan = ""\ntry {\n  await ambilData(server)\n} catch (e) {\n  pesan = e.message\n}',
    pemeriksa: { tipe: 'nilai', nama: 'pesan', harapan: 'gagal 404' },
  },
  {
    nama: 'M7 pola try/catch + console.log pesan galat',
    kode: 'async function ambilData(server) {\n  let balasan = await server.ambil()\n  if (!balasan.ok) {\n    throw new Error("gagal " + balasan.status)\n  }\n  return JSON.parse(balasan.teks)\n}\nlet server = { ambil: async () => ({ ok: false, status: 500, teks: "" }) }\ntry {\n  await ambilData(server)\n} catch (e) {\n  console.log("Error:", e.message)\n}',
    pemeriksa: { tipe: 'console', urutan: ['Error: gagal 500'] },
  },
  {
    nama: 'M7 dua permintaan berurutan dengan await',
    kode: 'let server = {\n  ambil: async (id) => ({ ok: true, status: 200, teks: JSON.stringify({ id: id, nilai: id * 10 }) }),\n}\nlet satu = JSON.parse((await server.ambil(1)).teks)\nlet dua = JSON.parse((await server.ambil(2)).teks)\nlet total = satu.nilai + dua.nilai',
    pemeriksa: { tipe: 'nilai', nama: 'total', harapan: 30 },
  },
]

async function main() {
  let lulus = 0
  const gagal: string[] = []

  for (const k of kasus) {
    try {
      const hasil = await jalankanPemeriksa(k.pemeriksa as never, k.kode)
      if (hasil.lulus === true) {
        lulus++
        console.log(`LULUS  ${k.nama}`)
      } else {
        gagal.push(`${k.nama} :: ${hasil.pesan ?? '(tanpa pesan)'}`)
        console.log(`GAGAL  ${k.nama} :: ${hasil.pesan ?? '(tanpa pesan)'}`)
      }
    } catch (e) {
      const m = e instanceof Error ? e.message : String(e)
      gagal.push(`${k.nama} :: MELEMPAR: ${m}`)
      console.log(`LEMPAR ${k.nama} :: ${m}`)
    }
  }

  console.log(`\nTOTAL_LULUS ${lulus}`)
  console.log(`TOTAL_GAGAL ${gagal.length}`)
  if (gagal.length > 0) {
    console.log('\nRINCIAN GAGAL:')
    for (const g of gagal) console.log('  - ' + g)
    process.exit(1)
  }
}

main().catch((e) => {
  console.error('SKRIP GAGAL:', e)
  process.exit(1)
})
