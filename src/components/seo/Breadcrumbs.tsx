import Link from 'next/link'
import { localizedUrl } from '@/lib/seo'
import JsonLdScript from './JsonLdScript'

export type Crumb = {
  name: string
  /**
   * path SIN locale de la página del crumb. '' = home. `undefined` = página actual
   * (último crumb, sin enlace). Ojo: '' es un path válido (home), NO ausencia de path.
   */
  path?: string
}

/** href visible localizado. undefined → no enlazable. '' → raíz del locale. */
function crumbHref(locale: string, path?: string): string | undefined {
  if (path === undefined) return undefined
  const prefix = locale === 'es' ? '/es' : ''
  return `${prefix}${path}` || '/'
}

// Breadcrumbs visibles + accesibles + JSON-LD BreadcrumbList (posiciones absolutas por locale).
export default function Breadcrumbs({
  items,
  locale,
  ariaLabel = 'Breadcrumb',
}: {
  items: Crumb[]
  locale: string
  ariaLabel?: string
}) {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((c, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: c.name,
      // Todo crump con path definido (incluida la home '') lleva su URL absoluta.
      ...(c.path !== undefined ? { item: localizedUrl(locale, c.path) } : {}),
    })),
  }

  return (
    <nav aria-label={ariaLabel} className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 pt-24">
      <JsonLdScript data={jsonLd} />
      <ol className="flex items-center gap-2 text-[13px]" style={{ color: 'var(--color-ink-600)' }}>
        {items.map((c, i) => {
          const last = i === items.length - 1
          const href = crumbHref(locale, c.path)
          return (
            <li key={c.name} className={`flex items-center gap-2 ${last ? 'min-w-0' : 'shrink-0'}`}>
              {href && !last ? (
                <Link
                  href={href}
                  className="relative inline-flex min-h-[44px] min-w-[44px] items-center rounded-sm before:absolute before:inset-y-0 before:-inset-x-1.5 before:content-[''] transition-colors hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--blue,#2548E8)]"
                  style={{ color: 'var(--color-ink-600)' }}
                >
                  {c.name}
                </Link>
              ) : (
                <span className="block min-w-0 truncate leading-[44px]" aria-current={last ? 'page' : undefined} style={last ? { color: 'var(--color-ink-900)' } : undefined}>
                  {c.name}
                </span>
              )}
              {!last && <span aria-hidden style={{ color: 'var(--color-ink-400)' }}>/</span>}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
