'use server'

/**
 * PROGRES KE AKUN — menyimpan hasil level dan menggabungkan progres peramban.
 *
 * KEPUTUSAN PEMILIK (D2): login ditawarkan SETELAH Level 5 materi pertama.
 * Artinya pemain bisa menyelesaikan 5 level tanpa akun, dan progresnya sudah
 * tercatat di localStorage. Saat ia login, progres itu HARUS ikut — bukan
 * hilang karena akun baru mulai dari kosong. Itu akan menghukum pemain karena
 * mencoba, dan tidak ada yang lebih cepat membuat orang berhenti bermain.
 *
 * ATURAN PENGGABUNGAN — GABUNG, JANGAN TIMPA:
 *   Akun mungkin sudah punya progres (dari perangkat lain). Peramban juga punya.
 *   Yang benar adalah GABUNGAN keduanya. Menimpa berarti membuang salah satu,
 *   dan pemain tidak akan tahu yang mana yang hilang.
 *
 * ATURAN KEDUA — XP TIDAK PERNAH BERKURANG:
 *   `Progres @@unique([userId, levelId])` menjamin satu level dihitung sekali.
 *   Karena itu XP dihitung ULANG dari jumlah baris progres, bukan ditambah
 *   satu per satu. Dengan cara itu, memanggil fungsi ini dua kali (halaman
 *   dimuat ulang, jaringan putus lalu dicoba lagi) tidak menggandakan XP.
 */
import { revalidatePath } from 'next/cache'

import { auth } from '@/lib/auth'
import { jumlahXp } from '@/lib/nilai'
import { BATAS_PROGRES, BATAS_UNGGAH, pembatasLaju, pesanTerlaluSering } from '@/lib/pembatas'
import { prisma } from '@/lib/prisma'
import type { CatatanLevel } from '@/lib/progres-browser'

export type HasilUnggah = {
  ok: boolean
  /** Pesan untuk ditampilkan apa adanya — bahasa manusia, bukan kode galat. */
  pesan: string
  /** Jumlah level yang BARU masuk ke akun pada panggilan ini. */
  ditambahkan?: number
}

type MasukanLevel = {
  /** "P1" */
  materi: string
  nomor: number
  /** Total skor 0..12. Disimpan sebagai penanda kualitas, bukan untuk XP. */
  skor: number
  xp: number
}

/**
 * Menyimpan satu level selesai ke akun pemain yang sedang login.
 *
 * Mengembalikan `{ ok: false }` dengan pesan yang bisa dibaca pemain bila belum
 * login — BUKAN melempar galat. Level tetap dimainkan dan tercatat di
 * peramban; hanya penyimpanan ke akun yang tidak terjadi.
 */
