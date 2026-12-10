import { NextRequest, NextResponse } from 'next/server'
import createMiddleware from 'next-intl/middleware'
import { routing } from '@/i18n/routing'

const intlMiddleware = createMiddleware(routing)

// Canonical host: apex (no-www) -> www, 308 permanent. Keeps path + query.
const CANONICAL_HOST = 'www.ms-tech-stack.cloud'

// Params de tracking de redes que ensucian la URL (Facebook/Instagram los agregan al clickear).
// No los usa el sitio → se limpian con un redirect a la URL sin ellos. NO tocar utm_* ni gclid
// (esos sí sirven para atribución de analytics/ads).
const TRACKING_PARAMS = ['fbclid', 'igshid', 'mibextid']

export default function middleware(request: NextRequest) {
  const host = (
    request.headers.get('x-forwarded-host') ??
    request.headers.get('host') ??
    ''
  ).toLowerCase()
  // Canónico: apex (sin www) -> www, 308 permanente. Preserva path + query.
  if (host === 'ms-tech-stack.cloud') {
    const url = request.nextUrl.clone()
    url.host = CANONICAL_HOST
    url.protocol = 'https:'
    url.port = ''
    return NextResponse.redirect(url, 308)
  }

  // Limpia params de tracking social (fbclid…) → 307 a la URL limpia (temporal: cada id es único,
  // no conviene cachear el redirect en WebViews). Preserva el resto de la query.
  const hasTracking = TRACKING_PARAMS.some((p) => request.nextUrl.searchParams.has(p))
  if (hasTracking) {
    const url = request.nextUrl.clone()
    for (const p of TRACKING_PARAMS) url.searchParams.delete(p)
    return NextResponse.redirect(url, 307)
  }

  // `localeDetection: false` hace que next-intl ignore la cookie NEXT_LOCALE. La respetamos aquí:
  // quien eligió español (toggle o sugerencia) vuelve a /es. Sin cookie (Googlebot) `/` sigue 200.
  const { pathname, search } = request.nextUrl
  if (
    (request.method === 'GET' || request.method === 'HEAD') &&
    request.cookies.get('NEXT_LOCALE')?.value === 'es' &&
    !/^\/(es|en)(\/|$)/.test(pathname)
  ) {
    const url = request.nextUrl.clone()
    url.pathname = pathname === '/' ? '/es' : `/es${pathname}`
    url.search = search
    const res = NextResponse.redirect(url, 307)
    res.headers.set('Cache-Control', 'private, no-store')
    res.headers.set('Vary', 'Cookie')
    return res
  }

  return intlMiddleware(request)
}

export const config = {
  matcher: [
    '/',
    '/(en|es)/:path*',
    '/((?!api|_next|_vercel|opengraph-image|apple-icon|icon|manifest.webmanifest|robots.txt|sitemap.xml|.*\\..*).*)',
  ],
}
