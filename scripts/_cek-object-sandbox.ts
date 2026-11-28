/*
 * MEMASTIKAN OPERASI OBJECT BEKERJA DI SANDBOX, SEBELUM P7 DITULIS.
 *
 * Materi P7 memakai `delete`, `in`, `Object.keys`, `Object.values`, dan object
 * bersarang. Semua itu BELUM PERNAH dipakai materi mana pun (P1–P6 hanya
 * memakai variabel biasa dan array). Kalau salah satunya tidak didukung sandbox
 * atau bentuk keluarannya berbeda dari yang saya kira, 25 level akan ditulis di
 * atas asumsi yang salah.
 *
 * Skrip ini MENJALANKAN setiap bentuk di pemeriksa sungguhan, bukan membaca kode.
 *
 * PAKAI: npx tsx scripts/_cek-object-sandbox.ts
 */
import { jalankanPemeriksa } from '../src/lib/periksa'

type Kasus = {
  nama: string
  kode: string
  pemeriksa: Parameters<typeof jalankanPemeriksa>[0]
}

const kasus: Kasus[] = [
  {
    nama: 'object sederhana, harapan object',
    kode: 'let hewan = { nama: "Moli", umur: 3 }',
    pemeriksa: { tipe: 'nilai', nama: 'hewan', harapan: { nama: 'Moli', umur: 3 } } as never,
  },
  {
    nama: 'baca satu properti',
    kode: 'let hewan = { nama: "Moli", umur: 3 }\nlet nama = hewan.nama',
    pemeriksa: { tipe: 'nilai', nama: 'nama', harapan: 'Moli' },
  },
  {
    nama: 'ubah properti',
    kode: 'let hewan = { nama: "Moli", umur: 3 }\nhewan.umur = 4',
    pemeriksa: { tipe: 'nilai', nama: 'hewan', harapan: { nama: 'Moli', umur: 4 } } as never,
  },
  {
    nama: 'tambah properti',
    kode: 'let hewan = { nama: "Moli" }\nhewan.umur = 3',
    pemeriksa: { tipe: 'nilai', nama: 'hewan', harapan: { nama: 'Moli', umur: 3 } } as never,
  },
  {
    nama: 'delete properti',
    kode: 'let hewan = { nama: "Moli", umur: 3 }\ndelete hewan.umur',
    pemeriksa: { tipe: 'nilai', nama: 'hewan', harapan: { nama: 'Moli' } } as never,
  },
  {
    nama: 'Object.keys().length',
    kode: 'let hewan = { nama: "Moli", umur: 3 }\nlet jumlah = Object.keys(hewan).length',
    pemeriksa: { tipe: 'nilai', nama: 'jumlah', harapan: 2 },
  },
  {
    nama: 'in — ada',
    kode: 'let hewan = { nama: "Moli", umur: 3 }\nlet ada = "umur" in hewan',
    pemeriksa: { tipe: 'nilai', nama: 'ada', harapan: true },
  },
  {
    nama: 'in — tidak ada',
    kode: 'let hewan = { nama: "Moli" }\nlet ada = "umur" in hewan',
    pemeriksa: { tipe: 'nilai', nama: 'ada', harapan: false },
  },
  {
    nama: 'object bersarang dibandingkan',
    kode: 'let kucing = { nama: "Moli", rumah: { kota: "Bandung" } }',
    pemeriksa: { tipe: 'nilai', nama: 'kucing', harapan: { nama: 'Moli', rumah: { kota: 'Bandung' } } } as never,
  },
  {
    nama: 'baca properti bersarang',
    kode: 'let kucing = { nama: "Moli", rumah: { kota: "Bandung" } }\nlet kota = kucing.rumah.kota',
    pemeriksa: { tipe: 'nilai', nama: 'kota', harapan: 'Bandung' },
  },
  {
    nama: 'array di dalam object',
    kode: 'let siswa = { nama: "Ani", hobi: ["baca", "lari", "renang"] }\nlet banyakHobi = siswa.hobi.length',
    pemeriksa: { tipe: 'nilai', nama: 'banyakHobi', harapan: 3 },
  },
  {
    nama: 'object di dalam array',
    kode: 'let daftar = [{ nama: "Ani" }, { nama: "Budi" }]\nlet jumlah = daftar.length',
    pemeriksa: { tipe: 'nilai', nama: 'jumlah', harapan: 2 },
  },
  {
    nama: 'jumlahkan properti semua object',
    kode:
      'let daftar = [{ harga: 1000 }, { harga: 2000 }]\nlet total = 0\nfor (let i = 0; i < daftar.length; i += 1) {\n  total += daftar[i].harga\n}',
    pemeriksa: { tipe: 'nilai', nama: 'total', harapan: 3000 },
  },
  {
    nama: 'console menampilkan Object.values',
    kode:
      'let hewan = { nama: "Moli", umur: 3 }\nlet nilai = Object.values(hewan)\nconsole.log(nilai[0])\nconsole.log(nilai[1])',
    pemeriksa: { tipe: 'console', urutan: ['Moli', '3'] },
  },
  {
    nama: 'console menampilkan Object.keys satu per satu',
    kode:
      'let hewan = { nama: "Moli", umur: 3 }\nlet kunci = Object.keys(hewan)\nconsole.log(kunci[0])\nconsole.log(kunci[1])',
    pemeriksa: { tipe: 'console', urutan: ['nama', 'umur'] },
  },
  {
    nama: 'banyak: object + satu properti',
    kode: 'let buku = { judul: "Bumi", halaman: 500 }\nlet judul = buku.judul',
    pemeriksa: {
      tipe: 'banyak',
      semua: [
        { tipe: 'nilai', nama: 'buku', harapan: { judul: 'Bumi', halaman: 500 } },
        { tipe: 'nilai', nama: 'judul', harapan: 'Bumi' },
      ],
    } as never,
  },
]

async function main() {
  let lulus = 0
  let gagal = 0
  for (const k of kasus) {
    try {
      const hasil = await jalankanPemeriksa(k.pemeriksa, k.kode)
      if (hasil.lulus) {
        lulus += 1
        console.log(`OK    ${k.nama}`)
      } else {
        gagal += 1
        console.log(`GAGAL ${k.nama} :: ${hasil.pesan ?? ''}`)
      }
    } catch (e) {
      gagal += 1
      console.log(`GALAT ${k.nama} :: ${String((e as Error).message).slice(0, 200)}`)
    }
  }
  console.log(`\nRINGKAS: lulus ${lulus} gagal ${gagal}`)
}

main()
