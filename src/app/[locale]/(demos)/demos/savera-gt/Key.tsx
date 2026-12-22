'use client'

import { useEffect, useState } from 'react'
import { isStill } from '@/components/home/fx/caps'

/* Llave del coche: secuencia de Blender de 24 fotogramas (sv-llave-00..23.webp, 1200×900, alfa; el 23 es el reposo). */
export const KEY_READY = true
const N = 24
const src = (i: number) => `/demos/savera-gt/sv-llave-${String(i).padStart(2, '0')}.webp`

/** `play`: gira y se posa una vez (24 fps), tras precargar los 24 fotogramas (sin parpadeo). Sin él, o con movimiento reducido, queda en el 23. */
export default function Key({ play, alt, size = 300 }: { play: boolean; alt: string; size?: number }) {
  const [f, setF] = useState(N - 1)
  const [hold, setHold] = useState(play) // oculta hasta que la secuencia esté lista, para no enseñar el reposo antes del 0
  useEffect(() => {
    if (!KEY_READY || !play || isStill()) { setF(N - 1); setHold(false); return }
    let dead = false
    let t: ReturnType<typeof setInterval> | undefined
    const go = () => {
      if (dead) return
      let i = 0
      setF(0); setHold(false)
      t = setInterval(() => { i++; setF(i); if (i >= N - 1) clearInterval(t) }, 1000 / 24)
    }
    Promise.all(Array.from({ length: N }, (_, i) => { const im = new window.Image(); im.src = src(i); return im.decode().catch(() => {}) })).then(go)
    return () => { dead = true; clearInterval(t) }
  }, [play])
  if (!KEY_READY) return null
  // Sin sombra propia en la secuencia: elipse de contacto suave bajo la llave (caja 1200×900: la llave apoya hacia y=74 %, centro x≈44 %), que aparece al posarse.
  const land = Math.max(0, (f - 14) / (N - 15))
  return (
    <div style={{ position: 'relative', width: size, maxWidth: '100%', aspectRatio: '4 / 3', opacity: hold ? 0 : 1 }}>
      <div aria-hidden style={{ position: 'absolute', left: '17%', width: '54%', top: '66%', height: '12%', background: 'radial-gradient(50% 50% at 50% 50%, rgba(0,0,0,.7), rgba(0,0,0,0) 100%)', filter: 'blur(5px)', opacity: land }} />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src(f)} alt={alt} width={1200} height={900} decoding="async" style={{ position: 'relative', display: 'block', width: '100%', height: 'auto' }} />
    </div>
  )
}
