import Link from 'next/link'
import TrackLink from '@/components/nav/TrackLink'
import { eventFromAttrs } from '@/lib/analytics'

// CTA primario del sitio marketing: ultramarino sólido (token indigo-600) + texto blanco (6.29:1 sobre
// blanco). Consistente en TODAS las páginas del sitio (no aplica a los demos).
//
// Auditoría premium 2026-11-23 (docs/diseno/auditoria-premium-2026-11-23.md § 3/§ 5 P0-P4):
// 1. Flecha retirada: v3 § 3.1 prohíbe la flecha `→` en botones (tell de IA, `fd`). El botón
//    no promete "ir a otro lado", es la acción principal — no necesita icono direccional.
// 2. `rounded-full` (píldora) → `rounded-[var(--radius-md)]` (10px): v3 § 3 fija r-md 10 para
//    botones; la píldora era la única pieza del sitio que no seguía esa regla.
// 3. Hex sueltos `#4F46E5`/`#6366F1` → tokens `var(--color-indigo-600)`/`var(--color-indigo-700)`:
//    "todo valor visual sale de un token" (equipo:reglas-diseno, regla transversal).
// 4. `transition-all` → propiedades explícitas (`background-color, box-shadow, transform`):
//    nunca animar todo lo que cambia (equipo:reglas-diseno). Curva y duración de los tokens
//    de movimiento nuevos (`--ease-out`, `--dur-base`).
// 5. Estado de presión (`active:scale-95`) en los 3 tamaños: "todo botón con estado de presión"
//    (auditoría P4 § 15). `reduce-motion` neutraliza duraciones vía la regla global de
//    globals.css, así que no hace falta repetirla aquí.
export default function CtaButton({
  href,
  children,
  className = '',
  size = 'md',
  external = false,
  dataUmami,
}: {
  href: string
  children: React.ReactNode
  className?: string
  size?: 'md' | 'lg'
  external?: boolean
  // Atributos data-umami-event* (usar umamiAttrs()). Umami los envía en su propio listener de
  // click → fiable incluso cuando el CTA navega (/estimate, /demos, etc).
  dataUmami?: Record<string, string>
}) {
  const pad = size === 'lg' ? 'px-8 py-4 text-base' : 'px-7 py-3.5 text-sm'
  const inner = <>{children}</>
  const cls = `group inline-flex items-center justify-center gap-2.5 rounded-[var(--radius-md)] font-semibold transition-[background-color,box-shadow,transform] duration-[var(--dur-base)] ease-[var(--ease-out)] hover:brightness-110 active:scale-[0.97] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-indigo-700)] ${pad} ${className}`
  const style = {
    background: 'var(--color-indigo-600)',
    color: '#FFFFFF',
    boxShadow: '0 8px 24px -8px rgba(37,72,232,0.5)',
  }

  if (external) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={cls} style={style} {...dataUmami}>
        {inner}
      </a>
    )
  }
  // Interno: soft-nav + evento por onClick (con data-umami-event* el tracker recargaría la página).
  const ev = eventFromAttrs(dataUmami)
  if (ev) {
    return (
      <TrackLink href={href} className={cls} style={style} event={ev.event} data={ev.data}>
        {inner}
      </TrackLink>
    )
  }
  return (
    <Link href={href} className={cls} style={style}>
      {inner}
    </Link>
  )
}
