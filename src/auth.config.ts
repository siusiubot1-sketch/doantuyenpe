import type { NextAuthConfig } from "next-auth";

/**
 * Cấu hình auth dùng được ở Edge (middleware) — KHÔNG import Prisma/bcrypt ở đây.
 * Providers thật + adapter nằm ở src/auth.ts (Node runtime).
 */
export const authConfig = {
  // Tin tưởng host từ proxy (cần khi deploy sau reverse proxy như Vercel)
  trustHost: true,
  pages: {
    signIn: "/dang-nhap",
    error: "/dang-nhap",
  },
  session: { strategy: "jwt" },
  providers: [], // được bổ sung trong src/auth.ts
  callbacks: {
    // Gắn id + role vào token và session để phân quyền
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = (user as { role?: string }).role;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
        session.user.role = token.role as string;
      }
      return session;
    },
  },
} satisfies NextAuthConfig;
