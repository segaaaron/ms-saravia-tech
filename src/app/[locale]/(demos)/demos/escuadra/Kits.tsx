'use client'

import { useEffect, useRef, useState } from 'react'
import type { CSSProperties, KeyboardEvent } from 'react'
import { isStill } from '@/components/home/fx/caps'
import type { DemoLang } from '../types'
import { ASSETS, CAJA_FRAMES, HAS, KITS, money } from './data'
import type { Copy } from './data'

// Texto con cantidades («×10») en mono: el resto va en la sans.
// Posición de cada pieza colgada en el tablero (x, y, ancho en % del panel, giro en grados). Quedan fuera de la ficha de vidrio (si pasaran por detrás, el desenfoque las vuelve manchas grises).
const SLOTS: [number, number, number, number][] = [[64, 4, 17, -4], [82, 6, 16, 5], [65, 35, 16, 3], [82, 34, 15, -5], [64, 66, 17, -3], [82, 64, 15, 4]]

const withQty = (t: string) => t.split(/(×\d+)/).map((p, i) => (i % 2 ? <span key={i} className="esc-mono">{p}</span> : p))

// Kits (§5.6): pestañas de proyecto + una ficha de metacrilato sobre tablero perforado. Cambiar de proyecto: las piezas suben de nuevo,
// una a una. La caja de herramientas (secuencia de Blender e-caja-00..23, HAS.caja) cierra y abre su tapa a la vez; mientras no
// exista el archivo, no se pide y la ficha queda sola (sin hueco).
export default function Kits({ lang, copy: T, onAdd }: { lang: DemoLang; copy: Copy; onAdd: (id: string, name: string, price: number, img: string) => void }) {
  const [k, setK] = useState(0)
  const [frame, setFrame] = useState(0)
  const [seen, setSeen] = useState(false)
  const secRef = useRef<HTMLElement>(null)
  const first = useRef(true)
  const tabs = useRef<(HTMLButtonElement | null)[]>([])
  const kit = KITS[k]

  useEffect(() => {
    if (!HAS.caja) return
    const el = secRef.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSeen(true); io.disconnect() } }, { threshold: 0.3 })
    io.observe(el)
    return () => io.disconnect()
  }, [])
  useEffect(() => {
    if (!HAS.caja || !seen) return
    const N = CAJA_FRAMES - 1
    if (isStill()) { setFrame(N); return }
    const from = first.current ? 0.35 : 0 // la primera vez entra ya cerrada: solo abre
    first.current = false
    let raf = 0
    const t0 = performance.now()
    const step = (t: number) => {
      const u = Math.min(1, from + (t - t0) / 900 * (1 - from))
      setFrame(Math.round(u < 0.35 ? N * (1 - u / 0.35) : N * ((u - 0.35) / 0.65)))
      if (u < 1) raf = requestAnimationFrame(step)
    }
    raf = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf)
  }, [k, seen])

  const onKey = (e: KeyboardEvent) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return
    e.preventDefault()
    const n = (k + (e.key === 'ArrowRight' ? 1 : -1) + KITS.length) % KITS.length
    setK(n); tabs.current[n]?.focus()
  }

  return (
    <section id="kits" ref={secRef} className="esc-kits" aria-labelledby="kits-h">
      <div className="esc-kits-in">
        <div className="esc-kits-head">
          <span className="esc-kicker">{T.kitsKicker}</span>
          <h2 id="kits-h" className="esc-cond">{T.kitsH2}</h2>
          <div role="tablist" aria-label={T.kitsKicker} className="esc-ktabs" onKeyDown={onKey}>
            {KITS.map((x, i) => (
              <button key={x.key} ref={(el) => { tabs.current[i] = el }} type="button" role="tab" id={`kt-${i}`} aria-selected={i === k} aria-controls="kit-panel" tabIndex={i === k ? 0 : -1} onClick={() => setK(i)}>
                <span className="esc-mono">0{i + 1}</span>{x.title[lang]}
              </button>
            ))}
          </div>
          {HAS.caja && (
            <div className="esc-box" aria-hidden="true">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`${ASSETS}3d/e-caja-${String(frame).padStart(2, '0')}.webp`} alt="" width={1600} height={1300} draggable={false} />
            </div>
          )}
        </div>

        <div className="esc-peg-panel">
          <div key={'h' + kit.key} className="esc-hung" aria-hidden="true">
            {kit.items.map((it, i) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={it.en} className="o" src={`${ASSETS}kit/${it.img}.webp`} alt="" draggable={false} decoding="async"
                style={{ '--i': i, '--x': `${SLOTS[i][0]}%`, '--y': `${SLOTS[i][1]}%`, '--w': `${SLOTS[i][2]}%`, '--r': `${SLOTS[i][3]}deg` } as CSSProperties} />
            ))}
          </div>
          <article key={kit.key} id="kit-panel" role="tabpanel" aria-labelledby={`kt-${k}`} className="esc-kit dg dg-r-screws" data-dg-live>
            <div className="hd">
              <span className="esc-kicker">Nº 0{k + 1}</span>
              <h3 className="esc-cond">{kit.title[lang]}</h3>
            </div>
            <ul>{kit.items.map((it, i) => (
              <li key={it.en} style={{ '--n': i } as CSSProperties}>
                <span>{withQty(it[lang])}</span>
              </li>
            ))}</ul>
            <div className="tot">
              <span className="was">{money(kit.was, lang)}</span>
              <span className="now">{money(kit.now, lang)}</span>
              {kit.save && <span className="sv">{kit.save[lang]}</span>}
              <button type="button" className="esc-btn solid" onClick={() => onAdd('kit-' + kit.key, kit.title[lang], kit.now, `${ASSETS}kit/${kit.items[0].img}.webp`)}>{T.kitAdd} — {money(kit.now, lang)}</button>
            </div>
          </article>
        </div>
      </div>
    </section>
  )
}
