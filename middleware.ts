import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import jwt from 'jsonwebtoken';

export function middleware(request: NextRequest) {
  // Hanya proteksi halaman admin
  if (request.nextUrl.pathname.startsWith('/admin')) {
    const token = request.cookies.get('auth-token')?.value;

    if (!token) {
      // Redirect ke login jika tidak ada token
      return NextResponse.redirect(new URL('/login', request.url));
    }

    try {
      // Verifikasi token
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'fallback-secret') as any;
      
      // Cek apakah user adalah admin
      if (decoded.role !== 'admin') {
        return NextResponse.redirect(new URL('/login', request.url));
      }

      // Token valid, lanjutkan ke halaman admin
      return NextResponse.next();
    } catch (error) {
      // Token tidak valid, redirect ke login
      return NextResponse.redirect(new URL('/login', request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/admin/:path*'
  ]
};