'use client'
import { useEffect } from 'react'
import { initReveal } from './fx/reveal'
import { initTilt } from './fx/tilt'
import { initScroll3d } from './fx/scroll3d'
import { initScrub } from './fx/scrub'
import { initFaqTrack } from './fx/faq-track'

// Movimiento de la portada (F3a). No pinta nada: arranca los módulos `fx/*` sobre `.ti-home` y
// deshace todo al desmontar (navegación interna), sin listeners ni banderas colgando. En React
// Strict Mode (dev) el efecto corre dos veces: por eso cada init devuelve su limpieza.
export default function HomeEffects() {
  useEffect(() => {
    const root = document.querySelector<HTMLElement>('.ti-home')
    if (!root) return
    const offs = [initReveal, initTilt, initScroll3d, initScrub, initFaqTrack].map((init) => init(root))
    return () => offs.forEach((off) => off())
  }, [])
  return null
}
