'use client'
import { useEffect, useState } from 'react'
import { usePathname, getPathname } from '@/i18n/navigation'
import { track } from '@/lib/analytics'
import { setLocalePref } from '@/lib/locale-pref'
import { INTRO_END, introActive } from '@/components/home/fx/intro'

// Sugerencia no intrusiva (solo se monta en inglés): si el navegador prefiere español y no hay
// elección guardada, ofrece cambiar. No redirige ni roba foco. Texto fijo en español a propósito.
// Fijo ABAJO. Aparece al acabar la intro y solo mientras el H1 está en pantalla (al bajar se oculta sin
// guardar nada). Oculto = visibility:hidden + inert (ver chrome.css).
export default function LocaleSuggest() {
  const pathname = usePathname() // sin prefijo de locale
  const [show, setShow] = useState(false)
  const [introDone, setIntroDone] = useState(false)
  const [h1In, setH1In] = useState(false)
  const [nearTop, setNearTop] = useState(true)

  useEffect(() => {
    const lang = navigator.languages?.[0] ?? navigator.language ?? ''
    setShow(!/(?:^|;\s*)NEXT_LOCALE=/.test(document.cookie) && lang.toLowerCase().startsWith('es'))
  }, [])

  useEffect(() => {
    if (!show) return
    if (!introActive()) { setIntroDone(true); return }
    const on = () => setIntroDone(true)
    document.addEventListener(INTRO_END, on, { once: true })
    return () => document.removeEventListener(INTRO_END, on)
  }, [show])

  useEffect(() => {
    if (!show) return
    const h1 = document.querySelector('main h1')
    if (!h1 || !('IntersectionObserver' in window)) { setH1In(true); return }
    const io = new IntersectionObserver(([e]) => setH1In(e.isIntersecting))
    io.observe(h1)
    // Con la escena fija (scrub-on) el H1 sigue "visible" miles de px: un centinela a 60vh del inicio del documento
    // sale por arriba al pasar scrollY > 0.6·innerHeight. Sin listener de scroll ni trabajo por fotograma.
    const mark = document.createElement('div')
    mark.setAttribute('aria-hidden', 'true')
    mark.style.cssText = 'position:absolute;top:60vh;left:0;width:1px;height:1px;pointer-events:none;visibility:hidden'
    document.body.appendChild(mark)
    const io2 = new IntersectionObserver(([e]) => setNearTop(e.isIntersecting))
    io2.observe(mark)
    return () => { io.disconnect(); io2.disconnect(); mark.remove() }
  }, [show, pathname])

  if (!show) return null
  const open = introDone && h1In && nearTop

  return (
    <div className={`loc-suggest${pathname.startsWith('/estimate') ? ' loc-suggest--est' : ''}`} data-open={open ? '' : undefined} inert={!open} role="region" aria-label="Sugerencia de idioma" lang="es">
      <p>¿Prefieres ver el sitio en español?</p>
      <button
        type="button"
        className="loc-suggest-go"
        onClick={() => {
          setLocalePref('es')
          track('lang-switch', { from: 'en', to: 'es', via: 'suggest' })
          window.location.assign(
            getPathname({ href: pathname, locale: 'es' }) + window.location.search + window.location.hash,
          )
        }}
      >
        Ver en español
      </button>
      <button
        type="button"
        className="loc-suggest-x"
        aria-label="Seguir en inglés"
        onClick={() => {
          setLocalePref('en')
          track('lang-switch', { from: 'en', to: 'en', via: 'dismiss' })
          setShow(false)
        }}
      >
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true" focusable="false">
          <path d="M6 6l12 12M18 6L6 18" />
        </svg>
      </button>
    </div>
  )
}
