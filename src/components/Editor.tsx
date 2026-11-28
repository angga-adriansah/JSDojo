/**
 * Editor kode pemain.
 *
 * KENAPA MEMAKAI `<textarea>` SEBAGAI DASAR, BUKAN LANGSUNG CODEMIRROR:
 *   CodeMirror 6 tidak bisa dirender di server, jadi ia harus dimuat di
 *   peramban. Kalau editor baru muncul setelah bundel CodeMirror (±120 KB)
 *   selesai diunduh, pemain melihat kotak kosong pada detik pertama — persis
 *   yang dilarang target "muat pertama < 2 detik" dan "klik terasa seketika".
 *
 *   Jadi `<textarea>` adalah editor yang SELALU ADA dan langsung bisa diketik.
 *   CodeMirror dipasang di atasnya setelah diunduh, dan menggantikannya tanpa
 *   kehilangan isi. Kalau unduhannya gagal, textarea tetap berfungsi.
 *
 * ATURAN YANG DIJAGA:
 *   - Tidak ada peringatan merah (red-squiggle) — keputusan pemilik: pemain
 *     PEMULA tidak boleh dihakimi sebelum kodenya dijalankan.
 *   - Angka baris ada, karena pesan galat menyebut baris.
 *   - `spellCheck` dimatikan: pemeriksa ejaan peramban menandai nama variabel
 *     sebagai salah tulis, dan itu mengganggu.
 */
'use client'

import { useEffect, useRef, useState } from 'react'

type Props = {
  nilai: string
  onUbah: (nilai: string) => void
  /** Dipakai sebagai id unik untuk label aksesibilitas. */
  id?: string
  baris?: number
}

