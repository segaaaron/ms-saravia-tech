'use client'
import { useEffect, useLayoutEffect } from 'react'
import { initReveal } from './fx/reveal'
import { initTilt } from './fx/tilt'
import { initScroll3d } from './fx/scroll3d'
import { initScrub } from './fx/scrub'
import { initFaqTrack } from './fx/faq-track'
import { gateIntro, initIntro } from './fx/intro'
import { initTrace } from './fx/trace'

// Movimiento de la portada (F3a + F3b). Pinta solo la cabeza de la traza y arranca los módulos `fx/*`
// sobre `.ti-home`, deshaciéndolo todo al desmontar (navegación interna): sin listeners ni banderas
// colgando. En React Strict Mode (dev) el efecto corre dos veces: cada init devuelve su limpieza.
// Banderas de geometría (`scrub-on`, `tr-live`, `trace-on` + `--tr-x`): las mismas que pone el <script> de page.tsx
// antes del primer pintado. Ese script no corre en una navegación interna (React crea el DOM sin ejecutarlo), y
// las banderas cambian las alturas de la página (15 k → 22 k px): si se ponen después, el salto a #ancla del
// router ya se calculó con la página corta y cae lejos (#services, #demos). Aquí van en un efecto de layout,
// que corre antes que el scroll del router (efectos hijos antes que el padre). Idempotente con el script.
function setGeometryFlags(root: HTMLElement) {
  const m = matchMedia, c = root.classList
  if (m('(min-width:901px) and (prefers-reduced-motion:no-preference)').matches) c.add('scrub-on')
  if (!m('(prefers-reduced-motion: reduce)').matches) c.add('tr-live')
  if (m('(min-width:1101px)').matches) {
    const w = document.documentElement.clientWidth
    root.style.setProperty('--tr-x', Math.round((w - Math.min(1240, w - 144)) / 2 - 36) + 'px')
    c.add('trace-on')
  }
}

// Volver atrás a la portada (p. ej. desde una demo): el navegador restaura el scroll ANTES de que la portada
// recupere su altura final (escenas fijas), así que el valor queda recortado (~580 px arriba). Guardamos la
// posición al salir y la reponemos aquí, sin animación, cuando la llegada viene de un «atrás» (popstate).
// `popped` caduca a 1 s para que un «atrás» entre anclas de la propia portada no afecte a una visita posterior.
let popped = 0
if (typeof window !== 'undefined') addEventListener('popstate', () => { popped = Date.now() })
const yKey = (path: string) => `home:y:${path}`

export default function HomeEffects() {
  // Antes de pintar: si se llegó por navegación interna, la intro no sale y la geometría ya es la final.
  useLayoutEffect(() => {
    gateIntro()
    const root = document.querySelector<HTMLElement>('.ti-home')
    if (root) setGeometryFlags(root)
    const path = location.pathname
    const saved = Number(sessionStorage.getItem(yKey(path)))
    if (root && saved > 0 && Date.now() - popped < 1000) {
      root.dataset.restored = ''
      scrollTo({ top: saved, behavior: 'instant' })
    }
    popped = 0
    return () => { sessionStorage.setItem(yKey(path), String(Math.round(scrollY))) }
  }, [])
  useEffect(() => {
    const root = document.querySelector<HTMLElement>('.ti-home')
    if (!root) return
    const offs = [initIntro, initReveal, initTilt, initScroll3d, initScrub, initFaqTrack, initTrace].map((init) => init(root))
    return () => offs.forEach((off) => off())
  }, [])
  return <i className="tr-head" aria-hidden="true" />
}
