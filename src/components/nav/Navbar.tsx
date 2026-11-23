'use client'
import { useState, useEffect, useRef } from 'react'
import { m, useScroll, useTransform } from 'framer-motion'
import { useTranslations, useLocale } from 'next-intl'
import Link from 'next/link'
import MagneticButton from '@/components/ui/MagneticButton'
import LocaleToggle from './LocaleToggle'
import { cn } from '@/lib/utils'
import { track, umamiAttrs } from '@/lib/analytics'
import { Menu, X } from 'lucide-react'

const SCROLL_KEYS = ['PageDown', 'PageUp', 'ArrowDown', 'ArrowUp', 'Home', 'End', ' ']
// Duración del slide del drawer. Vive en JS solo para saber cuándo devolverle el rAF al canvas;
// la animación en sí la corre CSS (ver el `transition` del <nav>).
const DRAWER_MS = 200
const DRAWER_EASE = 'cubic-bezier(0.22, 1, 0.36, 1)'
const TOGGLE_SELECTOR = '[data-menu-toggle]'
// Mismo 1024px que el prefijo `lg:` de Tailwind, que es lo que oculta drawer y hamburguesa.
const DESKTOP_QUERY = '(min-width: 1024px)'
// Elementos que pueden recibir foco dentro del drawer. `:not([disabled])` y `tabindex="-1"`
// fuera, porque un trap que devuelve el foco a un control inerte deja al usuario atascado.
const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
// `offsetParent !== null` NO sirve aquí: el spec obliga a devolver null en cualquier elemento
// `position: fixed`, y tanto la hamburguesa como el drawer lo son. Con ese test el botón se
// consideraba oculto SIEMPRE (fuera del ciclo de Tab, y el foco no volvía a él al cerrar).
const isVisible = (el: HTMLElement) => el.getClientRects().length > 0

// Auditoría premium 2026-11-23 (P4 § 16, docs/diseno/auditoria-premium-2026-11-23.md): 8
// enlaces + selector de idioma + CTA es casi el doble que las referencias (Stripe 5, Vercel 4).
// "about" y "contact" salen del nav (quedan alcanzables desde el CTA "Let's Talk", que ya va a
// #contact, y desde el pie); quedan 6, las de más intención de compra o de contenido propio.
const NAV_LINKS = [
  { key: 'services', href: '#services' },
  { key: 'work', href: '#work' },
  { key: 'nearshore', href: '/nearshore' },
  { key: 'blog', href: '/blog' },
  { key: 'estimate', href: '/estimate' },
  { key: 'demos', href: '/demos' },
] as const

