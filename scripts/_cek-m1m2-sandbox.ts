/*
 * MEMASTIKAN OPERASI M1 & M2 BEKERJA DI SANDBOX, SEBELUM 50 LEVEL DITULIS.
 *
 * M1 (fungsi lanjutan & scope) memakai:
 *   - arrow function `(x) => x * 2`
 *   - default parameter `(a, b = 2) => ...`
 *   - rest parameter `(...angka) => ...`
 *   - scope blok: `let` di dalam `{}` tidak bocor ke luar
 *   - fungsi yang mengembalikan object
 *
 * M2 (array & object lanjutan) memakai:
 *   - `.map()`, `.filter()`, `.find()`, `.reduce()`, `.sort()`
 *   - `.some()`, `.every()`, `.includes()`
 *   - `Object.keys/values/entries`
 *   - rantai method (map lalu filter)
 *   - `sort` dengan pembanding (angka DAN teks)
 *
 * Semua BELUM PERNAH dipakai materi mana pun (P1–P7 hanya variabel, array
 * dasar, dan object dasar). Kalau salah satunya tidak didukung sandbox, atau
 * keluarannya berbeda bentuk dari yang saya kira (mis. `map` mengembalikan
 * sesuatu yang tidak bisa di-JSON-kan), 50 level akan ditulis di atas asumsi
 * yang salah.
 *
 * Skrip ini MENJALANKAN setiap bentuk lewat pemeriksa sungguhan — bukan
 * membaca kode dan menyimpulkan.
 *
 * PAKAI: npx tsx scripts/_cek-m1m2-sandbox.ts
 */
import { jalankanPemeriksa } from '../src/lib/periksa'

type Kasus = {
  nama: string
  kode: string
  pemeriksa: Parameters<typeof jalankanPemeriksa>[0]
}

