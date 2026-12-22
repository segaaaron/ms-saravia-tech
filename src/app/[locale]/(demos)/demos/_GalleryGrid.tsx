'use client'

import { useRef, type ReactNode } from 'react'
import { LoopProvider, useDgLive } from './_fx/loop'

// Rejilla con «vida» compartida (demos.css, [data-dg-live]): especular que sigue al cursor, inclinación ±4° y elevación.
function Live({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  useDgLive(ref)
  return <div ref={ref} className="gal-grid">{children}</div>
}

export default function GalleryGrid({ children }: { children: ReactNode }) {
  return <LoopProvider><Live>{children}</Live></LoopProvider>
}
