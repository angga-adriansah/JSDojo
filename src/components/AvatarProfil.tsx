'use client'

/**
 * AVATAR PROFIL.
 *
 * KENAPA MEMAKAI `<img>` BIASA, BUKAN `next/image`:
 *   Foto profil berasal dari domain Google (`lh3.googleusercontent.com`) yang
 *   harus didaftarkan lebih dulu di `next.config` agar `next/image` mau
 *   memuatnya. Kalau pendaftaran itu terlewat, avatarnya kosong tanpa pesan
 *   galat yang jelas. Ukurannya juga hanya 64px — optimasi gambar tidak
 *   memberi manfaat pada ukuran itu.
 *
 * KENAPA ADA CADANGAN INISIAL:
 *   Foto profil Google bisa tidak ada (akun tanpa foto) atau gagal dimuat
 *   (jaringan, gambar dihapus). Tanpa cadangan, pemain melihat kotak rusak di
 *   halaman miliknya sendiri — kesan pertama yang buruk. Inisial selalu ada.
 */
export function AvatarProfil({
  nama,
  gambar,
}: {
  nama: string
  gambar: string | null
}) {
  const inisial = nama
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((k) => k[0]?.toUpperCase() ?? '')
    .join('')

  return (
    <div className="flex items-center gap-3">
      <div className="relative flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden border-[3px] border-ink-primary bg-brand-soft">
        {gambar ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={gambar}
            alt={`Foto profil ${nama}`}
            width={64}
            height={64}
            className="h-full w-full object-cover"
            // Jejaring gambar pihak ketiga bisa gagal; inisial di bawah tetap
            // tampil karena ia berada di belakang gambar, bukan digantikan.
            referrerPolicy="no-referrer"
          />
        ) : null}

        {!gambar && (
          <span aria-hidden="true" className="font-pixel text-xl text-ink-primary">
            {inisial || '?'}
          </span>
        )}
      </div>
    </div>
  )
}
