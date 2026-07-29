import NextAuth from 'next-auth'
import Google from 'next-auth/providers/google'

// Auth.js v5 — usado para login Google opcional (Fase 5)
// Sessões anônimas (nick) são gerenciadas via cookie em lib/session.ts
export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [
    Google({
      clientId: process.env.AUTH_GOOGLE_ID,
      clientSecret: process.env.AUTH_GOOGLE_SECRET,
    }),
  ],
  callbacks: {
    session({ session, token }) {
      if (token.sub) session.user.id = token.sub
      return session
    },
  },
})
