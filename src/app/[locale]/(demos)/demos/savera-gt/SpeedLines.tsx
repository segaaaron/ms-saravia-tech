'use client'

import { useEffect, useRef, useState } from 'react'
import { isStill } from '@/components/home/fx/caps'

// Líneas de velocidad: mismos 4 trazos que /public/demos/savera-gt/svg/sv-trazo-lineas-velocidad.svg (viewBox 640×160,
// `pathLength=1`). Van en línea porque un <img> no deja animar el trazo. Se dibujan una sola vez al entrar en vista
// (stroke-dashoffset 1→0, escalonadas); con movimiento reducido aparecen ya dibujadas.
const LINES = ['M12 24h480', 'M12 72h600', 'M12 120h520', 'M540 24h80']

export default function SpeedLines({ color, className }: { color: string; className?: string }) {
  const ref = useRef<SVGSVGElement>(null)
  const [on, setOn] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (isStill()) { setOn(true); return }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setOn(true); io.disconnect() } }, { threshold: 0.4 })
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return (
    <svg ref={ref} className={className} viewBox="0 0 640 160" fill="none" stroke={color} strokeWidth={3} strokeLinecap="round" aria-hidden="true" style={{ display: 'block', width: '100%', height: 'auto' }}>
      {LINES.map((d, i) => (
        <path key={i} d={d} pathLength={1} strokeDasharray={1} style={{ strokeDashoffset: on ? 0 : 1, transition: `stroke-dashoffset .9s cubic-bezier(.16,1,.3,1) ${i * 110}ms` }} />
      ))}
    </svg>
  )
}
