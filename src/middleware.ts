import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { getToken } from 'next-auth/jwt'

export async function middleware(request: NextRequest) {
  const token = await getToken({ req: request })
  const isAuth = !!token
  const isAuthPage = request.nextUrl.pathname.startsWith('/login') ||
                     request.nextUrl.pathname.startsWith('/register')
  const isProtectedRoute = request.nextUrl.pathname.startsWith('/tryon') ||
                          request.nextUrl.pathname.startsWith('/gallery') ||
                          request.nextUrl.pathname.startsWith('/profile')

  if (isAuthPage) {
    if (isAuth) {
      return NextResponse.redirect(new URL('/tryon', request.url))
    }

    return null
  }

  if (!isAuth && isProtectedRoute) {
    let from = request.nextUrl.pathname
    if (request.nextUrl.search) {
      from += request.nextUrl.search
    }

    return NextResponse.redirect(
      new URL(`/login?from=${encodeURIComponent(from)}`, request.url)
    )
  }
}

export const config = {
  matcher: [
    '/tryon/:path*',
    '/gallery/:path*',
    '/profile/:path*',
    '/login',
    '/register',
  ],
}