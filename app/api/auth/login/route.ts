import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import crypto from 'crypto';

// In production, use environment variables and a proper user database
const VALID_CREDENTIALS = {
  username: 'user',
  password: 'password', // In production: use bcrypt hashed passwords
};

// Generate a secure session token
function generateSessionToken(): string {
  return crypto.randomBytes(32).toString('hex');
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { username, password } = body;

    // Validate input
    if (!username || !password) {
      return NextResponse.json(
        { success: false, message: 'Username and password are required' },
        { status: 400 }
      );
    }

    // Validate credentials (server-side only)
    if (username === VALID_CREDENTIALS.username && password === VALID_CREDENTIALS.password) {
      // Generate a secure session token instead of just 'true'
      const sessionToken = generateSessionToken();

      // Set cookie with secure flags
      const cookieStore = await cookies();
      cookieStore.set('auth', sessionToken, {
        httpOnly: true,  // Prevents JavaScript access (XSS protection)
        secure: process.env.NODE_ENV === 'production', // HTTPS only in production
        sameSite: 'lax', // CSRF protection
        maxAge: 60 * 60 * 24, // 1 day in seconds
        path: '/',
      });

      return NextResponse.json({
        success: true,
        message: 'Login successful'
      });
    } else {
      // Generic error message to prevent username enumeration
      return NextResponse.json(
        { success: false, message: 'Invalid credentials' },
        { status: 401 }
      );
    }
  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json(
      { success: false, message: 'Internal server error' },
      { status: 500 }
    );
  }
}