export async function simpanProgresLevel(level: MasukanLevel): Promise<HasilUnggah> {
  const sesi = await auth()
  const userId = sesi?.user?.id
  if (!userId) {
    return { ok: false, pesan: 'Progres tersimpan di peramban ini saja. Masuk untuk menyimpannya ke akunmu.' }
  }

  /*
    PEMBATAS LAJU — lihat src/lib/pembatas.ts untuk alasan angkanya.

    Diperiksa SESUDAH `userId` diketahui, karena kuncinya per pengguna, bukan
    per IP: banyak pemain bisa berbagi satu IP (sekolah, kantor), dan
    membatasi per IP akan menghukum pemain yang tidak bersalah.
  */
  const batas = pembatasLaju.periksa(userId, BATAS_PROGRES)
  if (!batas.boleh) {
    return { ok: false, pesan: pesanTerlaluSering(BATAS_PROGRES, batas.tungguDetik) }
  }

  if (!Number.isInteger(level.nomor) || level.nomor < 1) {
    return { ok: false, pesan: 'Nomor level tidak sah.' }
  }
  if (typeof level.materi !== 'string' || !/^[PM]\d+$/.test(level.materi)) {
    return { ok: false, pesan: 'Kode materi tidak sah.' }
  }

  const levelId = `${level.materi}-${level.nomor}`

  /*
    Level mungkin belum ada di database (seed belum dijalankan). Diperiksa
    lebih dulu supaya pesannya jelas, bukan galat kunci asing yang misterius.
  */
  const adaLevel = await prisma.level.findUnique({ where: { id: levelId }, select: { xp: true } })
  if (!adaLevel) {
    return {
      ok: false,
      pesan: 'Data level belum ada di server. Jalankan seed database lebih dulu.',
    }
  }

  try {
    await prisma.progres.upsert({
      where: { userId_levelId: { userId, levelId } },
      // Sudah pernah selesai: jangan sentuh apa pun. Waktu selesai pertama
      // dipertahankan supaya statistik harian tidak bergeser.
      update: {},
      create: { userId, levelId },
    })

    /*
      XP DIHITUNG ULANG dari seluruh progres, bukan ditambah. Lihat catatan
      "XP TIDAK PERNAH BERKURANG" di atas: cara ini membuat panggilan berulang
      aman, dan hasilnya selalu cocok dengan jumlah level yang benar-benar
      selesai.
    */
    const semua = await prisma.progres.findMany({
      where: { userId },
      select: { level: { select: { xp: true } } },
    })
    /*
      `jumlahXp` dari `@/lib/nilai`, BUKAN `reduce` yang ditulis ulang di sini.
      Lihat alasan lengkapnya di kepala berkas itu: rumus yang sama tadinya ada
      di tiga tempat, dan yang paling berbahaya bukan salah hitung melainkan
      satu tempat lupa diperbarui saat aturan XP berubah.
    */
    const totalXp = jumlahXp(semua.map((p) => p.level))

    await prisma.user.update({ where: { id: userId }, data: { xp: totalXp } })

    revalidatePath('/profil')
    return { ok: true, pesan: 'Progres tersimpan di akunmu.' }
  } catch (e) {
    console.error('[simpanProgresLevel] gagal:', e)
    return { ok: false, pesan: 'Progres belum bisa disimpan ke akun. Coba lagi nanti.' }
  }
}

/**
 * Menggabungkan SELURUH progres peramban ke akun. Dipanggil sekali setelah login.
 *
 * Mengembalikan jumlah level yang baru masuk, supaya pemain bisa diberi tahu
 * ("5 level dari perangkat ini sudah digabungkan") alih-alih dibiarkan
 * bertanya-tanya apakah progresnya selamat.
 */
export async function unggahProgresPeramban(daftar: MasukanLevel[]): Promise<HasilUnggah> {
  const sesi = await auth()
  const userId = sesi?.user?.id
  if (!userId) return { ok: false, pesan: 'Belum masuk.' }

  /*
    PEMBATAS LAJU. Dipanggil sekali setelah login, tetapi halaman bisa dimuat
    ulang berkali-kali karena jaringan putus — karena itu jatahnya lebih
    longgar dari `simpanProgresLevel` dan tidak masalah bila terpakai cepat.
  */
  const batas = pembatasLaju.periksa(userId, BATAS_UNGGAH)
  if (!batas.boleh) {
    return { ok: false, pesan: pesanTerlaluSering(BATAS_UNGGAH, batas.tungguDetik) }
  }

  if (!Array.isArray(daftar) || daftar.length === 0) {
    return { ok: true, pesan: 'Tidak ada progres di perangkat ini untuk digabungkan.', ditambahkan: 0 }
  }

  /*
    Batasi jumlahnya. Ini masukan dari peramban, jadi tidak boleh dipercaya
    tanpa batas: tanpa pagar ini, satu permintaan bisa berisi ratusan ribu
    baris dan menghabiskan kuota database gratis.
  */
  const bersih = daftar
    .filter(
      (l) =>
        typeof l?.materi === 'string' &&
        /^[PM]\d+$/.test(l.materi) &&
        Number.isInteger(l?.nomor) &&
        l.nomor >= 1 &&
        l.nomor <= 99,
    )
    .slice(0, 400)

  if (bersih.length === 0) {
    return { ok: true, pesan: 'Tidak ada progres yang sah untuk digabungkan.', ditambahkan: 0 }
  }

  const idYangDiminta = bersih.map((l) => `${l.materi}-${l.nomor}`)
  const levelAda = await prisma.level.findMany({
    where: { id: { in: idYangDiminta } },
    select: { id: true },
  })
  const idSah = new Set(levelAda.map((l) => l.id))

  /*
    `createMany` + `skipDuplicates` melakukan penggabungan dalam SATU query.
    Ini penting bukan hanya karena cepat: dengan banyak panggilan `upsert`
    berurutan, kegagalan di tengah membuat sebagian progres masuk dan sebagian
    tidak, dan pemain melihat jumlah yang tidak masuk akal.
  */
  const hasil = await prisma.progres.createMany({
    data: [...idSah].map((levelId) => ({ userId, levelId })),
    skipDuplicates: true,
  })

  const semua = await prisma.progres.findMany({
    where: { userId },
    select: { level: { select: { xp: true } } },
  })
  const totalXp = jumlahXp(semua.map((p) => p.level))
  await prisma.user.update({ where: { id: userId }, data: { xp: totalXp } })

  revalidatePath('/profil')
  revalidatePath('/')

  return {
    ok: true,
    pesan:
      hasil.count > 0
        ? `${hasil.count} level dari perangkat ini sudah digabungkan ke akunmu.`
        : 'Semua level dari perangkat ini sudah ada di akunmu.',
    ditambahkan: hasil.count,
  }
}

