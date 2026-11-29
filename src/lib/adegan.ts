/**
 * ADEGAN MAKHLUK HIDUP — objek visual yang DIKENDALIKAN kode pemain.
 *
 * PERMINTAAN PEMILIK:
 *   "setiap materi ada objectnya, contoh variabel: buat object apel ini jadi 6
 *    (ada console atau tampilan khusus objectnya) ... yang penting ada
 *    object/karakternya ... lebih interaktif dan hidup ... jangan templatetan."
 *   Lalu: "objectnya adalah makhluk hidup mau tumbuhan dan hewan (berbagai
 *    jenis)".
 *
 * CARA KERJANYA — dan ini yang membuatnya bukan template:
 *   1. Level membawa RESEP ADEGAN (`adegan`): makhluk apa yang ada di sana,
 *      dan BAGAIMANA kode pemain mengubahnya.
 *   2. Setelah kode dijalankan, nilai variabel pemain dibaca (mis. `apel`),
 *      lalu adegan MENAMPILKAN nilai itu sebagai makhluk hidup: `apel = 6`
 *      berarti enam apel betulan di atas meja batu.
 *   3. Kalau nilainya salah atau kosong, adegan TIDAK kosong: ia menampilkan
 *      keadaan awal sambil memberi tahu apa yang kurang. Adegan yang kosong
 *      membuat pemain mengira aplikasinya rusak.
 *
 * KENAPA ADEGAN ADALAH DATA, BUKAN KODE:
 *   Sama seperti `Pemeriksa`. Konten level disimpan sebagai Json dan dikirim ke
 *   peramban apa adanya. Kalau adegan berupa kode, konten bisa menyelundupkan
 *   apa pun ke halaman pemain. Sebagai data, ia hanya bisa memilih dari
 *   makhluk yang sudah digambar di `makhluk.ts`.
 */

/** Jenis makhluk yang bisa muncul di adegan. */
export type JenisMakhluk =
  | 'apel'
  | 'pohonApel'
  | 'bunga'
  | 'rumput'
  | 'kaktus'
  | 'kupuKupu'
  | 'lebah'
  | 'burung'
  | 'kelinci'
  | 'kucing'
  | 'kuraKura'
  | 'kodok'
  | 'ikan'
  | 'ulat'
  | 'manusia'
  /*
    OBJEK PENDUKUNG — BUKAN MAKHLUK HIDUP, TETAPI DIBUTUHKAN SOAL.

    Pemilik memilih: "makhluk hidup sebagai pemilik objeknya". Artinya tokoh
    adegan tetap makhluk hidup / manusia, dan objek mati ini hanya ALAT BANTU
    yang dipegang atau berdiri di dekatnya — mis. pedagang memegang papan harga,
    atau kolam dengan termometer di tepinya.

    KENAPA DIPERLUKAN: soal P1 mengajarkan konsep yang tidak bisa digambarkan
    dengan hewan saja. "Boolean true/false" butuh lampu. "Suhu 30°C → 86°F"
    butuh termometer. "Total: 54000" butuh papan. Memaksakan hewan di situ
    menghasilkan kelinci yang tidak ada hubungannya dengan soal — persis
    kesalahan yang dilaporkan pemilik.
  */
  | 'papan'
  | 'lampu'
  | 'termometer'
  | 'keranjang'
  | 'pot'
  | 'tumpukan'
  /*
    WUJUD ALTERNATIF — bukan jenis makhluk baru, melainkan RUPA LAIN dari jenis
    yang sudah ada. Dipakai lewat `wujud` di resep adegan, mis. lampu yang
    dinyalakan oleh nilai boolean.
  */
  | 'lampuNyala'
  | 'lampuMati'

/**
 * Satu makhluk di dalam adegan.
 *
 * `jumlah` boleh berupa:
 *   - angka  → jumlah tetap (pohon, rumput: hiasan latar)
 *   - string → NAMA VARIABEL pemain. Inilah inti permainannya: `apel = 6`
 *              membuat enam apel muncul.
 */
