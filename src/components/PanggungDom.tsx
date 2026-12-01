/**
 * PANGGUNG DOM — halaman yang dilihat dan diubah pemain (materi M3–M5).
 *
 * ==================================================================
 * PERMINTAAN PEMILIK
 * ==================================================================
 *
 *   "jika dom USER pasti butuh html dan element yang mau di manipulasi kan,
 *    khusus itu kamu tambahkan hal yang bisa membantu user mengetahui apa
 *    yang harus dimanipulasinya."
 *
 * Jadi komponen ini menggabungkan DUA hal yang tidak bisa dipisah:
 *
 *   1. LAYAR — HTML sungguhan, dirender di dalam `<iframe sandbox>` supaya
 *      gaya halaman ini tidak bocor ke dalamnya. Tanpa layar, pemain menulis
 *      `querySelector('#judul')` tanpa pernah melihat `#judul`.
 *
 *   2. DAFTAR ELEMEN — setiap selektor yang bisa dipakai, beserta keterangan
 *      apa elemen itu di halaman. Tanpa daftar ini pemain harus menebak nama
 *      `id`/`class` dari judul soal, dan tebakan yang salah berujung pada galat
 *      "tidak bisa membaca properti dari null" yang tidak menjelaskan apa pun.
 *
 * ==================================================================
 * KENAPA `<iframe sandbox>`, BUKAN `dangerouslySetInnerHTML`
 * ==================================================================
 *
 * HTML panggung ditulis oleh penulis konten, bukan pemain — tetapi merendernya
 * langsung di dokumen aplikasi berarti satu `<script>` yang lolos ke konten
 * akan berjalan dengan cookie pengguna. `<iframe sandbox>` tanpa
 * `allow-same-origin` membuatnya berorigin opaque: tidak bisa menyentuh
 * apa pun milik halaman ini, berapa pun HTML-nya. `panggung-dom.ts` juga
 * menolak `<script>`/`<style>`/`on…=`, jadi ada dua pagar.
 *
 * `srcdoc` dipakai di sini — berbeda dengan sandbox EKSEKUSI (`jalankan.ts`)
 * yang harus memakai rute `/sandbox` karena butuh `'unsafe-eval'`. Di sini
 * tidak ada kode yang dijalankan, jadi CSP induk (yang melarang eval) justru
 * menguntungkan: bahkan kalau ada skrip yang lolos, ia tidak bisa memakai eval.
 *
 * ==================================================================
 * KEADAAN SEBELUM DAN SESUDAH
 * ==================================================================
 *
 * Sebelum JALANKAN, panggung menampilkan HTML AWAL dari soal. Sesudahnya,
 * HTML HASIL dari sandbox. Pemain melihat sendiri perubahannya — itulah
 * "game"-nya, dan itu yang membuat materi DOM tidak terasa seperti kuis teks.
 */
'use client'

import { useMemo } from 'react'

import type { PanggungDom } from '@/lib/tipe'

/** Latar panggung: selalu terang, karena halaman latihan bukan aplikasi. */
const GAYA_PANGGUNG = `
  * { box-sizing: border-box; }
  body {
    margin: 0;
    padding: 14px;
    font-family: ui-sans-serif, system-ui, sans-serif;
    font-size: 14px;
    line-height: 1.55;
    color: #141115;
    background: #ffffff;
  }
  h1 { font-size: 20px; margin: 0 0 10px; }
  h2 { font-size: 16px; margin: 0 0 8px; }
  h3 { font-size: 15px; margin: 0 0 6px; }
  p { margin: 0 0 10px; }
  ul, ol { margin: 0 0 10px; padding-left: 22px; }
  li { margin: 2px 0; }
  button {
    font: inherit;
    padding: 5px 12px;
    border: 2px solid #141115;
    background: #f1eef2;
    cursor: pointer;
  }
  button[disabled] { opacity: .45; cursor: default; }
  input {
    font: inherit;
    padding: 4px 8px;
    border: 2px solid #141115;
    background: #ffffff;
  }
  img { max-width: 100%; height: auto; border: 2px solid #141115; padding: 4px; }
  table { border-collapse: collapse; }
  td { border: 1px solid #141115; padding: 4px 8px; }
  .kotak, .kartu, .panel { border: 2px solid #141115; padding: 10px; margin: 0 0 10px; }
  .sorot, .aktif { background: #ffe8a3; }
`

