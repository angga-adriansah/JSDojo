/*
 * KUNCI BUNDEL — JANGAN DIHAPUS.
 *
 * Berkas ini memegang `AUTH_SECRET` dan `AUTH_GOOGLE_SECRET`. `AUTH_SECRET`
 * adalah kunci penanda tangan cookie sesi: siapa pun yang membacanya bisa
 * MEMBUAT cookie sesi palsu untuk akun mana pun, tanpa perlu login Google.
 *
 * Itu sebabnya berkas ini tidak boleh pernah sampai ke peramban. Dengan
 * `server-only`, kesalahan impor menjadi BUILD MERAH, bukan kebocoran.
 * Dijaga `tests/server-only.test.ts`.
 */
import 'server-only'

import NextAuth from 'next-auth'
import Google from 'next-auth/providers/google'
import { PrismaAdapter } from '@auth/prisma-adapter'
import { prisma } from '@/lib/prisma'

/**
 * Auth.js v5 — Google OAuth saja, sesuai keputusan pemilik (D2: login
 * ditawarkan setelah Level 5 materi pertama, bukan di awal).
 *
 * Strategi sesi = `jwt`, bukan database. Alasannya kecepatan: setiap
 * pemeriksaan sesi pada strategi database berarti satu query ke Neon
 * (region berbeda → +50–150 ms per navigasi). Dengan JWT tidak ada query
 * sama sekali setelah login.
 */
export const { handlers, auth, signIn, signOut } = NextAuth({
  /*
    `trustHost: true` WAJIB, bukan pilihan.

    Auth.js v5 menolak host yang tidak dinyatakan tepercaya. Di mode dev ia
    longgar, jadi cacat ini TIDAK terlihat selama pengembangan — lalu muncul di
    mode produksi sebagai layar:

        Server error
        There is a problem with the server configuration.

    dengan log server:

        [auth][error] UntrustedHost: Host must be trusted.
        URL was: http://localhost:3000/api/auth/session

    Pemain sudah berhasil login di Google, lalu ditolak saat kembali. Itu
    titik paling menyakitkan untuk gagal: usahanya sudah selesai, dan pesannya
    tidak menyebut apa pun yang bisa ia perbaiki.

    KENAPA AMAN: aplikasi ini tidak memakai `Host` untuk menentukan tujuan
    pengalihan yang bisa dikendalikan penyerang. Di Vercel, host-nya memang
    berubah-ubah (domain preview, domain produksi) sehingga tidak mungkin
    didaftarkan satu per satu — `trustHost` adalah cara yang dianjurkan Auth.js
    untuk lingkungan seperti itu.
  */
  trustHost: true,
  adapter: PrismaAdapter(prisma),
  providers: [
    Google({
      clientId: process.env.AUTH_GOOGLE_ID,
      clientSecret: process.env.AUTH_GOOGLE_SECRET,
      /*
       * Aman HANYA karena Google satu-satunya provider.
       *
       * Opsi ini menautkan akun berdasarkan kecocokan email. Berbahaya bila
       * provider membiarkan orang mendaftar dengan alamat email yang bukan
       * miliknya. Google tidak: `email_verified` selalu true untuk Gmail dan
       * Google Workspace.
       *
       * SYARAT: jangan tambahkan provider lain yang tidak memverifikasi email.
       * Penjaga di callback signIn di bawah menegakkan syarat itu.
       */
      allowDangerousEmailAccountLinking: true,
    }),
  ],
  session: { strategy: 'jwt' },
  pages: { signIn: '/masuk' },
  callbacks: {
    /**
     * Gerbang tambahan: tolak login Google yang emailnya tidak terverifikasi.
     * Membuat aplikasi tetap aman meski asumsi "Google selalu memverifikasi"
     * runtuh.
     */
    signIn({ account, profile }) {
      if (account?.provider === 'google') {
        return profile?.email_verified === true
      }
      return false
    },
    async jwt({ token, user }) {
      if (user?.id) token.uid = user.id
      return token
    },
    async session({ session, token }) {
      if (session.user && typeof token.uid === 'string') {
        session.user.id = token.uid
      }
      return session
    },
  },
})
