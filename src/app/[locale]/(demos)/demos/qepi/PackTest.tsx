'use client'
// «Prueba de carga»: sección fijada con `position: sticky`. El progreso `p` (0–1) del scroll gobierna,
// en un solo tick, 8 objetos que vuelan a la mochila abierta, el medidor de litros, el giro 3D de la
// tapa y el cierre. Con movimiento reducido no se fija: conmutador Abierta/Cerrada y lista en HTML.
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import type { DemoLang } from '../types'
import { IMG, PACK, PACK_ITEMS, STR, fmt } from './data'
import { clamp01, ease } from './fit'
import Img from './Img'
import { useTick } from './loop'

type Vars = CSSProperties & Record<`--${string}`, string | number>
const fmtL = (n: number, lang: DemoLang) => (lang === 'es' ? String(n).replace('.', ',') : String(n))
const mask = (name: string): CSSProperties => ({ WebkitMaskImage: `url(${IMG(name)})`, maskImage: `url(${IMG(name)})`, WebkitMaskSize: '100% 100%', maskSize: '100% 100%' })
/** % del ancho del lienzo que se desplaza la mochila cerrada para quedar centrada */
const DIG = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]
/** odómetro: columnas de cifras que ruedan con el resorte de --v (se escribe por DOM desde el bucle) */
const odo = (n: number): CSSProperties => ({ '--t': Math.floor(n / 10), '--u': n % 10 } as Vars)
const SHIFT = (0.5 - (PACK.body[0] + PACK.body[2] / 2)) * 100

