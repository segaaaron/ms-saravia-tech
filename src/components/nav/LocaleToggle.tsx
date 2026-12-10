'use client'
import { useLocale, useTranslations } from 'next-intl'
import { usePathname, getPathname } from '@/i18n/navigation'
import { track } from '@/lib/analytics'
import { setLocalePref } from '@/lib/locale-pref'

// Enlace real al otro idioma (funciona sin JS). Con JS: cookie NEXT_LOCALE (con
// `localeDetection: false` next-intl la ignora; la respeta nuestro src/middleware.ts, que manda
// `/` → `/es` si vale 'es'; sin cookie, `/` siempre es inglés, sin detección por Accept-Language),
// evento y navegación DURA arrastrando búsqueda y hash (/#services). Dura y no soft-nav: el
// Router Cache puede tener "/" resuelto a /es y un soft-nav volvería a español.
// Texto visible «EN»/«ES» + sr-only: el nombre accesible empieza por el texto visible (WCAG 2.5.3).
export default function LocaleToggle() {
  const t = useTranslations('nav')
  const currentLocale = useLocale()
  const pathname = usePathname() // sin prefijo de locale
  const other = currentLocale === 'en' ? 'es' : 'en'
  const href = getPathname({ href: pathname, locale: other })

  return (
    <a
      className="lang"
      href={href}
      hrefLang={other}
      lang={other}
      onClick={(e) => {
        if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
        e.preventDefault()
        setLocalePref(other)
        track('lang-switch', { from: currentLocale, to: other })
        window.location.assign(href + window.location.search + window.location.hash)
      }}
    >
      <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
        <circle cx="12" cy="12" r="9" />
        <path d="M3 12h18M12 3c2.5 2.7 3.8 5.7 3.8 9s-1.3 6.3-3.8 9c-2.5-2.7-3.8-5.7-3.8-9S9.5 5.7 12 3z" />
      </svg>
      {other.toUpperCase()}
      <span className="sr-only" lang={other}>{t('switchLocaleSr')}</span>
    </a>
  )
}
