/*
 * UJI KESAMAAN DUA JALUR: Node (jsdom) vs Peramban (shim).
 *
 * ==================================================================
 * KENAPA BERKAS INI ADA
 * ==================================================================
 *
 * Proyek ini punya DUA mesin yang menjalankan kode DOM pemain:
 *
 *   1. jalur PERAMBAN — `src/lib/sandbox/shim-dom.ts`, berjalan di dalam
 *      Web Worker. Ini yang dipakai pemain sungguhan.
 *   2. jalur NODE — `src/lib/panggung-node.ts`, memakai jsdom. Ini yang
 *      dipakai `tests/konten.test.ts` untuk memeriksa 95 level M3–M5.
 *
 * Kalau keduanya berbeda pendapat, level bisa LULUS di tes tetapi GAGAL di
 * peramban — atau sebaliknya. Itu sudah terjadi pada `style.color`: jalur
 * Node menolak jawaban benar karena `style` di jsdom mati, sementara jalur
 * peramban menerimanya.
 *
 * Uji ini menjalankan SATU kode yang sama di kedua mesin, lalu memeriksa
 * pemeriksa yang sama. Keduanya WAJIB memberi jawaban yang sama.
 *
 * PAKAI: npx vitest run tests/dua-jalur-dom.test.ts
 */
import { describe, expect, it } from 'vitest'

import { SKRIP_SHIM_DOM } from '@/lib/sandbox/shim-dom'
import { jalankanDomDiNode } from '@/lib/panggung-node'
import { periksaDom, type HarapanDom } from '@/lib/periksa-dom'

const HALAMAN = `<h1 id="judul">Judul Awal</h1>
<p id="pesan">belum ada</p>
<div id="kotak" class="kotak">kotak</div>
<ul id="daftar"><li class="item">Apel</li><li class="item">Mangga</li></ul>
<img id="foto" src="awal.png" alt="foto">
<button id="tombol">Klik</button>
<input id="nama" value="">`

type DokumenShim = {
  querySelector: (s: string) => unknown
  __htmlHasil: () => string
  __picu: (p: { selektor: string; jenis: string }[]) => void
}

/**
 * Pembuat dokumen shim, dimuat dengan cara yang SAMA seperti `skrip-worker.ts`.
 *
 * Dimuat sekali di lingkup modul: kalau `SKRIP_SHIM_DOM` punya galat sintaks,
 * seluruh berkas ini gagal dimuat dan masalahnya terlihat seketika.
 */
// eslint-disable-next-line @typescript-eslint/no-implied-eval
const buatDokumenShim = new Function(`${SKRIP_SHIM_DOM}\nreturn shimBuatDokumen;`)() as (
  html: string,
) => DokumenShim

/** Menjalankan kode di jalur PERAMBAN (shim). */
async function lewatShim(
  kode: string,
  picu: { selektor: string; jenis: string }[] = [],
): Promise<string> {
  const dokumen = buatDokumenShim(HALAMAN)
  const consolePalsu = { log: () => {}, error: () => {}, warn: () => {}, info: () => {} }
  const fn = new Function('console', 'document', `return (async function () {\n${kode}\n})()`)
  await fn(consolePalsu, dokumen)
  if (picu.length > 0) dokumen.__picu(picu)
  return dokumen.__htmlHasil()
}

/** Menjalankan kode di jalur NODE (jsdom). */
async function lewatNode(
  kode: string,
  picu: { selektor: string; jenis: string }[] = [],
): Promise<string> {
  const hasil = await jalankanDomDiNode(kode, HALAMAN, picu)
  if (hasil.galat) throw new Error(hasil.galat)
  return hasil.html
}

type Kasus = {
  nama: string
  kode: string
  picu?: { selektor: string; jenis: string }[]
  selektor: string
  harapan: HarapanDom
  /** Jawaban mesin yang diharapkan — membuat kontrol negatif ikut terbukti. */
  harus: boolean
}