export default function Navbar() {
  const t = useTranslations('nav')
  const locale = useLocale()
  const prefix = locale === 'es' ? '/es' : ''
  // Rutas in-locale (ej. /blog, /demos) → prefijo de locale. Anclas (#services) → SIEMPRE a la
  // home + hash (`/#services`), para que funcionen desde cualquier subpágina (/blog, /services…),
  // no solo desde el inicio. /demos ya vive en el MISMO root layout que el sitio (grupo (demos)
  // bajo [locale]), así que es un link in-locale normal con <Link> soft-nav — se acabó el cruce
  // a otro <html> que antes obligaba a <a> hard-nav.
  const hrefFor = (link: { href: string }) => {
    if (link.href.startsWith('#')) return `${prefix}/${link.href}`
    return `${prefix}${link.href}`
  }
  // CTA "Let's Talk" → sección de contacto de la home, desde cualquier página.
  const ctaHref = `${prefix}/#contact`
  const [scrolled, setScrolled] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)

  const drawerRef = useRef<HTMLElement | null>(null)
  const toggleRef = useRef<HTMLButtonElement | null>(null)
  const openRef = useRef(false)

  const { scrollY } = useScroll()
  const borderOpacity = useTransform(scrollY, [0, 60], [0, 1])

  useEffect(() => {
    const unsub = scrollY.on('change', (v) => setScrolled(v > 20))
    return () => unsub()
  }, [scrollY])

  // El scroll de fondo YA NO se bloquea tocando `document.body.style.overflow`. Ese era el
  // origen real del tirón al cerrar: alternar `overflow` en el body invalida el layout del
  // documento entero (hero, blurs, canvas), y ese reflow caía justo en el primer frame de la
  // animación de salida — el panel se quedaba clavado unos 100ms y recién ahí se iba.
  // Ahora el bloqueo es puramente CSS y local al overlay: el backdrop cubre todo el viewport
  // con `touch-action: none` (no hay pan posible sobre él) y el drawer usa `overscroll-contain`
  // (su scroll no encadena al body). Cero mutación de estilos globales → cero reflow al abrir
  // y al cerrar. Además desaparece el riesgo de que el scroll al ancla (#contact) se pierda
  // porque el body seguía bloqueado en el momento de la navegación.

  // El canvas de partículas repinta a pantalla completa en cada frame. Mientras el drawer
  // anima compite por el mismo hilo y por el compositor, que es de donde salía buena parte
  // del tirón en móviles de gama media. Se pausa al abrir; se reanuda cuando TERMINA el slide
  // de salida, NO al bajar el estado: reanudarlo al instante devolvía el rAF a pantalla
  // completa encima de los 200ms de la animación de cierre.
  useEffect(() => {
    openRef.current = mobileOpen
    if (mobileOpen) {
      window.dispatchEvent(new CustomEvent('mss:menu', { detail: true }))
      return
    }
    // Al cerrar NO se reanuda al instante: devolverle el rAF a pantalla completa encima de los
    // 200ms del slide de salida es exactamente lo que hacía que el panel se viera trabado.
    // Antes esto colgaba de `onExitComplete` de AnimatePresence; ahora que la animación es CSS,
    // un timer del mismo largo hace lo mismo sin atar el desmontaje a framer.
    const id = window.setTimeout(
      () => window.dispatchEvent(new CustomEvent('mss:menu', { detail: false })),
      DRAWER_MS
    )
    return () => window.clearTimeout(id)
  }, [mobileOpen])

  // Si el Navbar se desmonta con el menú abierto, el canvas se quedaría pausado para siempre.
  // Solo si estaba abierto: emitirlo siempre es inocuo pero manda un evento por cada desmontaje.
  useEffect(() => () => {
    if (openRef.current) window.dispatchEvent(new CustomEvent('mss:menu', { detail: false }))
  }, [])

  // Escape cierra el drawer: es lo que se espera de cualquier overlay modal, y en tablet con
  // teclado era la única salida que no funcionaba (tap en X, backdrop, link y CTA ya cerraban).
  // Las teclas de scroll (PageDown, flechas, Space, Home/End) se anulan mientras el drawer está
  // abierto salvo que el foco esté dentro del panel: `touch-action` es SOLO táctil, no cubre ni
  // rueda ni teclado, así que sin esto el fondo scrolleaba detrás del overlay con PageDown.
  useEffect(() => {
    if (!mobileOpen) return
    const drawer = () => drawerRef.current
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { setMobileOpen(false); return }
      // Focus trap. El drawer es `aria-modal`, o sea que declara inerte todo lo de detrás: si
      // el Tab siguiera saliendo al documento, un usuario de teclado o lector de pantalla se
      // quedaría navegando a ciegas por links que visualmente están tapados por el panel.
      // El ciclo incluye el botón hamburguesa/X, que es hermano del drawer pero se pinta
      // dentro de su cabecera: para el usuario forma parte del mismo overlay.
      if (e.key === 'Tab') {
        const panel = drawer()
        if (!panel) return
        const items = [toggleRef.current, ...panel.querySelectorAll<HTMLElement>(FOCUSABLE)]
          .filter((el): el is HTMLElement => !!el && isVisible(el))
        if (!items.length) return
        const first = items[0]
        const last = items[items.length - 1]
        const active = document.activeElement as HTMLElement | null
        // Foco fuera del ciclo (p.ej. sigue en el <body> tras abrir) → entrar por el extremo
        // que corresponda en vez de dejar que el navegador salte al documento.
        if (!active || !items.includes(active)) {
          e.preventDefault()
          ;(e.shiftKey ? last : first).focus()
          return
        }
        if (e.shiftKey && active === first) { e.preventDefault(); last.focus() }
        else if (!e.shiftKey && active === last) { e.preventDefault(); first.focus() }
        return
      }
      if (!SCROLL_KEYS.includes(e.key)) return
      // El botón hamburguesa es HERMANO del drawer, no descendiente: sin esta excepción Space
      // sobre él quedaba anulado y el control no respondía (WCAG 2.1.1).
      if (e.target instanceof Element && e.target.closest(TOGGLE_SELECTOR)) return
      const target = e.target as Node | null
      if (target && drawer()?.contains(target)) return
      e.preventDefault()
    }
    // Rueda/trackpad: preventDefault necesita un listener NO pasivo, y React registra `onWheel`
    // como pasivo. De ahí el addEventListener nativo con { passive: false }.
    const onWheel = (e: WheelEvent) => {
      const target = e.target as Node | null
      if (target && drawer()?.contains(target)) return
      e.preventDefault()
    }
    document.addEventListener('keydown', onKey)
    document.addEventListener('wheel', onWheel, { passive: false })
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('wheel', onWheel)
    }
  }, [mobileOpen])

  // Al abrir, el foco entra al panel (que es `tabIndex={-1}`, no un tab stop): así el lector de
  // pantalla anuncia el diálogo y su etiqueta, y el primer Tab cae dentro del ciclo. Al cerrar,
  // el foco vuelve a la hamburguesa, que es el control que lo abrió.
  // La restauración se hace SOLO si el foco seguía dentro del overlay: si el usuario cerró
  // tocando un link, el foco ya se lo llevó la navegación y robárselo sería peor.
  const wasOpen = useRef(false)
  useEffect(() => {
    if (mobileOpen) {
      wasOpen.current = true
      drawerRef.current?.focus({ preventScroll: true })
      return
    }
    // Sin esta guarda, el efecto correría también en el montaje inicial y la carga de CUALQUIER
    // página robaría el foco hacia la hamburguesa.
    if (!wasOpen.current) return
    wasOpen.current = false
    const active = document.activeElement
    const inOverlay =
      !active ||
      active === document.body ||
      drawerRef.current?.contains(active) ||
      toggleRef.current?.contains(active)
    const toggle = toggleRef.current
    if (inOverlay && toggle && isVisible(toggle)) toggle.focus({ preventScroll: true })
  }, [mobileOpen])

  // Cruzar a desktop con el drawer abierto lo dejaba en un limbo: drawer, backdrop y hamburguesa
  // se ocultan por CSS (`lg:hidden`) pero `mobileOpen` seguía en true, así que los bloqueos de
  // rueda/teclado y el `touch-action:none` del header seguían activos sin ningún control visible
  // para cerrarlos. Pasa de verdad al rotar un iPad o redimensionar la ventana.
  useEffect(() => {
    const mq = window.matchMedia(DESKTOP_QUERY)
    const sync = () => { if (mq.matches) setMobileOpen(false) }
    sync()
    mq.addEventListener('change', sync)
    return () => mq.removeEventListener('change', sync)
  }, [])

  const closeMobile = () => setMobileOpen(false)

  return (
    <>
      <m.header
        // canvas sólido SIEMPRE (direccion-visual.md § 4.5.6: "El nav es canvas sólido; al
        // hacer scroll gana shadow-1 y la línea inferior"), no transparente-sobre-hero: con
        // texto oscuro sobre un hero claro, un nav transparente se volvía ilegible.
        className="fixed top-0 left-0 right-0 z-50 transition-shadow duration-300"
        style={{
          backgroundColor: 'var(--color-porcelain)',
          boxShadow: scrolled ? '0 1px 2px rgb(27 25 64 / 0.06)' : 'none',
          touchAction: mobileOpen ? 'none' : undefined,
        }}
      >
        {/* Border bottom that appears on scroll */}
        <m.div
          className="absolute bottom-0 left-0 right-0 h-px"
          style={{ opacity: borderOpacity, background: 'var(--color-line)' }}
        />

        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2.5" aria-label="MS Tech Stack">
            <span className="font-display font-extrabold text-[15px] sm:text-[17px] tracking-tight" style={{ color: 'var(--color-ink-900)' }}>
              MS<span className="hidden sm:inline font-normal" style={{ color: 'var(--color-ink-600)' }}> Tech Stack</span>
            </span>
            <span className="w-2 h-2 rounded-full" style={{ background: 'var(--color-lime-400)' }} aria-hidden />
          </Link>

          {/* Desktop nav */}
          <nav className="hidden lg:flex items-center gap-8" aria-label={t('aria')}>
            {NAV_LINKS.map((link) => {
              const className = 'text-sm transition-colors duration-200 font-medium relative group'
              const inner = (
                <>
                  <span style={{ color: 'var(--color-ink-600)' }} className="group-hover:text-[var(--color-ink-900)] transition-colors duration-200">
                    {t(link.key)}
                  </span>
                  <span
                    className="absolute -bottom-0.5 left-0 w-0 h-px group-hover:w-full transition-[width] duration-300"
                    style={{ background: 'var(--color-indigo-700)' }}
                  />
                </>
              )
              // Todo con <Link> soft-nav: anclas, rutas in-locale y /demos comparten ahora el
              // mismo root layout, así que no hay cruce de <html> que forzar con <a>.
              return (
                <Link key={link.key} href={hrefFor(link)} className={className} {...umamiAttrs('nav-click', { item: link.key, placement: 'header' })}>
                  {inner}
                </Link>
              )
            })}
          </nav>

          {/* Right side: locale toggle + CTA.
              Outline, no relleno (direccion-visual.md § 10.5: UN solo CTA índigo relleno por
              vista; el relleno vive en el Hero). Sin esto, nav + hero mostraban DOS botones
              índigo sólidos a la vez sobre el pliegue en 1440×900. */}
          <div className="hidden lg:flex items-center gap-4">
            <LocaleToggle />
            <Link
              href={ctaHref}
              className="text-xs font-semibold px-5 py-2.5 rounded-[var(--radius-md)] border-2 transition-colors duration-200 hover:bg-[var(--color-indigo-700)] hover:text-white"
              style={{ borderColor: 'var(--color-indigo-700)', color: 'var(--color-indigo-700)' }}
              {...umamiAttrs('cta-click', { placement: 'nav', target: 'contact' })}
            >
              {t('cta')}
            </Link>
          </div>

          {/* Mobile: hueco reservado para el botón hamburguesa, que vive fuera del header
              (ver abajo) para poder pintarse encima del drawer. */}
          <div className="lg:hidden w-11 h-11" aria-hidden />
        </div>
      </m.header>

      {/* Botón hamburguesa/X. FUERA del <header> a propósito: el header es `fixed z-50`, o sea
          un stacking context, y cualquier z-index de sus hijos queda encapsulado dentro. El
          drawer (z-50, posterior en el DOM) ganaba el empate y tapaba la X → tocar la X no
          cerraba nada. Como hermano posterior con z-[70], la X siempre recibe el tap. */}
      <button
        ref={toggleRef}
        onClick={() => setMobileOpen((v) => { if (!v) track('menu-open'); return !v })}
        className="lg:hidden fixed top-0 right-6 z-[70] w-11 h-11 flex items-center justify-center transition-colors active:scale-90"
        // touch-action por style, no por clase: con el drawer abierto tiene que ser `none`
        // (el botón es z-[70], está por encima del backdrop, y `manipulation` = `pan-x pan-y`
        // autorizaba explícitamente el scroll del fondo justo donde queda el dedo tras abrir).
        style={{
          marginTop: '10px',
          WebkitTapHighlightColor: 'transparent',
          touchAction: mobileOpen ? 'none' : 'manipulation',
          color: 'var(--color-ink-900)',
        }}
        // La etiqueta era "Toggle menu" fija en inglés incluso en /es, y no decía qué iba a pasar
        // al pulsar. Ahora está traducida y refleja la acción según el estado.
        aria-label={mobileOpen ? t('closeMenu') : t('openMenu')}
        aria-expanded={mobileOpen}
        aria-controls="mobile-drawer"
        data-menu-toggle
      >
        {/* Los dos iconos viven SIEMPRE montados, superpuestos, y solo cruzan opacidad/rotación.
            CSS puro, no framer: el cruce arranca en el mismo frame del tap y lo corre el
            compositor. Con `motion.span` la animación no empezaba hasta el rAF posterior al
            commit de React y se pintaba desde el main thread, que al cerrar es justo el hilo
            saturado repintando todo lo que el backdrop tapaba. */}
        <span className="relative block w-[22px] h-[22px]">
          <span
            className="absolute inset-0 transition-[opacity,transform] duration-150 ease-out"
            style={{ opacity: mobileOpen ? 0 : 1, transform: `rotate(${mobileOpen ? 90 : 0}deg)` }}
          >
            <Menu size={22} />
          </span>
          <span
            className="absolute inset-0 transition-[opacity,transform] duration-150 ease-out"
            style={{ opacity: mobileOpen ? 1 : 0, transform: `rotate(${mobileOpen ? 0 : -90}deg)` }}
          >
            <X size={22} />
          </span>
        </span>
      </button>

      {/* Mobile drawer overlay.
          Ya NO hay AnimatePresence: drawer y backdrop están SIEMPRE montados y solo cambian de
          clase. Ese era el fondo del delay al cerrar — AnimatePresence retiene el subárbol,
          arranca el `exit` en el rAF posterior al commit y coordina backdrop + drawer + los 7
          motion.div de los links antes de desmontar, todo desde el main thread. Al abrir no se
          notaba (nada que re-rasterizar detrás); al cerrar el mismo hilo estaba repintando hero,
          blurs y el backdrop-filter del header que el overlay tapaba, y el panel se quedaba
          clavado. Con transición CSS de `transform`, el cierre lo corre el compositor: sale en el
          primer frame del tap aunque el main thread esté ocupado. */}
      {/* Backdrop. `touch-action: none` es lo que bloquea el scroll de fondo (antes lo hacía
          `overflow:hidden` en el body, con el reflow de documento completo que eso implica). */}
      <div
        onClick={closeMobile}
        aria-hidden
        className={cn(
          'fixed inset-0 z-40 bg-black/70 lg:hidden transition-opacity duration-150 ease-linear',
          mobileOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
        )}
        style={{
          touchAction: mobileOpen ? 'none' : undefined,
          // Sin esto el backdrop invisible seguiría siendo un layer a pantalla completa que el
          // compositor considera en cada frame. `visibility` se retrasa hasta que termina el
          // fade para no cortarlo de golpe.
          visibility: mobileOpen ? 'visible' : 'hidden',
          transitionProperty: 'opacity, visibility',
          transitionDuration: '150ms, 0s',
          transitionDelay: mobileOpen ? '0s, 0s' : '0s, 150ms',
        }}
      />

      {/* Drawer */}
      <nav
        // `inert` cuando está cerrado: el panel sigue en el DOM, así que sin esto sus links
        // quedarían tabulables y visibles para el lector de pantalla detrás del contenido.
        // `inert` los saca del árbol de accesibilidad, del ciclo de Tab y del hit-testing.
        inert={!mobileOpen}
        // overscroll-contain: si el contenido no entra en pantallas bajas, el drawer scrollea
        // solo — sin encadenar al documento de detrás, que es lo que antes obligaba a
        // bloquear el body.
        style={{
          transform: mobileOpen ? 'translate3d(0,0,0)' : 'translate3d(100%,0,0)',
          // Misma curva y duración en ambos sentidos (easeOutQuint): sale disparado en el
          // primer frame y frena al final. `visibility` se retrasa hasta el final del slide
          // al cerrar para que el panel no desaparezca de golpe a mitad de camino.
          transition: `transform ${DRAWER_MS}ms ${DRAWER_EASE}, visibility 0s linear ${mobileOpen ? 0 : DRAWER_MS}ms`,
          visibility: mobileOpen ? 'visible' : 'hidden',
          // `will-change` SOLO mientras el overlay está en uso. Dejarlo fijo mantiene un
          // layer promovido a 300px de ancho y altura completa durante toda la sesión.
          willChange: mobileOpen ? 'transform' : undefined,
          overscrollBehavior: 'contain',
          scrollbarWidth: 'none',
          background: 'var(--color-porcelain)',
          borderColor: 'var(--color-line)',
        }}
        data-mobile-drawer
        className="fixed top-0 right-0 bottom-0 z-50 w-[300px] max-w-[85vw] border-l flex flex-col overflow-y-auto outline-none [&::-webkit-scrollbar]:w-0 lg:hidden"
        // Semántica de diálogo modal: `aria-modal` declara inerte todo lo de detrás para
        // el lector de pantalla (que es lo que el backdrop ya hace visualmente), y el
        // trap de Tab del efecto de arriba hace cumplir lo mismo con el teclado.
        // `tabIndex={-1}` para poder enfocar el panel al abrir sin añadir un tab stop.
        id="mobile-drawer"
        ref={drawerRef}
        role="dialog"
        aria-modal="true"
        aria-label={t('menu')}
        tabIndex={-1}
      >
        {/* Drawer header */}
        <div className="flex items-center justify-between px-6 h-16 border-b" style={{ borderColor: 'var(--color-line)' }}>
          <span className="font-display font-extrabold text-xl" style={{ color: 'var(--color-ink-900)' }}>
            MS Tech Stack
          </span>
        </div>

        {/* Drawer links */}
        <div className="flex flex-col flex-1 px-6 py-8 gap-1">
          {NAV_LINKS.map((link, i) => (
            // Escalonado por CSS. El delay se aplica SOLO al abrir: al cerrar los 7 links
            // se apagan a la vez, junto con el panel. Antes eran `motion.div`, o sea 7
            // animaciones más que AnimatePresence tenía que orquestar antes de desmontar.
            <div
              key={link.key}
              onClick={closeMobile}
              className="flex items-center py-4 text-lg font-medium border-b transition-colors duration-200 group"
              style={{
                color: 'var(--color-ink-600)',
                borderColor: 'var(--color-line)',
                opacity: mobileOpen ? 1 : 0,
                transform: mobileOpen ? 'translateX(0)' : 'translateX(16px)',
                transitionProperty: 'opacity, transform, color',
                transitionDuration: '160ms',
                transitionTimingFunction: 'ease-out',
                transitionDelay: mobileOpen ? `${i * 15}ms` : '0ms',
              }}
            >
              <Link href={hrefFor(link)} onClick={closeMobile} className="flex items-center flex-1 group-hover:text-[var(--color-ink-900)]" {...umamiAttrs('nav-click', { item: link.key, placement: 'drawer' })}>
                <span className="flex-1">{t(link.key)}</span>
                <span className="w-1.5 h-1.5 rounded-full transition-colors duration-200" style={{ background: 'var(--color-lime-400)', opacity: 0 }} />
              </Link>
            </div>
          ))}
        </div>

        {/* Drawer footer */}
        <div className="px-6 pb-10 flex flex-col gap-4">
          <LocaleToggle onSwitch={closeMobile} />
          <MagneticButton
            variant="primary"
            href={ctaHref}
            onClick={closeMobile}
            className="w-full justify-center"
            dataUmami={umamiAttrs('cta-click', { placement: 'drawer', target: 'contact' })}
          >
            {t('cta')}
          </MagneticButton>
        </div>
      </nav>
    </>
  )
}
