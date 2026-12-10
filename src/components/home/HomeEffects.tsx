'use client'
import { useEffect, useLayoutEffect } from 'react'
import { initReveal } from './fx/reveal'
import { initTilt } from './fx/tilt'
import { initScroll3d } from './fx/scroll3d'
import { initCounters } from './fx/counters'
import { initScrub } from './fx/scrub'
import { initFaqTrack } from './fx/faq-track'
import { gateIntro, initIntro, initHeroLabels } from './fx/intro'
import { initTrace } from './fx/trace'
import { applyFlags, QUERIES } from './fx/caps'

// Movimiento de la portada (F3a + F3b). Pinta solo la cabeza de la traza y arranca los módulos `fx/*`
// sobre `.ti-home`, deshaciéndolo todo al desmontar (navegación interna): sin listeners ni banderas
// colgando. En React Strict Mode (dev) el efecto corre dos veces: cada init devuelve su limpieza.
// Banderas de geometría (`scrub-on`, `tr-live`, `trace-on` + `--tr-x`): salen de `applyFlags` (fx/caps.ts), la misma
// función que page.tsx serializa en un <script> previo al pintado. Ese script no corre en una navegación interna
// (React crea el DOM sin ejecutarlo), y las banderas cambian las alturas de la página (15 k → 22 k px): si se ponen
// después, el salto a #ancla del router ya se calculó con la página corta y cae lejos (#services, #demos). Por eso
// también van en un efecto de layout, que corre antes que el scroll del router. Idempotente con el script.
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
    if (root) applyFlags(root, QUERIES)
    const path = location.pathname
    const saved = Number(sessionStorage.getItem(yKey(path)))
    if (root && saved > 0 && Date.now() - popped < 1000) {
      root.dataset.restored = ''
      scrollTo({ top: saved, behavior: 'instant' })
    }
    popped = 0
    return () => { sessionStorage.setItem(yKey(path), String(Math.round(scrollY))) }
  }, [])
  // iOS Safari solo aplica :active si hay algún listener de touch en el documento
  useEffect(() => {
    const noop = () => {}
    document.addEventListener('touchstart', noop, { passive: true })
    return () => document.removeEventListener('touchstart', noop)
  }, [])
  // Un solo listener para todas las capacidades: al cambiar de tier (tamaño, puntero, reduce-motion) se
  // reaplican las banderas y se reinician todos los fx. Varias queries cambian a la vez: la firma evita repetir.
  useEffect(() => {
    const root = document.querySelector<HTMLElement>('.ti-home')
    if (!root) return
    const mqls = Object.values(QUERIES).map((q) => matchMedia(q))
    const sig = () => mqls.map((m) => +m.matches).join('')
    let offs: (() => void)[] = []
    const start = () => { offs = [initIntro, initHeroLabels, initReveal, initTilt, initScroll3d, initCounters, initScrub, initFaqTrack, initTrace].map((init) => init(root)) }
    const stop = () => { offs.forEach((off) => off()); offs = [] }
    let last = sig()
    const onChange = () => {
      const now = sig()
      if (now === last) return
      last = now
      stop(); applyFlags(root, QUERIES); start()
    }
    start()
    mqls.forEach((m) => m.addEventListener('change', onChange))
    return () => { mqls.forEach((m) => m.removeEventListener('change', onChange)); stop() }
  }, [])
  return <i className="tr-head" aria-hidden="true" />
}
