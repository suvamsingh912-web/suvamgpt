import NextAuth from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";

/**
 * Lightweight auth configuration for middleware use only.
 *
 * This avoids importing PrismaAdapter (which depends on node:util/types,
 * unavailable on the edge runtime). Middleware only needs JWT token
 * verification — no database access required.
 *
 * Session maxAge matches the main auth config (30 days).
 */

export const { auth: middlewareAuth } = NextAuth({
  session: {
    strategy: "jwt",
    maxAge: 30 * 24 * 60 * 60,
  },
  providers: [
    CredentialsProvider({
      id: "middleware-dummy",
      name: "Dummy",
      credentials: {},
      async authorize() {
        return null; // Never called — only used to satisfy validations
      },
    }),
  ],
  callbacks: {
    async jwt({ token }) {
      // Pass through the token fields from the main auth config
      // These are set by the main auth.ts JWT callback
      return token;
    },
    async session({ session, token }) {
      if (token.sub) {
        session.user.id = token.sub;
      }
      if (token.role) {
        (session.user as any).role = token.role;
      }
      return session;
    },
  },
  // Share the same JWT secret as the main auth config
  secret: process.env.NEXTAUTH_SECRET,
});
