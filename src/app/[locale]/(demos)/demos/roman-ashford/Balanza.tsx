'use client'
import dynamic from 'next/dynamic'
import { useRef, useState } from 'react'
import { useGlbMount } from '../_fx/useGlbMount'

const Balanza3D = dynamic(() => import('./Balanza3D'), { ssr: false })

/* Balanza 3D del bloque de casos. Póster = render del propio GLB en su pose de reposo (ra-balanza-poster.webp, alfa): se ve mientras carga y siempre que no haya
   WebGL2, movimiento reducido o pocos núcleos (caps.ts); al estar lista la escena viva lo reemplaza (mismo encuadre). */
export default function Balanza({ label }: { label: string }) {
  const box = useRef<HTMLDivElement>(null)
  const mounted = useGlbMount(box)
  const [ready, setReady] = useState(false)
  const [lost, setLost] = useState(false)
  const on = mounted && !lost
  const sec = box.current?.closest('section') ?? null
  return (
    <div ref={box} className="ra-bal" data-on={on} role="img" aria-label={label}>
      {/* eslint-disable-next-line @next/next/no-img-element -- póster estático con alfa, tamaño fijo por CSS */}
      <img src="/demos/roman-ashford/ra-balanza-poster.webp" alt="" width={700} height={595} decoding="async" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'contain', opacity: on && ready ? 0 : 1, transition: 'opacity .4s' }} />
      <div aria-hidden style={{ position: 'absolute', inset: 0, opacity: ready ? 1 : 0, transition: 'opacity .4s' }}>
        {on && sec && <Balanza3D track={sec} dprMax={1.75} onReady={() => setReady(true)} onLost={() => { setLost(true); setReady(false) }} />}
      </div>
    </div>
  )
}
