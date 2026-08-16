import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

const PUBLIC_PATHS = [
  '/',
  '/login',
  '/register',

  // ORBIT pages
  '/video',
  '/command',
  '/network',
  '/simulate',
  '/maplibre',
  '/decide',
  '/ledger',
  '/help',

  // Authentication
  '/api/auth',

  // Static assets
  '/_next',
  '/favicon.ico',
  '/geo',
  '/maplibre',
  '/logo.webp',
  '/logo.png',
];

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Always allow public pages and static assets
  if (
    PUBLIC_PATHS.some(
      (path) => pathname === path || pathname.startsWith(path + '/')
    )
  ) {
    return NextResponse.next();
  }

  const sessionToken = request.cookies.get('orbit_session')?.value;

  if (!sessionToken) {
    if (pathname.startsWith('/api/')) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const loginUrl = new URL('/login', request.url);
    loginUrl.searchParams.set('from', pathname);

    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/((?!_next|favicon.ico|maplibre/).*)',
  ],
};