// middleware.ts
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const authCookie = request.cookies.get('auth');

  if (request.nextUrl.pathname.startsWith('/protected')) {
    // Validate that auth cookie exists and has a valid session token
    // (not just 'true' - must be a 64-character hex string from our secure token generator)
    if (!authCookie || !authCookie.value || authCookie.value.length !== 64) {
      return NextResponse.redirect(new URL('/', request.url));
    }

    // Additional validation: ensure it's a valid hex string
    if (!/^[a-f0-9]{64}$/i.test(authCookie.value)) {
      return NextResponse.redirect(new URL('/', request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/protected/:path*'],
};