export function Editor({ nilai, onUbah, id = 'kode-pemain', baris = 14 }: Props) {
  const areaRef = useRef<HTMLTextAreaElement>(null)
  const wadahCM = useRef<HTMLDivElement>(null)
  const [cmSiap, setCmSiap] = useState(false)
  const onUbahRef = useRef(onUbah)
  onUbahRef.current = onUbah

  // Nilai TERBARU, selalu diperbarui setiap render.
  //
  // KENAPA REF, BUKAN `nilai` LANGSUNG: efek pemasangan CodeMirror sengaja
  // berjalan sekali (`[]`) supaya kursor pemain tidak melompat. Tetapi efek
  // yang berjalan sekali menangkap `nilai` DARI RENDER PERTAMA. Kalau render
  // pertama terjadi sebelum `kodeAwal` siap, CodeMirror terpasang dengan
  // dokumen kosong dan tidak pernah diperbarui — terukur: `.cm-content` berisi
  // "\n\n\n" padahal level punya `kodeAwal`. Ref selalu menunjuk nilai terbaru.
  const nilaiRef = useRef(nilai)
  nilaiRef.current = nilai

  // Menyimpan view CodeMirror supaya bisa disinkronkan saat `nilai` berubah
  // dari luar (mis. tombol "kembalikan kode awal").
  const viewRef = useRef<{ state: { doc: { toString: () => string } }; dispatch: (t: unknown) => void } | null>(
    null,
  )

  // Memasang CodeMirror setelah bundelnya tersedia. Kalau gagal karena alasan
  // apa pun, textarea tetap dipakai — pemain tidak boleh kehilangan editor.
  useEffect(() => {
    let dibuang = false
    let lihat: { destroy: () => void } | null = null

    const pasang = async () => {
      try {
        const [{ EditorView, keymap }, { basicSetup }, { javascript }, { defaultKeymap }] =
          await Promise.all([
            import('@codemirror/view'),
            import('codemirror'),
            import('@codemirror/lang-javascript'),
            import('@codemirror/commands'),
          ])

        if (dibuang || !wadahCM.current) return

        lihat = new EditorView({
          parent: wadahCM.current,
          // `nilaiRef.current`, BUKAN `nilai`: lihat catatan di atas.
          doc: nilaiRef.current,
          extensions: [
            // Garis dasar CodeMirror: nomor baris, riwayat undo, kurung tutup
            // otomatis, pencarian. TANPA lapisan linting — keputusan pemilik:
            // tidak ada garis merah di bawah kode pemain.
            basicSetup,
            /*
              BARIS PANJANG TURUN KE BAWAH — TIDAK DIGULIR KE SAMPING.

              PERMINTAAN PEMILIK: *"jangan gunakan scroll kesamping apabila kode
              melebihi batas tapi buat kode turun kebaris bawah agar lebih
              rapi."*

              KENAPA `lineWrapping` YANG BENAR, BUKAN `overflow-x: hidden`:
                `hidden` hanya MENYEMBUNYIKAN sisa barisnya. Pemain akan mengira
                kodenya terpotong — dan pada pelajaran variabel, potongan seperti
                `kota: "Bandung"` yang hilang justru bagian yang paling ingin ia
                lihat. `lineWrapping` benar-benar memindahkan sisanya ke baris
                baru, sehingga SEMUA karakter tetap terlihat tanpa menggulir.

              KENAPA `EditorView.lineWrapping`, BUKAN `lineWrapping` SENDIRIAN:
                Ini bukan pilihan gaya, melainkan yang memang tersedia. Diverifikasi
                langsung pada paket terpasang — `@codemirror/view` TIDAK mengekspor
                `lineWrapping` sebagai nama mandiri (mengimpornya menghasilkan
                `TS2339: Property 'lineWrapping' does not exist`), dan mencarinya
                di 51 ekspor paket itu tidak menemukannya. Yang ada adalah
                properti statis pada kelas `EditorView`. Extension ini juga
                membubuhkan kelas `cm-lineWrapping` pada editor.

              Efek sampingnya menguntungkan: kolom kode hanya selebar 1/3 layar,
              jadi baris panjang memang sering terjadi. Tanpa pembungkusan,
              pemain harus menggulir ke samping pada hampir setiap level.

              Nomor baris TIDAK ikut bertambah saat satu baris terlipat — itu
              perilaku CodeMirror yang benar, karena nomor menandai baris LOGIS
              (yang disebut pesan galat), bukan baris visual.
            */
            EditorView.lineWrapping,
            keymap.of(defaultKeymap),
            javascript(),
            // TEMA TERANG, bukan `oneDark`.
            //
            // KENAPA: `oneDark` memakai teks abu terang (#ABB2BF) yang hanya
            // terbaca di latar gelapnya sendiri. Tetapi kotak editor di sini
            // berlatar terang, sehingga kode pemain NYARIS TIDAK TERLIHAT —
            // terukur pada tangkapan layar: kolom kode tampak kosong.
            // Tema terang + kontras tinggi membuat kode terbaca apa adanya.
            EditorView.theme({
              '&': {
                fontSize: '14px',
                height: '100%',
                /*
                  SEMUA WARNA EDITOR MEMBACA TOKEN TEMA, BUKAN ANGKA.

                  KENAPA: editor CodeMirror menanam warnanya di JavaScript,
                  sehingga kelas `dark:` tidak bisa menjangkaunya. Kalau
                  nilainya tetap angka (#FFFFFF), kotak kode akan tetap putih
                  menyala di tengah halaman malam — bagian yang paling sering
                  dilihat pemain saat belajar. Dengan `var(--color-...)`,
                  satu-satunya yang perlu diubah saat malam adalah token.
                */
                backgroundColor: 'var(--color-surface-white)',
                color: 'var(--color-ink-primary)',
              },
              '.cm-content': {
                fontFamily: 'var(--font-mono, monospace)',
                caretColor: 'var(--color-brand)',
                padding: '10px 0',
              },
              '.cm-gutters': {
                backgroundColor: 'var(--color-canvas)',
                color: 'var(--color-ink-muted)',
                border: 'none',
                borderRight: '2px solid var(--color-subtle)',
              },
              '.cm-activeLine': { backgroundColor: 'var(--color-brand-soft)' },
              '.cm-activeLineGutter': {
                backgroundColor: 'var(--color-brand-soft)',
                color: 'var(--color-ink-primary)',
              },
              '.cm-selectionBackground, ::selection': {
                backgroundColor: 'var(--color-brand-soft) !important',
              },
              '.cm-cursor': {
                borderLeftColor: 'var(--color-brand)',
                borderLeftWidth: '2px',
              },
              /*
                PENYOROTAN SINTAKS IKUT TEMA.

                MASALAH YANG DIPERBAIKI: `basicSetup` membawa penyorotan sintaks
                bertema TERANG. Di mode malam latarnya gelap sementara kata kunci
                seperti `let` tetap biru tua — praktis tidak terbaca. Terbukti di
                scripts/bukti-editor-malam.png sebelum perbaikan ini.

                KELAS DI BAWAH DIUKUR, BUKAN DITEBAK. scripts/_cek-kelas-sintaks.mjs
                mengetik satu baris berisi semua kategori lalu melaporkan kelas
                yang benar-benar dipakai CodeMirror:
                  ͼb  kata kunci      (let, const, function)
                  ͼd  angka           (45000)
                  ͼe  teks            ("halo")
                  ͼg  nama variabel   (angka)
                  ͼm  komentar        (// ...)

                KENAPA `!important` PERLU: penyorotan bawaan CodeMirror menulis
                warnanya sebagai `style` sebaris pada `<span>`, dan style sebaris
                mengalahkan kelas. `!important` membalik urutan itu.

                KENAPA HANYA TIGA WARNA BERBEDA: token yang sedikit tetapi kontras
                lebih mudah dibaca pemula daripada pelangi tujuh warna. Pink
                (merek) untuk kata kunci, biru terang untuk nilai, abu terang
                untuk komentar.
              */
              '.cm-line .ͼb, .cm-line .ͼc': {
                color: 'var(--sintaks-kunci) !important',
              },
              '.cm-line .ͼd, .cm-line .ͼe, .cm-line .ͼf, .cm-line .ͼg': {
                color: 'var(--sintaks-nilai) !important',
              },
              '.cm-line .ͼm, .cm-line .ͼn': {
                color: 'var(--sintaks-komentar) !important',
              },
              // Tanpa ini, editor melebar mengikuti baris terpanjang dan
              // mendorong tata letak halaman.
              //
              // `overflow-y: auto` SAJA, TANPA `overflow-x`. Karena baris sudah
              // dibungkus `lineWrapping`, tidak ada lagi yang perlu digulir ke
              // samping — dan `auto` pada sumbu X akan tetap memunculkan batang
              // gulir mendatar sepanjang beberapa piksel akibat pembulatan
              // lebar huruf. Batang gulir yang muncul tanpa ada yang tersembunyi
              // membuat pemain mengira ada isi yang tak terlihat.
              '.cm-scroller': { overflowY: 'auto', overflowX: 'hidden', lineHeight: '1.6' },
            }),
            EditorView.updateListener.of((u) => {
              if (u.docChanged) onUbahRef.current(u.state.doc.toString())
            }),
          ],
        })
        setCmSiap(true)
        viewRef.current = lihat as unknown as typeof viewRef.current
      } catch {
        // Senyap disengaja: textarea sudah menjadi editor yang berfungsi.
      }
    }

    void pasang()
    return () => {
      dibuang = true
      lihat?.destroy()
      viewRef.current = null
    }
    // Sengaja hanya sekali: memasang ulang CodeMirror setiap ketikan akan
    // menghapus posisi kursor pemain.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Menyinkronkan isi editor bila `nilai` berubah DARI LUAR (bukan dari
  // ketikan pemain). Tanpa ini, mengganti level tanpa melepas komponen akan
  // menampilkan kode level sebelumnya.
  useEffect(() => {
    const view = viewRef.current
    if (!view) return
    const isiSekarang = view.state.doc.toString()
    if (isiSekarang === nilai) return
    view.dispatch({ changes: { from: 0, to: isiSekarang.length, insert: nilai } })
  }, [nilai])

  const jumlahBaris = Math.max(baris, nilai.split('\n').length)

  return (
    <div className="relative">
      {!cmSiap && (
        <div className="flex border-[3px] border-tinta bg-surface-white">
          {/* Angka baris — dibuat dari teks supaya tidak perlu state.
              `max-h` + `overflow-hidden` supaya tidak melebihi kotak kode saat
              isinya melewati batas gulung (lihat catatan pada `textarea`). */}
          <pre
            aria-hidden="true"
            className="max-h-[22rem] select-none overflow-hidden border-r-2 border-gutter-garis bg-gutter px-2 py-3 text-right font-mono text-sm leading-6 text-tinta/40"
          >
            {Array.from({ length: jumlahBaris }, (_, i) => i + 1).join('\n')}
          </pre>
          <textarea
            id={id}
            ref={areaRef}
            value={nilai}
            onChange={(e) => onUbah(e.target.value)}
            spellCheck={false}
            autoCapitalize="off"
            autoCorrect="off"
            autoComplete="off"
            /*
              `wrap="soft"` — BARIS PANJANG TURUN KE BAWAH, SAMA DENGAN
              CODEMIRROR.

              Sebelumnya di sini tertulis `wrap="off"`, yang membuat textarea
              menggulir ke samping. Karena textarea ini tampil LEBIH DULU
              (CodeMirror diunduh sesudahnya), setiap pemuatan halaman dimulai
              dengan perilaku yang salah lalu berubah — pemain sempat melihat
              batang gulir mendatar sebelum ia sempat mengetik.
            */
            wrap="soft"
            rows={baris}
            /*
              `max-h` + `overflow-auto` SAMA DENGAN WADAH CODEMIRROR di bawah.

              KENAPA HARUS SAMA: textarea ini tampil lebih dulu (CodeMirror
              diunduh belakangan). Kalau ia tetap tumbuh tanpa batas, layout
              sudah rusak selama ±1 detik setiap kali halaman dimuat — dan
              rusaknya justru pada saat pemain pertama kali melihat halaman.
              `resize-y` dibuang karena pemain bisa menyeretnya melewati batas
              kolom, mengembalikan masalah yang baru saja diperbaiki.
            */
            className="max-h-[22rem] min-h-[14rem] w-full resize-none overflow-auto bg-surface-white px-3 py-3 font-mono text-sm leading-6 text-tinta outline-none"
            aria-label="Tempat menulis kode"
          />
        </div>
      )}
      {/*
        WADAH CODEMIRROR DIBERI TINGGI & GULUNGAN SENDIRI.

        KENAPA PERLU, padahal kolom kanan sudah membatasi tingginya:
          `.cm-editor` diberi `height: 100%` (lihat tema di atas). Tanpa tinggi
          pasti pada wadahnya, `100%` tidak punya acuan dan editor memakai
          tingginya sendiri — setinggi jumlah baris. Akibatnya satu blok tinggi
          (editor) tetap menekan seluruh isi kolom walaupun kolomnya sudah
          `overflow-y-auto`, karena yang digulir jadi seluruh kolom, bukan
          editornya.

          Dengan `max-h` di sini, editor berhenti tumbuh setelah ±14 baris dan
          menggulir di dalam dirinya sendiri. Sisa kolom tetap dipakai panel
          lain, dan pemain tidak perlu menggulir sejauh 40 baris kosong untuk
          menemukan tombol JALANKAN.

        KENAPA `max-h` BUKAN `h`: pada level dengan kode pendek, editor tidak
        boleh menyisakan ruang kosong seukuran 14 baris — ia harus setinggi
        isinya. `max-h` hanya membatasi saat isinya melewati batas.
      */}
      <div
        ref={wadahCM}
        data-editor-kode
        className={
          cmSiap
            ? 'max-h-[22rem] overflow-hidden border-[3px] border-tinta'
            : 'hidden'
        }
      />
    </div>
  )
}
