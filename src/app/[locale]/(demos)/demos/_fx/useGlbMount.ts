'use client'
import { useEffect, useState, type RefObject } from 'react'
import { canWebGL, isStill } from '@/components/home/fx/caps'

/* Carga diferida de una escena 3D (la única decisión de «póster o escena», por caps.ts):
   devuelve true solo con WebGL2, movimiento no reducido y ≥4 núcleos, cuando `ref` está a ≤ 1 pantalla y tras un momento ocioso
   (tope 1500 ms). Mientras sea false (y siempre, si no hay capacidad) el llamante pinta el póster.
   Sin R3F aquí: así la portada de la demo no arrastra three hasta que haga falta. */
export function useGlbMount(ref: RefObject<HTMLElement | null>): boolean {
  const [mounted, setMounted] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el || isStill() || !canWebGL() || (navigator.hardwareConcurrency || 8) < 4) return
    let idle = 0
    const ric = typeof requestIdleCallback === 'function'
    const io = new IntersectionObserver(([en]) => {
      if (!en.isIntersecting) return
      io.disconnect()
      const go = () => setMounted(true)
      idle = ric ? requestIdleCallback(go, { timeout: 1500 }) : window.setTimeout(go, 300)
    }, { rootMargin: '100% 0px' })
    io.observe(el)
    return () => { io.disconnect(); if (idle) { if (ric) cancelIdleCallback(idle); else clearTimeout(idle) } }
  }, [ref])
  return mounted
}
