import type { ReactNode } from 'react'
import { getPathname } from '@/i18n/navigation'
import TrackLink from '@/components/nav/TrackLink'
import { umamiAttrs, type MssEvent, type UmamiEventData } from '@/lib/analytics'

// Ruta interna con el prefijo de locale correcto (en sin prefijo, es con /es). Siempre
// relativa: nada de dominios absolutos.
export const pathFor = (locale: string, href: string) => getPathname({ href, locale })

const cx = (...c: (string | false | undefined)[]) => c.filter(Boolean).join(' ')

type Tone = 'light' | 'dark' | 'blue'

// Sección de la portada. Las oscuras y la azul marcan `data-header-dark` (el header se tiñe
// al pasar por ellas).
export function Section({ id, tone = 'light', labelledBy, className, spine = true, children }: {
  id?: string; tone?: Tone; labelledBy: string; className?: string; spine?: boolean; children: ReactNode
}) {
  return (
    <section
      id={id}
      aria-labelledby={labelledBy}
      data-header-dark={tone === 'light' ? undefined : ''}
      className={cx('ti sec', tone === 'dark' && 'on-dark', tone === 'blue' && 'band-blue', className)}
    >
      {spine && <Spine theme={tone} />}
      {children}
    </section>
  )
}

// Tramo de la espina de la traza (F3b): lo pinta `fx/trace.ts`; sin JS o bajo 1101 px no se ve.
export function Spine({ theme, origin }: { theme: 'light' | 'dark' | 'blue'; origin?: boolean }) {
  return <i className={`tr-seg${origin ? ' is-origin' : ''}`} data-theme={theme} aria-hidden="true"><b /></i>
}

export function SectionHead({ id, eyebrow, title, children }: {
  id: string; eyebrow?: string; title: string; children?: ReactNode
}) {
  return (
    <div className="sec-head reveal">
      {eyebrow && <p className="eyebrow"><span className="via" aria-hidden="true" />{eyebrow}</p>}
      <h2 id={id}>{title}</h2>
      {children}
    </div>
  )
}

export function GlassCard({ light, tilt, className, children }: {
  light?: boolean; tilt?: boolean; className?: string; children: ReactNode
}) {
  return (
    <article className={cx('card', light && 'card-light', className)} data-tilt={tilt ? '' : undefined}>
      <span className="spec" aria-hidden="true" />
      {children}
    </article>
  )
}

// Enlace interno: soft-nav + evento Umami por onClick (TrackLink; umamiAttrs recargaría).
// `sr` completa el nombre accesible sin repetir «Ver más» cuatro veces (WCAG 2.4.4 / 2.5.3).
export function ArrowLink({ href, event, data, sr, className = 'link', children }: {
  href: string; event: MssEvent; data?: UmamiEventData; sr?: string; className?: string; children: ReactNode
}) {
  return (
    <TrackLink className={className} href={href} event={event} data={data}>
      {children}
      {sr && <span className="sr-only">{sr}</span>}
      <span aria-hidden="true">→</span>
    </TrackLink>
  )
}

// Enlace externo: pestaña nueva con noopener noreferrer y aviso para lectores de pantalla.
export function ExternalLink({ href, event, data, sr, children }: {
  href: string; event: MssEvent; data?: Record<string, string>; sr: string; children: ReactNode
}) {
  return (
    <a className="link" href={href} target="_blank" rel="noopener noreferrer" {...umamiAttrs(event, data)}>
      {children}
      <span className="sr-only">{sr}</span>
      <span aria-hidden="true">↗</span>
    </a>
  )
}
