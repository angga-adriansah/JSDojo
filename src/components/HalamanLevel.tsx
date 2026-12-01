/**
 * Satu level: adegan makhluk hidup, instruksi, editor, JALANKAN, dan asisten.
 *
 * URUTAN TATA LETAK — dan alasannya:
 *   1. Kepala (materi, nomor level, skor)
 *   2. ADEGAN MAKHLUK HIDUP — paling atas karena inilah yang membuat pemain
 *      ingin menekan JALANKAN. Kalau adegan ditaruh di bawah, pemain menulis
 *      kode tanpa pernah melihat apa yang ia ubah.
 *   3. Instruksi & "Yang diperiksa"
 *   4. Editor
 *   5. Tombol + hasil
 *   6. ASISTEN NAGA — menempel di bawah hasil, karena pesannya menjawab apa
 *      yang baru saja terjadi. Asisten di atas layar akan berbicara sebelum
 *      pemain melihat hasilnya.
 *
 * ATURAN YANG DIJAGA:
 *   - PENILAIAN 100% DI BROWSER. Tidak ada permintaan jaringan saat PERIKSA,
 *     jadi target < 50 ms terpenuhi.
 *   - Petunjuk dibuka SATU PER SATU. Level ujian tidak punya petunjuk.
 *   - Progres disimpan ke localStorage SEGERA setelah lulus.
 */
'use client'

import Link from 'next/link'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'

import { AdeganMakhluk } from '@/components/AdeganMakhluk'
import { AjakanMasuk } from '@/components/AjakanMasuk'
import { AsistenNaga } from '@/components/AsistenNaga'
import { Badge } from '@/components/Badge'
import { TautanTombol } from '@/components/TautanTombol'
import { Editor } from '@/components/Editor'
import { PanelJalankan, type HasilTampil } from '@/components/PanelJalankan'
import { PanelPenjelasan } from '@/components/PanelPenjelasan'
import { PanggungDom } from '@/components/PanggungDom'
import { Tombol } from '@/components/Tombol'
import { levelTerbuka, pesanTerkunci } from '@/lib/akses'
import { hitungAdegan, type AdeganTampil } from '@/lib/adegan'
import { skorSah, xpLevel } from '@/lib/nilai'
import { pesanAsisten, type KeadaanAsisten } from '@/lib/asisten'
import { usePengawasKode } from '@/hooks/usePengawasKode'
import { KerangkaLevel } from '@/components/KerangkaLevel'
import {
  daftarJalan,
  jalankanPemeriksa,
  namaVariabelDiperiksa,
  periksaJalan,
  periksaPanggil,
} from '@/lib/periksa'
import type { LevelKonten, MateriKonten } from '@/lib/tipe'
import { totalSkor } from '@/lib/tipe'
import { EVENT_PROGRES_BERUBAH, bacaProgres, simpanSelesai } from '@/lib/progres-browser'
import { simpanProgresLevel } from '@/actions/progres'

type Props = {
  materi: MateriTampil
  nomor: number
}

/**
 * BENTUK MATERI YANG BOLEH MENYEBERANG KE PERAMBAN.
 *
 * ==================================================================
 * BUG YANG DICEGAH TIPE INI (terukur di produksi)
 * ==================================================================
 *
 * `HalamanLevel` adalah Client Component. Props-nya WAJIB diserialisasi ke
 * payload RSC — data yang dikirim bersama HTML supaya React bisa menghidrasi.
 * Sebelumnya prop-nya `MateriKonten`, yaitu SELURUH materi: 35 level lengkap
 * dengan `solusiAcuan`, `petunjuk`, dan `salahUmum`.
 *
 * Terukur di `/level/M3-15` (level terkunci): markup HTML-nya sudah bersih,
 * TETAPI payload RSC-nya masih memuat kata `solusiAcuan` 35 kali — satu per
 * level materi M3. Artinya jawaban acuan SELURUH materi ikut terkirim ke
 * setiap pengunjung halaman mana pun di materi itu, termasuk tamu yang belum
 * menyelesaikan satu level pun. Memperbaiki cabang `terkunci` saja tidak cukup:
 * data itu bukan dirender, melainkan DISERIALISASI.
 *
 * ==================================================================
 * APA YANG DIBUANG, DAN KENAPA AMAN
 * ==================================================================
 *
 * `solusiAcuan` TIDAK PERNAH dipakai di komponen ini — penilaian dilakukan
 * `pemeriksa` (data terpisah), bukan dengan membandingkan teks jawaban. Jadi
 * membuangnya tidak mengubah perilaku apa pun; ia hanya berhenti terbang.
 *
 * Level tetangga juga dipangkas menjadi JUDUL saja. Komponen ini memakainya
 * untuk dua hal: `jumlahLevel` (panah dan "x/25") dan judul tombol
 * SEBELUMNYA/BERIKUTNYA. Nomor, instruksi, dan pemeriksa level lain tidak
 * pernah dibaca — jadi tidak perlu dikirim.
 */
export type LevelTampil = Omit<LevelKonten, 'solusiAcuan'>

export type MateriTampil = Omit<MateriKonten, 'level'> & {
  level: LevelTampil[]
}

