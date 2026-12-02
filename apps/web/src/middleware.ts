import { NextResponse, type NextRequest } from 'next/server';

const COOKIE = process.env.SESSION_COOKIE_NAME ?? 'gd_session';

/** Cheap gate: no session cookie -> login page. The API still validates every request. */
export function middleware(req: NextRequest) {
  const hasSession = req.cookies.has(COOKIE);
  const { pathname, search } = req.nextUrl;
  if (pathname.startsWith('/login')) return NextResponse.next();
  if (!hasSession) {
    const url = req.nextUrl.clone();
    url.pathname = '/login';
    url.search = `?next=${encodeURIComponent(pathname + search)}`;
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!api|_next|favicon.ico|.*\\.(?:png|svg|ico|webmanifest)$).*)'],
};