const kasus: Kasus[] = [
  // ---------------------------------------------------------------- M1
  {
    nama: 'M1 arrow function satu ekspresi',
    kode: 'const kaliDua = (x) => x * 2\nlet hasil = kaliDua(7)',
    pemeriksa: { tipe: 'nilai', nama: 'hasil', harapan: 14 },
  },
  {
    nama: 'M1 arrow function dengan blok dan return',
    kode: 'const luas = (p, l) => {\n  const hasil = p * l\n  return hasil\n}\nlet kotak = luas(5, 4)',
    pemeriksa: { tipe: 'nilai', nama: 'kotak', harapan: 20 },
  },
  {
    nama: 'M1 default parameter dipakai',
    kode: 'const sapa = (nama, sapaan = "Halo") => sapaan + ", " + nama\nlet pesan = sapa("Moli")',
    pemeriksa: { tipe: 'nilai', nama: 'pesan', harapan: 'Halo, Moli' },
  },
  {
    nama: 'M1 default parameter ditimpa argumen',
    kode: 'const sapa = (nama, sapaan = "Halo") => sapaan + ", " + nama\nlet pesan = sapa("Moli", "Selamat pagi")',
    pemeriksa: { tipe: 'nilai', nama: 'pesan', harapan: 'Selamat pagi, Moli' },
  },
  {
    nama: 'M1 rest parameter menampung banyak argumen',
    kode: 'const jumlahkan = (...angka) => {\n  let total = 0\n  for (const a of angka) total += a\n  return total\n}\nlet hasil = jumlahkan(1, 2, 3, 4)',
    pemeriksa: { tipe: 'nilai', nama: 'hasil', harapan: 10 },
  },
  {
    nama: 'M1 rest parameter panjangnya bisa dibaca',
    kode: 'const hitung = (...angka) => angka.length\nlet banyak = hitung(4, 5, 6)',
    pemeriksa: { tipe: 'nilai', nama: 'banyak', harapan: 3 },
  },
  {
    nama: 'M1 scope blok: let di dalam {} tidak bocor (luar tetap nilainya)',
    kode: 'let skor = 10\nif (true) {\n  let skor = 99\n}\nlet hasil = skor',
    pemeriksa: { tipe: 'nilai', nama: 'hasil', harapan: 10 },
  },
  {
    nama: 'M1 shadowing: di dalam blok nilainya berbeda',
    kode: 'let skor = 10\nlet dalam = 0\nif (true) {\n  let skor = 99\n  dalam = skor\n}\nlet luar = skor',
    pemeriksa: {
      tipe: 'banyak',
      semua: [
        { tipe: 'nilai', nama: 'dalam', harapan: 99 },
        { tipe: 'nilai', nama: 'luar', harapan: 10 },
      ],
    },
  },
  {
    nama: 'M1 fungsi mengembalikan object',
    kode: 'const buatHewan = (nama, umur) => ({ nama: nama, umur: umur })\nlet hewan = buatHewan("Moli", 3)',
    pemeriksa: { tipe: 'nilai', nama: 'hewan', harapan: { nama: 'Moli', umur: 3 } } as never,
  },
  {
    nama: 'M1 parameter object lalu baca properti',
    kode: 'const namaHewan = (h) => h.nama\nlet hewan = { nama: "Moli", umur: 3 }\nlet nama = namaHewan(hewan)',
    pemeriksa: { tipe: 'nilai', nama: 'nama', harapan: 'Moli' },
  },
  {
    nama: 'M1 panggil fungsi di dalam fungsi',
    kode: 'const kaliDua = (x) => x * 2\nconst kaliEmpat = (x) => kaliDua(kaliDua(x))\nlet hasil = kaliEmpat(3)',
    pemeriksa: { tipe: 'nilai', nama: 'hasil', harapan: 12 },
  },

  // ---------------------------------------------------------------- M2
  {
    nama: 'M2 map mengubah tiap isi',
    kode: 'let angka = [1, 2, 3]\nlet kali = angka.map((n) => n * 10)',
    pemeriksa: { tipe: 'nilai', nama: 'kali', harapan: [10, 20, 30] } as never,
  },
  {
    nama: 'M2 map lalu length',
    kode: 'let angka = [1, 2, 3, 4]\nlet kali = angka.map((n) => n * 10)\nlet banyak = kali.length',
    pemeriksa: { tipe: 'nilai', nama: 'banyak', harapan: 4 },
  },
  {
    nama: 'M2 filter menyaring isi',
    kode: 'let angka = [5, 12, 8, 20, 3]\nlet besar = angka.filter((n) => n >= 10)',
    pemeriksa: { tipe: 'nilai', nama: 'besar', harapan: [12, 20] } as never,
  },
  {
    nama: 'M2 filter hasil kosong',
    kode: 'let angka = [1, 2, 3]\nlet besar = angka.filter((n) => n > 100)',
    pemeriksa: { tipe: 'nilai', nama: 'besar', harapan: [] } as never,
  },
  {
    nama: 'M2 filter lalu length',
    kode: 'let angka = [5, 12, 8, 20, 3]\nlet banyak = angka.filter((n) => n >= 10).length',
    pemeriksa: { tipe: 'nilai', nama: 'banyak', harapan: 2 },
  },
  {
    nama: 'M2 find mengembalikan satu benda',
    kode: 'let siswa = [{ nama: "Ani", nilai: 70 }, { nama: "Budi", nilai: 90 }]\nlet cari = siswa.find((s) => s.nilai >= 85)',
    pemeriksa: { tipe: 'nilai', nama: 'cari', harapan: { nama: 'Budi', nilai: 90 } } as never,
  },
  {
    nama: 'M2 find tidak ketemu lalu dibaca ?.nama',
    kode: 'let siswa = [{ nama: "Ani", nilai: 70 }]\nlet cari = siswa.find((s) => s.nilai > 100)\nlet nama = cari === undefined ? "tidak ada" : cari.nama',
    pemeriksa: { tipe: 'nilai', nama: 'nama', harapan: 'tidak ada' },
  },
  {
    nama: 'M2 reduce menjumlahkan',
    kode: 'let angka = [10, 20, 30]\nlet total = angka.reduce((a, b) => a + b, 0)',
    pemeriksa: { tipe: 'nilai', nama: 'total', harapan: 60 },
  },
  {
    nama: 'M2 reduce tanpa nilai awal',
    kode: 'let angka = [10, 20, 30]\nlet total = angka.reduce((a, b) => a + b)',
    pemeriksa: { tipe: 'nilai', nama: 'total', harapan: 60 },
  },
  {
    nama: 'M2 reduce menghitung total harga object',
    kode: 'let barang = [{ nama: "pensil", harga: 2000 }, { nama: "buku", harga: 8000 }]\nlet total = barang.reduce((jumlah, b) => jumlah + b.harga, 0)',
    pemeriksa: { tipe: 'nilai', nama: 'total', harapan: 10000 },
  },
  {
    nama: 'M2 sort angka dengan pembanding (naik)',
    kode: 'let angka = [30, 5, 100, 25]\nangka.sort((a, b) => a - b)',
    pemeriksa: { tipe: 'nilai', nama: 'angka', harapan: [5, 25, 30, 100] } as never,
  },
  {
    nama: 'M2 sort angka dengan pembanding (turun)',
    kode: 'let angka = [30, 5, 100, 25]\nangka.sort((a, b) => b - a)',
    pemeriksa: { tipe: 'nilai', nama: 'angka', harapan: [100, 30, 25, 5] } as never,
  },
  {
    nama: 'M2 sort teks memakai localeCompare',
    kode: 'let nama = ["Budi", "Ani", "Cici"]\nnama.sort((a, b) => a.localeCompare(b))',
    pemeriksa: { tipe: 'nilai', nama: 'nama', harapan: ['Ani', 'Budi', 'Cici'] } as never,
  },
  {
    nama: 'M2 sort array of object menurut properti',
    kode: 'let siswa = [{ nama: "Ani", nilai: 70 }, { nama: "Budi", nilai: 95 }, { nama: "Cici", nilai: 82 }]\nsiswa.sort((a, b) => b.nilai - a.nilai)\nlet tertinggi = siswa[0].nama',
    pemeriksa: { tipe: 'nilai', nama: 'tertinggi', harapan: 'Budi' },
  },
  {
    nama: 'M2 some dan every',
    kode: 'let angka = [5, 12, 8]\nlet adaBesar = angka.some((n) => n > 10)\nlet semuaKecil = angka.every((n) => n < 10)',
    pemeriksa: {
      tipe: 'banyak',
      semua: [
        { tipe: 'nilai', nama: 'adaBesar', harapan: true },
        { tipe: 'nilai', nama: 'semuaKecil', harapan: false },
      ],
    },
  },
  {
    nama: 'M2 includes pada array teks',
    kode: 'let hobi = ["membaca", "menari"]\nlet ada = hobi.includes("menari")',
    pemeriksa: { tipe: 'nilai', nama: 'ada', harapan: true },
  },
  {
    nama: 'M2 rantai map lalu filter',
    kode: 'let angka = [1, 2, 3, 4, 5]\nlet hasil = angka.map((n) => n * 2).filter((n) => n > 4)',
    pemeriksa: { tipe: 'nilai', nama: 'hasil', harapan: [6, 8, 10] } as never,
  },
  {
    nama: 'M2 Object.keys lalu length',
    kode: 'let hewan = { nama: "Moli", umur: 3, jenis: "kucing" }\nlet kunci = Object.keys(hewan)\nlet banyak = kunci.length',
    pemeriksa: {
      tipe: 'banyak',
      semua: [
        { tipe: 'nilai', nama: 'kunci', harapan: ['nama', 'umur', 'jenis'] } as never,
        { tipe: 'nilai', nama: 'banyak', harapan: 3 },
      ],
    },
  },
  {
    nama: 'M2 Object.values lalu reduce',
    kode: 'let nilai = { ani: 70, budi: 90, cici: 82 }\nlet total = Object.values(nilai).reduce((a, b) => a + b, 0)',
    pemeriksa: { tipe: 'nilai', nama: 'total', harapan: 242 },
  },
  {
    nama: 'M2 Object.entries lalu map',
    kode: 'let nilai = { ani: 70, budi: 90 }\nlet pasangan = Object.entries(nilai).map(([nama, angka]) => nama + ":" + angka)',
    pemeriksa: { tipe: 'nilai', nama: 'pasangan', harapan: ['ani:70', 'budi:90'] } as never,
  },
  {
    nama: 'M2 map pada array of object mengambil satu properti',
    kode: 'let siswa = [{ nama: "Ani" }, { nama: "Budi" }]\nlet daftarNama = siswa.map((s) => s.nama)',
    pemeriksa: { tipe: 'nilai', nama: 'daftarNama', harapan: ['Ani', 'Budi'] } as never,
  },
  {
    nama: 'M2 console.log hasil filter per isi',
    kode: 'let angka = [5, 12, 8, 20]\nangka.filter((n) => n >= 10).forEach((n) => console.log(n))',
    pemeriksa: { tipe: 'console', urutan: ['12', '20'] },
  },
]

async function main() {
  let lulus = 0
  const gagal: string[] = []

  for (const k of kasus) {
    try {
      const hasil = await jalankanPemeriksa(k.pemeriksa as never, k.kode)
      const ok = hasil.lulus === true
      if (ok) {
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