export function HalamanLevel({ materi, nomor }: Props) {
  const level = materi.level.find((l) => l.nomor === nomor)
  const adalahUjian = nomor === materi.level.length
  const [kode, setKode] = useState(level?.kodeAwal ?? '')
  const [terbuka, setTerbuka] = useState(0)
  const [pesan, setPesan] = useState<{ lulus: boolean; teks: string } | null>(null)
  const [lulus, setLulus] = useState(false)
  const [keadaan, setKeadaan] = useState<KeadaanAsisten>(adalahUjian ? 'ujian' : 'menyapa')
  const [pesanGagal, setPesanGagal] = useState<string | undefined>(undefined)

  /*
    ==================================================================
    LEVEL TERKUNCI — DIPERIKSA DI SINI, BUKAN HANYA DI PETA
    ==================================================================

    `PetaLevel` hanya MEWARNAI level terkunci; ia tetap `<Link>`, jadi alamat
    `/level/P1-17` bisa dibuka langsung dengan mengetiknya, dari riwayat, atau
    dari tautan yang dibagikan. Kalau halaman ini tidak memeriksa sendiri,
    aturan "tidak ada lompat level" hanya berlaku bagi pemain yang menekan
    tombol — bukan bagi alamat.

    `null` berarti "belum diperiksa" (efek belum berjalan sesudah render
    pertama). Selama itu halaman ditampilkan normal: menampilkan layar
    "terkunci" sekejap lalu berubah menjadi bisa dimainkan lebih buruk daripada
    menampilkan konten yang memang sudah ada.
  */
  const [terkunci, setTerkunci] = useState<boolean | null>(null)
  useEffect(() => {
    const periksa = () => {
      const progres = bacaProgres()
      const kunciMateri = `${materi.kode}-`
      const selesai: number[] = []
      for (const [kunci, catatan] of Object.entries(progres.level)) {
        if (kunci.startsWith(kunciMateri)) selesai.push(catatan.nomor)
      }
      setTerkunci(!levelTerbuka(nomor, { selesai }))
    }

    periksa()

    /*
      Progres dari AKUN bisa masuk setelah halaman ini tampil — mis. saat
      pemain menyelesaikan level lalu sinkronisasi akun berjalan, atau saat
      membuka level dari perangkat baru. Tanpa pendengar ini, level yang SUDAH
      diselesaikan tetap menampilkan "masih terkunci" sampai dimuat ulang.
    */
    window.addEventListener(EVENT_PROGRES_BERUBAH, periksa)
    return () => window.removeEventListener(EVENT_PROGRES_BERUBAH, periksa)
  }, [materi.kode, nomor])

  /*
    ==================================================================
    TINGGI KOLOM KANAN = TINGGI ADEGAN, DIUKUR BUKAN DITEBAK
    ==================================================================

    PERMINTAAN PEMILIK: *"khusus yang di kolom penulisan, itu kalau kita klik
    enter trus, bakalan terus menurun dimana itu akan merusak layout,
    bagaimana jika kamu buat khusus kolom itu bisa di scroll jika sudah melewati
    batas tertentu dalam hal ini sejajar dengan batas bawah adegan adalah
    batasnya"* — lalu ditegaskan: *"bukan hanya kolom editor tapi semua yang ada
    pada kolom ini"*.

    MASALAH YANG DIUKUR (skrip `scripts/_uji-editor-tinggi.mjs`):
      Sebelum diperbaiki, 40 kali Enter membuat `.cm-editor` tumbuh
      65px → 960px, tinggi dokumen 1801px → 2697px, dan — yang paling
      merusak — adegan ikut melar 607px → 1026px. Jadi satu tekanan Enter
      merusak DUA kolom sekaligus, bukan hanya yang diketik.

    KENAPA ADEGAN IKUT MELAR:
      `EditorView` tanpa batas tinggi menyesuaikan diri setinggi dokumennya,
      sehingga kolom kanan menjadi lebih tinggi dari kolom kiri. Grid memakai
      `items-start`, jadi seharusnya tidak — tetapi `AdeganMakhluk` mengukur
      tingginya sendiri dengan `ResizeObserver` pada `document.documentElement`.
      Dokumen memanjang karena editor, pengukuran itu dijalankan ulang, dan
      adegan memakai angka baru (dibatasi 320px minimum, tanpa maksimum).

    KENAPA DIBATASI DI SINI, BUKAN DI DALAM `Editor`:
      Permintaan pemilik menyebut SELURUH isi kolom — instruksi, editor, tombol
      JALANKAN, "Yang diperiksa", dan petunjuk. Membatasi editor saja
      memindahkan masalahnya: panel-panel di bawahnya tetap tumplek keluar
      layar, dan dokumen tetap memanjang. Satu kotak setinggi adegan yang
      menggulir isinya selesai untuk semuanya sekaligus.

    CARA MENGUKURNYA — DIKUNCI DARI KOLOM KIRI, BUKAN DIHITUNG SENDIRI:
      Tinggi acuan diambil dari elemen adegan yang SUDAH ada, bukan dihitung
      ulang dari `innerHeight`. Kalau dihitung ulang, dua perhitungan yang
      hampir sama akan menyimpang beberapa piksel — dan pada dashboard,
      dua kolom yang tepi bawahnya tidak rata terbaca sebagai "tampilan rusak".
      Yang diambil adalah tinggi total KOLOM KIRI (panel adegan + judulnya),
      sehingga tepi bawah kedua kolom sejajar persis.

    KENAPA `ResizeObserver` PADA DOKUMEN:
      Tinggi kolom kiri berubah saat jendela diubah ukurannya, saat bilah
      alamat HP muncul, dan setelah adegan selesai mengukur dirinya sendiri.
      Mengamati dokumen menangkap ketiganya.

    DI HP (`< lg`) BATAS INI TIDAK DIPAKAI:
      Di sana kolom ditumpuk vertikal, jadi "sejajar dengan batas bawah adegan"
      tidak punya arti — adegan berada DI ATAS editor, bukan di sampingnya, dan
      membatasi tinggi kolom akan menyembunyikan tombol JALANKAN di balik
      gulungan yang tidak disadari pemain.
  */
  const wadahAdegan = useRef<HTMLDivElement | null>(null)
  const [tinggiKolom, setTinggiKolom] = useState<number | null>(null)

  useEffect(() => {
    const el = wadahAdegan.current
    if (!el) return

    const AMBANG_LG = 1024
    const ukur = () => {
      if (window.innerWidth < AMBANG_LG) {
        setTinggiKolom(null)
        return
      }
      /*
        `getBoundingClientRect().height` diambil UTUH (tanpa pembulatan) supaya
        pembulatan tidak menambah selisih 1px pada tiap pengukuran.
      */
      const tinggi = el.getBoundingClientRect().height
      // Batas bawah 320px sama dengan batas adegan: kalau adegan sedang sangat
      // pendek, kolom kanan tidak boleh menyusut sampai tak terbaca.
      setTinggiKolom(tinggi > 0 ? Math.max(320, Math.round(tinggi)) : null)
    }

    ukur()
    const pengamat = new ResizeObserver(ukur)
    pengamat.observe(el)
    pengamat.observe(document.documentElement)
    window.addEventListener('resize', ukur)
    return () => {
      pengamat.disconnect()
      window.removeEventListener('resize', ukur)
    }
  }, [])

  /*
    PESAN GALAT UNTUK ASISTEN.

    Dulu galat ditampilkan di kotak hasil di bawah tombol JALANKAN. Pemilik
    meminta kotak itu dihapus dan memakai balon asisten saja ("cukup
    menggunakan asisten saja untuk memastikan kode berhasil eror, perlu
    perbaikan menggunakan popup pesan balon").

    Jadi teks galatnya DIPINDAH ke sini, bukan dibuang. Tanpa ini, pemain
    mendapat "ada kesalahan" tanpa tahu kesalahannya apa — persis keadaan yang
    membuat pemula berhenti.
  */
  const [pesanGalat, setPesanGalat] = useState<string | undefined>(undefined)

  /*
    Kode berjalan tanpa galat, tetapi console tidak mengeluarkan apa pun.

    Ini dulu juga tampil di kotak hasil ("Kode berjalan, tetapi tidak
    menampilkan apa pun"). Sekarang asisten yang mengatakannya, karena
    tindakannya berbeda dari sekadar "jawaban salah".
  */
  const [tanpaKeluaran, setTanpaKeluaran] = useState(false)

  /**
   * Nilai variabel yang sudah terbaca dari sandbox.
   *
   * Disimpan di state supaya ADEGAN ikut berubah setelah kode dijalankan.
   * Sebelum dijalankan, adegan memakai `bawaan` — keadaan awal — sehingga
   * pemain melihat sesuatu yang bisa diubah, bukan kanvas kosong.
   */
  const [nilaiTerbaca, setNilaiTerbaca] = useState<Record<string, unknown>>({})

  /**
   * HTML hasil perubahan DOM, untuk digambar di panggung (materi M3–M5).
   *
   * `null` = belum dijalankan (panggung menampilkan HTML AWAL dari soal) atau
   * level ini bukan level DOM. Sengaja TIDAK diisi keadaan awal: pemain harus
   * melihat perbedaan sebelum dan sesudah menekan JALANKAN.
   */
  const [htmlHasil, setHtmlHasil] = useState<string | null>(null)

  /**
   * Panggung yang dikirim ke sandbox — hanya untuk level yang punya
   * `level.panggung`.
   *
   * `useMemo` bukan sekadar optimasi: prop ini masuk daftar dependensi
   * `jalankan` di `PanelJalankan`. Objek baru tiap render akan membuat
   * `jalankan` dibuat ulang terus-menerus dan — lebih buruk — membuat
   * `useEffect` sandbox ikut berjalan ulang, membuang serta membuat ulang
   * iframe di tengah permainan.
   */
  const panggungSandbox = useMemo(
    () =>
      level?.panggung
        ? { html: level.panggung.html, picu: level.panggung.picu ?? [] }
        : null,
    [level],
  )

  /**
   * PENGAWAS KODE REALTIME — asisten membaca kode sambil pemain mengetik.
   *
   * Dimatikan setelah level lulus: menegur kode yang sudah benar akan
   * membingungkan dan membuat asisten terlihat tidak memperhatikan.
   *
   * Temuan realtime TIDAK menimpa hasil pemeriksaan. Kalau pemain baru saja
   * menekan JALANKAN dan mendapat "belum tepat", pesan itu lebih berharga
   * daripada "kutip belum ditutup". Jadi keadaan `salah`/`benar`/`galat`
   * didahulukan, dan `meninjau` hanya dipakai saat belum ada hasil.
   */
  const { temuan: temuanRealtime, menunggu: asistenMenunggu } = usePengawasKode(kode, level, lulus)

  const adaHasil = pesan !== null
  const keadaanTampil: KeadaanAsisten =
    lulus || adaHasil || keadaan === 'ujian' || keadaan === 'petunjukDibuka'
      ? keadaan
      : temuanRealtime
        ? 'meninjau'
        : keadaan

  const pesanTampil = pesanAsisten({
    keadaan: keadaanTampil,
    nomorLevel: level?.nomor,
    jumlahLevel: materi.level.length,
    pesanGagal,
    petunjukDibuka: terbuka,
    pesanTemuan: temuanRealtime?.pesan,
    pesanGalat,
    tanpaKeluaran,
  })

  const namaAmbil = useMemo(() => {
    if (!level) return []
    /*
      SATU SUMBER UNTUK NAMA VARIABEL: `namaVariabelDiperiksa` di `periksa.ts`.

      KENAPA TIDAK DITULIS DI SINI LAGI: daftar ini pernah ditulis manual, dan
      setiap pemeriksa baru membuatnya basi. Saat pemeriksa `nilai` ada, `nama`
      lupa dimasukkan; saat `variabelAngka` ditambahkan, ia lupa dimasukkan juga
      (papan angka besar kosong di semua level). Sekarang pemeriksa baru cukup
      ditambahkan di `periksa.ts`, dan tempat ini otomatis ikut.
    */
    const dariPemeriksa = namaVariabelDiperiksa(level.pemeriksa)
    // Variabel yang menggerakkan adegan juga harus diambil, meskipun
    // pemeriksanya hanya memeriksa console. Tanpa ini, `apel = 6` tidak pernah
    // terbaca dan adegan tidak berubah.
    const dariAdegan = level.adegan
      ? level.adegan.makhluk
          .map((m) => m.jumlah)
          .filter((j): j is string => typeof j === 'string')
          // `wujudDari`: nama variabel yang menentukan RUPA makhluk. Tanpa ini
          // lampu percabangan tidak pernah tahu nilai `status`/`nyala`.
          .concat(
            level.adegan.makhluk
              .map((m) => m.wujudDari)
              .filter((w): w is string => typeof w === 'string'),
          )
          .concat(level.adegan.makhluk.map((m) => m.tag).filter((t): t is string => typeof t === 'string'))
          .concat(level.adegan.variabelUtama ? [level.adegan.variabelUtama] : [])
          .concat(level.adegan.variabelTeks ? [level.adegan.variabelTeks] : [])
          .concat(level.adegan.variabelAngka ? [level.adegan.variabelAngka] : [])
      : []
    return Array.from(new Set([...dariPemeriksa, ...dariAdegan]))
  }, [level])

  /**
   * Adegan yang digambar sekarang.
   *
   * KEADAAN AWAL = HAMPIR KOSONG, SENGAJA.
   *
   * Permintaan pemilik: "contoh awal di apel hanya satu di adegan, setelah
   * ditambah melalui kode, apelnya bertambah." Jadi keadaan awal harus
   * SEDIKIT — sebelumnya selalu 3, sehingga level yang jawabannya 2 apel
   * terlihat seperti TIDAK ADA PERUBAHAN setelah pemain menulis kode dengan
   * benar. Pemain menulis kode betul lalu melihat layar yang sama: aplikasi
   * terasa mati, tepat pada keluhan pemilik.
   *
   * Aturan angkanya:
   *   - `bawaan` di level menang bila ada (level bisa menentukan sendiri).
   *   - Selain itu 1, supaya pemain melihat ADA sesuatu yang bisa ditambah.
   *   - Minimum 1 juga berlaku saat kode pemain menghasilkan 0: adegan kosong
   *     tanpa penjelasan terlihat seperti gambar rusak, sedangkan "0 apel"
   *     tetap terbaca dari penghitung dan pesan asisten.
   */
  const adeganTampil: AdeganTampil | null = useMemo(() => {
    if (!level?.adegan) return null
    const bawaan: Record<string, number> = {}
    for (const m of level.adegan.makhluk) {
      if (typeof m.jumlah === 'string') bawaan[m.jumlah] = level.adegan.bawaan ?? 1
    }
    return hitungAdegan(level.adegan, nilaiTerbaca, bawaan)
  }, [level, nilaiTerbaca])

  /**
   * Kondisi yang dipakai `PanelJalankan` untuk menjalankan kode berkali-kali.
   *
   * Kosong untuk materi biasa (satu jalan). Terisi hanya bila pemeriksanya
   * `jalan` — materi percabangan.
   */
  const kondisiJalan = useMemo(
    () => (level ? daftarJalan(level.pemeriksa).map((j) => j.dengan) : []),
    [level],
  )

  /**
   * Kasus yang harus DIPANGGIL untuk pemeriksa `panggil` (materi Fungsi).
   * Kosong untuk materi lain, sehingga `PanelJalankan` berperilaku seperti
   * biasa.
   */
  const kasusPanggil = useMemo(() => {
    if (!level || level.pemeriksa.tipe !== 'panggil') return []
    return level.pemeriksa.kasus.map((k) => ({
      fungsi: level.pemeriksa.tipe === 'panggil' ? level.pemeriksa.fungsi : '',
      argumen: k.argumen,
    }))
  }, [level])

  /** Nama-nama variabel yang disuntikkan soal, untuk ditulis di pesan adegan. */
  const namaSuntikan = useMemo(() => kondisiJalan[0] ?? {}, [kondisiJalan])

  const periksa = useCallback(
    async (hasil: HasilTampil) => {
      if (!level) return

      /*
        NILAI UNTUK ADEGAN — DARI JALAN PERTAMA.

        Percabangan menghasilkan keluaran BERBEDA per kondisi. Adegan hanya
        bisa menggambar satu keadaan, jadi ia memakai jalan pertama, dan
        `jalanTampil` memberi tahu resep ADEGAN kondisi apa yang sedang
        ditampilkan (lihat `ResepAdegan.jalanTampil`). Pemain yang ingin melihat
        cabang lain cukup… tidak bisa, dan itu memang disengaja: adegan adalah
        ILUSTRASI satu jalan, sedangkan pemeriksa yang memastikan semua jalan
        benar. Yang wajib dijaga: pesan adegan MENYEBUT kondisinya, supaya
        pemain tidak menyimpulkan bahwa "hanya 20" itulah soalnya.
      */
      const nilaiAdegan =
        level.pemeriksa.tipe === 'jalan'
          ? { ...(namaSuntikan as Record<string, unknown>), ...hasil.nilai }
          : hasil.nilai
      setNilaiTerbaca(nilaiAdegan)

      /*
        PANGGUNG DOM — HASIL KODE PEMAIN DIPASANG KE LAYAR.

        PERMINTAAN PEMILIK: "jika dom USER pasti butuh html dan element yang
        mau di manipulasi kan" — dan kalau hasilnya tidak pernah muncul, pemain
        tidak bisa tahu kodenya bekerja atau tidak.

        `hasil.tampilan` (bukan `hasil.html`) yang dipakai menggambar, karena
        `tampilan` sudah memuat gaya inline dan isi input yang diubah pemain.
        `hasil.html` disimpan terpisah untuk pemeriksa yang membandingkan
        atribut apa adanya.
      */
      setHtmlHasil(hasil.tampilan ?? null)

      /*
        GALAT DICATAT LEBIH DULU, LALU DIBERITAHUKAN LEWAT ASISTEN.

        Sebelumnya `HalamanLevel` hanya meneruskan galat ke `setPesan` dan
        keadaan `galat`. Sekarang teks galatnya juga disimpan supaya balon
        asisten bisa menyebutkan KESALAHANNYA, bukan sekadar "ada kesalahan".

        `tanpaKeluaran` dicatat terpisah: kode tanpa galat tetapi console kosong
        punya tindakan berbeda dari kode yang jawabannya salah.
      */
      if (hasil.galat) {
        setPesanGalat(hasil.galat)
        setTanpaKeluaran(false)
      } else {
        setPesanGalat(undefined)
        /*
          `tanpaKeluaran` HANYA bermakna untuk pemeriksa yang MEMANG meminta
          keluaran console.

          CACAT YANG PERNAH TERJADI (dan hanya terlihat saat level dimainkan):
          nilainya diisi apa adanya, `hasil.log.length === 0`. Pada materi Fungsi
          (P5) console kosong itu NORMAL — soal meminta fungsi yang
          MENGEMBALIKAN nilai, bukan yang mencetak. Akibatnya balon menolak
          dengan kalimat yang salah jenis:

            "Kodemu berjalan tanpa galat, tetapi tidak ada yang ditampilkan.
             Pastikan kamu memakai console.log..."

          Padahal soalnya tidak pernah meminta console.log, dan pesan pemeriksa
          yang sebenarnya informatif ("hasil harus benar untuk semua bahan")
          ikut TERTUTUP olehnya. Pemain disuruh memperbaiki hal yang tidak salah.

          Karena itu: untuk `panggil`, keluaran kosong bukan tanda apa pun.
        */
        setTanpaKeluaran(level.pemeriksa.tipe !== 'panggil' && hasil.log.length === 0)
      }

      const keluaran =
        level.pemeriksa.tipe === 'jalan'
          ? await periksaJalan(level.pemeriksa, kode, hasil.perKondisi ?? [])
          : level.pemeriksa.tipe === 'panggil'
            ? await periksaPanggil(level.pemeriksa, kode, hasil.perKondisi ?? [])
            : await jalankanPemeriksa(level.pemeriksa, kode, {
                log: hasil.log,
                nilai: hasil.nilai,
                galat: hasil.galat ?? undefined,
                /*
                  HTML DARI SANDBOX — WAJIB DITERUSKAN.

                  Tanpa baris ini, pemeriksa `dom` menerima `html: undefined`
                  dan SELALU menjawab "Halaman hasil belum bisa dibaca", bahkan
                  ketika kode pemain sudah benar. Gejalanya menipu: panggung di
                  layar berubah (karena memakai `tampilan`), tetapi asisten
                  tetap bilang belum bisa dibaca.
                */
                html: hasil.html ?? undefined,
              })

      if (keluaran.lulus) {
        setLulus(true)
        setPesan({ lulus: true, teks: 'Benar! Level ini selesai.' })
        setKeadaan('benar')
        setPesanGagal(undefined)

        const catatan = {
          materi: materi.kode,
          nomor: level.nomor,
          /*
            `skorSah` dan `xpLevel` dari `@/lib/nilai` — rumus yang SAMA dengan
            server. Sebelumnya di sini tertulis `level.xp ?? 0`, sementara
            database memakai `@default(10)`; pemain tanpa akun akan melihat XP
            lebih kecil daripada setelah ia login.
          */
          skor: skorSah(level.skor),
          xp: xpLevel(level),
        }

        /*
          DUA TEMPAT, DENGAN URUTAN YANG DISENGAJA.

          1. PERAMBAN DULU — selalu, dan tanpa menunggu jaringan. Ini yang
             membuat level tetap tercatat meski pemain belum masuk, sedang
             luring, atau servernya sedang mati.
          2. AKUN KEMUDIAN — hanya bila sudah masuk. Kegagalannya TIDAK
             mengubah apa pun yang dilihat pemain: level tetap lulus, hasilnya
             tetap benar. Menampilkan galat "gagal menyimpan ke akun" di sini
             akan membuat pemain mengira jawabannya salah.

          `void` dipakai karena hasilnya memang tidak ditunggu: pemain harus
          bisa langsung menekan LANJUT tanpa menunggu server.
        */
        simpanSelesai(catatan)
        void simpanProgresLevel(catatan)
      } else {
        const teks = keluaran.pesan ?? 'Belum tepat. Coba lagi.'
        setPesan({ lulus: false, teks })
        setKeadaan('salah')
        setPesanGagal(teks)
      }
    },
    [level, kode, materi.kode],
  )

  if (!level) {
    return (
      <main className="mx-auto max-w-2xl px-4 py-16">
        <h1 className="font-pixel text-2xl text-ink-primary">Level tidak ditemukan</h1>
        <p className="mt-3 text-ink-secondary">
          Materi {materi.kode} hanya punya {materi.level.length} level.
        </p>
        <TautanTombol
          href={`/materi/${materi.kode}`}
          judul={`Daftar level ${materi.nama}`}
          className="mt-6"
          fisika
        >
          Kembali ke daftar level
        </TautanTombol>
      </main>
    )
  }

  /*
    `terkunci === false` adalah SATU-SATUNYA keadaan yang boleh merender isi
    level. `null` (belum diperiksa) ikut ditahan — lihat catatan di dalamnya.
  */
  if (terkunci !== false) {
    /*
      LAYAR TERKUNCI — sengaja BUKAN `notFound()`.

      `notFound()` akan menampilkan "Level tidak ditemukan", yang salah: levelnya
      ada, hanya belum terbuka. Pemain yang membaca "tidak ditemukan" akan
      mengira aplikasinya rusak, lalu berhenti. Pesan di bawah menyebut level
      mana yang harus diselesaikan, jadi pemain tahu langkah berikutnya.

      ------------------------------------------------------------------
      KENAPA `{terkunci === true && …}` DAN BUKAN CUKUP `if (terkunci)`
      ------------------------------------------------------------------
      Nilai awal `terkunci` adalah `null` ("belum diperiksa") dan baru diisi
      setelah efek berjalan — artinya SELALU setelah HTML server terkirim.
      Dengan `if (terkunci)` saja, HTML server berisi halaman level LENGKAP:
      instruksi soal, editor, dan jawaban acuan. Siapa pun bisa membacanya lewat
      "View Source" atau `curl` tanpa menyelesaikan satu level pun, dan mesin
      pencari mengindeksnya (`<meta robots>` saat itu "index, follow").

      Ini terukur: `/level/M3-15` (butuh 14 level sebelumnya) mengirim 225 KB
      berisi instruksi soal DAN `solusiAcuan`, sementara pesan "masih terkunci"
      hanya muncul setelah JavaScript berjalan.

      Sekarang: `terkunci === true` → layar terkunci (tidak ada isi level).
      `terkunci === null` → layar "memeriksa", juga tanpa isi level. Isi level
      hanya dikirim untuk pemain yang kuncinya memang sudah pasti terbuka.

      ------------------------------------------------------------------
      KENAPA LAYAR INI DIBERI TINGGI MINIMUM (`min-h-[70vh]`)
      ------------------------------------------------------------------
      Perbaikan keamanan di atas MENIMBULKAN REGRESI TATA LETAK, dan itu
      terukur pula — bukan dugaan:

        TANPA JavaScript : main 266 px, h1 "Memeriksa level…"
        DENGAN JavaScript: main 1723 px, h1 "Janji yang sudah ditepati"

      Halaman kecil berganti menjadi halaman besar tepat setelah hidrasi.
      `PerformanceObserver` mencatat CLS 0,2914 di `/level/P1-1` dan 0,2728 di
      `/level/M6-1` — lebih buruk daripada bug 0,1192 yang diperbaiki
      sebelumnya, dan pemicunya `MAIN` itu sendiri.

      `min-h-[70vh]` tidak menghilangkan pergeseran seluruhnya (isi level memang
      jauh lebih tinggi), tetapi menghapus lompatan yang paling terasa: layout
      tidak lagi menggelembung dari blok kecil di tengah layar kosong. Yang
      dirasakan pemain menjadi "halaman mengisi ke bawah", bukan "halaman
      berubah wujud". Memilih 70vh, bukan 100vh, supaya tidak muncul ruang
      kosong besar yang membuat halaman terasa rusak saat levelnya terkunci.

      ------------------------------------------------------------------
      KENAPA JADI KERANGKA (`KerangkaLevel`), BUKAN SEKADAR TINGGI MINIMUM
      ------------------------------------------------------------------
      `min-h-[70vh]` TERBUKTI TIDAK CUKUP, dan itu terukur:

        t=  150 ms  main  630 px  h1 "Memeriksa level…"
        t= 1772 ms  main 1700 px  h1 "Menyapa dunia"

      Lompatan 1070 px tetap terjadi, jadi CLS tidak berubah sedikit pun
      (0,2667 → 0,2667). Tinggi minimum hanya memindahkan titik mulai.

      Yang benar: HTML server mengirim KERANGKA yang meniru tata letak halaman
      level — kepala 134 px, grid dua kolom, panel penjelasan di bawahnya —
      tanpa satu huruf pun isi soal. Saat kunci terverifikasi di peramban, isi
      asli menggantikan kerangka pada tinggi yang SAMA, jadi tidak ada yang
      bergeser.

      Angka 134/718/672/688 di `KerangkaLevel` diukur dari halaman P1-1 yang
      sudah dirender, bukan dikarang. Kerangka tidak akan pernah persis sama
      untuk semua level (panjang kode berbeda-beda), tetapi selisihnya kecil
      dan tingginya tidak lagi berubah dari sepertiga layar menjadi dua layar
      penuh.
    */
    return (
      <main className="mx-auto w-full max-w-3xl px-4 pb-40 pt-8 sm:pb-44 lg:max-w-[1500px] lg:pb-24">
        <KerangkaLevel pesan={terkunci === true ? pesanTerkunci(nomor) : null} materi={materi} />
      </main>
    )
  }

  return (
    /*
      TATA LETAK DASHBOARD DI LAPTOP/PC, SATU KOLOM DI HP.

      PERMINTAAN PEMILIK: "khusus laptop dan pc buat kayak dashboard layoutnya,
      jangan cuma 1 kolom."

      KENAPA BUKAN SATU KOLOM DI DESKTOP: di layar 1280px, satu kolom selebar
      768px menyisakan dua perempat layar kosong, dan pemain harus MENGGULIR
      untuk melihat adegan sambil menulis kode — padahal justru hubungan
      keduanya yang diajarkan. Dengan dua kolom, adegan dan editor terlihat
      bersamaan, sehingga pemain melihat apel bertambah TANPA mengalihkan mata.

      SUSUNAN DASHBOARD — PERMINTAAN PEMILIK:
        "yang penulisan kode pake 1/3 biar adegan lebih besar dan kamu bisa
         berkreasi sesuai materinya"

      Jadi di laptop/PC ada DUA kolom:
        KIRI  (±2/3 layar) : ADEGAN MAKHLUK — besar, jadi panggung utama
        KANAN (±1/3 layar) : penjelasan, instruksi, kode, JALANKAN, hasil,
                             yang diperiksa, petunjuk

      KENAPA ADEGAN 2/3 DAN KODE 1/3:
        Aplikasi ini GAME, bukan editor. Adegan adalah tempat pemain melihat
        hasil kodenya — kalau ia sempit, seluruh permainan menyusut jadi kotak
        kecil di pojok dan terasa seperti latihan biasa. Adegan yang lebar juga
        memberi ruang untuk berkreasi sesuai materi: pohon, hewan, tanah,
        langit, dan makhluk yang bergerak.

        Kode memang jadi lebih sempit, dan itu diterima dengan sadar: soal-soal
        tahap pemula hanya 1–3 baris. Untuk baris yang panjang, editor tetap
        bisa digulir ke samping, dan menggulir sesekali jauh lebih murah
        daripada kehilangan seluruh rasa game.

      PENJELASAN MENDUDUKI SELURUH LEBAR, DI BAWAH DUA KOLOM.

      PERMINTAAN PEMILIK:
        "penjelasan itu ada di bawanya full lebar dari kiri ke kanan, jadi
         2 kolom 1 baris jika di grid"

      Jadi tata letaknya TIGA sel grid, bukan dua:
        baris 1 : [ adegan (2fr) ][ kode (1fr) ]
        baris 2 : [     penjelasan — membentang penuh (span 2)     ]

      KENAPA PENJELASAN TIDAK LAGI DI DALAM KOLOM KANAN:
        Di kolom 1/3 lebarnya hanya ±440px, sehingga paragraf penjelasan
        terbaca sebagai tiang panjang yang melelahkan dan blok kodenya ikut
        terpotong. Dengan full lebar (±1400px), paragrafnya menjadi pendek ke
        samping — jauh lebih mudah dibaca — dan contoh kodenya punya ruang.

      KENAPA TETAP DI BAWAH, BUKAN DI ATAS:
        Adegan adalah hal pertama yang harus dilihat pemain (itu game-nya).
        Menaruh penjelasan di atas mendorong panggung keluar dari layar.

      `lg:col-span-2` hanya berlaku di `lg` ke atas. Di bawahnya grid cuma
      punya satu kolom, jadi penjelasan otomatis selebar layar.
    */
    <main className="mx-auto w-full max-w-3xl px-4 pb-40 pt-8 sm:pb-44 lg:max-w-[1500px] lg:pb-24">
      {/* Kepala: asal materi, nomor level, skor.

          DIBERI BIDANG SOLID (`bg-canvas`) karena sejak pemandangan dipakai
          sebagai latar semua halaman, judul dan badge duduk langsung di atas
          bintang dan bulan. Terbukti di `scripts/bukti2-malam-level.png`:
          bintang muncul di antara huruf judul. Pemandangan tetap terlihat di
          area lapang halaman ini (kiri-atas dan bawah adegan), tetapi teks
          tidak lagi bertumpuk dengannya.

          Kenapa `bg-canvas` dan bukan putih: putih akan menyala menyilaukan di
          mode malam. Token ini sudah otomatis gelap di sana. */}
      <div className="px-frame bg-canvas p-4">
        {/*
          KEPALA LEVEL — SEMUA YANG BISA DITEKAN BERBENTUK TOMBOL.

          PERMINTAAN PEMILIK: *"bikin button juga di masing-masing tempat yang
          bisa diklik"*, dengan contoh gambar kepala level ini, dan memilih
          bentuk: "← P1 jadi tombol (kembali ke daftar level) + panah antar
          level".

          KENAPA `TautanTombol`, BUKAN `Tombol`: ketiganya MEMBAWA PEMAIN PERGI
          ke alamat lain. Tautan bisa dibuka di tab baru dan alamatnya terlihat
          sebelum diklik; tombol biasa kehilangan keduanya. Rupanya tombol,
          bentuknya tetap tautan.

          PANAH SEBELUMNYA / BERIKUTNYA dihitung dari `materi.level.length`,
          jadi otomatis benar untuk materi mana pun — tidak ada nomor level yang
          ditulis mati. Di level 1 panah "sebelumnya" TIDAK dirender sama sekali
          (bukan dirender lalu dimatikan): tautan mati yang bisa diklik adalah
          jebakan, dan `aria-disabled` pada tautan tidak mencegahnya diklik.
        */}
        <div className="flex flex-wrap items-center gap-2">
          <TautanTombol href={`/materi/${materi.kode}`} jenis="halus" judul={`Kembali ke daftar level ${materi.nama}`} fisika>
            ← {materi.kode} {materi.nama}
          </TautanTombol>

          <Badge>{adalahUjian ? 'UJIAN' : `LEVEL ${level.nomor}`}</Badge>
          <Badge nada="lembut">
            Skor {totalSkor(level.skor)}/12 · {level.nomor}/{materi.level.length}
          </Badge>

          {/*
            `ml-auto` mendorong panah ke ujung kanan pada layar lebar. Saat
            layar sempit dan baris terlipat, `flex-wrap` menurunkannya ke baris
            baru — dan di sana `ml-auto` tidak lagi berarti apa-apa, jadi tetap
            wajar.

            `pr-14` DI SEMUA LEBAR, BUKAN HANYA `lg` (perbaikan terukur).
              tombol SIANG/MALAM dipasang `fixed right-3 top-[68px]` oleh
              `layout.tsx`, jadi ia MELAYANG di atas isi halaman.

              RIWAYAT: dulu ruang 56px hanya diberikan di `lg`, dengan alasan
              "di layar sempit tombol tema sudah turun ke bawah panah dan tidak
              bertabrakan". ALASAN ITU TERBUKTI SALAH saat diukur di layar
              390px lewat Chrome DevTools Protocol:

                tombol tema        x=342 y=68  36x36  -> kanan 378
                tombol BERIKUTNYA  x=212 y=103 143x46 -> kanan 355
                tumpang tindih     13px x 1px

              Hanya 1px tingginya, tetapi cukup untuk menangkap klik di sudut
              kanan-atas panah — dan terlihat jelas di tangkapan layar karena
              bayangan keras tombol. Karena itu `pr-14` sekarang berlaku di
              SEMUA lebar: panah selalu berhenti 56px sebelum tepi kanan.
          */}
          <div className="ml-auto flex items-center gap-2 pr-14">
            {nomor > 1 && (
              <TautanTombol
                href={`/level/${materi.kode}-${nomor - 1}`}
                jenis="kedua"
                judul={`Level ${nomor - 1}: ${materi.level[nomor - 2]?.judul ?? ''}`}
                fisika
              >
                <span aria-hidden="true">◀</span> SEBELUMNYA
              </TautanTombol>
            )}

            {nomor < materi.level.length && (
              <TautanTombol
                href={`/level/${materi.kode}-${nomor + 1}`}
                jenis="utama"
                judul={`Level ${nomor + 1}: ${materi.level[nomor]?.judul ?? ''}`}
                fisika
              >
                BERIKUTNYA <span aria-hidden="true">▶</span>
              </TautanTombol>
            )}
          </div>
        </div>

        <h1 className="mt-3 font-pixel text-2xl leading-tight text-ink-primary sm:text-3xl">{level.judul}</h1>
      </div>

      {/* DUA KOLOM DI BARIS PERTAMA: 2fr adegan, 1fr tempat menulis kode.
          Penjelasan menempati baris kedua dan membentang penuh (`col-span-2`).
          `minmax(0, …)` wajib: tanpa itu blok kode bisa memaksa kolomnya
          melebar melewati layar. */}
      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] lg:items-start">
        {/* ===== KOLOM KIRI (2/3): PANGGUNG — ADEGAN MAKHLUK ATAU HALAMAN DOM ===== */}
        <div className="min-w-0" ref={wadahAdegan}>
          {/* ADEGAN MAKHLUK HIDUP — objek yang dikendalikan kode pemain.
              `belumJalan` mematikan animasi sebelum pemain menekan JALANKAN:
              adegan awal harus utuh & tenang, bukan makhluk yang muncul satu
              per satu. Tanpa ini, pohon di level 1 terbaca sebagai bayangan
              pucat karena animasinya belum selesai — sudah terukur lewat
              `getComputedStyle`. */}
          {level.panggung ? (
            /*
              MATERI DOM (M3–M5): yang tampil adalah HALAMAN yang diubah kode
              pemain, bukan adegan makhluk.

              KENAPA MENGGANTIKAN, BUKAN MENAMBAH: materi DOM mengajarkan
              `querySelector`/`textContent`/`createElement`. Adegan makhluk tidak
              bisa menunjukkan satu pun dari itu, dan dua panggung sekaligus
              membuat layar terbelah antara "yang lucu" dan "yang diperiksa".
              Di sini halaman itu SENDIRI yang menjadi adegan — dan ia berubah
              persis seperti yang kode pemain perintahkan.

              Pemilik meminta pemain tahu elemen apa yang bisa dimanipulasi;
              daftarnya ada di dalam komponen ini (`elemen`), di bawah layar.
            */
            <PanggungDom panggung={level.panggung} htmlHasil={htmlHasil} sudahJalan={pesan !== null} />
          ) : (
            adeganTampil && <AdeganMakhluk adegan={adeganTampil} belumJalan={pesan === null} />
          )}
        </div>

        {/* ===== KOLOM KANAN (1/3): TEMPAT MENULIS ===== */}
        {/*
          `bg-canvas` PADA KOLOM INI BUKAN HIASAN — ia yang mencegah latar
          pemandangan menembus sela antar panel.

          MASALAH YANG DIPERBAIKI: setelah pemandangan dipakai sebagai latar
          semua halaman, bintang, bulan, dan garis gunung muncul di celah 1–16px
          antara kartu "Yang diperiksa" dan "Petunjuk". Dibuktikan lewat
          tangkapan layar: kolom kanan terlihat seperti layar rusak, bukan
          seperti panel di atas latar.

          KENAPA KOLOM, BUKAN SETIAP PANEL: setiap panel sudah punya latar
          sendiri (`bg-surface-white`). Yang belum punya latar hanyalah RUANG di
          antaranya. Memberi latar pada kolom menutup semua celah itu sekaligus,
          dan tetap terlihat wajar karena bentuknya mengikuti alur teks.

          ==============================================================
          TINGGI TETAP + GULUNGAN SENDIRI — SELURUH ISI KOLOM INI
          ==============================================================

          PERMINTAAN PEMILIK: menekan Enter berulang membuat kolom ini memanjang
          dan merusak layout; solusinya kolom ini digulir, dengan BATAS BAWAH
          ADEGAN sebagai batasnya. Lalu ditegaskan *"bukan hanya kolom editor
          tapi semua yang ada pada kolom ini"*.

          JADI YANG DIBERI TINGGI ADALAH PEMBUNGKUS INI, BUKAN `Editor`:
            - `height: tinggiKolom` — angka hasil ukur kolom kiri (lihat
              `useEffect` di atas). Kedua tepi bawah jadi sejajar persis.
            - `overflow-y-auto` — instruksi, editor, tombol JALANKAN, "Yang
              diperiksa", dan petunjuk digulir bersama, sebagai satu panel.
            - `pr-2` — cadangan lebar untuk batang gulung. Tanpa itu, batang
              gulung menimpa tepi kanan tombol JALANKAN yang lebarnya penuh.

          KENAPA `flex flex-col` TIDAK DIPAKAI DI SINI: isi kolom adalah
          panel-panel berurutan bertinggi alami. Kalau dibuat flex, panel
          terakhir akan meregang mengisi sisa ruang dan "Petunjuk" terlihat
          seperti kotak kosong raksasa sebelum pemain menggulir.

          KENAPA GULUNGAN INI DIBERI PENANDA `data-kolom-kode`: dipakai tes dan
          skrip ukur untuk membuktikan tingginya sama dengan adegan.
        */}
        <div
          data-kolom-kode
          /*
            BATAS TINGGI DARI KELAS, BUKAN HANYA DARI GAYA INLINE.

            MASALAH YANG DIUKUR (/level/M6-1, layar 1440×900):

              HTML server (tanpa JS) : kolom kode 1084 px, panel di top 1282
              setelah hidrasi        : kolom kode  452 px, panel di top  650

            Kolom ini dirender setinggi ISINYA karena tidak ada batas atas.
            Setelah `tinggiKolom` terukur, gaya inline mengecilkannya menjadi
            setinggi adegan — panel penjelasan di baris kedua grid ikut naik
            632 px. `PerformanceObserver` mencatat CLS 0,1192, di atas ambang
            "baik" Google (0,1): pemain melihat halaman melompat ke atas tepat
            setelah tampil.

            `max-h-[38rem]` (608 px) memberi batas atas DI HTML SERVER, sebelum
            JavaScript apa pun berjalan. Kolom langsung menggulir di dalam
            dirinya, dan gaya inline hanya menyempurnakan tingginya agar sejajar
            dengan adegan (tidak lagi mengubah urutan besaran).

            608 px dipilih dari tinggi adegan desktop (≈452 px untuk M6-1) plus
            ruang; yang penting BUKAN tak terbatas, karena lompatan terjadi
            ketika HTML server jauh lebih tinggi daripada hasil akhirnya.
          */
          className="min-w-0 max-h-[38rem] overflow-y-auto overscroll-contain bg-canvas pr-2 lg:max-h-[42rem]"
          style={tinggiKolom ? { height: tinggiKolom } : undefined}
        >
          {/* Instruksi — apa yang harus dikerjakan di level INI (beda dari
              penjelasan, yang menjelaskan konsepnya). */}
          <section className="px-frame bg-penjelasan p-4">
            <h2 className="font-pixel text-sm uppercase text-ink-primary">Yang harus kamu lakukan</h2>
            <p className="mt-2 whitespace-pre-wrap text-ink-primary">{level.instruksi}</p>
          </section>

          {/* Editor */}
          <section className="mt-4">
            <h2 className="mb-2 font-pixel text-sm uppercase text-ink-primary">Kodemu</h2>
            <Editor nilai={kode} onUbah={setKode} />
          </section>

          {/* Jalankan. TIDAK ADA LAGI KOTAK HASIL DI BAWAHNYA —
              hasilnya disampaikan oleh asisten lewat balon pesan. */}
          <PanelJalankan
            kode={kode}
            namaAmbil={namaAmbil}
            kondisi={kondisiJalan}
            kasusPanggil={kasusPanggil}
            panggung={panggungSandbox}
            label="JALANKAN & PERIKSA"
            onHasil={(h) => {
              if (h.galat) {
                /*
                  Galat diteruskan ke asisten, BUKAN ditampilkan di kotak.
                  `setPesan` tetap dipanggil karena ia yang menandai "sudah
                  dijalankan" (dipakai `belumJalan` untuk mematikan animasi
                  adegan); teksnya kini dibaca dari `pesanGalat`.
                */
                setKeadaan(/waktu habis/i.test(h.galat) ? 'waktuHabis' : 'galat')
                setPesan({ lulus: false, teks: h.galat })
                setPesanGalat(h.galat)
                setTanpaKeluaran(false)
                return
              }
              void periksa(h)
            }}
          />

          {/*
            KOTAK PESAN HASIL DIHAPUS — PERMINTAAN PEMILIK.

            "ini hapus saja, cukup menggunakan asisten saja untuk memastikan kode
             berhasil eror, perlu perbaikan menggunakan popup pesan balon"

            Kotak ini menampilkan hal yang sama dengan balon asisten ("Benar!
            Level ini selesai." vs "Tepat sekali! Adegannya berubah sesuai
            kodemu."). Dua pesan untuk satu kejadian membuat pemain harus
            memilih mana yang dibaca, dan membuat halaman terasa seperti
            formulir.

            TOMBOL "LANJUT" TETAP ADA, tetapi ia TIDAK USAH diumumkan lewat
            `role="status"` — ia tombol, bukan kabar. Ia muncul begitu level
            lulus, di tempat yang sama seperti sebelumnya, sehingga pemain tidak
            perlu mencari ke mana-mana.
          */}
          {lulus && (
            <div className="mt-4">
              {nomor < materi.level.length ? (
                <TautanTombol href={`/level/${materi.kode}-${nomor + 1}`} jenis="sukses" fisika>
                  LANJUT KE LEVEL {nomor + 1}
                </TautanTombol>
              ) : (
                <div className="border-[3px] border-sukses bg-sukses-latar-tegas p-4">
                  <p className="font-semibold text-sukses-tinta">Materi {materi.kode} selesai.</p>
                  <TautanTombol
                    href={`/materi/${materi.kode}`}
                    jenis="sukses"
                    judul={`Semua level ${materi.nama}`}
                    className="mt-3"
                    fisika
                  >
                    LIHAT SEMUA LEVEL
                  </TautanTombol>
                </div>
              )}
            </div>
          )}

          {/* Target — apa yang diukur, ditulis apa adanya */}
          <section className="px-frame mt-4 bg-surface-white p-4">
            <h2 className="font-pixel text-sm uppercase text-ink-primary">Yang diperiksa</h2>
            <p className="mt-2 font-mono text-sm text-ink-primary">{jelaskanPemeriksa(level.pemeriksa)}</p>
          </section>

          {/* Petunjuk — dibuka satu per satu, dan tidak ada saat ujian */}
          {!adalahUjian && (
            <section className="px-frame mt-4 bg-surface-white p-4">
              <h2 className="font-pixel text-sm uppercase text-ink-primary">Petunjuk</h2>
              <p className="mt-1 text-sm text-ink-secondary">
                Buka hanya kalau benar-benar perlu. Semakin sedikit petunjuk, semakin besar rasa
                berhasilmu.
              </p>
              <ul className="mt-3 space-y-2">
                {level.petunjuk.map((p, i) => {
                  return (
                    <li key={i} className="border-[3px] border-ink-primary/20 bg-penjelasan p-3">
                      {i < terbuka ? (
                        <p className="text-sm text-ink-primary">
                          <strong>Petunjuk {i + 1}:</strong> {p}
                        </p>
                      ) : i === terbuka ? (
                        <button
                          type="button"
                          onClick={() => {
                            setTerbuka(terbuka + 1)
                            if (!lulus) setKeadaan('petunjukDibuka')
                          }}
                          className="text-sm font-bold text-ink-primary underline"
                        >
                          Buka petunjuk {i + 1}
                        </button>
                      ) : (
                        // Petunjuk berikutnya belum bisa dibuka: sengaja TIDAK
                        // memakai atribut `disabled`, karena tombol mati yang
                        // tetap terlihat seperti tautan membingungkan.
                        <span className="text-sm text-ink-secondary">Petunjuk {i + 1} terkunci</span>
                      )}
                    </li>
                  )
                })}
              </ul>
            </section>
          )}
          {adalahUjian && (
            <p className="px-frame mt-4 bg-surface-white p-4 text-sm text-ink-secondary">
              Ini level ujian: tidak ada petunjuk. Semua yang kamu pelajari di {materi.kode} sudah
              cukup.
            </p>
          )}

          {/* AJAKAN MASUK — muncul setelah 5 level selesai, bukan di awal (D2). */}
          <AjakanMasuk nonaktif={lulus} />
        </div>

        {/* ===== BARIS KEDUA: PENJELASAN MATERI, MEMBENTANG PENUH =====
            `lg:col-span-2` membuatnya melintasi kedua kolom di atas, sesuai
            permintaan pemilik ("full lebar dari kiri ke kanan, 2 kolom 1
            baris"). Di HP grid hanya punya satu kolom, jadi kelas itu tidak
            berpengaruh dan panel otomatis selebar layar.

            `pb-*` DI PANEL INI BUKAN HIASAN — ia mengalahkan maskot.
            Maskot asisten bersifat `fixed` di sudut kanan bawah, jadi ia
            menimpa apa pun yang berada di situ. Terbukti di screenshot HP:
            tiga baris "Sering keliru" di dasar panel tertutup badan dan
            balon naga, dan pemain tidak bisa membacanya sama sekali.

            Menambahkan `scroll-padding`/margin pada panel saja tidak cukup,
            karena penutupnya bergantung pada tinggi maskot yang berubah.
            Jadi panel terakhir diberi ruang bawah selebar tinggi maskot
            (≈200px di HP, ≈240px di desktop) — cukup untuk menggulir isi
            terakhirnya ke atas kepala maskot. */}
        {level.penjelasan && (
          <div className="min-w-0 pb-52 lg:col-span-2 lg:pb-60">
            <PanelPenjelasan penjelasan={level.penjelasan} judul={level.judul} />
          </div>
        )}
      </div>

      {/* ASISTEN NAGA — melayang (fixed) di sudut supaya tetap terlihat saat
          pemain scroll ke mana pun. Pesannya menjawab apa yang baru terjadi,
          termasuk temuan dari kode yang sedang diketik. */}
      <AsistenNaga keadaan={keadaanTampil} pesan={pesanTampil} menunggu={asistenMenunggu} />
    </main>
  )
}