export default function PackTest({ lang, still, onAdd }: { lang: DemoLang; still: boolean; onAdd: (el: HTMLElement | null) => void }) {
  const t = STR[lang]
  const secRef = useRef<HTMLElement>(null)
  const pinRef = useRef<HTMLDivElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLDivElement>(null)
  const itRefs = useRef<(HTMLImageElement | null)[]>([])
  const labRefs = useRef<(HTMLSpanElement | null)[]>([])
  const lidRef = useRef<HTMLDivElement>(null)
  const lidShade = useRef<HTMLDivElement>(null)
  const closedRef = useRef<HTMLDivElement>(null)
  const closedImg = useRef<HTMLDivElement>(null)
  const closedShade = useRef<HTMLDivElement>(null)
  const shadowRef = useRef<HTMLDivElement>(null)
  const bgRef = useRef<HTMLDivElement>(null)
  const barRef = useRef<HTMLElement>(null)
  const nRef = useRef<HTMLSpanElement>(null)
  const odoRef = useRef<HTMLSpanElement>(null)
  const meterBar = useRef<HTMLElement>(null)
  const endRef = useRef<HTMLDivElement>(null)
  const [near, setNear] = useState(false)
  const [closed, setClosed] = useState(false)
  const m = useRef({ hh: 0, ph: 0, cw: 0, dy: 0, zoom: 1, fly: [] as { dx: number; dy: number; k: number }[], last: -1, n: -1, tone: false, end: false, dirty: true })

  // precarga cuando falta 1 pantalla para llegar
  useEffect(() => {
    const el = secRef.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setNear(true); io.disconnect() } }, { rootMargin: '100% 0px' })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  // medir: hueco de cada objeto (en reposo) y destino dentro del cuerpo, relativos al escenario
  useLayoutEffect(() => {
    if (still) return
    const stage = stageRef.current, canvas = canvasRef.current
    if (!stage || !canvas) return
    const measure = () => {
      itRefs.current.forEach((el) => { if (el) el.style.transform = 'none' })
      stage.style.transform = 'none'
      m.current.cw = canvas.offsetWidth
      const sr = stage.getBoundingClientRect(), cr = canvas.getBoundingClientRect()
      m.current.fly = PACK_ITEMS.map((it, i) => {
        const el = itRefs.current[i]
        if (!el) return { dx: 0, dy: 0, k: 0.9 }
        const r = el.getBoundingClientRect()
        const hx = r.left + r.width / 2 - sr.left, hy = r.top + r.height / 2 - sr.top
        return { dx: cr.left - sr.left + it.x * cr.width - hx, dy: cr.top - sr.top + it.y * cr.height - hy, k: 0.9 }
      })
      // cierre: la mochila cerrada se centra entre el encabezado y el titular final (y se agranda si sobra sitio).
      // Cajas de la imagen cerrada en fracciones del lienzo: x .0925–.5, y .0125–.9738 (canto real del recorte).
      const head = barRef.current, end = endRef.current
      if (head && end) {
        const hr = head.getBoundingClientRect(), er = end.getBoundingClientRect()
        const top = hr.bottom + 16, bot = er.top - 16
        const bagH = 0.961 * cr.height, cy = cr.top + 0.4932 * cr.height, cx = cr.left + 0.2963 * cr.width
        m.current.dy = (top + bot) / 2 - cy
        m.current.zoom = Math.max(0.85, Math.min(1.7, ((bot - top) * 0.88) / bagH))
        stage.style.transformOrigin = `${(cx - sr.left).toFixed(1)}px ${(cy - sr.top).toFixed(1)}px`
      }
      const pin = pinRef.current
      if (pin) { m.current.ph = pin.offsetHeight; m.current.hh = parseFloat(getComputedStyle(pin).top) || 0 }
      m.current.dirty = true
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(stage)
    return () => ro.disconnect()
  }, [still, near])

  const render = (p: number) => {
    const a = m.current
    let liters = 0
    PACK_ITEMS.forEach((it, i) => {
      const el = itRefs.current[i]
      const f = a.fly[i]
      if (!el || !f) return
      const st = PACK.start + i * PACK.step
      const u = clamp01((p - st) / PACK.win)
      if (u >= 1) liters += it.liters
      const e = ease(u)
      const lift = 60 + Math.abs(f.dy) * 0.18
      // arco cuadrático: P(e) = 2(1-e)e·C + e²·D, con C = punto medio elevado
      const x = 2 * (1 - e) * e * (f.dx / 2) + e * e * f.dx
      const y = 2 * (1 - e) * e * (f.dy / 2 - lift) + e * e * f.dy
      el.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) rotate(${(it.rot * e).toFixed(2)}deg) scale(${(1 - 0.1 * e).toFixed(3)})`
      const lab = labRefs.current[i]
      if (lab) lab.style.opacity = String(1 - clamp01((p - st) / 0.02))
    })
    const n = Math.round(liters)
    if (a.n !== n) {
      a.n = n
      if (nRef.current) nRef.current.textContent = fmt(t.meter, { n: fmtL(n, lang) })
      const o = odoRef.current
      if (o) { o.style.setProperty('--t', String(Math.floor(n / 10))); o.style.setProperty('--u', String(n % 10)); o.dataset.z = n < 10 ? '1' : '' }
    }
    if (meterBar.current) meterBar.current.style.transform = `scaleX(${(liters / PACK.capacity).toFixed(4)})`

    // tapa: gira -90° sobre la bisagra; a 90° se cambia por la cara exterior, que baja de 90° a 0
    const u = ease(clamp01((p - PACK.lidFrom) / (PACK.lidTo - PACK.lidFrom)))
    const lidOn = u < 0.5, lidA = -180 * u
    const clA = 90 * (1 - clamp01((u - 0.5) * 2))
    if (lidRef.current) { lidRef.current.style.visibility = lidOn ? 'visible' : 'hidden'; lidRef.current.style.transform = `perspective(1600px) rotateY(${lidA.toFixed(2)}deg)` }
    if (lidShade.current) lidShade.current.style.opacity = (0.3 * clamp01(Math.abs(lidA) / 90)).toFixed(3)
    const cl = closedImg.current
    if (cl) { cl.style.visibility = lidOn ? 'hidden' : 'visible'; cl.style.transform = `perspective(1600px) rotateY(${clA.toFixed(2)}deg)` }
    if (closedShade.current) closedShade.current.style.opacity = (0.3 * clamp01(clA / 90)).toFixed(3)
    // cerrada: respiro de escala, sombra y fondo
    const pr = ease(clamp01((p - 0.86) / 0.08))
    if (closedRef.current) closedRef.current.style.transform = `scale(${(1 + 0.04 * pr).toFixed(4)})`
    if (shadowRef.current) { shadowRef.current.style.opacity = String(pr * (p > PACK.lidTo ? 1 : 0)); shadowRef.current.style.transform = `scale(${(1 + 0.04 * pr).toFixed(4)})` }
    if (bgRef.current) bgRef.current.style.opacity = pr.toFixed(3)
    // cerrada: la mochila queda en la mitad izquierda del lienzo; se lleva al centro (x) y entre encabezado y titular (y)
    const ps = ease(clamp01((p - 0.8) / 0.14)) // el desplazamiento empieza con el último tramo del giro de la tapa
    if (stageRef.current) stageRef.current.style.transform = ps ? `translate3d(${((SHIFT / 100) * a.cw * ps).toFixed(1)}px,${(a.dy * ps).toFixed(1)}px,0) scale(${(1 + (a.zoom - 1) * ps).toFixed(4)})` : ''
    const tone = p > 0.86
    if (a.tone !== tone) { a.tone = tone; barRef.current?.classList.toggle('tone', tone) }
    // cierre: título final, precio y CTA
    const e2 = clamp01((p - 0.9) / 0.1)
    const end = endRef.current
    if (end) {
      end.style.opacity = e2.toFixed(3)
      end.style.transform = `translate3d(0,${((1 - e2) * 12).toFixed(1)}px,0)`
      const vis = e2 > 0
      if (a.end !== vis) { a.end = vis; end.style.visibility = vis ? 'visible' : 'hidden' }
    }
  }

  useTick(() => {
    if (still) return
    const sec = secRef.current
    const a = m.current
    if (!sec || !a.fly.length) return
    const r = sec.getBoundingClientRect()
    const vh = window.innerHeight
    if (r.bottom < -vh || r.top > 2 * vh) return
    const p = clamp01((a.hh - r.top) / Math.max(1, r.height - a.ph))
    if (Math.abs(p - a.last) < 1e-4 && !a.dirty) return
    a.last = p; a.dirty = false
    render(p)
  })

  const total = Math.round(PACK_ITEMS.reduce((s, it) => s + it.liters, 0))
  const src = near ? undefined : false
  const hinge = `${PACK.hinge * 100}% 50%`
  const bodyBox = PACK.body
  const boxStyle = (b: number[]): CSSProperties => ({ left: `${b[0] * 100}%`, top: `${b[1] * 100}%`, width: `${b[2] * 100}%`, height: `${b[3] * 100}%` })
  const stageVars = { '--ar': PACK.ratio } as Vars

  return (
    <section ref={secRef} id="prueba" className={`qp-pack ${still ? 'still' : ''} ${closed ? 'is-closed' : ''}`}>
      <div ref={pinRef} className="qp-pin">
        <div ref={bgRef} className="qp-pack-bg" aria-hidden style={{ opacity: still && closed ? 1 : 0 }} />
        <header ref={barRef} className={`qp-pack-head ${still && closed ? 'tone' : ''}`}>
          <div>
            <p className="qp-kick">{t.packKicker}</p>
            <h2 className="qp-h2">{t.packH2}</h2>
          </div>
          <div className="qp-meter">
            <span className="qp-meter-n">
              <span ref={odoRef} className="qp-odo" aria-hidden data-z={(still && closed ? total : 0) < 10 ? '1' : ''} style={odo(still && closed ? total : 0)}>
                {(['t', 'u'] as const).map((k) => (
                  <span key={k} className={`qp-col ${k}`}><span className="qp-strip">{DIG.map((d) => <i key={d}>{d}</i>)}</span></span>
                ))}
              </span>
              <span className="qp-odo-t" aria-hidden>{t.meter.split('{n}')[1]}</span>
              <span ref={nRef} className="qp-sr">{fmt(t.meter, { n: still && closed ? total : 0 })}</span>
            </span>
            <span className="qp-meter-bar" aria-hidden><i ref={meterBar} style={{ transform: `scaleX(${still && closed ? total / PACK.capacity : 0})` }} /></span>
          </div>
        </header>

        {still && (
          <div className="qp-toggle" role="group" aria-label={t.toggleLabel}>
            {t.toggle.map((label, i) => (
              <button key={label} type="button" aria-pressed={closed === (i === 1)} onClick={() => setClosed(i === 1)}>{label}</button>
            ))}
          </div>
        )}

        <div ref={stageRef} className="qp-pk-stage" style={stageVars}>
          <div ref={canvasRef} className="qp-canvas" style={still && closed ? { transform: `translateX(${SHIFT}%)` } : undefined}>
            <Img name="q-pack-cuerpo-fondo" className="qp-ly l-fondo" src={src} />
            <div ref={closedRef} className="qp-ly l-closed" aria-hidden>
              <div ref={shadowRef} className="qp-pk-shadow" style={{ ...boxStyle([bodyBox[0], bodyBox[1] + bodyBox[3] - 0.05, bodyBox[2], 0.08]), opacity: 0 }} />
            </div>
            <Img name="q-pack-cuerpo-borde" className="qp-ly l-borde" src={src} />
            <div ref={lidRef} className="qp-ly l-lid" style={{ transformOrigin: hinge }} aria-hidden>
              <Img name="q-pack-tapa-interior" className="qp-ly" src={src} />
              <div ref={lidShade} className="qp-shade" style={{ ...mask('q-pack-tapa-interior'), opacity: 0, background: '#000' }} />
            </div>
            <div ref={closedImg} className="qp-ly l-cl" style={{ transformOrigin: hinge, visibility: 'hidden' }} aria-hidden>
              <Img name="q-pack-cerrada" className="qp-ly" src={src} />
              <div ref={closedShade} className="qp-shade" style={{ ...mask('q-pack-cerrada'), opacity: 0, background: '#fff' }} />
            </div>
          </div>
          {PACK_ITEMS.map((it, i) => {
            const [name, ...rest] = it.label[lang].split(' · ')
            return (
              <div key={it.id} className="qp-slot" style={{ '--c': i < 4 ? 1 : 3, '--r': (i % 4) + 1 } as Vars}>
                <Img
                  name={it.img}
                  imgRef={(el) => { itRefs.current[i] = el }}
                  className="qp-it"
                  src={src}
                  style={{ '--w': it.cm, '--ar': it.ar } as Vars}
                />
                <span ref={(el) => { labRefs.current[i] = el }} className="qp-lab" aria-hidden>
                  <b>{name}</b><span className="l">{rest.join(' · ')}</span>
                </span>
              </div>
            )
          })}
        </div>

        {!still && (
          <ul className="qp-sr" aria-label={t.packList}>
            {PACK_ITEMS.map((it) => <li key={it.id}>{it.label[lang]}</li>)}
          </ul>
        )}

        <div ref={endRef} className="qp-pack-end dg-lite dg-t-qepi qp-dark" style={still ? undefined : { opacity: 0, visibility: 'hidden' }}>
          <p className="qp-end-t">{t.packEnd}</p>
          <button type="button" className="qp-btn" onClick={() => onAdd(itRefs.current[0])}>{t.packCta}</button>
        </div>
      </div>
      {still && (
        <ul className="qp-list">
          {PACK_ITEMS.map((it) => <li key={it.id}>{it.label[lang]}</li>)}
          <li className="sum">{fmt(t.meter, { n: total })}</li>
        </ul>
      )}
    </section>
  )
}
