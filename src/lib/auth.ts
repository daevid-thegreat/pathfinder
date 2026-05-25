import NextAuth, { type NextAuthOptions } from 'next-auth'
import CredentialsProvider from 'next-auth/providers/credentials'
import { supabaseAdmin } from '@/lib/supabase'
import bcrypt from 'bcryptjs'
import type { AdminRole } from '@/types'

export const authOptions: NextAuthOptions = {
  session: { strategy: 'jwt' },
  secret: process.env.NEXTAUTH_SECRET,

  providers: [
    CredentialsProvider({
      name: 'credentials',
      credentials: {
        email:    { label: 'Email',    type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials.password) return null

        const { data: adminUser, error } = await supabaseAdmin
          .from('admin_users')
          .select('id, tenant_id, email, role, password_hash')
          .eq('email', credentials.email)
          .single()

        if (error || !adminUser || !adminUser.password_hash) return null

        const valid = await bcrypt.compare(credentials.password, adminUser.password_hash)
        if (!valid) return null

        return {
          id:        adminUser.id,
          email:     adminUser.email,
          role:      adminUser.role as AdminRole,
          tenant_id: adminUser.tenant_id,
        }
      },
    }),
  ],

  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.role      = (user as any).role
        token.tenant_id = (user as any).tenant_id
      }
      return token
    },
    async session({ session, token }) {
      if (session.user) {
        (session.user as any).role      = token.role
        ;(session.user as any).tenant_id = token.tenant_id
      }
      return session
    },
  },

  pages: {
    signIn: '/admin/login',
  },
}

export default NextAuth(authOptions)
