import type { LevelPemain as DataLevel } from '@/lib/level'

/**
 * KARTU LEVEL PEMAIN — badge level + bar menuju level berikutnya.
 *
 * KENAPA BARNYA BERTANGGA (`.pixel-tangga`), BUKAN GRADIEN HALUS:
 *   Panduan §3 melarang kurva dan gradien pada aset pixel. Bar bertangga juga
 *   lebih jujur: pemain bisa MENGHITUNG kotaknya untuk tahu sisa XP, bukan
 *   menebak dari panjang warna yang mengabur.
 *
 * KENAPA ANGKANYA DITULIS DI SAMPING BAR:
 *   Bar hanya menyampaikan "sebagian". Angka menyampaikan "berapa". Tanpa angka,
 *   pemain tidak bisa memperkirakan berapa level lagi yang perlu diselesaikan.
 */
export function LevelPemain({ data }: { data: DataLevel }) {
  const persen = Math.round(data.persen * 100)

  return (
    <div data-level-pemain>
      <div className="flex items-baseline justify-between gap-2">
        <span className="font-badge text-[10px] uppercase tracking-wider text-ink-secondary">
          Level pemain
        </span>
        <span className="font-pixel text-2xl leading-none text-ink-primary">{data.level}</span>
      </div>

      {/*
        Peran `progressbar` dengan nilai sekarang dan maksimum. Tanpa itu,
        bar hanyalah dua kotak berwarna yang tidak berarti apa-apa bagi
        pembaca layar.
      */}
      <div
        role="progressbar"
        aria-valuenow={data.xpDiLevel}
        aria-valuemin={0}
        aria-valuemax={data.butuh}
        aria-label={`Level ${data.level}: ${data.xpDiLevel} dari ${data.butuh} XP`}
        className="px-well relative mt-2 h-5 w-full bg-surface-white"
      >
        <div
          className="pixel-tangga h-full bg-brand transition-[width] duration-300"
          style={{ width: `${Math.max(0, Math.min(100, persen))}%` }}
        />
      </div>

      <p className="mt-2 font-sans text-xs text-ink-secondary">
        <span className="font-mono">
          {data.xpDiLevel}/{data.butuh} XP
        </span>
        {' · '}
        kurang <strong className="text-ink-primary">{data.sisa} XP</strong> untuk level {data.level + 1}
      </p>
    </div>
  )
}
