'use client'

import { useEffect, useRef, type ReactNode } from 'react'
import { initReveal } from '@/components/home/fx/reveal'
import { LoopProvider, useDgLive } from './_fx/loop'

// Rejilla con «vida» compartida (demos.css, [data-dg-live]): especular que sigue al cursor, inclinación ±4° y elevación.
function Live({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  useDgLive(ref)
  useEffect(() => {
    const grid = ref.current
    if (!grid || !('IntersectionObserver' in window)) return
    const off = initReveal(grid)
    // Franja central del 20 %: marca la tarjeta que se está mirando (el CSS solo la usa en táctil).
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => e.target.classList.toggle('is-live', e.isIntersecting)),
      { rootMargin: '-40% 0px -40% 0px' },
    )
    grid.querySelectorAll('.gcard').forEach((c) => io.observe(c))
    return () => { off(); io.disconnect() }
  }, [])
  return <div ref={ref} className="gal-grid">{children}</div>
}

export default function GalleryGrid({ children }: { children: ReactNode }) {
  return <LoopProvider><Live>{children}</Live></LoopProvider>
}