/**
 * MENGAMBIL progres akun untuk MENGISI peramban — arah sebaliknya dari
 * `unggahProgresPeramban`.
 *
 * ==========================================================================
 * KENAPA FUNGSI INI ADA
 * ==========================================================================
 *
 * Sebelumnya hanya ada jalur peramban → akun. Setelah unggah berhasil,
 * `localStorage` dihapus, sementara kunci level dan peta membaca `localStorage`
 * saja. Akibatnya, pemain yang progresnya SUDAH tersimpan di akun tetap melihat
 * semua level terkunci dan harus mulai dari level 1 — laporan pemilik:
 * "progres tidak kesimpan, harus mengulang dari awal".
 *
 * Yang dilaporkan sebagai "tidak tersimpan" ternyata tersimpan: `/profil`
 * menampilkannya dengan benar dari database. Yang hilang adalah jalur
 * membawanya kembali ke tempat permainan membacanya.
 *
 * ==========================================================================
 * BATASAN YANG DISEBUT APA ADANYA
 * ==========================================================================
 *
 * Tabel `Progres` TIDAK menyimpan skor per level (hanya `selesaiPada`). Jadi
 * `skor` dikembalikan 0. Itu tidak memengaruhi akses level: skor hanya dipakai
 * untuk mempertahankan hasil terbaik saat pemain mengulang, dan aturan
 * "skor hanya boleh naik" di peramban akan menggantinya dengan skor asli
 * begitu pemain mengulang level tersebut.
 *
 * Fungsi ini TIDAK melempar: kegagalan database berarti "tidak ada progres
 * untuk dimuat", dan permainan tetap berjalan dengan apa yang ada di peramban.
 */
export async function ambilProgresAkun(): Promise<CatatanLevel[]> {
  const sesi = await auth()
  const userId = sesi?.user?.id
  if (!userId) return []

  try {
    const baris = await prisma.progres.findMany({
      where: { userId },
      select: {
        levelId: true,
        selesaiPada: true,
        level: { select: { xp: true } },
      },
      /* Batas keras: satu materi maksimal 35 level, 16 materi ≈ 425. */
      take: 1000,
    })

    return baris.flatMap((b) => {
      /* `levelId` berbentuk "P1-7" atau "M10-3" — dipisah dari KANAN. */
      const pisah = b.levelId.lastIndexOf('-')
      if (pisah < 1) return []
      const materi = b.levelId.slice(0, pisah)
      const nomor = Number(b.levelId.slice(pisah + 1))
      if (!/^[PM]\d+$/.test(materi) || !Number.isInteger(nomor) || nomor < 1) return []

      return [
        {
          materi,
          nomor,
          /* Tidak disimpan di database — lihat catatan di atas. */
          skor: 0,
          xp: b.level?.xp ?? 0,
          pada: b.selesaiPada.getTime(),
        },
      ]
    })
  } catch (e) {
    console.error('[ambilProgresAkun] gagal:', e)
    return []
  }
}
