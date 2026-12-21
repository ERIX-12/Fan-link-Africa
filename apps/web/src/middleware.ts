import { NextRequest, NextResponse } from 'next/server';

export async function middleware(request: NextRequest) {
  const cookie = request.headers.get('cookie') ?? '';
  const apiOrigin = process.env.API_INTERNAL_URL;

  // Verify sessions against the API service directly. Calling the frontend's
  // own /api URL from middleware can fail before Next.js applies its rewrite,
  // which incorrectly makes every protected route appear unavailable.
  if (!apiOrigin) {
    return new NextResponse('FANLINK sign-in verification is temporarily unavailable. Please try again.', { status: 503 });
  }

  try {
    const verificationUrl = new URL('/api/auth/me', apiOrigin);
    const response = await fetch(verificationUrl, {
      method: 'GET',
      headers: cookie ? { cookie } : undefined,
      cache: 'no-store',
    });

    if (response.ok) return NextResponse.next();
    if (response.status !== 401 && response.status !== 403) {
      return new NextResponse('FANLINK could not verify your supporter session. Please try again.', { status: 503 });
    }
  } catch {
    return new NextResponse('FANLINK sign-in verification is temporarily unavailable. Please try again.', { status: 503 });
  }

  const destination = request.nextUrl.clone();
  destination.pathname = '/login';
  destination.search = '';
  destination.searchParams.set('next', request.nextUrl.pathname + request.nextUrl.search);
  return NextResponse.redirect(destination);
}

export const config = {
  matcher: [
    '/stay/:path*',
    '/move/:path*',
    '/eat/:path*',
    '/experience/:path*',
    '/shop/:path*',
    '/discover/:path*',
    '/map/:path*',
  ],
};
