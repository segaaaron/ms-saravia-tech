'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { isStill } from '@/components/home/fx/caps'
import { ASSETS, CORE_Y, OFFSETS_URL, PARTS, TOOLS, money } from './data'
import type { Copy } from './data'
import type { DemoLang } from '../types'

export type Frame = (now: number) => boolean | void

// Formato B2 de la solicitud 036. dx/dy = desplazamiento de la posición de despiece (la del archivo)
// a la de ensamblado; ancla = punto de la pieza (coords de la maestra) donde nace la línea guía.
type Off = {
  lienzo_maestra: [number, number]
  ensamblado_recorte?: [number, number, number, number]
  piezas: { id: string; archivo: string; z: number; dx: number; dy: number; ancla: [number, number]; bbox_despiece: [number, number, number, number] }[]
}
type Geo = { shift: number; s: number; narrow: boolean; Ox: number; Oy: number; Ax: number; Ay: number; colX: number; ty: number[] }

const clamp = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v)

// cubic-bezier(x1,y1,x2,y2) por Newton: la misma curva que --ease-mech de CSS.
function bezier(x1: number, y1: number, x2: number, y2: number) {
  return (x: number) => {
    if (x <= 0) return 0
    if (x >= 1) return 1
    let t = x
    for (let i = 0; i < 8; i++) {
      const u = 1 - t
      const err = 3 * x1 * t * u * u + 3 * x2 * t * t * u + t * t * t - x
      const d = 3 * x1 * u * u + 6 * (x2 - x1) * t * u + 3 * (1 - x2) * t * t
      if (Math.abs(d) < 1e-6) break
      t = clamp(t - err / d)
    }
    const u = 1 - t
    return 3 * y1 * t * u * u + 3 * y2 * t * t * u + t * t * t
  }
}
const mech = bezier(0.65, 0, 0.35, 1)