export type MakhlukAdegan = {
  jenis: JenisMakhluk
  /** Angka tetap, atau nama variabel pemain yang menentukan jumlahnya. */
  jumlah: number | string
  /**
   * Baris tempat makhluk berdiri. 0 = baris belakang (langit/latar),
   * 1 = baris tengah, 2 = baris depan (tanah).
   */
  baris?: 0 | 1 | 2
  /**
   * Nama variabel yang isinya ditulis sebagai TAG di atas kepala makhluk.
   *
   * ==================================================================
   * KENAPA INI ADA — KOREKSI DARI PEMILIK
   * ==================================================================
   *
   * Pemilik melaporkan level "Menyimpan nama" (`nama = "Budi"`) menampilkan
   * EMPAT KELINCI. Penyebabnya: `variabelTeks` memakai PANJANG teks sebagai
   * jumlah makhluk — "Budi" 4 huruf, jadi 4 kelinci.
   *
   * Itu salah secara mengajar: panjang huruf nama tidak ada hubungannya
   * dengan kelinci. Pemain menulis `nama = "Budi"` dan melihat empat kelinci,
   * sehingga ia belajar bahwa variabel teks "berarti jumlah hewan" — padahal
   * yang sedang dipelajari adalah MENYIMPAN SEBUAH NAMA.
   *
   * Yang benar, sesuai permintaan pemilik: satu objek manusia pixel berdiri di
   * tanah, dengan tag nama "BUDI" di atas kepalanya. Isi tag itu berasal dari
   * variabel. Kalau pemain menulis "Siti", tag berubah jadi "SITI" sementara
   * manusianya tetap satu — dan itulah pelajaran sesungguhnya: SATU wadah,
   * ISINYA yang berubah.
   *
   * Jadi `tag` TIDAK mengubah jumlah makhluk. Ia hanya menuliskan isi variabel
   * di atas kepala makhluk yang jumlahnya tetap.
   */
  tag?: string
  /** Teks tetap di atas makhluk (dipakai bila tidak perlu variabel). */
  label?: string
  /**
   * Nama variabel yang NILAINYA MENGUBAH WUJUD makhluk ini.
   *
   * ==================================================================
   * INI YANG MEMBUAT SOAL BOOLEAN BISA DIAJARKAN
   * ==================================================================
   *
   * Soal L4 ("sudahLogin = false") mengajarkan bahwa boolean hanya punya dua
   * nilai. Adegan lama menulis `bunga×sudahLogin`, dan itu runtuh total:
   * `false` dibaca sebagai angka 0, sehingga JUMLAH bunganya nol dan tidak ada
   * apa pun yang muncul. Pemain menulis kode benar dan melihat adegan kosong.
   *
   * Dengan `wujud`, makhluknya SELALU ADA satu, dan yang berubah adalah
   * rupanya: `false` → lampu mati, `true` → lampu menyala. Itu persis maksud
   * soalnya.
   *
   * Bentuknya: pemetaan dari nilai (dijadikan teks) ke nama wujud yang dikenali
   * `gambarMakhluk`. Contoh: { 'true': 'lampuNyala', 'false': 'lampuMati' }.
   */
  wujud?: Record<string, string>
  /**
   * NAMA VARIABEL yang nilainya menentukan `wujud`.
   *
   * ==================================================================
   * KENAPA HARUS EKSPLISIT — CACAT YANG DICEGAH
   * ==================================================================
   *
   * Sebelum field ini ada, `hitungAdegan` mencari nama variabelnya dengan
   * menebak: `m.tag` dulu, kalau tidak ada pakai `m.jumlah` (bila berupa teks).
   * Untuk soal boolean P1 itu cukup, karena jumlahnya memang variabel boolean.
   *
   * Tetapi di materi PERCABANGAN lampunya SELALU satu (`jumlah: 1`) dan tidak
   * punya `tag` — yang menentukan rupanya adalah variabel lain (`status`,
   * `nyala`, `petugas`). Dengan penebakan lama, adegan tidak pernah menemukan
   * variabel itu, lampu selamanya padam, dan pemain yang kodenya benar melihat
   * tidak ada yang berubah. Pemain menyimpulkan kodenya salah.
   *
   * Jadi kalau `wujud` dipakai pada makhluk yang jumlahnya tetap, isi
   * `wujudDari`. `tag`/`jumlah` hanya dipakai sebagai cadangan untuk resep lama.
   */
  wujudDari?: string
}

