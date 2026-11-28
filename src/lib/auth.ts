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
