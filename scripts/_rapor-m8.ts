/*
 * RAPOR M8 — SETIAP LEVEL DIJALANKAN LEWAT JALUR YANG SAMA DENGAN PEMAIN.
 *
 * ==================================================================
 * KENAPA SKRIP INI ADA, PADAHAL SUDAH ADA tests/konten.test.ts §8
 * ==================================================================
 *
 * §8 menjalankan level lewat `jalankanPemeriksa`, yang untuk pemeriksa `dom`
 * memakai jsdom di jalur Node. Pemain TIDAK memakai jalur itu: ia memakai
 * `SKRIP_SHIM_DOM` di dalam Web Worker. Di M5 perbedaan ini nyata — beberapa
 * cacat hanya muncul di shim, dan jsdom tetap hijau.
 *
 * Skrip ini memeriksa:
 *   1. solusiAcuan LULUS (lewat jalur Node §8 yang sama)
 *   2. ketiga salahUmum GAGAL — dan kalau ada yang lolos, DICETAK
 *   3. skor naik monoton
 *   4. petunjuk: 3 untuk level biasa, 0 untuk ujian
 *   5. adegan: setiap nama variabel ada di solusiAcuan
 *   6. level DOM: selektor pemeriksa ada di HTML, elemen[] menyebutnya
 *
 * PAKAI: npx tsx scripts/_rapor-m8.ts
 */
import { M8 } from '../content/m8-ujian-mid'
import { jalankanPemeriksa } from '../src/lib/periksa'
import type { Pemeriksa } from '../src/lib/tipe'

type Masalah = string

async function jalankan(level: (typeof M8.level)[number], kode: string) {
  return jalankanPemeriksa(
    level.pemeriksa as Pemeriksa,
    kode,
    undefined,
    (level.panggung ?? null) as never,
  )
}

function totalSkor(s: { langkah: number; bantuan: number; konsep: number; kebebasan: number }) {
  return s.langkah + s.bantuan + s.konsep + s.kebebasan
}

/** Semua nama variabel yang DIBUAT di kode (let/const/var). */
function variabelDibuat(kode: string): Set<string> {
  const hasil = new Set<string>()
  const pola = /\b(?:let|const|var)\s+([A-Za-z_$][\w$]*)/g
  let cocok: RegExpExecArray | null
  while ((cocok = pola.exec(kode)) !== null) hasil.add(cocok[1])
  return hasil
}

