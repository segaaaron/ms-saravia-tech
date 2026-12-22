'use client'

import { useRef, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react'
import { LazyBg } from '../useLazyBg'
import { accent } from './SkinSection'
import { X } from './copy'
import type { DemoLang } from '../types'

type Props = {
  lang: DemoLang
  photo: string
  gallery: string[]
  galleryTitle: string
  children: ReactNode
}

/* Comparador antes/después: la línea divisoria es una lámina de vidrio esmerilado (.dg) de 24 px que se arrastra.
   La posición vive en --p (sin estado de React por movimiento). Teclado: flechas ±5 %. */
export default function Resultados({ lang, photo, gallery, galleryTitle, children }: Props) {
  const x = X[lang]
  const box = useRef<HTMLDivElement>(null)
  const knob = useRef<HTMLDivElement>(null)
  const pos = useRef(55)
  const set = (v: number) => {
    pos.current = Math.max(4, Math.min(96, v))
    box.current?.style.setProperty('--p', `${pos.current}%`)
    knob.current?.setAttribute('aria-valuenow', String(Math.round(pos.current)))
  }
  const fromPointer = (e: PointerEvent) => {
    const r = box.current!.getBoundingClientRect()
    set(((e.clientX - r.left) / r.width) * 100)
  }
  const onKey = (e: KeyboardEvent) => {
    const d = e.key === 'ArrowLeft' || e.key === 'ArrowDown' ? -5 : e.key === 'ArrowRight' || e.key === 'ArrowUp' ? 5 : e.key === 'Home' ? -100 : e.key === 'End' ? 100 : 0
    if (!d) return
    e.preventDefault(); set(pos.current + d)
  }
  return (
    <section id="resultados" className="au-res dg-t-aura" data-hd="paper">
      <div className="au-wrap">
        <div data-reveal className="au-res-head">
          <div className="au-eyebrow">{x.resEyebrow}</div>
          <h2>{accent(x.resTitle)}</h2>
        </div>
        <div className="au-res-grid">
          <div data-reveal>
            <div ref={box} className="au-cmp" style={{ ['--p' as string]: '55%' }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img className="au-cmp-img" src={photo} alt="" loading="lazy" decoding="async" draggable={false} />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img className="au-cmp-img au-cmp-before" src={photo} alt="" loading="lazy" decoding="async" draggable={false} />
              <span className="au-cmp-tag au-cmp-tag-l">{x.before}</span>
              <span className="au-cmp-tag au-cmp-tag-r">{x.after}</span>
              <div
                ref={knob}
                className="au-cmp-knob"
                role="slider"
                tabIndex={0}
                aria-label={x.cmpLabel}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={55}
                aria-valuetext={`${x.before} / ${x.after}`}
                onKeyDown={onKey}
                onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); fromPointer(e) }}
                onPointerMove={(e) => { if (e.currentTarget.hasPointerCapture(e.pointerId)) fromPointer(e) }}
              >
                <span className="au-cmp-glass dg dg-t-aura-l" />
              </div>
            </div>
            <p className="au-cmp-note">{x.cmpHint} · {x.cmpNote}</p>
          </div>
          <div data-reveal className="au-res-quotes">{children}</div>
        </div>
        <div className="au-space">
          <div data-reveal className="au-eyebrow">{x.spaceEyebrow}</div>
          <h3 data-reveal>{accent(galleryTitle)}</h3>
          <div data-reveal className="au-mosaic">
            {gallery.map((g, i) => (
              <LazyBg key={i} src={g} aria-hidden style={{ backgroundSize: 'cover', backgroundPosition: 'center', backgroundColor: '#e7dfce' }} />
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
