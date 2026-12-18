import NextAuth from 'next-auth';
import { D1Adapter } from '@auth/d1-adapter';
import { getCloudflareContext } from '@opennextjs/cloudflare';
import Resend from 'next-auth/providers/resend';

export const { handlers, auth, signIn, signOut } = NextAuth({
  adapter: D1Adapter(getCloudflareContext().then((ctx) => ctx.env.DB)),
  providers: [
    Resend({
      apiKey: getCloudflareContext().then((ctx) => ctx.env.AUTH_RESEND_KEY),
      from: getCloudflareContext().then((ctx) => ctx.env.AUTH_EMAIL_FROM),
    }),
  ],
  secret: getCloudflareContext().then((ctx) => ctx.env.AUTH_SECRET),
  callbacks: {
    async session({ session, user }) {
      if (session?.user) {
        session.user.id = user.id;
      }
      return session;
    },
  },
});