/** Menjelaskan pemeriksa dengan bahasa manusia, tanpa istilah internal. */
function jelaskanPemeriksa(p: MateriKonten['level'][number]['pemeriksa']): string {
  if (p.tipe === 'console') {
    return `Keluaran console harus tepat: ${p.urutan.map((u) => `"${u}"`).join(', ')} (berurutan)`
  }
  if (p.tipe === 'nilai') {
    return `Variabel "${p.nama}" harus berisi ${
      typeof p.harapan === 'string' ? `"${p.harapan}"` : String(p.harapan)
    }`
  }
  if (p.tipe === 'banyak') {
    // `banyak` boleh berisi `console` maupun `nilai`, jadi tiap anggotanya
    // diformat ulang lewat fungsi ini — bukan diasumsikan `nilai`.
    return p.semua.map((s) => jelaskanPemeriksa(s)).join(' · ')
  }
  if (p.tipe === 'jalan') {
    /*
      Untuk pemain, yang penting adalah "kode ini dicoba di beberapa kondisi".
      Menampilkan seluruh isi pemeriksa dalam tiap kondisi akan menjadi dinding
      teks di kartu "YANG DIPERIKSA", jadi cukup jumlah kondisinya.
    */
    return `Kode dicoba pada ${p.jalan.length} kondisi berbeda, dan semuanya harus benar`
  }
  if (p.tipe === 'panggil') {
    /*
      Materi Fungsi. Pemain perlu tahu bahwa fungsinya DIPANGGIL, dan dengan
      bahan berbeda — bukan berapa hasil tepatnya. Menyebut hasilnya akan
      memberi tahu jawabannya, dan itu menghapus seluruh soalnya.
    */
    return `Fungsi "${p.fungsi}" dipanggil dengan ${p.kasus.length} bahan berbeda, dan hasilnya harus benar semuanya`
  }
  return `Elemen "${p.selektor}" harus sesuai`
}