export default function Taller({
  lang, copy, add, onAdd,
}: {
  lang: DemoLang
  copy: Copy
  add: (f: Frame) => () => void
  onAdd: () => void
}) {
  const [off, setOff] = useState<Off | null>(null)
  const [mode, setMode] = useState<'assembled' | 'exploded'>('exploded')
  const secRef = useRef<HTMLElement>(null)
  const pinRef = useRef<HTMLDivElement>(null)
  const headRef = useRef<HTMLDivElement>(null)
  const areaRef = useRef<HTMLDivElement>(null)
  const boxRef = useRef<HTMLDivElement>(null)
  const blueRef = useRef<HTMLDivElement>(null)
  const fichaRef = useRef<HTMLDivElement>(null)
  const hintRef = useRef<HTMLDivElement>(null)
  const pcRefs = useRef<(HTMLImageElement | null)[]>([])
  const pathRefs = useRef<(SVGPathElement | null)[]>([])
  const sqRefs = useRef<(SVGRectElement | null)[]>([])
  const lblRefs = useRef<(HTMLDivElement | null)[]>([])
  const geo = useRef<Geo | null>(null)
  const sec = useRef({ top: 0, range: 1, hh: 0, headB: 0 })
  const headOn = useRef(false)
  const dirty = useRef(true)
  const stillRef = useRef(false)
  const modeRef = useRef(mode)
  modeRef.current = mode

  // Los offsets se leen del JSON: al sustituir los recursos reales no se toca el código.
  useEffect(() => {
    let live = true
    fetch(OFFSETS_URL)
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((j: Off) => { if (live) setOff(j) })
      .catch(() => { if (live) setOff(null) })
    return () => { live = false }
  }, [])

  const partOf = (id: string) => PARTS.find((p) => p.id === id)

  // Geometría: se mide solo al cambiar el tamaño (no en cada fotograma).
  const layout = useCallback(() => {
    const area = areaRef.current, box = boxRef.current, secEl = secRef.current, pin = pinRef.current
    if (!area || !box || !off || !secEl || !pin) return
    stillRef.current = isStill()
    const aw = area.clientWidth, ah = area.clientHeight
    const [W, H] = off.lienzo_maestra
    const narrow = aw < 700
    const [y0, y1] = CORE_Y
    const coreH = y1 - y0
    let s: number, Ox: number, Oy: number, Ax: number, Ay: number, colX = 0
    if (!narrow) {
      s = Math.min(aw / W, ah / H); Ox = (W * s) / 2; Oy = (H * s) / 2; Ax = aw / 2; Ay = ah / 2
    } else {
      // En móvil el conjunto gira 90° y el taladro queda vertical, apuntando arriba.
      s = Math.min(ah / W, (aw - 150 - 24) / coreH)
      Ox = (W * s) / 2; Oy = (((y0 + y1) / 2) * s); Ax = 8 + (coreH * s) / 2; Ay = ah / 2
      colX = Ax + (coreH * s) / 2 + 14
    }
    // Al ensamblarse, el taladro se centra en el escenario (en despiece usa todo el lienzo).
    const rc = off.ensamblado_recorte
    const shift = !narrow && rc ? (W / 2 - (rc[0] + rc[2] / 2)) * s : 0
    const ty: number[] = []
    geo.current = { shift, s, narrow, Ox, Oy, Ax, Ay, colX, ty }
    box.style.width = W * s + 'px'
    box.style.height = H * s + 'px'
    box.style.left = Ax - Ox + 'px'
    box.style.top = Ay - Oy + 'px'
    box.style.transformOrigin = `${Ox}px ${Oy}px`
    const map = (x: number, y: number): [number, number] => {
      const vx = x * s - Ox, vy = y * s - Oy
      return narrow ? [Ax - vy, Ay + vx] : [Ax + vx, Ay + vy]
    }
    off.piezas.forEach((pz, i) => {
      const part = partOf(pz.id), el = lblRefs.current[i]
      if (!part || !el) return
      if (narrow) {
        const [, cy] = map(pz.bbox_despiece[0] + pz.bbox_despiece[2] / 2, pz.bbox_despiece[1] + pz.bbox_despiece[3] / 2)
        ty[i] = cy + part.mOff
        el.dataset.side = 'mid'; el.dataset.align = 'start'
      } else {
        const [lx, ly] = map(part.lx, part.ly)
        el.style.left = lx + 'px'; el.style.top = ly + 'px'
        el.dataset.side = part.side; el.dataset.align = part.align
      }
    })
    if (narrow) {
      // Los rótulos no se pisan: de arriba abajo, cada uno empieza tras el anterior; si el último
      // se pasa del área (la ficha vive debajo), todo el bloque sube. La guía hace un codo hasta su rótulo.
      const order = off.piezas.map((_, i) => i).sort((a, b) => ty[a] - ty[b])
      const GAP = 6
      // Si ni así caben (pantalla baja), se muestran solo número y nombre; las notas siguen en la lista accesible.
      areaRef.current?.removeAttribute('data-compact')
      const hSum = () => off.piezas.reduce((n, _, i) => n + ((lblRefs.current[i]?.firstElementChild as HTMLElement | null)?.offsetHeight ?? 0) + GAP, 0)
      if (hSum() > ah) areaRef.current?.setAttribute('data-compact', '')
      const hOf = (i: number) => (lblRefs.current[i]?.firstElementChild as HTMLElement | null)?.offsetHeight ?? 0
      let y = -Infinity
      order.forEach((i) => { ty[i] = Math.max(ty[i], y); y = ty[i] + hOf(i) + GAP })
      const over = y - GAP - ah
      if (over > 0) {
        order.forEach((i) => { ty[i] -= over })
        // ni por encima del área ni sobre el rótulo anterior
        let floor = 0
        order.forEach((i) => { ty[i] = Math.max(ty[i], floor); floor = ty[i] + hOf(i) + GAP })
      }
      off.piezas.forEach((pz, i) => { const el = lblRefs.current[i]; if (el) { el.style.left = colX + 'px'; el.style.top = ty[i] + 'px' } })
    }
    // hh = lo que la cabecera fija ocupa: la escena empieza a fijarse cuando el taller llega a esa línea.
    const head = headRef.current
    sec.current = {
      top: secEl.getBoundingClientRect().top + window.scrollY, range: Math.max(1, secEl.offsetHeight - pin.offsetHeight),
      hh: parseFloat(getComputedStyle(pin).top) || 0,
      headB: head ? (head.offsetTop + head.offsetHeight) / Math.max(1, pin.clientHeight) : 0,
    }
    dirty.current = true
  }, [off])

  useEffect(() => {
    layout()
    const ro = new ResizeObserver(layout)
    if (areaRef.current) ro.observe(areaRef.current)
    window.addEventListener('resize', layout)
    document.fonts?.ready.then(layout)
    return () => { ro.disconnect(); window.removeEventListener('resize', layout) }
  }, [layout])

  // Un solo fotograma de la escena: lee `p` y escribe transform/opacity directamente.
  const lastP = useRef(-1)
  const frame = useCallback<Frame>(() => {
    const g = geo.current, box = boxRef.current
    if (!off || !g || !box) return
    const p = stillRef.current ? (modeRef.current === 'exploded' ? 0.7 : 1) : clamp((window.scrollY - sec.current.top + sec.current.hh) / sec.current.range)
    if (p === lastP.current && !dirty.current) return
    lastP.current = p; dirty.current = false
    const { shift, s, narrow, Ox, Oy, Ax, Ay, colX, ty } = g
    const gather = 1 - mech(clamp((p - 0.06) / 0.53)) * (1 - mech(clamp((p - 0.86) / 0.1)))
    const sh = shift * gather
    const map = (x: number, y: number, dx = 0): [number, number] => {
      const vx = x * s - Ox, vy = y * s - Oy
      return narrow ? [Ax - vy, Ay + vx] : [Ax + vx + dx, Ay + vy]
    }
    // Telón de plano: el azul baja desde arriba, y al final sigue bajando y destapa el naranja.
    // Solo transform: el fondo nunca se interpola, así que no existe el granate intermedio.
    const c = mech(clamp(p / 0.08))
    const e = mech(clamp((p - 0.94) / 0.06))
    if (blueRef.current) blueRef.current.style.transform = `translateY(${((c - 1 + e) * 100).toFixed(2)}%)`
    // La cabecera pasa a hueso cuando el borde del telón cruza su base.
    const on = c > sec.current.headB && e < sec.current.headB
    if (on !== headOn.current && headRef.current) { headOn.current = on; headRef.current.toggleAttribute('data-on', on) }
    if (hintRef.current) hintRef.current.style.opacity = String(1 - clamp(p / 0.05))
    const click = p > 0.96 ? 1 + 0.015 * (1 - (p - 0.96) / 0.04) : 1
    box.style.transform = `${narrow ? 'rotate(90deg) ' : `translateX(${sh.toFixed(2)}px) `}scale(${click})`

    const ret = mech(clamp((p - 0.86) / 0.1))
    const exitA = 1 - clamp((p - 0.84) / 0.04)
    off.piezas.forEach((pz, i) => {
      const e = mech(clamp((p - 0.06 - i * 0.025) / 0.38)) * (1 - ret)
      const k = 1 - e
      const img = pcRefs.current[i]
      if (img) img.style.transform = `translate3d(${(pz.dx * k * s).toFixed(2)}px,${(pz.dy * k * s).toFixed(2)}px,0)`
      const part = partOf(pz.id)
      const path = pathRefs.current[i], sq = sqRefs.current[i], lbl = lblRefs.current[i]
      if (!part || !path || !sq || !lbl) return
      const prog = clamp((p - (0.3 + i * 0.04)) / 0.1)
      const [ax, ay] = map(pz.ancla[0] + pz.dx * k, pz.ancla[1] + pz.dy * k, sh)
      let d: string
      if (narrow) {
        const ex = colX - 7, tyy = ty[i] + 10
        d = `M${ax.toFixed(1)} ${ay.toFixed(1)}H${ex.toFixed(1)}V${tyy.toFixed(1)}H${colX.toFixed(1)}`
      } else {
        const [lx, ly] = map(part.lx, part.ly)
        d = `M${ax.toFixed(1)} ${ay.toFixed(1)}V${ly.toFixed(1)}H${lx.toFixed(1)}`
      }
      path.setAttribute('d', d)
      path.style.strokeDashoffset = String(1 - prog)
      path.style.opacity = String(prog > 0 ? exitA : 0)
      sq.setAttribute('x', (ax - 3).toFixed(1)); sq.setAttribute('y', (ay - 3).toFixed(1))
      sq.style.opacity = String(prog > 0 ? exitA : 0)
      const li = clamp((prog - 0.8) / 0.2) * exitA
      const inner = lbl.firstElementChild as HTMLElement | null
      if (inner) { inner.style.opacity = String(li); inner.style.transform = `translateY(${((1 - clamp((prog - 0.8) / 0.2)) * 8).toFixed(1)}px)` }
    })
    const f = fichaRef.current
    if (f) {
      const a = clamp((p - 0.89) / 0.05)
      f.style.opacity = String(a)
      f.style.transform = `translateY(${((1 - a) * 12).toFixed(1)}px)`
      f.inert = a < 0.5
    }
  }, [off])

  useEffect(() => add(frame), [add, frame])
  // add() es idempotente y despierta el bucle: sin esto, con movimiento reducido el conmutador no repinta hasta el siguiente scroll.
  useEffect(() => { dirty.current = true; add(frame) }, [mode, add, frame])

  const flip = (m: 'assembled' | 'exploded') => {
    setMode(m)
    areaRef.current?.animate({ opacity: [0, 1] }, { duration: 150 })
  }

  return (
    <>
      <a href="#kits" className="esc-skip">{copy.skip}</a>
      <section id="taller" ref={secRef} className="esc-taller" aria-labelledby="taller-h">
        <div ref={pinRef} className="esc-pin">
          <div ref={blueRef} className="esc-blue" aria-hidden="true"><div className="esc-grid" /></div>
          <div ref={headRef} className="esc-thead">
            <span className="esc-kicker">{copy.tallerKicker}</span>
            <h2 id="taller-h" className="esc-cond">{copy.tallerH2}</h2>
            <div className="esc-toggle" role="group" aria-label={copy.parts}>
              <button type="button" aria-pressed={mode === 'assembled'} onClick={() => flip('assembled')}>{copy.assembled}</button>
              <button type="button" aria-pressed={mode === 'exploded'} onClick={() => flip('exploded')}>{copy.exploded}</button>
            </div>
          </div>
          <div ref={areaRef} className="esc-area">
            {off && (
              <>
                <div ref={boxRef} className="esc-stagebox" aria-hidden="true">
                  {off.piezas.map((pz, i) => (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img key={pz.id} ref={(el) => { pcRefs.current[i] = el }} className="esc-pc" style={{ zIndex: pz.z }}
                      src={ASSETS + pz.archivo.replace(/\.png$/, '.webp')} alt="" loading="lazy" decoding="async" draggable={false} />
                  ))}
                </div>
                <svg className="esc-lines" aria-hidden="true">
                  {off.piezas.map((pz, i) => (
                    <g key={pz.id}>
                      <path ref={(el) => { pathRefs.current[i] = el }} pathLength={1} style={{ strokeDasharray: 1, strokeDashoffset: 1, opacity: 0 }} />
                      <rect ref={(el) => { sqRefs.current[i] = el }} width="6" height="6" style={{ opacity: 0 }} />
                    </g>
                  ))}
                </svg>
                {off.piezas.map((pz, i) => {
                  const part = partOf(pz.id)
                  if (!part) return null
                  return (
                    <div key={pz.id} ref={(el) => { lblRefs.current[i] = el }} className="esc-lbl" aria-hidden="true">
                      <div>
                        <span className="num">{pz.id}</span>
                        <span className="nm">{part.name[lang]}</span>
                        <span className="nt">{part.note[lang]}</span>
                      </div>
                    </div>
                  )
                })}
              </>
            )}
          </div>
          <div ref={hintRef} className="esc-hint2" aria-hidden="true">{copy.scrollHint} ↓</div>
          <div ref={fichaRef} className="esc-ficha dg-lite dg-r-screws dg-t-escuadra" inert>
            <div className="big"><b>{money(TOOLS[0].price, lang)}</b>{copy.ficha}</div>
            <div className="small">{copy.fichaSub}</div>
            <button type="button" className="esc-btn sig" onClick={onAdd}>{copy.tallerCta}</button>
          </div>
        </div>
        <ol className="esc-sr" aria-label={copy.parts}>
          {PARTS.map((p) => (
            <li key={p.id}>{p.id}. {p.name[lang]}: {p.note[lang]}</li>
          ))}
        </ol>
      </section>
    </>
  )
}
