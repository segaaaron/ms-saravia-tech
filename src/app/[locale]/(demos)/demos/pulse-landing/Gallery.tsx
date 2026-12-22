'use client'
/* eslint-disable @next/next/no-img-element -- fotos WebP locales */
// Instalaciones: galería horizontal ligada al scroll (pin 200svh) con 4 salas y su ocupación en vivo.
import { useRef } from 'react'
import { useTick } from '../_fx/loop'
import { Odometer } from './Odometer'
import { useVisibleTicker } from './hooks'
import { APHOTO, type Avail, type AssetName } from './assets'
import type { Content } from './content'

const OCC = [64, 82, 47, 31]
// `alt` = foto interina hasta que exista `file`. La tercera interina no es un estudio: lleva su propio nombre (c.facAlt).
const ROOMS: { file: AssetName; alt: string }[] = [
  { file: 'pl-sala-fuerza.webp', alt: 'gym-musculacion.webp' },
  { file: 'pl-sala-cardio.webp', alt: 'gym-cardio.webp' },
  { file: 'pl-sala-estudio.webp', alt: 'gym-peso-libre.webp' },
  { file: 'pl-sala-funcional.webp', alt: 'gym-funcional.webp' },
]
const clamp01 = (v: number) => Math.min(1, Math.max(0, v))

export function Gallery({ c, avail, scrub }: { c: Content; avail: Avail; scrub: boolean }) {
  const sec = useRef<HTMLElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const track = useRef<HTMLDivElement>(null)
  const last = useRef(-1)
  const [tk, n] = useVisibleTicker<HTMLDivElement>(2600)

  useTick(() => {
    if (!scrub || !sec.current || !stage.current || !track.current) return
    const r = sec.current.getBoundingClientRect()
    const p = clamp01(-r.top / Math.max(1, r.height - stage.current.clientHeight))
    if (p === last.current) return
    last.current = p
    const max = Math.max(0, track.current.scrollWidth - stage.current.clientWidth)
    track.current.style.transform = `translate3d(${(-p * max).toFixed(1)}px,0,0)`
  })
  if (!scrub) last.current = -1

  return (
    <section ref={sec} id="instalaciones" className="plf pl-light" data-mode={scrub ? 'scrub' : 'manual'} aria-labelledby="pl-fac-h">
      <div ref={stage} className="plf-stage">
        <div className="pl-wrap">
          <div className="pl-eyebrow">{c.facEyebrow}</div>
          <h2 id="pl-fac-h" className="pl-u pl-h2">{c.facTitle}</h2>
        </div>
        <div ref={tk} className="plf-view">
          <div ref={track} className="plf-track">
            {ROOMS.map((room, i) => {
              const own = avail[room.file]
              const cap = !own && i === 2 ? c.facAlt : c.facCaps[i]
              return (
                <figure key={room.file} className="plf-p">
                  <img src={`${APHOTO}${own ? room.file : room.alt}`} alt={cap} width={1280} height={854} loading="lazy" decoding="async" />
                  <figcaption>
                    <span>{cap}</span>
                    <b className="pl-m"><Odometer value={`${Math.min(98, OCC[i] + ((n * (i + 2)) % 9))}%`} /> <small>{c.facLive}</small></b>
                  </figcaption>
                </figure>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}