/**
 * Resep adegan satu level.
 *
 * `pesan` dipakai untuk menjelaskan hubungan kode dengan adegan dalam satu
 * kalimat — mis. "Setiap apel muncul dari nilai variabel apel." Tanpa ini,
 * pemain melihat enam apel tanpa tahu kenapa.
 */
export type ResepAdegan = {
  /** Kalimat pengantar di atas adegan. */
  pesan: string
  /**
   * Jumlah makhluk SEBELUM kode dijalankan atau bila variabelnya belum terbaca.
   *
   * KENAPA ADA: inti permainan ini adalah "awal sedikit, kode menambah".
   * Pemilik memintanya langsung: "contoh awal di apel hanya satu di adegan,
   * setelah ditambah melalui kode, apelnya bertambah". Nilainya kecil (1)
   * supaya perubahan setelah kode benar TERLIHAT; level yang ingin awal kosong
   * boleh mengisi 0.
   *
   * Bawaannya 1 bila tidak diisi.
   */
  bawaan?: number
  /** Makhluk yang menghuni adegan, digambar berurutan dari belakang. */
  makhluk: MakhlukAdegan[]
  /**
   * Nama variabel yang jumlahnya menentukan isi adegan. Dipakai untuk
   * menampilkan "apel = 6" di sudut adegan. Boleh kosong untuk level yang
   * hanya menghitung/menampilkan teks.
   */
  variabelUtama?: string
  /**
   * Nama variabel TEKS yang panjangnya menggerakkan adegan.
   *
   * KENAPA ADA: banyak level P1 memeriksa variabel teks (`judul = "Belajar JS"`).
   * Tanpa ini, adegan di level seperti itu hanya hiasan — pemain menulis kode
   * dengan benar dan tidak ada yang berubah, padahal pemilik meminta aplikasi
   * ini terasa hidup. Dengan `variabelTeks`, panjang teks menentukan jumlah
   * makhluk: teks lebih panjang, lebih banyak yang muncul.
   *
   * Contoh: `namaLengkap = "Siti Rahma"` (10 huruf) → kupu-kupu datang
   * sebanyak jumlah hurufnya, dalam rumpun yang terbatas `BATAS_MAKHLUK`.
   */
  variabelTeks?: string
  /**
   * Nama variabel yang NILAINYA ditulis sebagai ANGKA BESAR di adegan.
   *
   * ==================================================================
   * KENAPA ANGKA BESAR TIDAK LAGI DIJADIKAN JUMLAH HEWAN
   * ==================================================================
   *
   * Pemilik menegur: "itu soalnya tujuannya untuk menampilkan apa, baru
   * kemudian tentukan dan buat". Teguran itu benar, dan kesalahannya terlihat
   * di level hitung:
   *
   *   L11 (harga × jumlah = 45000) → "ulat×total"  → 45000 dipotong jadi 10 ulat
   *   L21 (upah + lembur = 275000) → "lebah×upahSehari" → 10 lebah
   *   L22 (30°C → 86°F)            → "burung×fahrenheit" → 10 burung
   *
   * Pada semua itu, angkanya BUKAN jumlah makhluk — angkanya adalah HASIL
   * HITUNGAN yang harus dibaca pemain. Memotongnya jadi 10 hewan membuat adegan
   * berbohong dua kali: angkanya salah, dan hewannya tidak ada hubungannya
   * dengan soal.
   *
   * Jadi untuk variabel seperti ini, nilainya ditulis APA ADANYA sebagai angka
   * besar di adegan (`tagAngka`), dan makhluk di sekitarnya hanya panggung.
   */
  variabelAngka?: string
  /**
   * Apa yang terjadi pada makhluk saat kode BENAR. Menentukan animasi.
   *   'muncul'  → makhluk muncul satu per satu (dari tidak ada)
   *   'tumbuh'  → makhluk membesar dari kecil
   *   'bergerak'→ makhluk bergerak/berdenyut
   *   'diam'    → tanpa animasi
   */
  gerak?: 'muncul' | 'tumbuh' | 'bergerak' | 'diam'
  /**
   * Konteks adegan untuk level BERPERCABANGAN (pemeriksa `jalan`).
   *
   * ==================================================================
   * KENAPA PERLU — DAN APA YANG TERJADI KALAU TIDAK ADA
   * ==================================================================
   *
   * Pada materi percabangan, kode pemain dijalankan di beberapa kondisi
   * (mis. umur 20 dan umur 15) dan hasilnya BERBEDA. Adegan hanya bisa
   * menggambar satu keadaan, jadi ia memakai jalan pertama. Tanpa keterangan
   * apa pun, pemain melihat adegan yang berubah sesuai `umur = 20` dan wajar
   * mengira itulah satu-satunya yang diuji — padahal cabang `else` juga diuji.
   *
   * `jalanTampil` mengisi dua hal: (1) label kondisi yang ditulis di kotak
   * adegan ("umur = 20"), dan (2) nama variabel yang disuntikkan, supaya adegan
   * tahu nilai mana yang berasal dari soal, bukan dari kode pemain.
   *
   * Kalau kosong, adegan berperilaku seperti materi biasa.
   */
  jalanTampil?: {
    /** Teks yang ditulis di adegan, mis. "umur = 20". */
    label: string
    /**
     * Nama variabel suntikan yang ikut ditampilkan di kotak nilai adegan.
     * Kosong = hanya variabel pemain yang ditampilkan.
     */
    variabel?: string
  }
}

