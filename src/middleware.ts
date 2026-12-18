import { auth } from './app/auth';

// https://nextjs.org/docs/app/building-your-application/authentication#middleware
export default auth;

// See https://nextjs.org/docs/app/building-your-application/routing/middleware#matcher
export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)'],
};
