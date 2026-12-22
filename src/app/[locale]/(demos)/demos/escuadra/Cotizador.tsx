'use client'

import dynamic from 'next/dynamic'
import { useCallback, useEffect, useRef, useState } from 'react'
import type { PointerEvent } from 'react'
import { useGlbMount } from '../_fx/useGlbMount'
import type { DemoLang } from '../types'
import { ASSETS, MATS, WASTE } from './data'
import type { Copy } from './data'

const Flex3D = dynamic(() => import('./Flex3D'), { ssr: false })

const MIN = 0.1, MAX = 5
const r1 = (n: number) => Math.round(n * 10) / 10
const clamp = (n: number) => Math.min(MAX, Math.max(MIN, n))

// Odómetro: cada cifra es una columna 0–9 que rueda (solo transform); la lectura accesible va en <output>.
function Odo({ text }: { text: string }) {
  return (
    <span className="esc-odo" aria-hidden="true">
      {[...text].map((ch, i) => /\d/.test(ch)
        ? <span key={text.length - i} className="d"><span style={{ transform: `translateY(${-Number(ch) * 10}%)` }}>{'0123456789'.split('').map((d) => <i key={d}>{d}</i>)}</span></span>
        : <span key={text.length - i} className="s">{ch}</span>)}
    </span>
  )
}

// Cotizador (§5.6): la longitud de la cinta es la entrada. Arrastrar en el escenario, el deslizador (flechas = ±10 cm) o el campo numérico.
export default function Cotizador({ lang, copy: T, onAdd }: { lang: DemoLang; copy: Copy; onAdd: (id: string, name: string, price: number, img: string) => void }) {
  const [len, setLen] = useState(1.5)
  const [txt, setTxt] = useState('1.5')
  const [mi, setMi] = useState(0)
  const stageRef = useRef<HTMLDivElement>(null)
  const drag = useRef<{ x: number; len: number } | null>(null)
  const mount = useGlbMount(stageRef)
  const [compact, setCompact] = useState(false)
  useEffect(() => { const f = () => setCompact(window.innerWidth <= 900); f(); window.addEventListener('resize', f); return () => window.removeEventListener('resize', f) }, [])
  const [lost, setLost] = useState(false)
  const [ready, setReady] = useState(false)
  const onReady = useCallback(() => setReady(true), [])
  const onLost = useCallback(() => setLost(true), [])

  const nf = new Intl.NumberFormat(lang, { minimumFractionDigits: 1, maximumFractionDigits: 1 })
  const money = new Intl.NumberFormat(lang, { style: 'currency', currency: 'USD', minimumFractionDigits: 2 })
  const set = (n: number) => { const v = r1(clamp(n)); setLen(v); setTxt(nf.format(v).replace(/,/g, '.')) }
  const mat = MATS[mi]
  const buy = Math.ceil(len * (1 + WASTE) * 10) / 10
  const total = Math.round(buy * mat.price * 100) / 100
  const totalTxt = money.format(total)

  useEffect(() => { setTxt(nf.format(len).replace(/,/g, '.')) }, [lang]) // eslint-disable-line react-hooks/exhaustive-deps

  const down = (e: PointerEvent) => { if ((e.target as HTMLElement).closest('.esc-rule')) return; drag.current = { x: e.clientX, len }; e.currentTarget.setPointerCapture(e.pointerId) }
  const move = (e: PointerEvent) => {
    const d = drag.current, w = stageRef.current?.clientWidth
    if (d && w) set(d.len + ((e.clientX - d.x) / w) * MAX * 1.25)
  }
  const up = () => { drag.current = null }

  return (
    <section id="cotizador" className="esc-quote dg-t-escuadra" aria-labelledby="quote-h">
      <div className="esc-quote-grid" aria-hidden="true" />
      <div className="esc-quote-in">
        <div className="esc-quote-head">
          <span className="esc-kicker">{T.quoteKicker}</span>
          <h2 id="quote-h" className="esc-cond">{T.quoteH2}</h2>
          <p>{T.quoteLead}</p>
        </div>

        <div className="esc-quote-stage">
          <div ref={stageRef} className="esc-flex" data-ready={ready ? '1' : '0'} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <picture>
              <source media="(max-width: 900px)" srcSet={ASSETS + '3d/e-flexometro-enc-m.webp'} />
              <img className="poster" src={ASSETS + '3d/e-flexometro-enc.webp'} alt="" width={1600} height={667} draggable={false} decoding="async" />
            </picture>
            {mount && !lost && <Flex3D key={compact ? 'm' : 'd'} compact={compact} len={len} onReady={onReady} onLost={onLost} />}
            <span className="esc-flex-hint esc-kicker" aria-hidden="true">← {T.quoteHook} →</span>
            <div className="esc-rule">
              <ol className="esc-nums esc-mono" aria-hidden="true">{[0, 1, 2, 3, 4, 5].map((n) => <li key={n}>{n}</li>)}</ol>
              <label className="esc-range">
                <span className="esc-sr">{T.quoteHook}</span>
                <input type="range" min={MIN} max={MAX} step={0.1} value={len} onChange={(e) => set(Number(e.target.value))}
                  aria-valuetext={`${nf.format(len)} m`} style={{ '--p': `${((len - MIN) / (MAX - MIN)) * 100}%` } as React.CSSProperties} />
                <span className="esc-ticks" aria-hidden="true" />
              </label>
            </div>
          </div>
        </div>

        <div className="esc-quote-panel dg dg-r-screws esc-dark" data-dg-live>
          <div className="esc-qrow">
            <label htmlFor="q-num" className="esc-kicker">{T.quoteNum}</label>
            <div className="num">
              <input id="q-num" type="text" inputMode="decimal" value={txt}
                onChange={(e) => { setTxt(e.target.value); const v = parseFloat(e.target.value.replace(',', '.')); if (Number.isFinite(v) && v >= MIN && v <= MAX) setLen(r1(v)) }}
                onBlur={() => set(len)} aria-describedby="q-hint" />
              <span className="esc-mono">m</span>
            </div>
            <span id="q-hint" className="esc-demo">{nf.format(MIN)}–{nf.format(MAX)} m · ±10 cm</span>
          </div>

          <fieldset className="esc-mats">
            <legend className="esc-kicker">{T.quoteMat}</legend>
            {MATS.map((m, i) => (
              <label key={m.key} className="chip">
                <input type="radio" name="mat" checked={i === mi} onChange={() => setMi(i)} />
                <span>{m.name[lang]}</span>
              </label>
            ))}
          </fieldset>

          <div className="esc-qsum">
            <div><span className="esc-kicker">{T.quoteTotal}</span>
              <div className="tot"><Odo text={totalTxt} /><output className="esc-sr" aria-live="polite">{totalTxt}</output></div>
            </div>
            <p className="esc-mono">{nf.format(buy)} {T.quoteMetres} · {T.quoteWaste} · {money.format(mat.price)} {mat.unit[lang]}</p>
            <button type="button" className="esc-btn solid" onClick={() => onAdd(`cut-${mat.key}-${buy}`, `${mat.name[lang]} · ${nf.format(buy)} m`, total, `${ASSETS}kit/e-k-nivel.webp`)}>{T.quoteBuy} — {totalTxt}</button>
          </div>
        </div>
      </div>
    </section>
  )
}