/**
 * Keadaan adegan yang sudah dihitung — inilah yang digambar.
 *
 * Dipisahkan dari resep supaya penggambar (`AdeganMakhluk.tsx`) tidak perlu
 * tahu apa pun tentang variabel atau pemeriksa. Ia hanya menerima daftar
 * makhluk dengan jumlah pasti.
 */
export type MakhlukTampil = {
  jenis: JenisMakhluk
  /** Jumlah yang DIGAMBAR (sudah dipotong ke BATAS_MAKHLUK). */
  jumlah: number
  /**
   * Jumlah SEBENARNYA menurut nilai variabel, sebelum dipotong.
   *
   * Dipakai untuk penghitung di panel ("17 apel"). Tanpa ini, adegan akan
   * berbohong: pemain menulis `umur = 17`, melihat 10 apel, dan tidak ada
   * penjelasan bahwa sisanya tidak digambar. Adegan yang tidak cocok dengan
   * angka yang ditulisnya sendiri adalah bug yang paling membingungkan.
   */
  jumlahSebenar: number
  /**
   * Benar bila jumlah makhluk ini berasal dari variabel pemain (bukan angka
   * tetap). Dipakai penghitung panel untuk menampilkan ANGKA YANG DIMAKSUD
   * pemain, bukan total termasuk hiasan latar.
   */
  dariVariabel?: boolean
  baris: 0 | 1 | 2
  label?: string
  /**
   * Teks yang ditulis di atas kepala makhluk — isi variabel pada `tag`.
   *
   * Sudah dihitung di sini (bukan di penggambar) supaya penggambar tidak perlu
   * tahu apa pun tentang variabel. `undefined` = tidak ada tag.
   */
  tag?: string
  /** Wujud yang harus digambar, hasil pemetaan `wujud`. Bila kosong, pakai `jenis`. */
  wujud?: string
}

export type AdeganTampil = {
  pesan: string
  makhluk: MakhlukTampil[]
  /** Nilai variabel yang terbaca, untuk ditampilkan. `null` = tidak terbaca. */
  nilaiUtama: string | null
  /** Nama variabel yang menentukan jumlah makhluk. */
  variabelUtama?: string
  /**
   * Angka besar yang ditulis di adegan apa adanya (tidak dipotong).
   *
   * `null` = variabelnya belum terbaca / kosong.
   */
  tagAngka?: string | null
  gerak: 'muncul' | 'tumbuh' | 'bergerak' | 'diam'
  /** Label kondisi yang sedang diilustrasikan (khusus level berperiksa `jalan`). */
  labelKondisi?: string
}

