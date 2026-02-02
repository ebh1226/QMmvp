import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

// Auth disabled - allow all routes
export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  // Redirect login page to projects since auth is disabled
  if (pathname === '/login') {
    return NextResponse.redirect(new URL('/projects', request.url))
  }

  // Redirect root to projects
  if (pathname === '/') {
    return NextResponse.redirect(new URL('/projects', request.url))
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|api).*)'],
}
