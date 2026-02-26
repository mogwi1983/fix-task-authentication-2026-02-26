import { NextResponse } from 'next/server';

/**
 * Auth API - Handles login/session creation.
 * Sets session cookie on successful authentication.
 */
export async function POST(request) {
  try {
    const body = await request.json();
    const { email, password } = body;

    // TODO: Integrate with your auth provider (Supabase Auth, NextAuth, etc.)
    // For now, this is a placeholder that validates and sets a session cookie
    if (!email || !password) {
      return NextResponse.json(
        { error: 'Email and password are required' },
        { status: 400 }
      );
    }

    // In production: verify credentials with Supabase Auth or NextAuth
    // const { data, error } = await supabase.auth.signInWithPassword({ email, password })

    const response = NextResponse.json({ success: true });
    
    // Set session cookie - ensure it's sent with API requests
    const sessionToken = `session_${Date.now()}_${Math.random().toString(36).slice(2)}`;
    response.cookies.set('session', sessionToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 7, // 7 days
      path: '/',
    });

    return response;
  } catch (err) {
    console.error('Auth API error:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
