import { NextRequest, NextResponse } from 'next/server'

export default function proxy(req: NextRequest) {
  const host = req.headers.get('host') ?? ''
  const url  = req.nextUrl.clone()

  // Extract subdomain: e.g. "unilag.pathfinder.dbg" → "unilag"
  const parts = host.split('.')
  const isSubdomain =
    parts.length >= 3 &&
    !['www', 'admin', 'super'].includes(parts[0])

  if (isSubdomain) {
    const subdomain = parts[0]
    // Rewrite to /[subdomain]/... without changing the visible URL
    url.pathname = `/${subdomain}${url.pathname}`
    return NextResponse.rewrite(url)
  }

  return NextResponse.next()
}

export const config = {
  matcher: [
    '/((?!api|_next/static|_next/image|favicon.ico|admin|super-admin).*)',
  ],
}