/**
 * Menghitung adegan yang harus digambar dari resep + nilai variabel pemain.
 *
 * ATURAN PENTING:
 *   - Jumlah NEGATIF atau bukan angka dipaksa 0. Adegan tidak boleh
 *     menggambar "−3 apel".
 *   - Jumlah di atas `BATAS_MAKHLUK` dipotong. Tanpa batas, `apel = 999999`
 *     akan membuat peramban menggambar ratusan ribu bentuk dan membeku.
 *   - Makhluk dengan jumlah tidak terbaca TETAP digambar sebanyak jumlah
 *     awalnya bila `bawaan` diberikan; kalau tidak, ia tidak digambar.
 *
 * @param bawaan jumlah pengganti bila variabel belum terbaca (keadaan awal)
 */
export function hitungAdegan(
  resep: ResepAdegan,
  nilai: Record<string, unknown>,
  bawaan?: Record<string, number>,
): AdeganTampil {
  const makhluk: MakhlukTampil[] = []

  for (const m of resep.makhluk) {
    let jumlah: number
    if (typeof m.jumlah === 'number') {
      jumlah = m.jumlah
    } else if (resep.variabelTeks === m.jumlah) {
      // Jumlah ditentukan PANJANG TEKS, bukan angkanya. Dipakai level yang
      // variabelnya berisi teks: teks lebih panjang, lebih banyak makhluk.
      const mentah = nilai[m.jumlah]
      jumlah = typeof mentah === 'string' ? mentah.trim().length : 0
      if (jumlah === 0) jumlah = bawaan?.[m.jumlah] ?? 0
    } else {
      const mentah = nilai[m.jumlah]
      const angka = typeof mentah === 'number' ? mentah : Number(mentah)
      if (Number.isFinite(angka)) {
        jumlah = Math.floor(angka)
      } else if (Array.isArray(mentah)) {
        /*
          CACAT YANG DICEGAH: `jumlah` menunjuk ke ARRAY HASIL OLAHAN
          (`hargaBaru`, `kali`, `naik`). Sebelumnya isi array diubah jadi angka
          lewat `Number(mentah)` → NaN untuk array, lalu jatuh ke `bawaan`.
          Akibatnya adegan menampilkan jumlah BAWAAN, bukan panjang hasil
          olahan — dan pemain menulis kode benar tanpa melihat perubahannya.

          Yang dimaksud `jumlah: '<nama>'` pada array adalah PANJANGNYA.
        */
        jumlah = mentah.length
      } else {
        // Variabel tidak terbaca: pakai jumlah bawaan bila ada, kalau tidak
        // makhluk ini tidak muncul sama sekali.
        jumlah = bawaan?.[m.jumlah] ?? 0
      }
    }

    if (!Number.isFinite(jumlah) || jumlah <= 0) continue

    /*
      TAG NAMA DARI VARIABEL.

      Kalau makhluk ini punya `tag`, isi variabel itu dibaca dan dijadikan teks
      di atas kepalanya. Beberapa aturan dikerjakan di sini, bukan di
      penggambar:

      1. TAG TIDAK MEMPENGARUHI JUMLAH. Satu orang dengan satu nama tetap satu
         makhluk, berapa pun panjang namanya. Inilah inti koreksinya.
      2. Hanya makhluk PERTAMA yang diberi tag. Kalau ada tiga orang, tiga-tiganya
         tidak boleh bernama sama — itu akan terlihat seperti kesalahan gambar.
      3. Teks dipotong supaya muat di kanvas. Nama 40 huruf tidak mungkin
         terbaca di 240 unit lebar; lebih baik dipotong dengan elipsis daripada
         menutupi seluruh adegan.
    */
    const sudahAdaTag = makhluk.some((x) => x.tag !== undefined)
    let tag: string | undefined
    if (m.tag && !sudahAdaTag) {
      const mentah = nilai[m.tag]
      if (mentah !== undefined && mentah !== null && typeof mentah !== 'object') {
        const teks = String(mentah).trim()
        if (teks.length > 0) tag = teks.length > BATAS_TAG ? `${teks.slice(0, BATAS_TAG)}…` : teks
      }
    }

    /*
      WUJUD — nilai variabel mengubah RUPA, bukan jumlah.

      Dipakai soal boolean: `sudahLogin` dibandingkan dengan kunci di `wujud`
      ('true' / 'false'), lalu hasilnya diteruskan ke penggambar. Kalau nilainya
      belum terbaca, `wujud` dibiarkan kosong dan penggambar memakai `jenis`
      apa adanya — jadi keadaan awal tetap menampilkan sesuatu (lampu mati),
      bukan tempat kosong.
    */
    let wujud: string | undefined
    if (m.wujud) {
      /*
        URUTAN PENCARIAN: `wujudDari` dulu (eksplisit, dipakai materi
        percabangan), lalu `tag`, lalu `jumlah` (cadangan untuk resep P1 lama).
        Tanpa `wujudDari`, lampu ber-jumlah-tetap tidak pernah menemukan
        variabelnya dan selamanya tampil di keadaan awal.
      */
      const namaVar = m.wujudDari ?? m.tag ?? (typeof m.jumlah === 'string' ? m.jumlah : undefined)
      const nilaiVar = namaVar ? nilai[namaVar] : undefined
      if (nilaiVar !== undefined) {
        wujud = m.wujud[String(nilaiVar)] ?? m.wujud['*']
      }
    }

    makhluk.push({
      jenis: m.jenis,
      jumlah: Math.min(jumlah, BATAS_MAKHLUK),
      jumlahSebenar: jumlah,
      dariVariabel: typeof m.jumlah === 'string',
      baris: m.baris ?? 2,
      label: m.label,
      tag,
      wujud,
    })
  }

  let nilaiUtama: string | null = null
  if (resep.variabelUtama) {
    const v = nilai[resep.variabelUtama]
    if (v !== undefined && v !== null) {
      nilaiUtama = typeof v === 'object' ? JSON.stringify(v) : String(v)
    }
  }

  /*
    ANGKA BESAR — DITULIS APA ADANYA, TIDAK DIPOTONG.

    Inilah nilai hitungan pemain (45000, 275000, 86, ...). Angka ini bukan
    jumlah makhluk, jadi `BATAS_MAKHLUK` tidak berlaku untuknya: kalau dipotong
    jadi 10, adegan menampilkan angka yang salah dan pemain mengira hitungannya
    keliru padahal benar.
  */
  let tagAngka: string | null = null
  if (resep.variabelAngka) {
    const v = nilai[resep.variabelAngka]
    if (v !== undefined && v !== null && typeof v !== 'object') {
      tagAngka = String(v)
    }
  }

  return {
    pesan: resep.pesan,
    makhluk,
    nilaiUtama,
    variabelUtama: resep.variabelUtama,
    tagAngka,
    gerak: resep.gerak ?? 'muncul',
    labelKondisi: resep.jalanTampil?.label,
  }
}

