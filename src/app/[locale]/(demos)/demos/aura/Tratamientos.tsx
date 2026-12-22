'use client'

import { useLayoutEffect, useRef, useState } from 'react'
import { isStill } from '@/components/home/fx/caps'
import { imgSet, local } from '../unsplash'
import { accent } from './SkinSection'
import MaskIcon from '../_fx/MaskIcon'
import { X, ZONES, type Zone } from './copy'
import type { DemoLang } from '../types'

const EASE = 'cubic-bezier(.22,.61,.36,1)'

type Props = {
  lang: DemoLang
  title: string
  note: string
  items: { t: string; d: string; price: string }[]
  images: string[]
  durations: string[]
  onPick: (i: number) => void
}

/* Rejilla sin bordes: foto + nombre. Al pasar el cursor (o en táctil, siempre) sube la tarjeta de vitrina .dg con la duración,
   la zona y «Reservar este». Los filtros reordenan con FLIP de 600 ms. */
export default function Tratamientos({ lang, title, note, items, images, durations, onPick }: Props) {
  const x = X[lang]
  const [zone, setZone] = useState<Zone | 'all'>('all')
  const list = useRef<HTMLUListElement>(null)
  const prev = useRef(new Map<Element, DOMRect>())

  const pick = (z: Zone | 'all') => {
    if (z === zone) return
    if (!isStill() && list.current) list.current.querySelectorAll('li:not([hidden])').forEach((li) => prev.current.set(li, li.getBoundingClientRect()))
    setZone(z)
  }

  useLayoutEffect(() => {
    if (!prev.current.size || !list.current) return
    Array.from(list.current.children).forEach((li) => {
      if ((li as HTMLElement).hidden) return
      const a = prev.current.get(li)
      if (!a) { li.animate([{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], { duration: 600, easing: EASE }); return }
      const b = li.getBoundingClientRect()
      const dx = a.left - b.left, dy = a.top - b.top
      if (dx || dy) li.animate([{ transform: `translate(${dx}px,${dy}px)` }, { transform: 'none' }], { duration: 600, easing: EASE })
    })
    prev.current.clear()
  }, [zone])

  const shown = items.filter((_, i) => zone === 'all' || ZONES[i] === zone).length

  return (
    <section id="servicios" className="au-trat dg-t-aura" data-hd="paper">
      <div className="au-wrap">
        <div data-reveal className="au-trat-head">
          <h2>{accent(title)}</h2>
          <span>{note}</span>
        </div>
        <div data-reveal className="au-filters" role="group" aria-label={x.filterLabel}>
          {(['all', 'rostro', 'cuerpo', 'piel'] as const).map((z) => (
            <button key={z} type="button" aria-pressed={zone === z} onClick={() => pick(z)}>{z === 'all' ? x.all : x.zones[z]}</button>
          ))}
        </div>
        <p className="au-sr" role="status">{x.count(shown)}</p>
        <ul ref={list} className="au-trat-grid">
          {items.map((s, i) => (
            <li key={i} hidden={zone !== 'all' && ZONES[i] !== zone}>
              <a href="#agendar" className="au-t" onClick={() => onPick(i)}>
                <div className="au-t-img">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={local(images[i], 600)} srcSet={imgSet(images[i], 600)} sizes="(max-width: 900px) 50vw, 352px" alt="" loading="lazy" decoding="async" width={1448} height={1086} />
                  <span className="au-t-n">{String(i + 1).padStart(2, '0')}</span>
                  <div className="au-t-card dg dg-r-brass">
                    <span className="au-t-meta">{x.zones[ZONES[i]]} · {durations[i]}</span>
                    <span className="au-t-go"><MaskIcon src="/demos/aura/iconos/ic-sparkle.svg" size={16} style={{ marginRight: 6, verticalAlign: '-3px' }} />{x.bookThis} →</span>
                  </div>
                </div>
                <div className="au-t-row"><h3>{s.t}</h3><span>{s.price}</span></div>
                <p className="au-t-d">{s.d}</p>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
