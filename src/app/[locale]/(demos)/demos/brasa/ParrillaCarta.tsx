'use client'

import dynamic from 'next/dynamic'
import { useEffect, useRef, useState } from 'react'
import { isStill } from '@/components/home/fx/caps'
import { useGlbMount } from '../_fx/useGlbMount'
import type { BrasaAssets } from './page'

const Parrilla3D = dynamic(() => import('./Parrilla3D'), { ssr: false })

// Parrilla viva de la carta (columna izquierda, solo escritorio): la zona sigue la categoría, añadir un plato deja caer la pieza
// (`pieza-entra`) y cambiar de plato la voltea (`voltear`). Sin WebGL: bucle de 16 fotogramas WebP a 4 fps (br-parrilla.json).
export default function ParrillaCarta({ assets, zone, bump, flip, label }: { assets: BrasaAssets; zone: number; bump: number; flip: number; label: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const mount = useGlbMount(ref)
  const [lost, setLost] = useState(false)
  const [f, setF] = useState(0)
  const show3d = assets.viva && mount && !lost
  const frames = !show3d && assets.vivaFrames
  useEffect(() => {
    const el = ref.current
    if (!frames || !el || isStill()) return
    let id = 0
    const io = new IntersectionObserver(([e]) => { clearInterval(id); if (e.isIntersecting) id = window.setInterval(() => setF((x) => (x + 1) % 16), 250) })
    io.observe(el)
    return () => { io.disconnect(); clearInterval(id) }
  }, [frames])
  return (
    <div ref={ref} className="cm-grill" role="img" aria-label={label}>
      {show3d && <Parrilla3D mode="carta" zone={zone} bump={bump} flip={flip} onReady={() => {}} onLost={() => setLost(true)} />}
      {frames && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={`/demos/brasa/3d/br-parrilla-${String(f).padStart(2, '0')}.webp`} alt="" width={1000} height={1000} loading="lazy" decoding="async" />
      )}
    </div>
  )
}