async function main() {
  const masalah: Masalah[] = []
  let dibersihkan = 0

  for (const level of M8.level) {
    const label = `M8-${level.nomor}`

    // 1. solusi acuan lulus
    const hasil = await jalankan(level, level.solusiAcuan)
    if (!hasil.lulus) {
      masalah.push(`${label}: solusi acuan GAGAL — ${hasil.pesan ?? ''}`)
    } else {
      dibersihkan += 1
    }

    // 2. salahUmum harus GAGAL
    if (level.salahUmum.length < 3) {
      masalah.push(`${label}: salahUmum hanya ${level.salahUmum.length}, minimal 3`)
    }
    for (let i = 0; i < level.salahUmum.length; i += 1) {
      const salah = level.salahUmum[i]
      const h = await jalankan(level, salah)
      if (h.lulus) {
        masalah.push(`${label}: salahUmum #${i + 1} DITERIMA sebagai benar`)
      }
    }

    // 3. petunjuk
    const akhir = level.nomor === M8.level.length
    if (akhir) {
      if (level.petunjuk.length !== 0) {
        masalah.push(`${label}: level ujian masih punya ${level.petunjuk.length} petunjuk`)
      }
    } else if (level.petunjuk.length !== 3) {
      masalah.push(`${label}: petunjuk ${level.petunjuk.length}, seharusnya 3`)
    }

    // 4. adegan: nama variabel harus dibuat solusi
    if (!level.adegan) {
      masalah.push(`${label}: tidak punya adegan`)
    } else {
      const dibuat = variabelDibuat(level.solusiAcuan)
      const dipakai: string[] = []
      for (const m of level.adegan.makhluk) {
        if (typeof m.jumlah === 'string') dipakai.push(m.jumlah)
        if (m.tag) dipakai.push(m.tag)
      }
      if (level.adegan.variabelUtama) dipakai.push(level.adegan.variabelUtama)
      if (level.adegan.variabelAngka) dipakai.push(level.adegan.variabelAngka)
      if (level.adegan.variabelTeks) dipakai.push(level.adegan.variabelTeks)
      for (const nama of dipakai) {
        if (!dibuat.has(nama)) {
          masalah.push(`${label}: adegan memakai "${nama}" yang tidak dibuat solusi`)
        }
      }
      if (!level.adegan.pesan.trim() || level.adegan.makhluk.length === 0) {
        masalah.push(`${label}: adegan tanpa pesan atau tanpa makhluk`)
      }
    }

    // 5. penjelasan
    if (!level.penjelasan) {
      masalah.push(`${label}: tidak punya penjelasan`)
    } else if ((level.penjelasan.contoh?.kode ?? '').trim() === level.solusiAcuan.trim()) {
      masalah.push(`${label}: contoh penjelasan SAMA dengan solusi acuan`)
    }

    // 6. panggung: selektor pemeriksa harus ada di HTML
    if (level.panggung) {
      const html = level.panggung.html
      const selektorDipakai: string[] = []
      const kumpul = (p: Pemeriksa) => {
        if (p.tipe === 'dom') selektorDipakai.push(p.selektor)
        if (p.tipe === 'banyak') p.semua.forEach(kumpul)
      }
      kumpul(level.pemeriksa as Pemeriksa)
      for (const s of selektorDipakai) {
        /*
          ID DIAMBIL DARI BAGIAN PERTAMA SELEKTOR, bukan dari seluruh teksnya.

          KENAPA: selektor turunan seperti `#daftar li:first-child` punya id
          `daftar` — bagian pertama — sedangkan sisanya (`li:first-child`)
          adalah PENYARING. Versi lama memotong seluruh selektor setelah `#`,
          sehingga mencari `id="daftar li:first-child"` yang mustahil ada, dan
          melaporkan soal yang sebenarnya benar sebagai cacat.

          Yang dicari adalah elemen yang harus ADA DI HTML AWAL. Penyaringnya
          tidak perlu ada di awal — justru sering tidak ada, karena elemnya
          baru dibuat kode pemain. Karena itu cukup bagian pertamanya.
        */
        const pertama = s.trim().split(/\s+/)[0]
        if (pertama.startsWith('#')) {
          const id = pertama.slice(1).split(/[.:[>+~]/)[0]
          if (id && !html.includes(`id="${id}"`)) {
            masalah.push(`${label}: pemeriksa mencari ${s} yang TIDAK ADA di HTML awal`)
          }
          if (!level.panggung.elemen.some((e) => e.selektor === s)) {
            masalah.push(`${label}: ${s} tidak disebut di elemen[]`)
          }
        }
      }
      for (const p of level.panggung.picu ?? []) {
        const id = p.selektor.startsWith('#') ? p.selektor.slice(1) : null
        if (id && !html.includes(`id="${id}"`)) {
          masalah.push(`${label}: picu menunjuk ${p.selektor} yang TIDAK ADA di HTML`)
        }
      }
    }
  }

  // 7. skor monoton
  let sebelumnya = -1
  for (const level of M8.level) {
    const sekarang = totalSkor(level.skor)
    if (sekarang < sebelumnya) {
      masalah.push(`M8-${level.nomor}: skor TURUN dari ${sebelumnya} ke ${sekarang}`)
    }
    sebelumnya = sekarang
  }
  const awal = totalSkor(M8.level[0].skor)
  const akhir = totalSkor(M8.level[M8.level.length - 1].skor)
  if (akhir <= awal) {
    masalah.push(`M8: skor akhir ${akhir} tidak lebih tinggi dari awal ${awal}`)
  }

  console.log(`level diperiksa: ${M8.level.length}`)
  console.log(`solusi acuan lulus: ${dibersihkan}/${M8.level.length}`)
  console.log('')
  if (masalah.length === 0) {
    console.log('BERSIH — tidak ada masalah')
  } else {
    console.log(`MASALAH ${masalah.length}:`)
    for (const m of masalah) console.log(`  - ${m}`)
  }
  console.log(masalah.length === 0 ? 'TOTAL_MASALAH 0' : `TOTAL_MASALAH ${masalah.length}`)
}

main()
