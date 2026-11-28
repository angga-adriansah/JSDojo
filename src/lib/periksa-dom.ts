/**
 * Pemeriksa DOM — membandingkan HTML hasil dengan harapan.
 *
 * KENAPA TIDAK MEMAKAI `querySelector` DI DOKUMEN ASLI:
 *   Di produksi, HTML yang diperiksa berasal dari `<iframe sandbox>` di
 *   browser. Server menerimanya sebagai TEKS. Kalau server memasukkannya ke
 *   DOM sungguhan, skrip di dalamnya bisa berjalan. Karena itu HTML diurai di
 *   wadah yang tidak pernah disisipkan ke dokumen dan tidak menjalankan skrip.
 *
 * ATURAN YANG DIJAGA:
 *   - Selektor yang tidak ditemukan dilaporkan sebagai "elemen tidak ada",
 *     bukan "salah nilai" — dua kesalahan berbeda dengan perbaikan berbeda.
 *   - Nilai dibandingkan sebagai teks yang dirapikan, karena HTML hasil
 *     sandbox sering membawa spasi/baris baru yang tidak disengaja pemain.
 */
export type HarapanDom = Record<string, string | number>

type Hasil = { lulus: boolean; pesan?: string }

/** Mengambil teks dari HTML tanpa memasukkannya ke dokumen hidup. */
function urai(html: string): Document {
  // `DOMParser` tidak menjalankan skrip dan tidak memuat gambar, berbeda
  // dengan `innerHTML` pada elemen yang menempel di dokumen.
  const parser = new DOMParser()
  return parser.parseFromString(html, 'text/html')
}

export function periksaDom(selektor: string, harapan: HarapanDom, html: string): Hasil {
  let dokumen: Document
  try {
    dokumen = urai(html)
  } catch {
    return { lulus: false, pesan: 'Hasil halaman tidak bisa dibaca.' }
  }

  let elemen: Element | null = null
  try {
    elemen = dokumen.querySelector(selektor)
  } catch {
    return { lulus: false, pesan: `Selektor "${selektor}" tidak valid.` }
  }

  if (!elemen) {
    return {
      lulus: false,
      pesan: `Elemen dengan selektor "${selektor}" tidak ada di halaman hasil.`,
    }
  }

  for (const [kunci, nilaiHarapan] of Object.entries(harapan)) {
    // Kunci khusus: "teks" berarti isi teks, "jumlah" berarti banyaknya elemen
    // yang cocok, selain itu berarti atribut.
    if (kunci === 'teks') {
      const teks = (elemen.textContent ?? '').replace(/\s+/g, ' ').trim()
      const mau = String(nilaiHarapan).replace(/\s+/g, ' ').trim()
      if (teks !== mau) {
        return { lulus: false, pesan: `Teks di dalam "${selektor}" seharusnya "${mau}", tetapi "${teks}".` }
      }
      continue
    }

    if (kunci === 'jumlah') {
      const jumlah = dokumen.querySelectorAll(selektor).length
      if (jumlah !== Number(nilaiHarapan)) {
        return {
          lulus: false,
          pesan: `Seharusnya ada ${nilaiHarapan} elemen "${selektor}", tetapi ada ${jumlah}.`,
        }
      }
      continue
    }

    const dapat = elemen.getAttribute(kunci)
    if (dapat === null) {
      return { lulus: false, pesan: `Elemen "${selektor}" belum punya atribut "${kunci}".` }
    }
    if (dapat.trim() !== String(nilaiHarapan).trim()) {
      return {
        lulus: false,
        pesan: `Atribut "${kunci}" pada "${selektor}" seharusnya "${nilaiHarapan}", tetapi "${dapat}".`,
      }
    }
  }

  return { lulus: true }
}