/**
 * Batas jumlah makhluk yang DIGAMBAR per jenis.
 *
 * KENAPA ADA: pemain PEMULA sering menulis angka besar untuk "mencoba". Tanpa
 * batas, `apel = 100000` memaksa peramban menggambar 100.000 bentuk dan
 * membekukan halaman — tepat pada saat pemain sedang bersemangat mencoba.
 *
 * KENAPA 10, BUKAN 24: sudah dicoba di layar. Dengan 17 apel, kanvas selebar
 * panel tidak cukup — apelnya saling menempel dan berubah menjadi bercak merah
 * yang tidak terbaca sebagai apel (terlihat di screenshot). Sepuluh makhluk
 * adalah jumlah terbanyak yang masih jelas satu per satu.
 *
 * Kalau nilainya lebih besar, adegan TIDAK berbohong: ia menggambar 10 makhluk
 * dan menampilkan penghitung "17 apel" di atasnya. Pemain tetap melihat angka
 * yang benar tanpa kanvasnya menjadi kacau.
 */
export const BATAS_MAKHLUK = 10

/**
 * Panjang maksimum teks tag nama, dalam huruf.
 *
 * KENAPA ADA: kanvas adegan hanya 240 unit lebar. Nama sepanjang 40 huruf akan
 * menutupi seluruh adegan dan menutupi makhluk yang sedang dijelaskan. Dua
 * belas huruf cukup untuk hampir semua nama, dan sisanya dipotong dengan "…"
 * supaya pemain tetap melihat bahwa teksnya memang lebih panjang.
 */
export const BATAS_TAG = 12