export function PanggungDom({
  panggung,
  htmlHasil,
  sudahJalan,
}: {
  panggung: PanggungDom
  /** HTML hasil dari sandbox. `null` = belum dijalankan. */
  htmlHasil: string | null
  sudahJalan: boolean
}) {
  /*
    HTML YANG DITAMPILKAN — hasil bila ada, awal bila belum.

    `useMemo` penting di sini: `srcdoc` yang berubah memaksa iframe memuat
    ulang, dan dokumen yang dimuat ulang berkedip putih. Objek yang sama tiap
    render membuat iframe diam.
  */
  const srcdoc = useMemo(() => {
    const isi = htmlHasil ?? panggung.html
    return `<!DOCTYPE html><html lang="id"><head><meta charset="utf-8"><style>${GAYA_PANGGUNG}</style></head><body>${isi}</body></html>`
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [htmlHasil, panggung.html])

  return (
    <div data-panggung-dom className="flex flex-col">
      {/* ===== LAYAR ===== */}
      <div className="px-frame bg-surface-white">
        <div className="flex items-center justify-between gap-2 border-b-[3px] border-ink-primary px-3 py-1.5">
          <span className="font-pixel text-[11px] uppercase text-ink-primary">Halaman latihan</span>
          <span className="font-badge text-[10px] uppercase text-ink-secondary">
            {sudahJalan ? 'hasil kodemu' : 'keadaan awal'}
          </span>
        </div>
        <iframe
          /*
            `sandbox` TANPA `allow-same-origin`: dokumen ini tidak bisa menyentuh
            halaman aplikasi. `allow-scripts` pun tidak diberikan — di sini tidak
            ada yang perlu dijalankan, dan tidak adanya izin itu menutup celah
            terakhir kalau ada `<script>` yang lolos validasi.
          */
          sandbox=""
          title="Halaman latihan DOM"
          srcDoc={srcdoc}
          /*
            TINGGI TETAP, BUKAN `h-full`.

            Iframe tidak bisa menyesuaikan tingginya sendiri terhadap isinya
            tanpa skrip di dalamnya (yang sengaja dilarang). Tinggi tetap
            membuat kedua keadaan — awal dan hasil — memakai ruang yang sama,
            sehingga pemain melihat perubahannya tanpa seluruh tata letak
            bergeser. Isi yang lebih panjang digulir di dalam iframe.
          */
          className="block h-[210px] w-full border-0 bg-white"
          data-iframe-panggung
        />
      </div>

      {/* ===== DAFTAR ELEMEN ===== */}
      <div className="px-frame mt-2 bg-penjelasan">
        <div className="border-b-[3px] border-ink-primary px-3 py-1.5">
          <h3 className="font-pixel text-[11px] uppercase text-ink-primary">Elemen di halaman</h3>
          <p className="mt-0.5 text-[11px] leading-snug text-ink-secondary">
            Pakai selektor ini untuk memilih elemennya.
          </p>
        </div>
        <ul className="divide-y-[2px] divide-ink-primary/15">
          {panggung.elemen.map((el) => (
            <li key={el.selektor} className="flex flex-wrap items-baseline gap-x-2 px-3 py-1.5">
              <code className="border-[2px] border-ink-primary bg-surface-white px-1 font-mono text-[12px] text-ink-primary">
                {el.selektor}
              </code>
              {typeof el.jumlah === 'number' && el.jumlah > 1 && (
                <span className="font-badge text-[10px] uppercase text-ink-secondary">{el.jumlah} elemen</span>
              )}
              <span className="text-[12px] leading-snug text-ink-secondary">{el.keterangan}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* ===== KEJADIAN YANG DIPICU — hanya bila soal memicunya ===== */}
      {panggung.picu && panggung.picu.length > 0 && (
        <p
          data-picu-dom
          className="px-frame mt-2 bg-penjelasan px-3 py-2 text-[12px] leading-snug text-ink-primary"
        >
          Saat kamu menekan JALANKAN, halaman ini <strong>otomatis mengirim</strong> kejadian{' '}
          {panggung.picu.map((p) => `"${p.jenis}" pada ${p.selektor}`).join(' dan ')} setelah kodemu
          selesai. Kamu tidak perlu mengklik apa pun.
        </p>
      )}
    </div>
  )
}
