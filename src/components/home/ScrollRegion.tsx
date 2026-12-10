'use client'
import { useEffect, useRef, type ReactNode } from 'react'

// Contenedor desplazable (carrusel ≤620 px). Solo es región enfocable cuando de verdad desplaza: sin
// desbordar no hay parada de Tab ni rol (escritorio, rejilla). ResizeObserver, sin matchMedia ni scroll.
export default function ScrollRegion({ id, className, label, children }: {
  id?: string; className: string; label: string; children: ReactNode
}) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const sync = () => {
      const on = el.scrollWidth > el.clientWidth + 1
      el.toggleAttribute('tabindex', on)
      if (on) { el.tabIndex = 0; el.setAttribute('role', 'region'); el.setAttribute('aria-label', label) }
      else { el.removeAttribute('role'); el.removeAttribute('aria-label') }
    }
    const ro = new ResizeObserver(sync)
    ro.observe(el)
    sync()
    return () => ro.disconnect()
  }, [label])
  return <div ref={ref} id={id} className={className}>{children}</div>
}
