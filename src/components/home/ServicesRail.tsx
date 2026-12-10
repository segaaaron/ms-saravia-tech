'use client'
import { useEffect, useRef, useState } from 'react'
import { isStill } from './fx/caps'

// Riel del carrusel de Servicios (≤620 px; en otros anchos `.svc-tabs` está oculto). Activo = tarjeta con ≥60 %
// visible dentro del carrusel (IntersectionObserver, sin listener de scroll). La barra mide 1/N y se desplaza
// con transform: los botones son de igual ancho, así que no hace falta medirlos.
export default function ServicesRail({ trackId, label, names }: { trackId: string; label: string; names: string[] }) {
  const [active, setActive] = useState(0)
  const nav = useRef<HTMLElement>(null)

  useEffect(() => {
    const track = document.getElementById(trackId)
    const cards = track?.querySelectorAll<HTMLElement>(':scope > ul > li')
    if (!track || !cards?.length) return
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => { if (e.intersectionRatio >= 0.6) setActive([...cards].indexOf(e.target as HTMLElement)) }),
      { root: track, threshold: 0.6 },
    )
    cards.forEach((c) => io.observe(c))
    return () => io.disconnect()
  }, [trackId])

  const go = (i: number) => {
    const track = document.getElementById(trackId)
    const card = track?.querySelectorAll<HTMLElement>(':scope > ul > li')[i]
    // offsetLeft (relativo al ul, que empieza en el padding del carrusel) = scrollLeft que alinea la tarjeta al margen
    if (track && card) track.scrollTo({ left: card.offsetLeft, behavior: isStill() ? 'auto' : 'smooth' })
  }

  return (
    <nav ref={nav} className="svc-tabs" aria-label={label}>
      {names.map((n, i) => (
        <button key={n} type="button" aria-controls={trackId} aria-current={i === active ? 'true' : undefined} onClick={() => go(i)}>{n}</button>
      ))}
      <span className="svc-bar" aria-hidden="true" style={{ width: `${100 / names.length}%`, transform: `translateX(${active * 100}%)` }} />
    </nav>
  )
}
