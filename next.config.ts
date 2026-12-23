import type { NextConfig } from 'next'
import createNextIntlPlugin from 'next-intl/plugin'

const withNextIntl = createNextIntlPlugin('./src/i18n.ts')

const nextConfig: NextConfig = {
  output: 'standalone',
  // El lint es un gate separado (`pnpm lint`), no parte del build — evita el fallo del
  // patch de @rushstack/eslint-patch en el runner interno de `next lint`.
  eslint: { ignoreDuringBuilds: true },
  images: {
    // Whitelist explícita — nunca '**' (usar el optimizador como proxy abierto es un
    // vector de abuso de ancho de banda / SSRF). Único host remoto real: unsplash (demos).
    // Sin esto el navegador vuelve a pedir cada imagen optimizada a los 60 s.
    minimumCacheTTL: 604800,
    remotePatterns: [{ protocol: 'https', hostname: 'images.unsplash.com' }],
  },
  async redirects() {
    // Case study renombrado: /work/readycv -> /work/valhalla-resume (301 permanente,
    // preserva link equity de la URL vieja). Ambos locales (as-needed: en sin prefijo, es con /es).
    return [
      { source: '/work/readycv', destination: '/work/valhalla-resume', permanent: true },
      { source: '/es/work/readycv', destination: '/es/work/valhalla-resume', permanent: true },
    ]
  },
  async headers() {
    return [
      // Los archivos de public/ salen con max-age=0: cada visita revalidaba decenas de fotogramas y fotos. Sin hash en el
      // nombre, así que un día y luego se refresca en segundo plano.
      ...['/demos/:file*(webp|svg|glb|hdr)', '/draco/:file*'].map((source) => ({
        source,
        headers: [{ key: 'Cache-Control', value: 'public, max-age=86400, stale-while-revalidate=604800' }],
      })),
      {
        source: '/:path*',
        headers: [
          {
            key: 'Strict-Transport-Security',
            value: 'max-age=63072000; includeSubDomains; preload',
          },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=()',
          },
        ],
      },
    ]
  },
}

export default withNextIntl(nextConfig)