const KASUS: Kasus[] = [
  {
    nama: 'textContent',
    kode: 'document.querySelector("#judul").textContent = "Halo"',
    selektor: '#judul',
    harapan: { teks: 'Halo' },
    harus: true,
  },
  {
    nama: 'textContent salah (kontrol negatif)',
    kode: 'document.querySelector("#judul").textContent = "Bukan"',
    selektor: '#judul',
    harapan: { teks: 'Halo' },
    harus: false,
  },
  {
    nama: 'setAttribute src',
    kode: 'document.querySelector("#foto").setAttribute("src", "kucing.png")',
    selektor: '#foto',
    harapan: { src: 'kucing.png' },
    harus: true,
  },
  {
    nama: 'classList.add',
    kode: 'document.querySelector("#kotak").classList.add("aktif")',
    selektor: '#kotak',
    harapan: { kelas: 'aktif' },
    harus: true,
  },
  {
    /*
      KASUS PALING PENTING — inilah yang dulu berbeda antara dua jalur.

      `style.color` tidak menulis atribut, jadi satu mesin bisa melaporkannya
      dan mesin lain tidak. Keduanya WAJIB sepakat.
    */
    nama: 'style.color (dulu menyimpang antar-jalur)',
    kode: 'document.querySelector("#judul").style.color = "merah"',
    selektor: '#judul',
    harapan: { gaya: 'color' },
    harus: true,
  },
  {
    nama: 'style.color tidak disetel (kontrol negatif)',
    kode: 'document.querySelector("#judul").textContent = "Halo"',
    selektor: '#judul',
    harapan: { gaya: 'color' },
    harus: false,
  },
  {
    nama: 'value input',
    kode: 'document.querySelector("#nama").value = "Budi"',
    selektor: '#nama',
    harapan: { nilai: 'Budi' },
    harus: true,
  },
  {
    nama: 'createElement + appendChild',
    kode:
      'var d = document.querySelector("#daftar")\n' +
      'var li = document.createElement("li")\n' +
      'li.textContent = "Jeruk"\n' +
      'd.appendChild(li)',
    selektor: '#daftar li',
    harapan: { jumlah: 3 },
    harus: true,
  },
  {
    nama: 'appendChild tanpa createElement (kontrol negatif)',
    kode: 'document.querySelector("#daftar").textContent = "Jeruk"',
    selektor: '#daftar li',
    harapan: { jumlah: 3 },
    harus: false,
  },
  {
    nama: 'addEventListener + picu klik',
    kode:
      'document.querySelector("#tombol").addEventListener("click", function () {\n' +
      '  document.querySelector("#pesan").textContent = "diklik"\n' +
      '})',
    picu: [{ selektor: '#tombol', jenis: 'click' }],
    selektor: '#pesan',
    harapan: { teks: 'diklik' },
    harus: true,
  },
  {
    nama: 'addEventListener tanpa picu (kontrol negatif)',
    kode:
      'document.querySelector("#tombol").addEventListener("click", function () {\n' +
      '  document.querySelector("#pesan").textContent = "diklik"\n' +
      '})',
    selektor: '#pesan',
    harapan: { teks: 'diklik' },
    harus: false,
  },
]

describe('dua jalur DOM (Node jsdom vs peramban shim) harus sepakat', () => {
  for (const k of KASUS) {
    it(k.nama, async () => {
      const htmlShim = await lewatShim(k.kode, k.picu)
      const htmlNode = await lewatNode(k.kode, k.picu)

      const hasilShim = await periksaDom(k.selektor, k.harapan, htmlShim)
      const hasilNode = await periksaDom(k.selektor, k.harapan, htmlNode)

      /*
        KESEPAKATAN DIPERIKSA DULU, sebelum kebenaran.

        Kalau dua mesin berbeda pendapat, pesannya harus menyebut keduanya —
        bukan sekadar "expected true, received false". Tanpa ini, kegagalan
        terlihat seperti soal salah padahal mesinnya yang menyimpang.
      */
      expect(
        hasilShim.lulus,
        `Dua jalur berbeda pendapat.\n  shim    : ${hasilShim.lulus} ${hasilShim.pesan ?? ''}\n  jsdom   : ${hasilNode.lulus} ${hasilNode.pesan ?? ''}\n  html shim : ${htmlShim}\n  html jsdom: ${htmlNode}`,
      ).toBe(hasilNode.lulus)

      expect(hasilShim.lulus, `mesin bilang ${hasilShim.lulus}: ${hasilShim.pesan ?? ''}`).toBe(k.harus)
    })
  }
})
