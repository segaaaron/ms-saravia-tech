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
export default function HomeEffects() {
  // Antes de pintar: si se llegó por navegación interna, la intro no sale.
  useLayoutEffect(() => { gateIntro() }, [])
  useEffect(() => {
    const root = document.querySelector<HTMLElement>('.ti-home')
    if (!root) return
    const offs = [initIntro, initReveal, initTilt, initScroll3d, initScrub, initFaqTrack, initTrace].map((init) => init(root))
    return () => offs.forEach((off) => off())
  }, [])
  return <i className="tr-head" aria-hidden="true" />
}
