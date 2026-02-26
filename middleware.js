import { NextResponse } from 'next/server';

/**
 * Middleware for API route authentication.
 * 
 * FIX: Previously blocked ALL /api/* requests except /api/auth with 401,
 * without checking if the user had a valid session. This caused logged-in
 * users to get "Unauthorized" when adding tasks.
 * 
 * Solution: Check for session cookie before blocking. If user has a valid
 * session cookie, allow the request to proceed. The API route will perform
 * additional verification if needed.
 */
export function middleware(request) {
  const { pathname } = request.nextUrl;

  // Allow unauthenticated access to auth endpoints
  if (pathname.startsWith('/api/auth')) {
    return NextResponse.next();
  }

  // For protected API routes, check for session/token
  if (pathname.startsWith('/api/')) {
    // Check for Authorization header (Bearer token)
    const authHeader = request.headers.get('authorization');
    const hasBearerToken = authHeader?.startsWith('Bearer ');

    // Check for common session cookie names (NextAuth, custom, Supabase, etc.)
    const sessionCookie =
      request.cookies.get('session')?.value ||
      request.cookies.get('next-auth.session-token')?.value ||
      request.cookies.get('__Secure-next-auth.session-token')?.value ||
      request.cookies.get('sb-access-token')?.value ||
      request.cookies.get('sb-refresh-token')?.value;

    // Allow if user has valid session cookie OR Bearer token
    if (!sessionCookie && !hasBearerToken) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Session cookie exists - allow request to proceed to API route
    // The API route will verify the session is valid
    return NextResponse.next();
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/api/:path*'],
};
