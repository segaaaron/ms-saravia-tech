'use client'

import { usePathname } from 'next/navigation'

const COPY = {
  es: {
    title: 'Algo salió mal',
    body: 'Ocurrió un error al cargar esta página. Por lo general se resuelve al recargar.',
    retry: 'Reintentar',
    reload: 'Recargar página',
    links: [
      { href: '/es', label: 'Inicio' },
      { href: '/es/services/saas', label: 'SaaS' },
      { href: '/es/services/mobile-apps', label: 'Apps móviles' },
      { href: '/es/services/ai-agents', label: 'Agentes IA' },
      { href: '/es/services/tech-consulting', label: 'Consultoría' },
      { href: '/es/estimate', label: 'Estimar mi app' },
      { href: '/es/#contact', label: 'Contacto' },
    ],
  },
  en: {
    title: 'Something went wrong',
    body: 'An error occurred while loading this page. Reloading usually fixes it.',
    retry: 'Try again',
    reload: 'Reload page',
    links: [
      { href: '/', label: 'Home' },
      { href: '/services/saas', label: 'SaaS' },
      { href: '/services/mobile-apps', label: 'Mobile apps' },
      { href: '/services/ai-agents', label: 'AI agents' },
      { href: '/services/tech-consulting', label: 'Tech consulting' },
      { href: '/estimate', label: 'Estimate my app' },
      { href: '/#contact', label: 'Contact' },
    ],
  },
} as const

/**
 * Route-level error boundary del árbol [locale]. Ante una excepción de cliente muestra una
 * UI de marca con recuperación (reintentar / recargar) en vez de la pantalla negra de Next.
 * v3 "Plano vivo": tokens porcelain/ink/indigo, sin campo de color propio (spec § 7 "404/error.tsx").
 */
export default function LocaleError({
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  const pathname = usePathname()
  const t = pathname?.startsWith('/es') ? COPY.es : COPY.en

  return (
    <div
      style={{
        minHeight: '70vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 18,
        textAlign: 'center',
        padding: 24,
        background: 'var(--color-porcelain)',
        color: 'var(--color-ink-900)',
      }}
    >
      <h1 style={{ fontSize: 24, fontWeight: 700, margin: 0 }}>{t.title}</h1>
      <p style={{ color: 'var(--color-ink-600)', maxWidth: 440, margin: 0 }}>{t.body}</p>
      <div style={{ display: 'flex', gap: 12, marginTop: 4 }}>
        <button
          onClick={() => reset()}
          style={{
            padding: '10px 20px',
            borderRadius: 10,
            border: '1px solid var(--color-indigo-600)',
            background: 'transparent',
            color: 'var(--color-indigo-700)',
            fontWeight: 600,
            cursor: 'pointer',
          }}
        >
          {t.retry}
        </button>
        <button
          onClick={() => window.location.reload()}
          style={{
            padding: '10px 20px',
            borderRadius: 10,
            border: 'none',
            background: 'var(--color-indigo-600)',
            color: '#FFFFFF',
            fontWeight: 600,
            cursor: 'pointer',
          }}
        >
          {t.reload}
        </button>
      </div>
      {/* Salidas a los 4 servicios + home + estimador + contacto (spec § 7 "404 / error.tsx"):
          sigue funcionando el resto del sitio aunque esta ruta falle. */}
      <ul
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: 16,
          justifyContent: 'center',
          marginTop: 12,
          padding: 0,
          listStyle: 'none',
        }}
      >
        {t.links.map((l) => (
          <li key={l.href}>
            <a href={l.href} style={{ color: 'var(--color-indigo-700)', fontSize: 14, fontWeight: 600 }}>
              {l.label}
            </a>
          </li>
        ))}
      </ul>
    </div>
  )
}
