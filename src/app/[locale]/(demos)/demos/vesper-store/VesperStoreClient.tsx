'use client'

import { Emo } from '../_fx/Emo'
import MaskIcon from '../_fx/MaskIcon'
import { useEffect, useRef, useState, type CSSProperties, type ChangeEvent, type MouseEvent as ReactMouseEvent } from 'react'
import { isStill } from '@/components/home/fx/caps'
import './vesper.css'
import Catalog, { type Prod } from './Catalog'
import FilterBar from './FilterBar'
import Categories from './Categories'
import VesperFooterClose from './Footer'
import Odometer from './Odometer'
import PayCard from './PayCard'
import BoxSeq from './BoxSeq'
import dynamic from 'next/dynamic'
import { Link } from '@/i18n/navigation'
import { VS_AVAILABLE, catPhoto, boxFrame, preloadBox } from './assets'

/* Fecha de hace `d` días: los pedidos de la demo siempre son recientes. */
const rel = (d: number, loc: string) => new Date(Date.now() - d * 864e5).toLocaleDateString(loc, { day: 'numeric', month: 'short', year: 'numeric' })
const WatchViewer = dynamic(() => import('./WatchViewer'), { ssr: false })
import type { DemoLang } from '../types'

/* ============================================================
   VESPER — Tienda (demo). Port nativo Next.js del diseño
   original .dc.html, misma info y mismo diseño. Bilingüe
   (es/en) según el sitio; el toggle interno EN/ES conmuta.
   ============================================================ */

function Switch({ on, label, onToggle }: { on: boolean; label: string; onToggle: () => void }) {
  return (
    <button role="switch" aria-checked={on} aria-label={label} onClick={onToggle} style={{ position: 'relative', flexShrink: 0, width: 46, height: 26, padding: 0, border: 'none', borderRadius: 30, cursor: 'pointer', background: on ? 'var(--ink)' : 'var(--field)', transition: 'background .2s' }}>
      <span style={{ position: 'absolute', top: 3, left: on ? 23 : 3, width: 20, height: 20, background: on ? 'var(--on-ink)' : '#fff', borderRadius: '50%', transition: 'left .2s' }} />
    </button>
  )
}

/* ============================================================
   «Arma el look» — momento de la tienda (plan §3.4).
   Bodegón cenital con 5 recortes sobre fondo liso. Las piezas entran desde el borde del lienzo a su sitio
   (480 ms, cubic-bezier(.23,1,.32,1), escalonado de 60 ms) al llegar a la vista y al cambiar de look; el contador
   suma en vivo. UN SOLO requestAnimationFrame (`run`) mueve todo y solo escribe `transform`/`opacity` en los nodos
   (sin estado de React por fotograma). Con movimiento reducido todo está en su estado final y los controles
   (pestañas, añadir pieza, añadir look) siguen funcionando. Cada pieza es un <button>: teclado completo.
   ============================================================ */
type LookPiece = { id: string; img: string; ar: number; l: number; t: number; h: number; ml: number; mt: number; mh: number; from: 'left' | 'right' | 'top' | 'bottom'; lab: 'l' | 'c' | 'r'; z: number }
type Look = { key: 'ciudad' | 'noche'; bg: string; ink: string; mH: number; pieces: LookPiece[] }
// ar = ancho/alto del recorte. l/t/h en % del lienzo (escritorio); ml/mt/mh en móvil.
const LOOKS: Look[] = [
  { key: 'ciudad', bg: '#ece6dc', ink: '#171717', mH: 138.2, pieces: [
    { id: 'p1', img: 'look-abrigo', ar: 0.654, l: 4.15, t: 8.60, h: 82.80, ml: 12.60, mt: 9.12, mh: 44.43, from: 'left', lab: 'l', z: 2 },
    { id: 'p5', img: 'look-camisa', ar: 0.857, l: 32.83, t: 23.00, h: 54.00, ml: 12.60, mt: 59.04, mh: 31.84, from: 'top', lab: 'c', z: 3 },
    { id: 'p7', img: 'look-pantalon', ar: 0.44, l: 57.70, t: 11.00, h: 78.00, ml: 60.40, mt: 9.12, mh: 44.43, from: 'bottom', lab: 'c', z: 2 },
    { id: 'p3', img: 'look-sneaker-aero', ar: 2.35, l: 76.79, t: 23.01, h: 16.79, ml: 57.90, mt: 59.04, mh: 9.08, from: 'right', lab: 'r', z: 4 },
    { id: 'p9', img: 'look-reloj', ar: 0.46, l: 82.76, t: 44.99, h: 32.00, ml: 67.20, mt: 73.63, mh: 17.26, from: 'right', lab: 'r', z: 4 },
  ] },
  { key: 'noche', bg: '#16161a', ink: '#f6f5f3', mH: 127.4, pieces: [
    { id: 'p2', img: 'look-chaqueta', ar: 0.79, l: 4.15, t: 15.00, h: 70.00, ml: 12.60, mt: 9.89, mh: 42.86, from: 'left', lab: 'l', z: 2 },
    { id: 'p6', img: 'look-punto', ar: 0.95, l: 33.38, t: 25.00, h: 50.00, ml: 12.60, mt: 58.71, mh: 31.40, from: 'top', lab: 'c', z: 3 },
    { id: 'p7', img: 'look-pantalon', ar: 0.44, l: 58.84, t: 11.00, h: 78.00, ml: 63.30, mt: 9.89, mh: 42.86, from: 'bottom', lab: 'c', z: 2 },
    { id: 'p4', img: 'look-sneaker-runner', ar: 2.32, l: 77.93, t: 24.41, h: 15.98, ml: 58.20, mt: 58.71, mh: 9.88, from: 'right', lab: 'r', z: 4 },
    { id: 'p8', img: 'look-bolso', ar: 0.9, l: 80.37, t: 45.59, h: 30.00, ml: 63.90, mt: 74.57, mh: 15.54, from: 'right', lab: 'r', z: 4 },
  ] },
]
const LOOK_DISCOUNT = 0.1
const bez = (x1: number, y1: number, x2: number, y2: number) => {
  // solucionador cúbico simple (Newton) de cubic-bezier(x1,y1,x2,y2) para t en [0,1]
  const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx
  const cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by
  const sx = (t: number) => ((ax * t + bx) * t + cx) * t
  const sy = (t: number) => ((ay * t + by) * t + cy) * t
  const dx = (t: number) => (3 * ax * t + 2 * bx) * t + cx
  return (x: number) => {
    let t = x
    for (let i = 0; i < 6; i++) { const e = sx(t) - x; const d = dx(t); if (Math.abs(e) < 1e-4 || !d) break; t -= e / d }
    return sy(Math.min(1, Math.max(0, t)))
  }
}
const easeOut = bez(0.23, 1, 0.32, 1)

function LookBuilder({ c, catalog, fmt, onPiece, onLook, cartRef }: {
  c: typeof es
  catalog: Product[]
  fmt: (n: number) => string
  onPiece: (id: string, size: string) => void
  onLook: (ids: { id: string; size: string }[]) => void
  cartRef: React.RefObject<HTMLButtonElement | null>
}) {
  const [look, setLook] = useState<0 | 1>(0)
  const boardRef = useRef<HTMLDivElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const pieceRefs = useRef<(HTMLButtonElement | null)[]>([])
  const totalRef = useRef<HTMLSpanElement>(null)
  const wordRef = useRef<HTMLSpanElement>(null)
  const [userPaused, setUserPaused] = useState(false)
  const [auto, setAuto] = useState(false)   // avance automático cada 6 s; apagado con movimiento reducido
  const [hold, setHold] = useState(false)   // cursor o foco dentro
  useEffect(() => { setAuto(!isStill()) }, [])
  // Palabra gigante: ocupa el ancho del lienzo (96 %) sin pasar del 74 % de su alto.
  useEffect(() => {
    const st = stageRef.current, w = wordRef.current
    if (!st || !w) return
    const fit = () => {
      w.style.fontSize = '100px'
      const k = Math.min((st.clientWidth * 0.96) / w.offsetWidth, (st.clientHeight * 0.74) / 100)
      w.style.fontSize = Math.floor(100 * k) + 'px'
    }
    fit()
    const ro = new ResizeObserver(fit); ro.observe(st)
    document.fonts?.ready.then(fit)
    return () => ro.disconnect()
  }, [look])
  // Pausa el avance cuando el héroe sale de pantalla.
  useEffect(() => {
    const b = boardRef.current
    if (!b) return
    const io = new IntersectionObserver(([e]) => { b.dataset.off = e.isIntersecting ? '' : '1' }, { threshold: 0.2 })
    io.observe(b)
    return () => io.disconnect()
  }, [])
  const cancels = useRef(new Set<() => void>())
  const seen = useRef(false)
  const L = LOOKS[look]
  const byId = (id: string) => catalog.find((p) => p.id === id)
  const sizeFor = (p: Product) => { const ok = p.sizes.filter((z) => z.stock > 0); return (ok.find((z) => z.label === 'M' || z.label === '42') ?? ok[Math.floor(ok.length / 2)] ?? p.sizes[0]).label }
  const items = L.pieces.map((pc) => ({ pc, p: byId(pc.id) })).filter((x): x is { pc: LookPiece; p: Product } => !!x.p)
  const total = items.reduce((sum, x) => sum + x.p.price, 0)
  const totalRefVal = useRef(total)
  totalRefVal.current = total
  const fmtRef = useRef(fmt)
  fmtRef.current = fmt

  // Un solo rAF por animación; `run` devuelve la cancelación y se limpia al desmontar.
  const run = (ms: number, frame: (elapsed: number) => void, done?: () => void) => {
    let raf = 0
    const t0 = performance.now()
    const tick = (now: number) => {
      const el = now - t0
      frame(Math.min(el, ms))
      if (el < ms) raf = requestAnimationFrame(tick)
      else { cancels.current.delete(cancel); done?.() }
    }
    const cancel = () => cancelAnimationFrame(raf)
    cancels.current.add(cancel)
    raf = requestAnimationFrame(tick)
    return cancel
  }
  useEffect(() => { const cs = cancels.current; return () => { cs.forEach((f) => f()); cs.clear() } }, [])

  const setFinal = () => {
    pieceRefs.current.forEach((el) => { if (el) { el.style.transform = ''; el.style.opacity = '' } })
    if (totalRef.current) totalRef.current.textContent = fmtRef.current(totalRefVal.current)
  }
  const play = () => {
    const board = boardRef.current
    if (!board || isStill()) { setFinal(); return }
    cancels.current.forEach((f) => f()); cancels.current.clear()
    const br = board.getBoundingClientRect()
    const els = pieceRefs.current
    const off = els.map((el) => {
      if (!el) return { x: 0, y: 0 }
      const r = el.getBoundingClientRect()
      return { x: 0, y: br.top - r.bottom } // todas caen desde arriba
    })
    const STAG = 60, DUR = 700
    run(DUR + STAG * (els.length - 1), (elapsed) => {
      let prog = 0
      els.forEach((el, i) => {
        if (!el) return
        const u = Math.min(1, Math.max(0, (elapsed - i * STAG) / DUR)); const e = easeOut(u)
        el.style.transform = 'translate3d(' + (off[i].x * (1 - e)).toFixed(1) + 'px,' + (off[i].y * (1 - e)).toFixed(1) + 'px,0)'
        el.style.opacity = String(Math.min(1, u * 2.2))
        prog += e
      })
      if (totalRef.current) totalRef.current.textContent = fmtRef.current(Math.round(totalRefVal.current * (prog / els.length)))
    }, setFinal)
  }
  const playRef = useRef(play)
  playRef.current = play

  // Entrada al llegar a la vista (una vez) y cada vez que cambia el look.
  useEffect(() => {
    const board = boardRef.current
    if (!board) return
    if (isStill() || !('IntersectionObserver' in window)) { setFinal(); return }
    if (seen.current) { playRef.current(); return }
    // oculto hasta que llegue a la vista (antes del primer pintado de esa zona)
    pieceRefs.current.forEach((el) => { if (el) el.style.opacity = '0' })
    if (totalRef.current) totalRef.current.textContent = fmtRef.current(0)
    const io = new IntersectionObserver((es2) => { if (es2.some((x) => x.isIntersecting)) { seen.current = true; io.disconnect(); playRef.current() } }, { threshold: 0.35 })
    io.observe(board)
    return () => io.disconnect()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [look])

  const fly = (pc: LookPiece, p: Product, size: string) => {
    const el = pieceRefs.current[L.pieces.indexOf(pc)]
    const cart = cartRef.current
    if (!el || !cart || isStill()) { onPiece(p.id, size); return }
    const a = el.getBoundingClientRect(), b = cart.getBoundingClientRect()
    const img = document.createElement('img')
    img.src = img_src(pc.img); img.alt = ''
    Object.assign(img.style, { position: 'fixed', left: a.left + 'px', top: a.top + 'px', width: a.width + 'px', height: a.height + 'px', zIndex: '110', pointerEvents: 'none', willChange: 'transform,opacity', objectFit: 'contain' })
    document.body.appendChild(img)
    const dx = b.left + b.width / 2 - (a.left + a.width / 2), dy = b.top + b.height / 2 - (a.top + a.height / 2)
    run(480, (t) => {
      const e = easeOut(t / 480)
      img.style.transform = 'translate3d(' + (dx * e).toFixed(1) + 'px,' + (dy * e).toFixed(1) + 'px,0) scale(' + (1 - 0.9 * e).toFixed(3) + ')'
      img.style.opacity = String(1 - 0.4 * e)
    }, () => { img.remove(); onPiece(p.id, size) })
  }
  const onTabKey = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); const n = (look === 0 ? 1 : 0) as 0 | 1; goLook(n); requestAnimationFrame(() => document.getElementById('vs-look-tab-' + n)?.focus()) }
  }
  // Cambio de look: las prendas salen hacia arriba (240 ms) y el nuevo look entra cayendo de 60 en 60 ms.
  const changing = useRef(false)
  const goLook = (n: 0 | 1) => {
    if (n === look || changing.current) return
    if (isStill()) { setLook(n); return }
    changing.current = true
    cancels.current.forEach((f) => f()); cancels.current.clear()
    const els = pieceRefs.current, up = -(stageRef.current?.clientHeight ?? 400) * 0.22
    run(240, (t) => { const e = t / 240; els.forEach((el) => { if (el) { el.style.transform = 'translate3d(0,' + (up * e).toFixed(1) + 'px,0)'; el.style.opacity = String(1 - e) } }) }, () => { changing.current = false; setLook(n) })
  }
  const lookName = c.lookNames[L.key]
  const running = auto && !userPaused && !hold
  return (
    <section id="top" aria-labelledby="vs-look-h" className={'vs-hero dg-t-vesper' + (L.key === 'noche' ? ' dg-t-vesper-d' : '')} style={{ background: L.bg, color: L.ink, ['--hink' as string]: L.ink, ['--hbg' as string]: L.bg, transition: 'background 600ms var(--d-ease-out,ease)' }}
      onMouseEnter={() => setHold(true)} onMouseLeave={() => setHold(false)} onFocus={() => setHold(true)} onBlur={() => setHold(false)}>
      <div ref={boardRef} className="vs-board vs-hboard" data-run={running ? '1' : '0'} style={{ ['--ring' as string]: L.ink, ['--mar' as string]: '100 / ' + L.mH }}>
        <div className="vs-htop">
          <div style={{ maxWidth: 520 }}>
            <div style={{ fontSize: 12, letterSpacing: '.18em', textTransform: 'uppercase', fontWeight: 600, opacity: .7, marginBottom: 6 }}>{String(look + 1).padStart(2, '0')} / 0{LOOKS.length}</div>
            <h2 id="vs-look-h" key={look} className="vs-hname" style={{ ...H2, color: 'inherit', fontSize: 'clamp(40px,5.4vw,78px)', lineHeight: 1 }}>{c.lookTitle === 'Arma el look' ? <>Edición <i>{lookName}</i></> : <><i>{lookName}</i> edit</>}</h2>
          </div>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <div role="tablist" aria-label={c.lookTabs} style={{ display: 'flex', gap: 8 }}>
              {LOOKS.map((lk, i) => (
                <button key={lk.key} id={'vs-look-tab-' + i} role="tab" aria-selected={look === i} aria-controls="vs-look-panel" tabIndex={look === i ? 0 : -1} onKeyDown={onTabKey} onClick={() => goLook(i as 0 | 1)} className="vs-htab dg" data-on={look === i ? '1' : '0'}>
                  {c.lookNames[lk.key]}
                  {look === i && auto && !userPaused && <i key={look} className="vs-prog" onAnimationEnd={() => goLook((look === 0 ? 1 : 0) as 0 | 1)} />}
                </button>
              ))}
            </div>
            {auto && <button type="button" className="vs-htab dg" aria-pressed={userPaused} aria-label={userPaused ? c.playCarousel : c.pauseCarousel} onClick={() => setUserPaused((v) => !v)} style={{ width: 44, padding: 0, justifyContent: 'center' }}>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">{userPaused ? <path d="M7 4.5v15l13-7.5z" /> : <path d="M6 4h4v16H6zM14 4h4v16h-4z" />}</svg>
            </button>}
          </div>
        </div>
        <div ref={stageRef} id="vs-look-panel" role="tabpanel" aria-labelledby={'vs-look-tab-' + look} className="vs-hstage">
          <div aria-hidden className="vs-word"><span key={look} ref={wordRef} data-w={c.lookWords[L.key]} style={{ color: L.ink }} /></div>
          {items.map(({ pc, p }, i) => {
            const size = sizeFor(p)
            return (
              <button key={L.key + pc.id} ref={(el) => { pieceRefs.current[i] = el }} className="vs-pc" onClick={() => fly(pc, p, size)} aria-label={c.pieceAdd + ': ' + (c.data.prodName[p.id] ?? p.name) + ', ' + fmt(p.price) + ', ' + c.sizeLabel + ' ' + (d_size(c, size))}
                style={{ ['--l' as string]: pc.l + '%', ['--tn' as string]: pc.t, ['--hn' as string]: pc.h, ['--t' as string]: pc.t + '%', ['--h' as string]: pc.h + '%', ['--ml' as string]: pc.ml + '%', ['--mt' as string]: pc.mt + '%', ['--mh' as string]: pc.mh + '%', aspectRatio: String(pc.ar), zIndex: pc.z }}>
                <span className="vs-pi"><i style={{ ['--im' as string]: 'url(' + img_src(pc.img) + ')' }} /></span>
                <span className={'vs-pl vs-pl-' + pc.lab}><b>{c.data.prodName[p.id] ?? p.name}</b><span>{fmt(p.price)} · {c.sizeLabel} {d_size(c, size)}</span></span>
              </button>
            )
          })}
        </div>
        <div className="vs-hbot">
          <div aria-live="polite" style={{ fontSize: 15 }}>
            <b style={{ fontWeight: 600 }}>{lookName}</b> · {items.length} {c.lookPieces} · <span ref={totalRef} style={{ fontWeight: 700, fontVariantNumeric: 'tabular-nums' }}>{fmt(total)}</span>
            <span style={{ fontSize: 13, opacity: .8, marginLeft: 10 }}>{c.lookSave}</span>
            <div style={{ fontSize: 12.5, opacity: .68, marginTop: 3 }}>{c.lookTitle} · {c.ann}</div>
          </div>
          <button onClick={() => onLook(items.map(({ p }) => ({ id: p.id, size: sizeFor(p) })))} className="vs-hcta">{c.lookAdd} · {fmt(Math.round(total * (1 - LOOK_DISCOUNT)))}</button>
        </div>
      </div>
    </section>
  )
}
// Reseñas: una sola cita grande en Bodoni con la miniatura de la prenda; rota cada 6 s con pausa.
function ReviewQuote({ c, reviews }: { c: typeof es; reviews: { text: string; meta: string; name: string; avatar: string; photos: string[] }[] }) {
  const [i, setI] = useState(0)
  const [auto, setAuto] = useState(false)
  const [hold, setHold] = useState(false)
  useEffect(() => { setAuto(!isStill()) }, [])
  useEffect(() => {
    if (!auto || hold) return
    const id = setInterval(() => { if (document.visibilityState === 'visible') setI((v) => (v + 1) % reviews.length) }, 6000)
    return () => clearInterval(id)
  }, [auto, hold, reviews.length])
  const r = reviews[i]
  return (
    <section aria-label={c.reviewsTitle} onMouseEnter={() => setHold(true)} onMouseLeave={() => setHold(false)} onFocus={() => setHold(true)} onBlur={() => setHold(false)} style={{ maxWidth: 1300, margin: '0 auto', padding: 'clamp(56px,8vw,110px) 28px 20px' }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) minmax(0,3fr)', gap: 'clamp(24px,5vw,72px)', alignItems: 'center' }} className="vs-quote">
        <div key={'p' + i} style={{ aspectRatio: '4/5', background: 'var(--surface3)', borderRadius: 4, overflow: 'hidden', animation: 'fadeUp .6s ease both' }}><div style={{ width: '100%', height: '100%', background: 'url(' + r.photos[0] + ') center/cover' }} /></div>
        <figure key={'q' + i} style={{ margin: 0, animation: 'fadeUp .6s ease both' }}>
          <div aria-hidden style={{ color: 'var(--star)', letterSpacing: 3, fontSize: 15, marginBottom: 18 }}>★★★★★</div>
          <blockquote style={{ margin: 0, fontFamily: 'var(--f-bodoni),serif', fontWeight: 500, fontSize: 'clamp(26px,3.6vw,50px)', lineHeight: 1.15, letterSpacing: '-.01em', textWrap: 'balance' }}>“{r.text}”</blockquote>
          <figcaption style={{ marginTop: 24, display: 'flex', alignItems: 'center', gap: 14, fontSize: 14 }}><b style={{ fontWeight: 600 }}>{r.name}</b><span style={{ color: 'var(--muted)' }}>{r.meta}</span></figcaption>
          <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginTop: 14 }}>
            {reviews.map((_, k) => <button key={k} onClick={() => setI(k)} aria-label={String(k + 1)} aria-current={k === i ? 'true' : undefined} style={{ height: 44, padding: '0 6px', border: 'none', background: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center' }}><span style={{ display: 'block', height: 3, width: k === i ? 34 : 18, background: 'var(--ink)', opacity: k === i ? 1 : .25, transition: 'all .3s' }} /></button>)}
            {auto && <button onClick={() => setAuto(false)} aria-label={c.pauseCarousel} style={{ marginLeft: 8, minHeight: 44, padding: '0 10px', border: 'none', background: 'none', color: 'var(--muted)', cursor: 'pointer', fontSize: 12.5 }}>{c.pauseCarousel}</button>}
          </div>
        </figure>
      </div>
    </section>
  )
}
const img_src = (id: string) => '/demos/vesper-store/' + id + '.webp'
const d_size = (c: typeof es, label: string) => c.data.size[label] ?? label


// Validaciones del pago (demo): email, tarjeta (13-19 dígitos + Luhn), vencimiento MM/AA futuro y CVC 3-4.
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const luhn = (d: string) => { let sum = 0; for (let i = 0; i < d.length; i++) { let n = +d[d.length - 1 - i]; if (i % 2) { n *= 2; if (n > 9) n -= 9 } sum += n } return sum % 10 === 0 }
const cardOk = (v: string) => { const d = v.replace(/[\s-]/g, ''); return /^\d{13,19}$/.test(d) && luhn(d) }
const expOk = (v: string) => {
  const m = /^(\d{2})\s*\/\s*(\d{2})$/.exec(v.trim()); if (!m) return false
  const mo = +m[1], yr = 2000 + +m[2]; if (mo < 1 || mo > 12) return false
  const now = new Date(); return yr > now.getFullYear() || (yr === now.getFullYear() && mo >= now.getMonth() + 1)
}
type CoKey = 'email' | 'first' | 'last' | 'addr' | 'city' | 'zip' | 'card' | 'exp' | 'cvc'
const CO_INPUT: React.CSSProperties = { width: '100%', border: '1px solid var(--field)', borderRadius: 10, padding: '12px 14px', fontFamily: "var(--f-dmsans),sans-serif", fontSize: 14 }
function CoField({ k, label, value, onChange, error, flex, minW, adorn, style: st, ...rest }: { k: CoKey; label: string; value: string; onChange: (k: CoKey, v: string) => void; error?: string; flex?: number; minW?: number; adorn?: React.ReactNode } & Omit<React.InputHTMLAttributes<HTMLInputElement>, 'onChange' | 'value'>) {
  const id = 'vs-co-' + k
  return (
    <div style={{ flex, minWidth: minW }}>
      <label htmlFor={id} style={{ fontSize: 12, fontWeight: 600, color: 'var(--muted)', display: 'block', marginBottom: 6 }}>{label}</label>
      <div style={{ position: 'relative' }}>
        <input id={id} value={value} onChange={(e) => onChange(k, e.target.value)} aria-invalid={!!error} aria-describedby={error ? id + '-err' : undefined} {...rest} style={{ ...CO_INPUT, ...st, borderColor: error ? 'var(--danger)' : 'var(--field)' }} />
        {adorn}
      </div>
      {error && <div id={id + '-err'} style={{ marginTop: 6, fontSize: 12.5, color: 'var(--danger)' }}>{error}</div>}
    </div>
  )
}

type Color = { name: string; hex: string }
type Size = { label: string; stock: number }
type Product = { id: string; name: string; cat: string; catLabel: string; price: number; was?: number; tag: string | null; material: string; rating: string; sold: number; img: string; colors: Color[]; sizes: Size[] }
type CartItem = { key: string; id: string; name: string; price: number; img: string; size: string; color: string; colorHex: string; qty: number }
type User = { name: string; email: string; initials: string }
type OrderItem = { n: string; i: string; q: number }
type Order = { id: string; date: string; status: string; items: OrderItem[]; total: number }
type Address = { id: string; label: string; name: string; line: string; city: string; country: string; phone: string; def: boolean }

import { optimized } from '../unsplash'

const INITIAL_CART: CartItem[] = [
  { key: 'p3-42-0', id: 'p3', name: 'Sneaker Aero Knit', price: 420, img: 'pack-sneaker-aero', size: '42', color: 'Blanco', colorHex: '#f2f0ec', qty: 1 },
  { key: 'p5-M-0', id: 'p5', name: 'Camisa Merino Zero', price: 240, img: 'pack-camisa', size: 'M', color: 'Blanco', colorHex: '#f2f0ec', qty: 2 },
  { key: 'p1-M-0', id: 'p1', name: 'Abrigo Sculpted Wool', price: 1290, img: 'pack-abrigo', size: 'M', color: 'Camel', colorHex: '#b08d57', qty: 1 },
]


// Canonical catalog (Spanish source of truth; display strings translated via CONTENT[lang].data).
const INITIAL_CATALOG: Product[] = [
  { id: 'p1', name: 'Abrigo Sculpted Wool', cat: 'abrigos', catLabel: 'Abrigos', price: 1290, was: 1490, tag: 'Edición limitada', material: 'Lana virgen italiana de doble faz, forro de cupro y sastrería escultural cosida a mano en taller propio.', rating: '4.9', sold: 78, img: 'pack-abrigo',
    colors: [{ name: 'Camel', hex: '#b08d57' }, { name: 'Grafito', hex: '#3a3a3e' }, { name: 'Marfil', hex: '#e6e0d4' }],
    sizes: [{ label: 'XS', stock: 4 }, { label: 'S', stock: 0 }, { label: 'M', stock: 6 }, { label: 'L', stock: 3 }, { label: 'XL', stock: 2 }] },
  { id: 'p2', name: 'Chaqueta Tech Shell', cat: 'abrigos', catLabel: 'Chaquetas', price: 690, tag: 'Nuevo', material: 'Softshell impermeable de 3 capas con costuras selladas y membrana transpirable de alto rendimiento.', rating: '4.8', sold: 52, img: 'pack-chaqueta',
    colors: [{ name: 'Óxido', hex: '#a0442a' }, { name: 'Negro', hex: '#16161a' }],
    sizes: [{ label: 'S', stock: 9 }, { label: 'M', stock: 14 }, { label: 'L', stock: 7 }, { label: 'XL', stock: 5 }] },
  { id: 'p3', name: 'Sneaker Aero Knit', cat: 'calzado', catLabel: 'Calzado', price: 420, tag: 'Más vendido', material: 'Punto técnico monofilamento sobre suela de espuma de carbono con retorno de energía del 92%.', rating: '4.9', sold: 212, img: 'pack-sneaker-aero',
    colors: [{ name: 'Blanco', hex: '#f2f0ec' }, { name: 'Negro', hex: '#16161a' }, { name: 'Salvia', hex: '#6b7351' }],
    sizes: [{ label: '39', stock: 0 }, { label: '40', stock: 5 }, { label: '41', stock: 8 }, { label: '42', stock: 3 }, { label: '43', stock: 6 }, { label: '44', stock: 4 }, { label: '45', stock: 0 }] },
  { id: 'p4', name: 'Sneaker Runner Carbon', cat: 'calzado', catLabel: 'Calzado', price: 490, was: 560, tag: null, material: 'Cuero de becerro italiano y placa de fibra de carbono. Construcción cosida Blake, hecho para durar décadas.', rating: '4.7', sold: 88, img: 'pack-sneaker-runner',
    colors: [{ name: 'Rojo señal', hex: '#a23b2e' }, { name: 'Negro', hex: '#16161a' }],
    sizes: [{ label: '40', stock: 2 }, { label: '41', stock: 4 }, { label: '42', stock: 5 }, { label: '43', stock: 1 }, { label: '44', stock: 3 }] },
  { id: 'p5', name: 'Camisa Merino Zero', cat: 'prendas', catLabel: 'Camisas', price: 240, tag: 'Nuevo', material: 'Merino ultrafino de 17.5µ que regula la temperatura, resiste arrugas y no retiene olores.', rating: '4.8', sold: 140, img: 'pack-camisa',
    colors: [{ name: 'Blanco', hex: '#f2f0ec' }, { name: 'Azul niebla', hex: '#4a5a6a' }, { name: 'Negro', hex: '#16161a' }],
    sizes: [{ label: 'XS', stock: 6 }, { label: 'S', stock: 11 }, { label: 'M', stock: 9 }, { label: 'L', stock: 8 }, { label: 'XL', stock: 4 }] },
  { id: 'p6', name: 'Punto Cashmere Fold', cat: 'prendas', catLabel: 'Punto', price: 304, was: 380, tag: null, material: 'Cachemira de grado A, hilado de 2 cabos, con acabado cepillado que gana suavidad con el uso.', rating: '4.9', sold: 64, img: 'pack-punto',
    colors: [{ name: 'Gris piedra', hex: '#8a8a8e' }, { name: 'Camel', hex: '#b08d57' }],
    sizes: [{ label: 'S', stock: 3 }, { label: 'M', stock: 2 }, { label: 'L', stock: 1 }, { label: 'XL', stock: 0 }] },
  { id: 'p7', name: 'Pantalón Tailored Flow', cat: 'prendas', catLabel: 'Pantalones', price: 320, tag: null, material: 'Lana fría con stretch mecánico de 4 direcciones, pinza planchada permanente y caída impecable.', rating: '4.7', sold: 96, img: 'pack-pantalon',
    colors: [{ name: 'Rosa palo', hex: '#d9a3a0' }, { name: 'Grafito', hex: '#3a3a3e' }, { name: 'Negro', hex: '#16161a' }],
    sizes: [{ label: '28', stock: 5 }, { label: '30', stock: 7 }, { label: '32', stock: 6 }, { label: '34', stock: 4 }, { label: '36', stock: 2 }] },
  { id: 'p8', name: 'Bolso Structured Handle', cat: 'accesorios', catLabel: 'Accesorios', price: 780, tag: 'Edición limitada', material: 'Piel saffiano con estructura reforzada, herrajes de latón macizo y grabado del número de serie.', rating: '4.9', sold: 41, img: 'pack-bolso',
    colors: [{ name: 'Rojo', hex: '#b3262a' }, { name: 'Negro', hex: '#16161a' }],
    sizes: [{ label: 'Única', stock: 7 }] },
  { id: 'p9', name: 'Reloj Classic Steel', cat: 'accesorios', catLabel: 'Accesorios', price: 1150, tag: null, material: 'Acero 316L cepillado, cristal de zafiro y movimiento automático suizo con reserva de 72 horas.', rating: '4.8', sold: 28, img: 'pack-reloj',
    colors: [{ name: 'Acero', hex: '#b8bcc2' }, { name: 'Grafito', hex: '#3a3a3e' }],
    sizes: [{ label: '38mm', stock: 3 }, { label: '42mm', stock: 5 }] },
]

// Fotos propias en /public/demos/vesper-store (webp); solo los retratos de reseña vienen de Unsplash.
// Para cambiar una foto basta cambiar su id en CATALOG, SLIDE_META, REVIEW_META o TILES.
const img = (id: string, w = 828) => id.startsWith('photo-') ? optimized(`https://images.unsplash.com/${id}`, w) : `/demos/vesper-store/${id}.webp`

// Non-text review metadata (avatar/photos/name). Text lives in CONTENT[lang].reviews.
const REVIEW_META = [
  { avBg: '#b08d57', avatar: img('vs-avatar-1'), photos: [img('pack-sneaker-aero'), img('pack-sneaker-runner')], name: 'Marina O.' },
  { avBg: 'var(--ok)', avatar: img('vs-avatar-2'), photos: [img('pack-abrigo')], name: 'Théo L.' },
  { avBg: '#6f7f8a', avatar: img('vs-avatar-3'), photos: [img('pack-camisa'), img('pack-pantalon')], name: 'Sofía K.' },
]
// V5: h2 en Bodoni Moda 500, escala fluida común.
const H2: CSSProperties = { fontFamily: 'var(--f-bodoni),serif', fontWeight: 500, fontSize: 'clamp(30px, calc(2.2vw + 12px), 48px)', letterSpacing: '-.01em', lineHeight: 1.05, margin: 0 }
const TRUST_ICONS = ['🚚', '↩', '🔒']

const es = {
  searchPh: 'Buscar',
  themeLight: 'Claro', themeDark: 'Oscuro',
  account: 'Cuenta', cart: 'Carrito', ordersNav: 'Mis pedidos', favs: 'Favoritos',
  ariaLang: 'Idioma', ariaTheme: 'Tema', ariaSave: 'Guardar', ariaRemoveFav: 'Quitar de favoritos',
  nav: { all: 'Novedades', calzado: 'Calzado', abrigos: 'Abrigos', prendas: 'Prendas', accesorios: 'Accesorios', ofertas: 'Ofertas' } as Record<string, string>,
  chips: { all: 'Todo', calzado: 'Calzado', abrigos: 'Abrigos', prendas: 'Prendas', accesorios: 'Accesorios', ofertas: 'Ofertas' } as Record<string, string>,
  tiles: { calzado: 'Calzado', abrigos: 'Abrigos', prendas: 'Prendas', accesorios: 'Accesorios' } as Record<string, string>,
  productsWord: 'productos', freeShipFrom: 'envío gratis desde $80',
  ann: 'Envío gratis desde $80 · Devoluciones gratis 30 días',
  flashOffer: 'Oferta flash', endsIn: 'Termina en', carouselLabel: 'Ofertas destacadas', slideWord: 'Diapositiva', pauseCarousel: 'Pausar carrusel', playCarousel: 'Reanudar carrusel', close: 'Cerrar', galView: 'Vista', galDetail: 'Detalle', qvWord: 'Vista rápida', lookTitle: 'Arma el look', lookSub: 'Cinco piezas que ya combinan. Toca una para añadirla o llévate el conjunto con 10 % menos.', lookTabs: 'Elegir look', lookNames: { ciudad: 'Ciudad', noche: 'Noche' } as Record<string, string>, lookWords: { ciudad: 'CIUDAD', noche: 'NOCHE' } as Record<string, string>, lookPieces: 'piezas', lookSave: '−10 % comprando el conjunto', lookAdd: 'Añadir el look', pieceAdd: 'Añadir al carrito', toastLook: 'Look añadido · −10 % aplicado', clearSearchLbl: 'Borrar búsqueda', decQty: 'Menos unidades', incQty: 'Más unidades', currencyLbl: 'Moneda', menuLbl: 'Menú', removeFromCompare: 'Quitar de la comparación',
  slides: [
    { eyebrow: 'Ofertas flash · termina pronto', title: 'Hasta -40% en calzado de autor', sub: 'Sneakers y botines seleccionados con descuentos reales por tiempo limitado. Envío en 48h.', cta: 'Comprar calzado', note: 'Stock limitado' },
    { eyebrow: 'Nueva colección AW26', title: 'Abrigos que abrigan de verdad', sub: 'Lana virgen italiana y sastrería escultural cosida a mano. Series numeradas y trazables.', cta: 'Ver abrigos', note: 'Edición limitada' },
    { eyebrow: 'Solo esta semana', title: 'Envío gratis en toda la tienda', sub: 'Sin mínimo de compra durante 7 días, más devoluciones gratis 30 días. Compra sin riesgo.', cta: 'Empezar a comprar', note: 'Todos los productos' },
  ],
  shopTitles: { all: 'Toda la colección', calzado: 'Calzado', abrigos: 'Abrigos y chaquetas', prendas: 'Ropa', accesorios: 'Accesorios', ofertas: 'Ofertas' } as Record<string, string>,
  resultsFor: 'Resultados para', collection: 'Colección',
  filters: 'Filtros', sortBy: 'Ordenar por', sortFeatured: 'Relevancia', sortLow: 'Precio: menor a mayor', sortHigh: 'Precio: mayor a menor',
  sizeWord: 'Talla', colorWord: 'Color', priceUpTo: 'Precio hasta', onlyAvailable: 'Solo productos disponibles',
  clearFilters: 'Limpiar filtros', viewWord: 'Ver', resultsWord: 'resultados', addWord: 'Añadir',
  colorSingular: 'color', colorPlural: 'colores', save: 'Ahorras',
  soldOut: 'Agotado', onlyLeftPre: '¡Solo quedan ', onlyLeftSuf: '!', inStock: 'En stock · envío en 48h',
  notifyMe: 'Avísame', addToCart: 'Añadir al carrito', inCompare: '✓ En comparación', compareWord: 'Comparar',
  noResults: 'Sin resultados', noResultsBody: 'No encontramos productos con esos criterios. Prueba ajustar la búsqueda o los filtros.', clearAll: 'Limpiar todo',
  payingShort: 'Procesando…', removedWord: 'quitado', boxEmpty: 'Tu caja está vacía',
  weekPiece: 'Pieza de la semana', addSizeWord: 'Añadir talla', catsLabel: 'Categorías', catCta: 'Ver la colección', filtersLabel: 'Categorías de la colección',
  emptyCatPrice: 'Ninguna pieza en {cat} por debajo de {price}.', emptyCat: 'Ninguna pieza en {cat} con esos filtros.', emptyPrice: 'Ninguna pieza por debajo de {price}.', emptyAny: 'Ninguna pieza con esos criterios.', rmPrice: 'Quitar filtro de precio', rmCat: 'Ver toda la colección',
  nlErr: 'Escribe un correo válido, por ejemplo tu@example.com.', nlOk: 'Listo: te escribiremos con las novedades.',
  recentlyViewed: 'Visto recientemente',
  trust: [
    { title: 'Envío gratis', body: 'En pedidos desde $80' },
    { title: 'Devoluciones 30 días', body: 'Cambios y devoluciones gratis' },
    { title: 'Pago seguro', body: 'Cifrado y protección total' },
  ],
  reviewsTitle: 'Lo que dicen nuestros clientes', reviewsSub: 'Opiniones de compradores verificados', verified: 'Verificada',
  reviews: [
    { text: 'La calidad es de otro nivel. Los sneakers son comodísimos y llegaron en dos días. Repetiré sin duda.', meta: 'Compra verificada' },
    { text: 'El abrigo es espectacular, se nota el material premium. La talla fue perfecta gracias a la guía.', meta: 'Compra verificada' },
    { text: 'Compré la camisa merino y no me la quito. Devolución fácil de otra talla, todo impecable.', meta: 'Compra verificada' },
  ],
  nlTitle: 'Suscríbete y obtén 10% en tu primera compra', nlSub: 'Novedades, drops exclusivos y ofertas antes que nadie.', nlEmailPh: 'tu@example.com', nlBtn: 'Suscribirme',
  footerTagline: 'Ropa y calzado de autor. Envíos a todo el mundo desde $80. Devoluciones gratis 30 días.',
  footerShop: 'Comprar', footerShopLinks: ['Novedades', 'Calzado', 'Ofertas'],
  footerHelp: 'Ayuda', footerHelpLinks: ['Envíos y entregas', 'Cambios y devoluciones', 'Guía de tallas'],
  footerCompany: 'Empresa', footerCompanyLinks: ['Sobre VESPER', 'Sostenibilidad', 'Panel admin'],
  footerRights: '© 2026 VESPER · Todos los derechos reservados', footerPay: 'Tarjeta · Cuotas · Billetera digital', toastSub: 'Gracias, ya estás suscrito', emailLbl2: 'Correo electrónico',
  yourCart: 'Tu carrito', remove: 'Quitar', completeLook: 'Completa el look', addBtn: '+ Añadir',
  freeShipDone: '¡Envío gratis conseguido!', freeShipNeedPre: 'Te faltan ', freeShipNeedSuf: ' para envío gratis',
  estDelivery: 'Entrega estimada', couponAppliedPre: '✓ Cupón ', couponAppliedSuf: ' aplicado',
  couponPh: 'Código de descuento', apply: 'Aplicar', couponTry: 'Prueba', or: 'o',
  subtotal: 'Subtotal', discount: 'Descuento', shipping: 'Envío', free: 'Gratis', taxIncl: 'Impuestos estimados', taxInclShort: 'Impuestos estimados',
  total: 'Total', checkout: 'Finalizar compra', securePay: 'Pago 100% seguro · tarjeta, cuotas o billetera digital',
  emptyCart: 'Tu caja está vacía', emptyCartBody: 'Añade piezas de la colección y aparecerán aquí.', startShopping: 'Ver la colección', sizeLabel: 'Talla',
  backToStore: '← Volver a la tienda',
  wishlistTitle: 'Tu lista de deseos', wishlistSub: 'Guardamos tus piezas favoritas. Añádelas al carrito antes de que se agoten.',
  noFavs: 'Aún no tienes favoritos', noFavsBody: 'Explora la colección y toca el corazón en los productos que te gusten para guardarlos aquí.', exploreCollection: 'Explorar la colección',
  settings: 'Configuración', vipMember: 'Miembro VIP', profile: 'Perfil', addresses: 'Direcciones', preferences: 'Preferencias', logout: 'Cerrar sesión',
  profileSub: 'Gestiona tus datos personales y de contacto.', fullName: 'Nombre completo', email: 'Correo electrónico', phone: 'Teléfono', phonePh: '+1 555 0100', saveChanges: 'Guardar cambios',
  addressesSub: 'Tus direcciones de envío guardadas.', addAddress: '+ Añadir dirección', principal: 'Principal', makeDefaultWord: 'Hacer principal', deleteWord: 'Eliminar',
  preferencesSub: 'Personaliza tu experiencia de compra.', darkTheme: 'Tema oscuro', darkThemeSub: 'Cambia entre modo claro y oscuro',
  emailNotif: 'Notificaciones por correo', emailNotifSub: 'Ofertas, novedades y estado de pedidos', restockAlerts: 'Alertas de reposición', restockAlertsSub: 'Avísame cuando vuelva mi talla',
  logoutQ: '¿Cerrar sesión?', logoutBody: 'Se cerrará tu sesión en este dispositivo. Podrás volver a iniciar sesión cuando quieras.', cancel: 'Cancelar',
  ordersTitle: 'Mis pedidos', ordersSub: 'Sigue tus compras en tiempo real y gestiona devoluciones.', itemsWord: 'artículos',
  orderStages: ['Preparado', 'Enviado', 'En reparto', 'Entregado'], ordersEmpty: 'Tu primer pedido aparecerá aquí',
  orderStatus: { entregado: 'Entregado · hoy', camino: 'En camino', pendiente: 'Pendiente de pago', cancelado: 'Cancelado' } as Record<string, string>,
  actRebuy: 'Volver a comprar', actReturn: 'Devolver', actTrack: 'Rastrear pedido', actDetail: 'Ver detalle', actCompletePay: 'Completar pago', actCancel: 'Cancelar',
  soldThisMonth: 'vendidos este mes', specs: 'Especificaciones', colorDash: 'Color —', sizeGuide: 'Guía de tallas',
  onlyLeftSizePre: '¡Solo quedan ', onlyLeftSizeSuf: ' en esta talla!', selectSize: 'Selecciona tu talla', chooseSize: 'Elige tu talla', alsoLike: 'También te puede gustar',
  orderSummary: 'Resumen del pedido', emailWord: 'Correo', nameWord: 'Nombre', lastName: 'Apellido', addressWord: 'Dirección', cityWord: 'Ciudad', zip: 'Código postal',
  shipMethod: 'Método de envío', shipExpress: 'Envío express', shipExpressEta: 'Llega en 48h', shipStd: 'Envío estándar', shipStdEta: '3-5 días hábiles', continueToPay: 'Continuar al pago →',
  payMethod: 'Método de pago', payCardTab: 'Tarjeta', payAppleTab: 'Billetera digital', payKlarnaTab: 'En cuotas',
  cardNumber: 'Número de tarjeta', expires: 'Vence', cvc: 'CVC',
  walletApple: 'Se abrirá tu billetera digital para confirmar el pago.', walletKlarna: 'Paga en 3 cuotas sin intereses.',
  payApple: 'Pagar con billetera digital · ', payKlarna: 'Continuar con pago en cuotas · ', payCard: 'Pagar ',
  sslNote: 'Pago cifrado SSL · No se realizará ningún cargo real (demo)', coStepInfo: 'Datos y envío', coStepPay: 'Pago',
  payMsgs: ['Verificando la tarjeta…', 'Procesando el pago de forma segura…', 'Confirmando tu pedido…', '¡Listo!'],
  processingPay: 'Procesando tu pago', dontClose: 'No cierres esta ventana',
  paymentConfirmed: '¡Pago confirmado!', orderOnWayPre: 'Tu pedido ', orderOnWaySuf: ' está en camino. Te enviamos la confirmación a tu correo.',
  estDeliveryShort: 'Entrega estimada', totalPaid: 'Total pagado', keepShopping: 'Seguir comprando',
  authRegSub: 'Crea tu cuenta y obtén 10% en tu primera compra.', authLoginSub: 'Bienvenido de nuevo. Inicia sesión para continuar.',
  login: 'Iniciar sesión', register: 'Crear cuenta', passwordPh: 'Contraseña', termsNote: 'Al continuar aceptas los Términos y la Política de Privacidad',
  ordersStat: 'Pedidos', levelWord: 'Nivel',
  sizeGuideIntro: 'Mide sobre tu cuerpo (o una prenda que te quede bien) y compara con la tabla. Si estás entre dos tallas, elige la mayor.',
  sgClothes: 'Ropa', sgShoes: 'Calzado', sgHeadClothes: ['Talla', 'Pecho', 'Cintura', 'Cadera'], sgHeadShoes: ['EU', 'US', 'UK', 'CM'],
  sgFootnote: 'Medidas en cm. ¿Dudas? Escríbenos y te ayudamos a elegir.',
  compareNow: 'Comparar ahora →', clearWord: 'Limpiar', compareProducts: 'Comparar productos',
  cmpPrice: 'Precio', cmpCategory: 'Categoría', cmpMaterial: 'Material', cmpRating: 'Valoración', cmpColors: 'Colores', cmpSizes: 'Tallas', cmpShipping: 'Envío', cmpSoldOut: 'Agotado', cmpFreeShip: 'Gratis · 48h',
  undoWord: 'Deshacer', toastAdded: 'añadido al carrito', toastAddrDefault: 'Dirección principal actualizada', toastAddrDeleted: 'Dirección eliminada', toastAddrAdded: 'Dirección añadida — edítala',
  toastProfile: 'Perfil actualizado', toastLoggedOut: 'Sesión cerrada', toastLoggedIn: 'Sesión iniciada', toastAccountCreated: '¡Cuenta creada! Bienvenido',
  toastCouponPre: 'Cupón ', toastCouponSuf: ' aplicado ✓', toastCouponInvalid: 'Código no válido', toastMaxCompare: 'Máximo 3 productos para comparar', toastThanks: '¡Gracias por tu compra!',
  defaultCustomerName: 'Cliente VESPER', defaultEmail: 'cliente@example.com',
  coEmailDef: 'cliente@example.com', coNameDef: 'Alex', coLastDef: 'Corbalán', coAddrDef: 'Av. Central 200, piso 8', coCityDef: 'Ciudad Central', coZipDef: '12345', homeH1: 'VESPER — Tienda de moda', errEmail: 'Escribe un correo válido (nombre@dominio.com).', errReq: 'Este campo es obligatorio.', errCard: 'Número de tarjeta no válido (13 a 19 dígitos).', errExp: 'Vencimiento no válido o pasado (MM/AA).', errCvc: 'Código no válido (3 o 4 dígitos).',
  addrNewLabel: 'Nueva dirección', addrNewLine: 'Añade calle y número', addrNewCity: 'Ciudad, Estado CP', addrCountry: 'Estados Unidos',
  orderNow: 'Hoy · ahora',
  days: ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'], months: ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'],
  data: {
    prodName: { p1: 'Abrigo Sculpted Wool', p2: 'Chaqueta Tech Shell', p3: 'Sneaker Aero Knit', p4: 'Sneaker Runner Carbon', p5: 'Camisa Merino Zero', p6: 'Punto Cashmere Fold', p7: 'Pantalón Tailored Flow', p8: 'Bolso Structured Handle', p9: 'Reloj Classic Steel' } as Record<string, string>,
    material: {
      p1: 'Lana virgen italiana de doble faz, forro de cupro y sastrería escultural cosida a mano en taller propio.',
      p2: 'Softshell impermeable de 3 capas con costuras selladas y membrana transpirable de alto rendimiento.',
      p3: 'Punto técnico monofilamento sobre suela de espuma de carbono con retorno de energía del 92%.',
      p4: 'Cuero de becerro italiano y placa de fibra de carbono. Construcción cosida Blake, hecho para durar décadas.',
      p5: 'Merino ultrafino de 17.5µ que regula la temperatura, resiste arrugas y no retiene olores.',
      p6: 'Cachemira de grado A, hilado de 2 cabos, con acabado cepillado que gana suavidad con el uso.',
      p7: 'Lana fría con stretch mecánico de 4 direcciones, pinza planchada permanente y caída impecable.',
      p8: 'Piel saffiano con estructura reforzada, herrajes de latón macizo y grabado del número de serie.',
      p9: 'Acero 316L cepillado, cristal de zafiro y movimiento automático suizo con reserva de 72 horas.',
    } as Record<string, string>,
    catLabel: { Abrigos: 'Abrigos', Chaquetas: 'Chaquetas', Calzado: 'Calzado', Camisas: 'Camisas', Punto: 'Punto', Pantalones: 'Pantalones', Accesorios: 'Accesorios' } as Record<string, string>,
    tag: { 'Edición limitada': 'Edición limitada', Nuevo: 'Nuevo', 'Más vendido': 'Más vendido' } as Record<string, string>,
    color: { Camel: 'Camel', Grafito: 'Grafito', Marfil: 'Marfil', Negro: 'Negro', Arena: 'Arena', Óxido: 'Óxido', 'Rosa palo': 'Rosa palo', Rojo: 'Rojo', Blanco: 'Blanco', Salvia: 'Salvia', 'Rojo señal': 'Rojo señal', 'Azul niebla': 'Azul niebla', 'Gris piedra': 'Gris piedra', Oliva: 'Oliva', Acero: 'Acero' } as Record<string, string>,
    size: { 'Única': 'Única' } as Record<string, string>,
    spec: {
      p1: [['Tipo', 'Abrigo'], ['Material', 'Lana virgen italiana'], ['Forro', 'Cupro'], ['Corte', 'Escultural'], ['Temporada', 'Otoño/Invierno']],
      p2: [['Tipo', 'Chaqueta'], ['Material', 'Softshell 3 capas'], ['Impermeable', 'Sí · costuras selladas'], ['Corte', 'Regular'], ['Temporada', 'Todo el año']],
      p3: [['Tipo', 'Tenis'], ['Material', 'Punto técnico'], ['Suela', 'Espuma de carbono'], ['Drop', '8 mm'], ['Género', 'Unisex']],
      p4: [['Tipo', 'Tenis'], ['Material', 'Cuero de becerro'], ['Suela', 'Fibra de carbono'], ['Construcción', 'Cosido Blake'], ['Género', 'Unisex']],
      p5: [['Tipo', 'Camisa'], ['Material', 'Merino 17.5µ'], ['Corte', 'Slim'], ['Cuidado', 'Lavable a máquina'], ['Género', 'Unisex']],
      p6: [['Tipo', 'Punto'], ['Material', 'Cachemira grado A'], ['Hilado', '2 cabos'], ['Corte', 'Regular'], ['Temporada', 'Otoño/Invierno']],
      p7: [['Tipo', 'Pantalón'], ['Material', 'Lana fría con stretch'], ['Corte', 'Tailored'], ['Elasticidad', '4 direcciones'], ['Género', 'Hombre']],
      p8: [['Tipo', 'Bolso'], ['Material', 'Piel saffiano'], ['Herrajes', 'Latón macizo'], ['Cierre', 'Solapa con broche'], ['Asas', 'Doble asa']],
      p9: [['Tipo', 'Reloj'], ['Movimiento', 'Automático suizo'], ['Caja', 'Acero 316L · zafiro'], ['Diámetro', '38–42 mm'], ['Resistencia', '10 ATM']],
    } as Record<string, [string, string][]>,
    initialOrders: [
      { id: 'VS-49215', date: 'Hoy · 09:12', status: 'entregado', items: [{ n: 'Sneaker Aero Knit', i: 'pack-sneaker-aero', q: 1 }], total: 420 },
      { id: 'VS-49088', date: rel(3, 'es'), status: 'camino', items: [{ n: 'Camisa Merino Zero', i: 'pack-camisa', q: 2 }, { n: 'Pantalón Tailored Flow', i: 'pack-pantalon', q: 1 }], total: 800 },
      { id: 'VS-48731', date: rel(6, 'es'), status: 'pendiente', items: [{ n: 'Abrigo Sculpted Wool', i: 'pack-abrigo', q: 1 }], total: 1290 },
      { id: 'VS-48119', date: rel(15, 'es'), status: 'cancelado', items: [{ n: 'Bolso Structured Handle', i: 'pack-bolso', q: 1 }], total: 780 },
    ] as Order[],
    initialAddresses: [
      { id: 'a1', label: 'Casa', name: 'Alex Corbalán', line: 'Av. Central 200, piso 8', city: 'Ciudad, Estado', country: 'Estados Unidos', phone: '+1 555 0101', def: true },
      { id: 'a2', label: 'Oficina', name: 'Alex Corbalán', line: 'Av. Norte 450', city: 'Ciudad, Estado', country: 'Estados Unidos', phone: '+1 555 0102', def: false },
    ] as Address[],
  },
}

const en: typeof es = {
  searchPh: 'Search',
  themeLight: 'Light', themeDark: 'Dark',
  account: 'Account', cart: 'Cart', ordersNav: 'My orders', favs: 'Favorites',
  ariaLang: 'Language', ariaTheme: 'Theme', ariaSave: 'Save', ariaRemoveFav: 'Remove from favorites',
  nav: { all: 'New in', calzado: 'Footwear', abrigos: 'Coats', prendas: 'Apparel', accesorios: 'Accessories', ofertas: 'Sale' },
  chips: { all: 'All', calzado: 'Footwear', abrigos: 'Coats', prendas: 'Apparel', accesorios: 'Accessories', ofertas: 'Sale' },
  tiles: { calzado: 'Footwear', abrigos: 'Coats', prendas: 'Apparel', accesorios: 'Accessories' },
  productsWord: 'products', freeShipFrom: 'free shipping from $80',
  ann: 'Free shipping from $80 · Free 30-day returns',
  flashOffer: 'Flash sale', endsIn: 'Ends in', carouselLabel: 'Featured offers', slideWord: 'Slide', pauseCarousel: 'Pause carousel', playCarousel: 'Resume carousel', close: 'Close', galView: 'View', galDetail: 'Detail', qvWord: 'Quick view', lookTitle: 'Build the look', lookSub: 'Five pieces that already work together. Tap one to add it, or take the whole set for 10% off.', lookTabs: 'Choose a look', lookNames: { ciudad: 'City', noche: 'Night' }, lookWords: { ciudad: 'CITY', noche: 'NIGHT' }, lookPieces: 'pieces', lookSave: '−10% when you buy the set', lookAdd: 'Add the look', pieceAdd: 'Add to cart', toastLook: 'Look added · 10% off applied', clearSearchLbl: 'Clear search', decQty: 'Fewer units', incQty: 'More units', currencyLbl: 'Currency', menuLbl: 'Menu', removeFromCompare: 'Remove from comparison',
  slides: [
    { eyebrow: 'Flash sale · ending soon', title: 'Up to -40% on designer footwear', sub: 'Selected sneakers and boots with real discounts for a limited time. Ships in 48h.', cta: 'Shop footwear', note: 'Limited stock' },
    { eyebrow: 'New AW26 collection', title: 'Coats that truly keep you warm', sub: 'Italian virgin wool and sculptural tailoring sewn by hand. Numbered, traceable series.', cta: 'View coats', note: 'Limited edition' },
    { eyebrow: 'This week only', title: 'Free shipping storewide', sub: 'No minimum purchase for 7 days, plus free returns for 30 days. Shop risk-free.', cta: 'Start shopping', note: 'All products' },
  ],
  shopTitles: { all: 'The whole collection', calzado: 'Footwear', abrigos: 'Coats & jackets', prendas: 'Apparel', accesorios: 'Accessories', ofertas: 'Sale' },
  resultsFor: 'Results for', collection: 'Collection',
  filters: 'Filters', sortBy: 'Sort by', sortFeatured: 'Featured', sortLow: 'Price: low to high', sortHigh: 'Price: high to low',
  sizeWord: 'Size', colorWord: 'Color', priceUpTo: 'Price up to', onlyAvailable: 'In-stock products only',
  clearFilters: 'Clear filters', viewWord: 'View', resultsWord: 'results', addWord: 'Add',
  colorSingular: 'color', colorPlural: 'colors', save: 'You save',
  soldOut: 'Sold out', onlyLeftPre: 'Only ', onlyLeftSuf: ' left!', inStock: 'In stock · ships in 48h',
  notifyMe: 'Notify me', addToCart: 'Add to cart', inCompare: '✓ Comparing', compareWord: 'Compare',
  noResults: 'No results', noResultsBody: 'We couldn’t find products matching those criteria. Try adjusting your search or filters.', clearAll: 'Clear all',
  payingShort: 'Processing…', removedWord: 'removed', boxEmpty: 'Your box is empty',
  weekPiece: 'Piece of the week', addSizeWord: 'Add size', catsLabel: 'Categories', catCta: 'View the collection', filtersLabel: 'Collection categories',
  emptyCatPrice: 'No piece in {cat} under {price}.', emptyCat: 'No piece in {cat} with those filters.', emptyPrice: 'No piece under {price}.', emptyAny: 'No piece matches those criteria.', rmPrice: 'Remove the price filter', rmCat: 'See the whole collection',
  nlErr: 'Enter a valid email, for example you@example.com.', nlOk: 'Done: we’ll write to you with new arrivals.',
  recentlyViewed: 'Recently viewed',
  trust: [
    { title: 'Free shipping', body: 'On orders from $80' },
    { title: '30-day returns', body: 'Free exchanges and returns' },
    { title: 'Secure payment', body: 'Full encryption and protection' },
  ],
  reviewsTitle: 'What our customers say', reviewsSub: 'Reviews from verified buyers', verified: 'Verified',
  reviews: [
    { text: 'The quality is on another level. The sneakers are super comfortable and arrived in two days. I’ll definitely order again.', meta: 'Verified purchase' },
    { text: 'The coat is stunning, you can tell it’s premium material. The size was perfect thanks to the guide.', meta: 'Verified purchase' },
    { text: 'I bought the merino shirt and never take it off. Easy exchange for another size, all flawless.', meta: 'Verified purchase' },
  ],
  nlTitle: 'Subscribe and get 10% off your first order', nlSub: 'New arrivals, exclusive drops and offers before anyone else.', nlEmailPh: 'you@example.com', nlBtn: 'Subscribe',
  footerTagline: 'Designer clothing and footwear. Worldwide shipping from $80. Free 30-day returns.',
  footerShop: 'Shop', footerShopLinks: ['New in', 'Footwear', 'Sale'],
  footerHelp: 'Help', footerHelpLinks: ['Shipping & delivery', 'Exchanges & returns', 'Size guide'],
  footerCompany: 'Company', footerCompanyLinks: ['About VESPER', 'Sustainability', 'Admin panel'],
  footerRights: '© 2026 VESPER · All rights reserved', footerPay: 'Card · Installments · Digital wallet', toastSub: 'Thanks, you’re subscribed', emailLbl2: 'Email address',
  yourCart: 'Your cart', remove: 'Remove', completeLook: 'Complete the look', addBtn: '+ Add',
  freeShipDone: 'Free shipping unlocked!', freeShipNeedPre: '', freeShipNeedSuf: ' away from free shipping',
  estDelivery: 'Estimated delivery', couponAppliedPre: '✓ Coupon ', couponAppliedSuf: ' applied',
  couponPh: 'Discount code', apply: 'Apply', couponTry: 'Try', or: 'or',
  subtotal: 'Subtotal', discount: 'Discount', shipping: 'Shipping', free: 'Free', taxIncl: 'Estimated taxes', taxInclShort: 'Estimated taxes',
  total: 'Total', checkout: 'Checkout', securePay: '100% secure payment · card, installments or digital wallet',
  emptyCart: 'Your box is empty', emptyCartBody: 'Add pieces from the collection and they’ll appear here.', startShopping: 'View the collection', sizeLabel: 'Size',
  backToStore: '← Back to store',
  wishlistTitle: 'Your wishlist', wishlistSub: 'We save your favorite pieces. Add them to your cart before they sell out.',
  noFavs: 'No favorites yet', noFavsBody: 'Browse the collection and tap the heart on the products you love to save them here.', exploreCollection: 'Explore the collection',
  settings: 'Settings', vipMember: 'VIP member', profile: 'Profile', addresses: 'Addresses', preferences: 'Preferences', logout: 'Log out',
  profileSub: 'Manage your personal and contact details.', fullName: 'Full name', email: 'Email', phone: 'Phone', phonePh: '+1 555 0100', saveChanges: 'Save changes',
  addressesSub: 'Your saved shipping addresses.', addAddress: '+ Add address', principal: 'Default', makeDefaultWord: 'Set as default', deleteWord: 'Delete',
  preferencesSub: 'Customize your shopping experience.', darkTheme: 'Dark theme', darkThemeSub: 'Switch between light and dark mode',
  emailNotif: 'Email notifications', emailNotifSub: 'Offers, new arrivals and order updates', restockAlerts: 'Restock alerts', restockAlertsSub: 'Notify me when my size is back',
  logoutQ: 'Log out?', logoutBody: 'You’ll be signed out on this device. You can sign back in whenever you like.', cancel: 'Cancel',
  ordersTitle: 'My orders', ordersSub: 'Track your purchases in real time and manage returns.', itemsWord: 'items',
  orderStages: ['Prepared', 'Shipped', 'Out for delivery', 'Delivered'], ordersEmpty: 'Your first order will appear here',
  orderStatus: { entregado: 'Delivered · today', camino: 'On the way', pendiente: 'Payment pending', cancelado: 'Cancelled' },
  actRebuy: 'Buy again', actReturn: 'Return', actTrack: 'Track order', actDetail: 'View details', actCompletePay: 'Complete payment', actCancel: 'Cancel',
  soldThisMonth: 'sold this month', specs: 'Specifications', colorDash: 'Color —', sizeGuide: 'Size guide',
  onlyLeftSizePre: 'Only ', onlyLeftSizeSuf: ' left in this size!', selectSize: 'Select your size', chooseSize: 'Choose your size', alsoLike: 'You may also like',
  orderSummary: 'Order summary', emailWord: 'Email', nameWord: 'First name', lastName: 'Last name', addressWord: 'Address', cityWord: 'City', zip: 'Postal code',
  shipMethod: 'Shipping method', shipExpress: 'Express shipping', shipExpressEta: 'Arrives in 48h', shipStd: 'Standard shipping', shipStdEta: '3-5 business days', continueToPay: 'Continue to payment →',
  payMethod: 'Payment method', payCardTab: 'Card', payAppleTab: 'Digital wallet', payKlarnaTab: 'Installments',
  cardNumber: 'Card number', expires: 'Expires', cvc: 'CVC',
  walletApple: 'Your digital wallet will open to confirm the payment.', walletKlarna: 'Pay in 3 interest-free installments.',
  payApple: 'Pay with digital wallet · ', payKlarna: 'Continue with installments · ', payCard: 'Pay ',
  sslNote: 'SSL-encrypted payment · No real charge will be made (demo)', coStepInfo: 'Details & shipping', coStepPay: 'Payment',
  payMsgs: ['Verifying the card…', 'Processing the payment securely…', 'Confirming your order…', 'Done!'],
  processingPay: 'Processing your payment', dontClose: 'Don’t close this window',
  paymentConfirmed: 'Payment confirmed!', orderOnWayPre: 'Your order ', orderOnWaySuf: ' is on its way. We’ve sent the confirmation to your email.',
  estDeliveryShort: 'Estimated delivery', totalPaid: 'Total paid', keepShopping: 'Keep shopping',
  authRegSub: 'Create your account and get 10% off your first order.', authLoginSub: 'Welcome back. Sign in to continue.',
  login: 'Sign in', register: 'Create account', passwordPh: 'Password', termsNote: 'By continuing you accept the Terms and Privacy Policy',
  ordersStat: 'Orders', levelWord: 'Level',
  sizeGuideIntro: 'Measure against your body (or a garment that fits you well) and compare with the table. If you’re between two sizes, choose the larger.',
  sgClothes: 'Clothing', sgShoes: 'Footwear', sgHeadClothes: ['Size', 'Chest', 'Waist', 'Hip'], sgHeadShoes: ['EU', 'US', 'UK', 'CM'],
  sgFootnote: 'Measurements in cm. Questions? Message us and we’ll help you choose.',
  compareNow: 'Compare now →', clearWord: 'Clear', compareProducts: 'Compare products',
  cmpPrice: 'Price', cmpCategory: 'Category', cmpMaterial: 'Material', cmpRating: 'Rating', cmpColors: 'Colors', cmpSizes: 'Sizes', cmpShipping: 'Shipping', cmpSoldOut: 'Sold out', cmpFreeShip: 'Free · 48h',
  undoWord: 'Undo', toastAdded: 'added to cart', toastAddrDefault: 'Default address updated', toastAddrDeleted: 'Address deleted', toastAddrAdded: 'Address added — edit it',
  toastProfile: 'Profile updated', toastLoggedOut: 'Signed out', toastLoggedIn: 'Signed in', toastAccountCreated: 'Account created! Welcome',
  toastCouponPre: 'Coupon ', toastCouponSuf: ' applied ✓', toastCouponInvalid: 'Invalid code', toastMaxCompare: 'Up to 3 products to compare', toastThanks: 'Thanks for your purchase!',
  defaultCustomerName: 'VESPER Customer', defaultEmail: 'customer@example.com',
  coEmailDef: 'customer@example.com', coNameDef: 'Alex', coLastDef: 'Corbalán', coAddrDef: '200 Market Street, Suite 8', coCityDef: 'Central City', coZipDef: '12345', homeH1: 'VESPER — Fashion store', errEmail: 'Enter a valid email (name@domain.com).', errReq: 'This field is required.', errCard: 'Invalid card number (13 to 19 digits).', errExp: 'Invalid or past expiry date (MM/YY).', errCvc: 'Invalid code (3 or 4 digits).',
  addrNewLabel: 'New address', addrNewLine: 'Add street and number', addrNewCity: 'City, State ZIP', addrCountry: 'United States',
  orderNow: 'Today · now',
  days: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], months: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
  data: {
    prodName: { p1: 'Sculpted Wool Coat', p2: 'Tech Shell Jacket', p3: 'Aero Knit Sneaker', p4: 'Runner Carbon Sneaker', p5: 'Merino Zero Shirt', p6: 'Cashmere Fold Knit', p7: 'Tailored Flow Trousers', p8: 'Structured Handle Bag', p9: 'Classic Steel Watch' },
    material: {
      p1: 'Italian double-faced virgin wool, cupro lining and sculptural tailoring hand-sewn in our own workshop.',
      p2: 'Waterproof 3-layer softshell with sealed seams and a high-performance breathable membrane.',
      p3: 'Monofilament technical knit on a carbon-foam sole with 92% energy return.',
      p4: 'Italian calf leather and a carbon-fiber plate. Blake-stitched construction, built to last decades.',
      p5: 'Ultrafine 17.5µ merino that regulates temperature, resists wrinkles and holds no odor.',
      p6: 'Grade-A cashmere, 2-ply yarn, with a brushed finish that softens with wear.',
      p7: 'Cool wool with 4-way mechanical stretch, a permanent pressed crease and impeccable drape.',
      p8: 'Saffiano leather with a reinforced structure, solid brass hardware and an engraved serial number.',
      p9: 'Brushed 316L steel, sapphire crystal and a Swiss automatic movement with a 72-hour reserve.',
    },
    catLabel: { Abrigos: 'Coats', Chaquetas: 'Jackets', Calzado: 'Footwear', Camisas: 'Shirts', Punto: 'Knitwear', Pantalones: 'Trousers', Accesorios: 'Accessories' },
    tag: { 'Edición limitada': 'Limited edition', Nuevo: 'New', 'Más vendido': 'Best seller' },
    color: { Camel: 'Camel', Grafito: 'Graphite', Marfil: 'Ivory', Negro: 'Black', Arena: 'Sand', Óxido: 'Rust', 'Rosa palo': 'Blush', Rojo: 'Red', Blanco: 'White', Salvia: 'Sage', 'Rojo señal': 'Signal red', 'Azul niebla': 'Mist blue', 'Gris piedra': 'Stone gray', Oliva: 'Olive', Acero: 'Steel' },
    size: { 'Única': 'One size' },
    spec: {
      p1: [['Type', 'Coat'], ['Material', 'Virgin wool'], ['Lining', 'Cupro'], ['Cut', 'Sculptural'], ['Season', 'Fall/Winter']],
      p2: [['Type', 'Jacket'], ['Material', '3-layer softshell'], ['Waterproof', 'Yes · sealed seams'], ['Cut', 'Regular'], ['Season', 'Year-round']],
      p3: [['Type', 'Sneaker'], ['Material', 'Technical knit'], ['Sole', 'Carbon foam'], ['Drop', '8 mm'], ['Gender', 'Unisex']],
      p4: [['Type', 'Sneaker'], ['Material', 'Calf leather'], ['Sole', 'Carbon fiber'], ['Construction', 'Blake-stitched'], ['Gender', 'Unisex']],
      p5: [['Type', 'Shirt'], ['Material', 'Merino 17.5µ'], ['Cut', 'Slim'], ['Care', 'Machine washable'], ['Gender', 'Unisex']],
      p6: [['Type', 'Knit'], ['Material', 'Grade-A cashmere'], ['Yarn', '2-ply'], ['Cut', 'Regular'], ['Season', 'Fall/Winter']],
      p7: [['Type', 'Trousers'], ['Material', 'Cool wool with stretch'], ['Cut', 'Tailored'], ['Stretch', '4-way'], ['Gender', 'Men']],
      p8: [['Type', 'Bag'], ['Material', 'Saffiano leather'], ['Hardware', 'Solid brass'], ['Closure', 'Flap with clasp'], ['Handles', 'Top handle']],
      p9: [['Type', 'Watch'], ['Movement', 'Swiss automatic'], ['Case', '316L steel · sapphire'], ['Diameter', '38–42 mm'], ['Resistance', '10 ATM']],
    },
    initialOrders: [
      { id: 'VS-49215', date: 'Today · 09:12', status: 'entregado', items: [{ n: 'Aero Knit Sneaker', i: 'pack-sneaker-aero', q: 1 }], total: 420 },
      { id: 'VS-49088', date: rel(3, 'en-US'), status: 'camino', items: [{ n: 'Merino Zero Shirt', i: 'pack-camisa', q: 2 }, { n: 'Tailored Flow Trousers', i: 'pack-pantalon', q: 1 }], total: 800 },
      { id: 'VS-48731', date: rel(6, 'en-US'), status: 'pendiente', items: [{ n: 'Sculpted Wool Coat', i: 'pack-abrigo', q: 1 }], total: 1290 },
      { id: 'VS-48119', date: rel(15, 'en-US'), status: 'cancelado', items: [{ n: 'Structured Handle Bag', i: 'pack-bolso', q: 1 }], total: 780 },
    ],
    initialAddresses: [
      { id: 'a1', label: 'Home', name: 'Alex Corbalán', line: '200 Market Street, Suite 8', city: 'City, State', country: 'United States', phone: '+1 555 0101', def: true },
      { id: 'a2', label: 'Office', name: 'Alex Corbalán', line: '450 Oak Avenue', city: 'City, State', country: 'United States', phone: '+1 555 0102', def: false },
    ],
  },
}

const CONTENT: Record<DemoLang, typeof es> = { es, en }

/* Escenario de la ficha: imagen completa (contain) con zoom. Ratón: al pasar el cursor amplía hasta el techo de resolución siguiendo el puntero.
   Táctil: pellizco (1x–3.5x), arrastre cuando está ampliada y doble toque. El transform se aplica directo al nodo
   (sin re-render por frame). */
function QvStage({ src, look, label }: { src: string; look: boolean; label: string }) {
  const box = useRef<HTMLDivElement>(null)
  const im = useRef<HTMLDivElement>(null)
  const g = useRef({ pts: new Map<number, { x: number; y: number }>(), s: 1, x: 0, y: 0, d0: 0, s0: 1, tap: 0, moved: false })
  /* Techo de zoom según la resolución real: la vista 'look' mide 497 px, la 'pack' 800 px; más allá se pixela. */
  const cap = look ? 1.25 : 1.6
  const apply = (smooth: boolean) => {
    const el = im.current, st = g.current
    if (!el) return
    el.style.transition = smooth ? 'transform .22s cubic-bezier(.23,1,.32,1)' : 'none'
    el.style.transform = 'translate3d(' + st.x.toFixed(1) + 'px,' + st.y.toFixed(1) + 'px,0) scale(' + st.s.toFixed(3) + ')'
    if (box.current) box.current.style.touchAction = st.s > 1.02 ? 'none' : 'pan-y'
  }
  const clamp = () => {
    const r = box.current?.getBoundingClientRect(), st = g.current
    if (!r) return
    const mx = (st.s - 1) * r.width / 2, my = (st.s - 1) * r.height / 2
    st.x = Math.max(-mx, Math.min(mx, st.x)); st.y = Math.max(-my, Math.min(my, st.y))
  }
  const reset = () => { const st = g.current; st.s = 1; st.x = 0; st.y = 0; apply(true) }
  useEffect(() => { reset() }, [src]) // eslint-disable-line react-hooks/exhaustive-deps
  const onMove = (e: React.PointerEvent) => {
    const st = g.current, r = box.current?.getBoundingClientRect()
    if (!r) return
    if (e.pointerType === 'mouse') {
      if (isStill()) return
      st.s = cap
      st.x = -((e.clientX - r.left) / r.width - 0.5) * 2 * (st.s - 1) * r.width / 2
      st.y = -((e.clientY - r.top) / r.height - 0.5) * 2 * (st.s - 1) * r.height / 2
      apply(true); return
    }
    const prev = st.pts.get(e.pointerId)
    if (!prev) return
    st.pts.set(e.pointerId, { x: e.clientX, y: e.clientY })
    st.moved = true
    if (st.pts.size === 2) {
      const [a, b] = Array.from(st.pts.values())
      const d = Math.hypot(a.x - b.x, a.y - b.y)
      if (!st.d0) { st.d0 = d; st.s0 = st.s }
      st.s = Math.max(1, Math.min(cap * 1.4, st.s0 * d / st.d0)); clamp(); apply(false)
    } else if (st.s > 1.02) { st.x += e.clientX - prev.x; st.y += e.clientY - prev.y; clamp(); apply(false) }
  }
  const onDown = (e: React.PointerEvent) => {
    if (e.pointerType === 'mouse') return
    const st = g.current
    st.pts.set(e.pointerId, { x: e.clientX, y: e.clientY }); st.d0 = 0; st.moved = false
    try { (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId) } catch { /* noop */ }
  }
  const onUp = (e: React.PointerEvent) => {
    if (e.pointerType === 'mouse') return
    const st = g.current
    const wasTap = !st.moved && st.pts.size === 1
    st.pts.delete(e.pointerId); st.d0 = 0
    if (wasTap) {
      const now = Date.now()
      if (now - st.tap < 320) { if (st.s > 1.02) { st.s = 1; st.x = 0; st.y = 0 } else st.s = cap; clamp(); apply(true); st.tap = 0 } else st.tap = now
    } else if (st.s < 1.05) reset()
  }
  return (
    <div className="vs-qv-stage" ref={box} onPointerMove={onMove} onPointerDown={onDown} onPointerUp={onUp} onPointerCancel={onUp} onPointerLeave={(e) => { if (e.pointerType === 'mouse') reset() }}>
      <div ref={im} className="vs-qv-img" data-k={look ? 'look' : 'pack'} role="img" aria-label={label} key={src} style={{ backgroundImage: 'url(' + src + ')' }} />
    </div>
  )
}


export default function VesperStoreClient({ lang: initialLang }: { lang: DemoLang }) {
  const rootRef = useRef<HTMLDivElement>(null)
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const coLoadTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const payIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const qvRef = useRef<string | null>(null)
  const cartOpenRef = useRef(false)

  const [theme, setTheme] = useState<'light' | 'dark'>('light')
  const [cat, setCatRaw] = useState('all')
  const [menuOpen, setMenuOpen] = useState(false)
  const [sort, setSort] = useState('featured')
  const [query, setQuery] = useState('')
  const [filtersOpen, setFiltersOpen] = useState(false)
  const [fSize, setFSize] = useState<string[]>([])
  const [fColor, setFColor] = useState<string[]>([])
  const [priceMax, setPriceMax] = useState(1300)
  const [availOnly, setAvailOnly] = useState(false)
  const [favsOpen, setFavsOpen] = useState(false)
  const [ordersPage, setOrdersPage] = useState(false)
  const [recent, setRecent] = useState<string[]>([])
  const [coStep, setCoStep] = useState<'info' | 'pay'>('info')
  const coDefaults = (cc: typeof es): Record<CoKey, string> => ({ email: cc.coEmailDef, first: cc.coNameDef, last: cc.coLastDef, addr: cc.coAddrDef, city: cc.coCityDef, zip: cc.coZipDef, card: '4242 4242 4242 4242', exp: '12/28', cvc: '123' })
  const [co, setCo] = useState<Record<CoKey, string>>(() => coDefaults(CONTENT[initialLang]))
  const [coErr, setCoErr] = useState<Partial<Record<CoKey, string>>>({})
  const [payMethod, setPayMethodRaw] = useState<'card' | 'apple' | 'klarna'>('card')
  const [user, setUser] = useState<User | null>({ name: 'Alex Corbalán', email: 'alex@example.com', initials: 'AC' })
  const [cartOpen, setCartOpen] = useState(false)
  const [qvId, setQvId] = useState<string | null>(null)
  const [qvSize, setQvSize] = useState<string | null>(null)
  const [qvColor, setQvColor] = useState(0)
  const [qvQty, setQvQty] = useState(1)
  const [qvImg, setQvImg] = useState(0)
  const [qvOut, setQvOut] = useState(false)
  const qvTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const [toast, setToast] = useState<string | null>(null)
  const [wish, setWish] = useState<string[]>(['p3'])
  const [cart, setCart] = useState<CartItem[]>(INITIAL_CART)
  const [lang, setLang] = useState<DemoLang>(initialLang)
  const [currency, setCurrency] = useState<'USD' | 'EUR' | 'GBP'>('USD')
  const [coupon, setCoupon] = useState<string | null>(null)
  const [couponRate, setCouponRate] = useState(0)
  const [couponInput, setCouponInput] = useState('')
  const [couponErr, setCouponErr] = useState(false)
  const [compare, setCompare] = useState<string[]>([])
  const [compareOpen, setCompareOpen] = useState(false)
  const [sizeGuide, setSizeGuide] = useState<string | null>(null)
  const [settingsPage, setSettingsPage] = useState(false)
  const [settingsTab, setSettingsTab] = useState('perfil')
  const [notifOn, setNotifOn] = useState(true)
  const [shipIdx, setShipIdx] = useState(1) // 0 = exprés (+$18), 1 = estándar
  const [restockOn, setRestockOn] = useState(false)
  const [authTab, setAuthTab] = useState<'login' | 'register'>('login')
  const [regName, setRegName] = useState('')
  const [regEmail, setRegEmail] = useState('')
  const [account, setAccount] = useState<'auth' | 'profile' | 'orders' | null>(null)
  const [checkout, setCheckout] = useState<'form' | 'processing' | 'success' | null>(null)
  const [coLoading, setCoLoading] = useState(false)
  const [cvcFocus, setCvcFocus] = useState(false)
  const [paying, setPaying] = useState(false)
  const [payStep] = useState(0)
  const [orderNo, setOrderNo] = useState<string | null>(null)
  const [confirmLogout, setConfirmLogout] = useState(false)
  const [catalog, setCatalog] = useState<Product[]>(INITIAL_CATALOG)
  const [orders, setOrders] = useState<Order[]>(CONTENT[initialLang].data.initialOrders)
  const [addresses, setAddresses] = useState<Address[]>(CONTENT[initialLang].data.initialAddresses)
  const [deliveryTs, setDeliveryTs] = useState(0)

  const c = CONTENT[lang]
  const d = c.data
  const tname = (id: string) => d.prodName[id] ?? id
  const tmat = (id: string) => d.material[id] ?? ''
  const tcat = (l: string) => d.catLabel[l] ?? l
  const ttag = (t: string | null) => (t ? (d.tag[t] ?? t) : null)
  const tcol = (n: string) => d.color[n] ?? n
  const tsz = (l: string) => d.size[l] ?? l

  qvRef.current = qvId
  cartOpenRef.current = cartOpen

  const [undo, setUndo] = useState<(() => void) | null>(null)
  const showToast = (msg: string, ms = 2000, onUndo?: () => void) => {
    setToast(msg); setUndo(onUndo ? () => onUndo : null)
    if (toastTimer.current) clearTimeout(toastTimer.current)
    toastTimer.current = setTimeout(() => { setToast(null); setUndo(null) }, onUndo ? 5000 : ms)
  }

  const fmt = (n: number) => {
    const rates = { USD: 1, EUR: 0.92, GBP: 0.79 } as const
    const sym = { USD: '$', EUR: '€', GBP: '£' } as const
    return sym[currency] + Math.round(n * rates[currency]).toLocaleString('en-US')
  }

  // ---------- handlers ----------
  const shopRef = useRef<HTMLElement>(null)
  const setCat = (v: string) => {
    setCartOpen(false)
    if (v === cat) return
    const grid = shopRef.current?.querySelector('.vs-shop')
    if (isStill() || !grid) { setCatRaw(v); return }
    const keep = new Set(catalog.filter((p) => passes(p, v)).map((p) => p.id))
    grid.querySelectorAll<HTMLElement>('[data-pid]').forEach((el) => { if (!keep.has(el.dataset.pid!)) el.dataset.leaving = '1' })
    setTimeout(() => setCatRaw(v), 120)
  }
  const onSearch = (e: ChangeEvent<HTMLInputElement>) => setQuery(e.target.value)
  const clearSearch = () => setQuery('')
  const toggleFilters = () => setFiltersOpen((v) => !v)
  const toggleFSize = (v: string) => setFSize((a) => a.includes(v) ? a.filter((x) => x !== v) : [...a, v])
  const toggleFColor = (v: string) => setFColor((a) => a.includes(v) ? a.filter((x) => x !== v) : [...a, v])
  const onPrice = (e: ChangeEvent<HTMLInputElement>) => setPriceMax(Number(e.target.value))
  const toggleAvail = () => setAvailOnly((v) => !v)
  const clearFilters = () => { setFSize([]); setFColor([]); setPriceMax(1300); setAvailOnly(false); setQuery('') }
  const openFavs = () => { setFavsOpen(true); setCartOpen(false); setAccount(null) }
  const closeFavs = () => setFavsOpen(false)
  const onSort = (e: ChangeEvent<HTMLSelectElement>) => setSort(e.target.value)
  const toggleCart = () => setCartOpen((v) => !v)
  const closeAll = () => setCartOpen(false)
  const stop = (e: ReactMouseEvent) => e.stopPropagation()
  const onCurrency = (e: ChangeEvent<HTMLSelectElement>) => setCurrency(e.target.value as 'USD' | 'EUR' | 'GBP')
  // El root de la demo (rootRef, ~:961) ya pinta `background: var(--bg)`, así que el color del
  // CONTENIDO ya sigue al tema por sí solo. La escritura a `body` existe solo para pintar el gutter
  // de overscroll (que vive en body/html, fuera del root de 100vh; no se puede colorear desde el
  // root). Para que ese inline no se pegue al `<body>` compartido tras un soft-nav, se limpia en el
  // cleanup de abajo. Resultado: visual idéntico dentro de la demo, sin leak al salir.
  const toggleTheme = () => { const t = theme === 'dark' ? 'light' : 'dark'; setTheme(t); try { document.body.style.background = t === 'dark' ? '#121214' : '#ffffff'; localStorage.setItem('vesper-store-theme', t) } catch { /* noop */ } }
  // ponytail: se lee tras montar (SSR siempre claro); hay un parpadeo claro->oscuro de un fotograma, script inline si molesta
  useEffect(() => { try { if (localStorage.getItem('vesper-store-theme') === 'dark') { setTheme('dark'); document.body.style.background = '#121214' } } catch { /* noop */ } }, [])
  const toggleLang = () => { const l = lang === 'en' ? 'es' : 'en'; setLang(l) }

  const openQV = (id: string) => { setRecent((prev) => [id, ...prev.filter((x) => x !== id)].slice(0, 6)); if (qvTimer.current) clearTimeout(qvTimer.current); setQvOut(false); setQvImg(0); setQvId(id); setQvSize(null); setQvColor(0); setQvQty(1); setCartOpen(false); setFavsOpen(false) }
  // Salida animada (~200 ms) antes de desmontar; con movimiento reducido se cierra al instante.
  const closeQV = () => {
    if (qvTimer.current) clearTimeout(qvTimer.current)
    if (isStill()) { setQvId(null); return }
    setQvOut(true)
    qvTimer.current = setTimeout(() => { setQvId(null); setQvOut(false) }, 200)
  }
  const qvInc = () => setQvQty((v) => v + 1)
  const qvDec = () => setQvQty((v) => Math.max(1, v - 1))

  const pushCart = (qp: Product, size: string, ci: number, qty: number) => {
    const color = qp.colors[ci]
    const key = qp.id + '-' + size + '-' + ci
    setCart((prev) => {
      const ex = prev.find((x) => x.key === key)
      if (ex) return prev.map((x) => x.key === key ? { ...x, qty: x.qty + qty } : x)
      return [...prev, { key, id: qp.id, name: qp.name, price: qp.price, img: qp.img, size, color: color.name, colorHex: color.hex, qty }]
    })
    setCartOpen(true)
  }
  const cartBtnRef = useRef<HTMLButtonElement>(null)
  const addLook = (list: { id: string; size: string }[]) => {
    setCart((prev) => {
      let next = prev
      list.forEach(({ id, size }) => {
        const qp = catalog.find((p) => p.id === id); if (!qp) return
        const color = qp.colors[0]; const key = qp.id + '-' + size + '-0'
        const ex = next.find((x) => x.key === key)
        next = ex ? next.map((x) => x.key === key ? { ...x, qty: x.qty + 1 } : x) : [...next, { key, id: qp.id, name: qp.name, price: qp.price, img: qp.img, size, color: color.name, colorHex: color.hex, qty: 1 }]
      })
      return next
    })
    if (!coupon) { setCoupon('VESPER10'); setCouponRate(LOOK_DISCOUNT) }
    setCartOpen(true)
  }
  const toggleWish = (id: string, e?: ReactMouseEvent) => { if (e) e.stopPropagation(); setWish((prev) => prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]) }
  const quickAdd = (id: string, size: string, e?: ReactMouseEvent) => { if (e) e.stopPropagation(); const qp = catalog.find((p) => p.id === id); if (qp) pushCart(qp, size, 0, 1) }
  const addFromCard = (id: string) => { const qp = catalog.find((p) => p.id === id); if (!qp) return; const avail = qp.sizes.filter((z) => z.stock > 0); if (qp.sizes.length === 1 && avail.length === 1) pushCart(qp, avail[0].label, 0, 1); else openQV(id) }
  const addQV = () => { const qp = catalog.find((p) => p.id === qvId); if (!qp || qvSize == null) return; pushCart(qp, qvSize, qvColor, qvQty); closeQV() }
  const chQty = (key: string, delta: number) => setCart((prev) => prev.map((x) => x.key === key ? { ...x, qty: Math.max(1, x.qty + delta) } : x))
  const [leavingKey, setLeavingKey] = useState<string | null>(null)
  const [removedLine, setRemovedLine] = useState<{ it: CartItem; idx: number } | null>(null)
  const removedTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  // Quitar: la línea se pliega en altura (240 ms) y queda un aviso con «Deshacer» en el sitio, 6 s.
  const removeItem = (key: string) => {
    const idx = cart.findIndex((x) => x.key === key)
    if (idx < 0) return
    const it = cart[idx]
    const done = () => {
      setCart((prev) => prev.filter((x) => x.key !== key)); setLeavingKey(null); setRemovedLine({ it, idx })
      if (removedTimer.current) clearTimeout(removedTimer.current)
      removedTimer.current = setTimeout(() => setRemovedLine(null), 6000)
    }
    if (isStill()) done(); else { setLeavingKey(key); setTimeout(done, 240) }
  }
  const undoRemove = () => {
    if (!removedLine) return
    const { it, idx } = removedLine
    setCart((prev) => prev.some((x) => x.key === it.key) ? prev : [...prev.slice(0, idx), it, ...prev.slice(idx)])
    setRemovedLine(null)
  }

  const openAccount = () => { setAccount(user ? 'profile' : 'auth'); setAuthTab('login') }
  const closeAccount = () => setAccount(null)
  const openOrders = () => { setOrdersPage(true); setAccount(null); setFavsOpen(false) }
  const closeOrders = () => setOrdersPage(false)
  const backProfile = () => setAccount('profile')
  const openSettings = () => { setSettingsPage(true); setSettingsTab('perfil'); setAccount(null); setFavsOpen(false) }
  const closeSettings = () => setSettingsPage(false)
  const settingsTabHandler = (t: string) => () => setSettingsTab(t)
  const tabLogin = () => setAuthTab('login')
  const tabRegister = () => setAuthTab('register')
  const onName = (e: ChangeEvent<HTMLInputElement>) => setRegName(e.target.value)
  const onEmail = (e: ChangeEvent<HTMLInputElement>) => setRegEmail(e.target.value)
  const doAuth = () => {
    const isReg = authTab === 'register'
    const name = isReg ? (regName || c.defaultCustomerName) : 'Alex Corbalán'
    const email = regEmail || c.defaultEmail
    const parts = name.trim().split(/\s+/).filter(Boolean)
    const initials = (parts.length > 1 ? parts[0][0] + parts[parts.length - 1][0] : (parts[0] || '').slice(0, 1)).toUpperCase()
    setUser({ name, email, initials }); setAccount('profile')
  }
  const logout = () => setConfirmLogout(true)
  const cancelLogout = () => setConfirmLogout(false)
  const doLogout = () => { setUser(null); setAccount(null); setSettingsPage(false); setConfirmLogout(false) }

  const makeDefault = (id: string) => () => { setAddresses((prev) => prev.map((a) => ({ ...a, def: a.id === id }))) }
  const deleteAddr = (id: string) => () => {
    const idx = addresses.findIndex((a) => a.id === id); const gone = addresses[idx]
    setAddresses((prev) => prev.filter((a) => a.id !== id))
    showToast(c.toastAddrDeleted, 5000, () => setAddresses((prev) => { const n = [...prev]; n.splice(Math.min(idx, n.length), 0, gone); return n }))
  }
  const addAddr = () => { setAddresses((prev) => [...prev, { id: 'a' + Date.now(), label: c.addrNewLabel, name: user ? user.name : '', line: c.addrNewLine, city: c.addrNewCity, country: c.addrCountry, phone: '', def: prev.length === 0 }]); showToast(c.toastAddrAdded) }
  const saveProfile = () => showToast(c.toastProfile)

  const openSizeGuide = () => { const qp = catalog.find((p) => p.id === qvId); setSizeGuide(qp && qp.cat === 'calzado' ? 'calzado' : 'ropa') }
  const closeSizeGuide = () => setSizeGuide(null)
  const setSizeGuideTab = (t: string) => setSizeGuide(t)

  const openCheckout = () => { if (!cart.length) return; setCheckout('form'); setCoStep('info'); setCo(coDefaults(c)); setCoErr({}); setCoLoading(true); setCartOpen(false); if (coLoadTimer.current) clearTimeout(coLoadTimer.current); coLoadTimer.current = setTimeout(() => setCoLoading(false), 950) }
  const onCo = (k: CoKey, v: string) => {
    const val = k === 'card' ? v.replace(/[^\d\s-]/g, '').slice(0, 23) : k === 'cvc' ? v.replace(/\D/g, '').slice(0, 4) : k === 'exp' ? v.replace(/[^\d/\s]/g, '').slice(0, 7) : v
    setCo((prev) => ({ ...prev, [k]: val })); setCoErr((prev) => (prev[k] ? { ...prev, [k]: undefined } : prev))
  }
  const focusFirst = (errs: Partial<Record<CoKey, string>>, order: CoKey[]) => {
    const first = order.find((k) => errs[k]); if (first) requestAnimationFrame(() => document.getElementById('vs-co-' + first)?.focus())
  }
  const goPay = () => {
    const e: Partial<Record<CoKey, string>> = {}
    if (!EMAIL_RE.test(co.email.trim())) e.email = c.errEmail
    if (!co.first.trim()) e.first = c.errReq
    if (!co.last.trim()) e.last = c.errReq
    if (co.addr.trim().length < 4) e.addr = c.errReq
    if (!co.city.trim()) e.city = c.errReq
    if (!/^[A-Za-z0-9][A-Za-z0-9 -]{2,9}$/.test(co.zip.trim())) e.zip = c.errReq
    setCoErr(e)
    if (Object.keys(e).length) { focusFirst(e, ['email', 'first', 'last', 'addr', 'city', 'zip']); return }
    setCoStep('pay')
  }
  const backInfo = () => setCoStep('info')
  const setPayMethod = (m: 'card' | 'apple' | 'klarna') => setPayMethodRaw(m)
  const closeCheckout = () => { if (checkout === 'processing' || paying) return; if (payIntervalRef.current) clearInterval(payIntervalRef.current); if (coLoadTimer.current) clearTimeout(coLoadTimer.current); setCheckout(null); setCoLoading(false) }
  const pay = () => {
    if (payMethod === 'card') {
      const e: Partial<Record<CoKey, string>> = {}
      if (!cardOk(co.card)) e.card = c.errCard
      if (!expOk(co.exp)) e.exp = c.errExp
      if (!/^\d{3,4}$/.test(co.cvc)) e.cvc = c.errCvc
      setCoErr(e)
      if (Object.keys(e).length) { focusFirst(e, ['card', 'exp', 'cvc']); return }
    }
    // «Procesando»: la barra del propio botón avanza ~1,2 s y después llega el éxito.
    if (paying) return
    setPaying(true)
    if (payIntervalRef.current) clearTimeout(payIntervalRef.current as unknown as ReturnType<typeof setTimeout>)
    payIntervalRef.current = setTimeout(() => { setPaying(false); setCheckout('success'); setOrderNo(String(48210 + Math.floor(Math.random() * 1400))) }, isStill() ? 300 : 1250) as unknown as ReturnType<typeof setInterval>
  }
  const finishOrder = () => {
    if (payIntervalRef.current) clearInterval(payIntervalRef.current)
    const snap = cart
    setCatalog((prev) => prev.map((p) => {
      const items = snap.filter((it) => it.id === p.id)
      if (!items.length) return p
      return { ...p, sizes: p.sizes.map((z) => { const it = items.find((x) => x.size === z.label); return it ? { ...z, stock: Math.max(0, z.stock - it.qty) } : z }) }
    }))
    if (snap.length) {
      const no = orderNo || '49300'
      const newOrder: Order = { id: 'VS-' + no, date: c.orderNow, status: 'pendiente', items: snap.map((it) => ({ n: tname(it.id), i: it.img, q: it.qty })), total: snap.reduce((s, it) => s + it.price * it.qty, 0) }
      setOrders((prev) => [newOrder, ...prev])
    }
    setCheckout(null); setCart([]); setCartOpen(false); setCoStep('info'); setCoLoading(false); showToast(c.toastThanks)
  }

  const toggleCompare = (id: string, e?: ReactMouseEvent) => { if (e) e.stopPropagation(); if (compare.includes(id)) setCompare(compare.filter((x) => x !== id)); else if (compare.length < 3) setCompare([...compare, id]); else showToast(c.toastMaxCompare) }
  const openCompare = () => setCompareOpen(true)
  const closeCompare = () => setCompareOpen(false)
  const clearCompare = () => { setCompare([]); setCompareOpen(false) }
  const onCoupon = (e: ChangeEvent<HTMLInputElement>) => { setCouponInput(e.target.value); setCouponErr(false) }
  const applyCoupon = () => {
    const code = (couponInput || '').trim().toUpperCase()
    const valid: Record<string, number> = { VESPER10: 0.10, BIENVENIDA: 0.15 }
    if (valid[code] != null) { setCoupon(code); setCouponRate(valid[code]); setCouponInput(''); setCouponErr(false) }
    else setCouponErr(true)
  }
  const removeCoupon = () => { setCoupon(null); setCouponRate(0) }


  const cardTilt = (e: ReactMouseEvent<HTMLElement>) => {
    const el = e.currentTarget
    const r = el.getBoundingClientRect()
    const px = (e.clientX - r.left) / r.width
    const py = (e.clientY - r.top) / r.height
    const rx = (0.5 - py) * 11
    const ry = (px - 0.5) * 11
    el.style.transform = 'perspective(820px) rotateX(' + rx.toFixed(2) + 'deg) rotateY(' + ry.toFixed(2) + 'deg) translateY(-8px) scale(1.02)'
    el.style.setProperty('--mx', (px - 0.5).toFixed(3)); el.style.setProperty('--my', (py - 0.5).toFixed(3))
    el.style.setProperty('--gx', (px * 100).toFixed(1) + '%')
    el.style.setProperty('--gy', (py * 100).toFixed(1) + '%')
    el.style.setProperty('--gl', '1')
  }
  const cardUntilt = (e: ReactMouseEvent<HTMLElement>) => { const el = e.currentTarget; el.style.transform = ''; el.style.setProperty('--gl', '0'); el.style.setProperty('--mx', '0'); el.style.setProperty('--my', '0') }

  // Al desmontar (soft-nav fuera de la demo) se borra el background inline que `toggleTheme`
  // pudo dejar en el `<body>` compartido. Sin esto, tras entrar en tema oscuro y volver al sitio,
  // el body quedaría en #0e0f13 pisando su fondo real. `''` quita el inline y devuelve el body a
  // su valor de hoja de estilos.
  useEffect(() => () => { try { document.body.style.background = '' } catch { /* noop */ } }, [])

  useEffect(() => { if (checkout === 'form') preloadBox() }, [checkout])

  // Altura real de la cabecera fija: la barra de filtros se pega justo debajo (`--vs-hh`).
  useEffect(() => {
    const root = rootRef.current, h = root?.querySelector('header')
    if (!root || !h) return
    const set = () => root.style.setProperty('--vs-hh', h.offsetHeight + 'px')
    set()
    const ro = new ResizeObserver(set); ro.observe(h)
    return () => ro.disconnect()
  }, [])

  // ---------- mount ----------
  useEffect(() => {
    const root = rootRef.current
    if (root) {
      root.querySelectorAll<HTMLElement>('[data-reveal]').forEach((el, i) => {
        el.style.animation = 'fadeUp .7s cubic-bezier(.2,.7,.2,1) both'
        el.style.animationDelay = ((i % 4) * 0.07) + 's'
      })
    }
    setDeliveryTs(Date.now() + 2 * 86400000)

    return () => {
      if (payIntervalRef.current) clearInterval(payIntervalRef.current)
      if (coLoadTimer.current) clearTimeout(coLoadTimer.current)
      if (toastTimer.current) clearTimeout(toastTimer.current)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // ---------- capas (diálogos): Escape, foco atrapado y foco devuelto ----------
  // La capa superior se decide en cada render; el listener lee siempre la última versión por ref.
  const layer = confirmLogout ? 'logout' : sizeGuide ? 'sizeguide' : (compareOpen && compare.length > 0) ? 'compare' : account ? 'account' : checkout ? 'checkout' : qvId ? 'qv' : settingsPage ? 'settings' : ordersPage ? 'orders' : favsOpen ? 'favs' : cartOpen ? 'cart' : ''
  const closeLayer = () => {
    switch (layer) {
      case 'logout': cancelLogout(); break
      case 'sizeguide': closeSizeGuide(); break
      case 'compare': closeCompare(); break
      case 'account': closeAccount(); break
      case 'checkout': closeCheckout(); break
      case 'qv': closeQV(); break
      case 'settings': closeSettings(); break
      case 'orders': closeOrders(); break
      case 'favs': closeFavs(); break
      case 'cart': closeAll(); break
      default: if (menuOpen) setMenuOpen(false)
    }
  }
  const closeLayerRef = useRef(closeLayer)
  closeLayerRef.current = closeLayer
  const triggerRef = useRef<HTMLElement | null>(null)
  useEffect(() => {
    const root = rootRef.current
    if (!root) return
    const FOCUSABLE = 'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])'
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { closeLayerRef.current(); return }
      if (e.key !== 'Tab') return
      const dlgs = root.querySelectorAll<HTMLElement>('[role="dialog"]:not([inert])')
      const top = dlgs[dlgs.length - 1]
      if (!top) return
      const items = Array.from(top.querySelectorAll<HTMLElement>(FOCUSABLE)).filter((el) => el.getClientRects().length > 0)
      if (!items.length) { e.preventDefault(); top.focus(); return }
      const first = items[0], last = items[items.length - 1]
      const act = document.activeElement as HTMLElement | null
      if (!act || !top.contains(act) || act === top) { e.preventDefault(); (e.shiftKey ? last : first).focus() }
      else if (e.shiftKey && act === first) { e.preventDefault(); last.focus() }
      else if (!e.shiftKey && act === last) { e.preventDefault(); first.focus() }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [])
  useEffect(() => {
    const root = rootRef.current
    if (!root) return
    if (layer) {
      if (!triggerRef.current) triggerRef.current = document.activeElement as HTMLElement | null
      const id = requestAnimationFrame(() => {
        const dlgs = root.querySelectorAll<HTMLElement>('[role="dialog"]:not([inert])')
        const top = dlgs[dlgs.length - 1]
        if (top && !top.contains(document.activeElement)) top.focus({ preventScroll: true })
      })
      return () => cancelAnimationFrame(id)
    }
    const t = triggerRef.current
    triggerRef.current = null
    if (t && document.contains(t) && t !== document.body) t.focus({ preventScroll: true })
  }, [layer])

  // Fondo sin scroll mientras haya una capa abierta; compensa el ancho de la barra para que no salte el layout.
  useEffect(() => {
    if (!layer) return
    // En <html>: globals.css ya fija overflow-x:clip en html/body, así que el overflow del body no llega al viewport.
    const b = document.documentElement, prevO = b.style.overflow, prevP = b.style.paddingRight
    const gap = window.innerWidth - document.documentElement.clientWidth
    b.style.overflow = 'hidden'
    if (gap > 0) b.style.paddingRight = gap + 'px'
    return () => { b.style.overflow = prevO; b.style.paddingRight = prevP }
  }, [!!layer]) // eslint-disable-line react-hooks/exhaustive-deps

  // ---------- derived (renderVals) ----------
  const fmtDelivery = (ts: number) => {
    const dt = new Date(ts)
    const day = c.days[dt.getDay()], mo = c.months[dt.getMonth()], dd = dt.getDate()
    return lang === 'es' ? ('el ' + day + ' ' + dd + ' ' + mo) : (day + ', ' + mo + ' ' + dd)
  }
  const deliveryEst = deliveryTs ? fmtDelivery(deliveryTs) : ''

  const tagStyle = (tag: string | null) => {
    if (tag === 'Más vendido') return { tagBg: '#fff5e0', tagColor: '#8a6a1a', tagBorder: '#f0e4c4' }
    if (tag === 'Edición limitada') return { tagBg: 'var(--surface)', tagColor: 'var(--ink)', tagBorder: 'var(--line2)' }
    return { tagBg: 'var(--ink)', tagColor: 'var(--on-ink)', tagBorder: 'transparent' }
  }
  const buildTag = (p: Product) => { const ts = tagStyle(p.tag); const disc = p.was ? Math.round((1 - p.price / p.was) * 100) : 0; return { ...ts, hasDisc: !!p.was, discBadge: '-' + disc + '%' } }

  const q = (query || '').trim().toLowerCase()
  const passes = (p: Product, catVal: string) => {
    if (!(catVal === 'all' ? true : (catVal === 'ofertas' ? !!p.was : p.cat === catVal))) return false
    if (q && !((p.name + ' ' + p.catLabel + ' ' + p.material + ' ' + tname(p.id) + ' ' + tcat(p.catLabel) + ' ' + tmat(p.id)).toLowerCase().includes(q))) return false
    if (fSize.length && !p.sizes.some((z) => z.stock > 0 && fSize.includes(z.label))) return false
    if (fColor.length && !p.colors.some((col) => fColor.includes(col.name))) return false
    if (p.price > priceMax) return false
    if (availOnly && !p.sizes.some((z) => z.stock > 0)) return false
    return true
  }
  let list = catalog.filter((p) => passes(p, cat))
  if (sort === 'low') list = [...list].sort((a, b) => a.price - b.price)
  else if (sort === 'high') list = [...list].sort((a, b) => b.price - a.price)

  const products: Prod[] = list.map((p) => {
    const totalStock = p.sizes.reduce((s, z) => s + z.stock, 0)
    const low = totalStock > 0 && totalStock <= 8
    const out = totalStock === 0
    const t = buildTag(p)
    const wished = wish.includes(p.id)
    const inCmp = compare.includes(p.id)
    return {
      ...p, name: tname(p.id), catLabel: tcat(p.catLabel), tag: ttag(p.tag),
      imgUrl: img(p.img), priceFmt: fmt(p.price), wasFmt: p.was ? fmt(p.was) : '', hasWas: !!p.was,
      priceColor: p.was ? 'var(--danger)' : 'var(--ink)',
      colorCount: p.colors.length === 1 ? ('1 ' + c.colorSingular) : (p.colors.length + ' ' + c.colorPlural),
      reviews: p.sold, hasSave: !!p.was, saveFmt: p.was ? (c.save + ' ' + fmt(p.was - p.price)) : '',
      stockText: out ? c.soldOut : low ? (c.onlyLeftPre + totalStock + c.onlyLeftSuf) : c.inStock,
      stockColor: out ? 'var(--muted2)' : low ? 'var(--danger)' : 'var(--ok)',
      swatches: p.colors.slice(0, 4).map((col) => ({ hex: col.hex, name: tcol(col.name) })),
      qaSizes: p.sizes.filter((z) => z.stock > 0).slice(0, 5).map((z) => ({ label: tsz(z.label), onClick: (e: ReactMouseEvent) => quickAdd(p.id, z.label, e) })),
      heartFill: wished ? '#e63329' : 'rgba(0,0,0,0)', heartStroke: wished ? '#e63329' : 'var(--text2)',
      heartAnim: wished ? 'heartPop .4s cubic-bezier(.2,.7,.2,1)' : 'none',
      wishBg: wished ? 'rgba(255,255,255,.98)' : 'rgba(255,255,255,.9)', wishBorder: wished ? '#f4c9c5' : 'var(--line)',
      ...t,
      btnLabel: out ? c.notifyMe : c.addToCart,
      btnBg: out ? 'var(--surface)' : 'var(--ink)', btnColor: out ? 'var(--ink)' : 'var(--on-ink)', btnBorder: out ? 'var(--line2)' : 'var(--ink)',
      btnCursor: 'pointer',
      open: () => openQV(p.id), add: (e?: ReactMouseEvent) => { if (e) e.stopPropagation(); addFromCard(p.id) }, wish: (e?: ReactMouseEvent) => toggleWish(p.id, e),
      compare: (e?: ReactMouseEvent) => toggleCompare(p.id, e), cmpLabel: inCmp ? c.removeFromCompare : c.compareWord, inCmp, wished,
    }
  })

  const counts: Record<string, number> = {}
  catalog.forEach((p) => { counts[p.cat] = (counts[p.cat] || 0) + 1 })
  const chipVals = ['all', 'calzado', 'abrigos', 'prendas', 'accesorios', 'ofertas']
  const chips = chipVals.map((val) => { const active = cat === val; return { on: active, label: c.chips[val], onClick: () => setCat(val), bg: active ? 'var(--ink)' : 'var(--surface)', color: active ? 'var(--on-ink)' : 'var(--ink)', border: active ? 'var(--ink)' : 'var(--line2)' } })
  const navCats = chipVals.map((val) => { const active = cat === val; return { label: c.nav[val], onClick: () => setCat(val), color: active ? 'var(--ink)' : 'var(--muted)', weight: active ? '600' : '500', underline: active ? 'var(--ink)' : 'transparent' } })
  const tiles = ['calzado', 'abrigos', 'prendas', 'accesorios'].map((val) => ({ val, label: c.tiles[val], count: counts[val] || 0, photo: catPhoto(val), onClick: () => setCat(val) }))

  const cartItems = cart.map((it) => ({ ...it, name: tname(it.id), color: tcol(it.color), size: tsz(it.size), imgUrl: img(it.img), lineFmt: fmt(it.price * it.qty), inc: () => chQty(it.key, 1), dec: () => chQty(it.key, -1), remove: () => removeItem(it.key) }))
  const subtotal = cart.reduce((s, it) => s + it.price * it.qty, 0)
  const count = cart.reduce((s, it) => s + it.qty, 0)
  const freeAt = 80 * 10
  const discount = coupon ? subtotal * (couponRate || 0) : 0
  const EXPRESS_FEE = 18
  const shipping = (subtotal > 0 && (subtotal - discount) < freeAt ? 12 : 0) + (subtotal > 0 && shipIdx === 0 ? EXPRESS_FEE : 0)
  const tax = (subtotal - discount) * 0.08 // tasa genérica de ejemplo, sin país
  const total = subtotal - discount + shipping
  const inCart = new Set(cart.map((it) => it.id))
  const crossSell = catalog
    .filter((p) => !inCart.has(p.id) && p.sizes.some((z) => z.stock > 0))
    .sort((a, b) => (b.was ? 1 : 0) - (a.was ? 1 : 0) || b.sold - a.sold)
    .slice(0, 2)
    .map((p) => ({ name: tname(p.id), priceFmt: fmt(p.price), imgUrl: img(p.img), add: (e?: ReactMouseEvent) => { if (e) e.stopPropagation(); const z = p.sizes.find((z) => z.stock > 0); if (z) pushCart(p, z.label, 0, 1) } }))

  const qp = catalog.find((p) => p.id === qvId)
  // IIFE en vez de `let qv: any`: el objeto es grande y declarar su tipo a mano sería ruido,
  // pero construirlo de una sola vez deja que TypeScript lo infiera solo. Así desaparece el
  // `any` (único error de lint del repo) sin escribir el tipo ni suprimir la regla.
  const qv = !qp ? null : (() => {
    const t = buildTag(qp)
    const selSize = qp.sizes.find((z) => z.label === qvSize)
    return {
      ...qp, name: tname(qp.id), catLabel: tcat(qp.catLabel), tag: ttag(qp.tag), material: tmat(qp.id),
      imgUrl: img(qp.img), priceFmt: fmt(qp.price), wasFmt: qp.was ? fmt(qp.was) : '', hasWas: !!qp.was,
      gallery: [img(qp.img), img(qp.img.replace('pack-', 'look-'))],
      priceColor: qp.was ? 'var(--danger)' : 'var(--ink)',
      soldText: qp.sold + ' ' + c.soldThisMonth, qvColorName: tcol(qp.colors[qvColor].name), ...t,
      specs: (d.spec[qp.id] || []).map(([label, value]) => ({ label, value })),
      related: catalog.filter((x) => x.id !== qp.id).sort((a, b) => (a.cat === qp.cat ? -1 : 0) - (b.cat === qp.cat ? -1 : 0) || b.sold - a.sold).slice(0, 3).map((x) => ({ name: tname(x.id), priceFmt: fmt(x.price), imgUrl: img(x.img), open: () => openQV(x.id) })),
      colors: qp.colors.map((col, i) => ({ name: tcol(col.name), hex: col.hex, ring: i === qvColor ? 'var(--ink)' : 'transparent', onClick: () => setQvColor(i) })),
      sizes: qp.sizes.map((z) => { const so = z.stock === 0; const sel = qvSize === z.label; return { label: tsz(z.label), bg: sel ? 'var(--ink)' : 'var(--surface)', color: so ? 'var(--dis)' : (sel ? 'var(--on-ink)' : 'var(--ink)'), border: sel ? 'var(--ink)' : 'var(--line2)', cursor: so ? 'not-allowed' : 'pointer', deco: so ? 'line-through' : 'none', onClick: so ? (() => {}) : (() => setQvSize(z.label)) } }),
      sizeHint: selSize ? (selSize.stock <= 3 ? (c.onlyLeftSizePre + selSize.stock + c.onlyLeftSizeSuf) : '') : (qvSize == null ? c.selectSize : ''),
      sizeHintColor: selSize && selSize.stock <= 3 ? 'var(--danger)' : 'var(--muted2)',
    }
  })()
  const canAdd = !!qp && qvSize != null

  const allSizes = ['XS', 'S', 'M', 'L', 'XL', '28', '30', '32', '34', '36', '39', '40', '41', '42', '43', '44', '45', 'Única', '38mm', '42mm']
  const usedSizes = allSizes.filter((sz) => catalog.some((p) => p.sizes.some((z) => z.label === sz)))
  const fSizeOpts = usedSizes.map((sz) => { const on = fSize.includes(sz); return { on, label: tsz(sz), onClick: () => toggleFSize(sz), bg: on ? 'var(--ink)' : 'var(--surface)', color: on ? 'var(--on-ink)' : 'var(--ink)', border: on ? 'var(--ink)' : 'var(--line2)' } })
  const colorMap: Record<string, string> = {}
  catalog.forEach((p) => p.colors.forEach((col) => { if (!colorMap[col.name]) colorMap[col.name] = col.hex }))
  const fColorOpts = Object.keys(colorMap).map((nm) => { const on = fColor.includes(nm); return { on, name: tcol(nm), hex: colorMap[nm], onClick: () => toggleFColor(nm), bg: on ? 'var(--surface3)' : 'var(--surface)', border: on ? 'var(--ink)' : 'var(--line2)', txt: 'var(--ink)' } })
  const activeCount = fSize.length + fColor.length + (availOnly ? 1 : 0) + (priceMax < 1300 ? 1 : 0)
  const filtActive = filtersOpen || activeCount > 0
  const emptyMsg = (() => {
    const cn = cat !== 'all' ? c.chips[cat] : '', pr = priceMax < 1300 ? fmt(priceMax) : ''
    const t = cn && pr ? c.emptyCatPrice : cn ? c.emptyCat : pr ? c.emptyPrice : c.emptyAny
    return t.replace('{cat}', cn).replace('{price}', pr)
  })()

  const favItems = wish.map((id) => catalog.find((p) => p.id === id)).filter(Boolean).map((p) => ({ id: p!.id, name: tname(p!.id), catLabel: tcat(p!.catLabel), priceFmt: fmt(p!.price), imgUrl: img(p!.img), open: () => openQV(p!.id), remove: (e?: ReactMouseEvent) => { if (e) e.stopPropagation(); toggleWish(p!.id) } }))
  const recentItems = recent.map((id) => catalog.find((p) => p.id === id)).filter(Boolean).map((p) => ({ name: tname(p!.id), priceFmt: fmt(p!.price), imgUrl: img(p!.img), open: () => openQV(p!.id) }))

  // orders view
  const orderMeta: Record<string, { label: string; color: string; bg: string; stage: number }> = {
    entregado: { label: c.orderStatus.entregado, color: 'var(--st-ok)', bg: 'color-mix(in srgb, var(--st-ok) 12%, var(--surface))', stage: 4 },
    camino: { label: c.orderStatus.camino, color: 'var(--st-go)', bg: 'color-mix(in srgb, var(--st-go) 12%, var(--surface))', stage: 3 },
    pendiente: { label: c.orderStatus.pendiente, color: 'var(--st-wait)', bg: 'color-mix(in srgb, var(--st-wait) 12%, var(--surface))', stage: 1 },
    cancelado: { label: c.orderStatus.cancelado, color: 'var(--st-no)', bg: 'color-mix(in srgb, var(--st-no) 12%, var(--surface))', stage: 0 },
  }
  const orderStages = c.orderStages
  const ordersView = orders.map((o) => {
    const m = orderMeta[o.status]
    const showTrack = o.status !== 'cancelado'
    const track = orderStages.map((lbl, i) => { const done = (i + 1) <= m.stage; const isLast = i === orderStages.length - 1; return { now: (i + 1) === m.stage, label: lbl, mark: done ? '✓' : '', dotBg: done ? m.color : 'var(--line2)', dotBorder: done ? m.color : 'var(--line2)', txt: done ? 'var(--ink)' : 'var(--muted2)', hasBar: !isLast, barColor: ((i + 1) < m.stage) ? m.color : 'var(--line2)', flex: isLast ? '0' : '1' } })
    const qty = o.items.reduce((s, it) => s + it.q, 0)
    const summary = o.items.map((it) => it.n).join(', ') + (qty > o.items.length ? (' · ' + qty + ' ' + c.itemsWord) : '')
    let acts: { label: string; primary?: boolean }[]
    if (o.status === 'entregado') acts = [{ label: c.actRebuy, primary: true }, { label: c.actReturn }]
    else if (o.status === 'camino') acts = [{ label: c.actTrack, primary: true }, { label: c.actDetail }]
    else if (o.status === 'pendiente') acts = [{ label: c.actCompletePay, primary: true }, { label: c.actCancel }]
    else acts = [{ label: c.actRebuy, primary: true }]
    const actions = acts.map((a) => ({ label: a.label, onClick: () => {}, bg: a.primary ? 'var(--ink)' : 'var(--surface)', color: a.primary ? 'var(--on-ink)' : 'var(--ink)', border: a.primary ? 'var(--ink)' : 'var(--line2)', hover: a.primary ? 'background:#000' : 'border-color:var(--text)' }))
    return { id: o.id, date: o.date, stLabel: m.label, stColor: m.color, stBg: m.bg, totalFmt: fmt(o.total), summary, thumbs: o.items.slice(0, 3).map((it) => ({ imgUrl: img(it.i), qty: it.q, multi: it.q > 1 })), showTrack, track, actions }
  })

  // compare
  const compareProds = compare.map((id) => catalog.find((p) => p.id === id)).filter(Boolean) as Product[]
  const compareThumbs = compareProds.map((p) => ({ imgUrl: img(p.img), remove: (e?: ReactMouseEvent) => toggleCompare(p.id, e) }))
  const compareCols = compareProds.map((p) => ({ imgUrl: img(p.img), name: tname(p.id) }))
  const compareRowDefs: { label: string; get: (p: Product) => string; strong?: boolean }[] = [
    { label: c.cmpPrice, get: (p) => fmt(p.price), strong: true },
    { label: c.cmpCategory, get: (p) => tcat(p.catLabel) },
    { label: c.cmpMaterial, get: (p) => tmat(p.id) },
    { label: c.cmpRating, get: (p) => '★ ' + p.rating + ' (' + p.sold + ')' },
    { label: c.cmpColors, get: (p) => p.colors.map((col) => tcol(col.name)).join(', ') },
    { label: c.cmpSizes, get: (p) => p.sizes.filter((z) => z.stock > 0).map((z) => tsz(z.label)).join(' · ') || c.cmpSoldOut },
    { label: c.cmpShipping, get: () => c.cmpFreeShip },
  ]
  const compareRows = compareRowDefs.map((r) => ({ label: r.label, cells: compareProds.map((p) => ({ v: r.get(p), color: r.strong ? 'var(--danger)' : 'var(--text2)', weight: r.strong ? '700' : '400' })) }))
  const compareOpenComputed = compareOpen && compare.length > 0

  // size guide
  const sgActive = sizeGuide
  let sgTabs: { label: string; onClick: () => void; bg: string; color: string; border: string }[] = []
  let sgHead: string[] = []
  let sgRows: { bg: string; cells: { v: string; color: string; weight: string }[] }[] = []
  let sgCols = '1fr'
  if (sgActive) {
    sgTabs = [{ label: c.sgClothes, v: 'ropa' }, { label: c.sgShoes, v: 'calzado' }].map((t) => ({ label: t.label, onClick: () => setSizeGuideTab(t.v), bg: sgActive === t.v ? 'var(--ink)' : 'var(--surface)', color: sgActive === t.v ? 'var(--on-ink)' : 'var(--ink)', border: sgActive === t.v ? 'var(--ink)' : 'var(--line2)' }))
    let rows: string[][]
    if (sgActive === 'calzado') { sgCols = '1fr 1fr 1fr 1fr'; sgHead = c.sgHeadShoes; rows = [['39', '7', '6', '24.5'], ['40', '8', '7', '25.5'], ['41', '8.5', '7.5', '26'], ['42', '9', '8.5', '27'], ['43', '10', '9', '28'], ['44', '11', '10', '28.5'], ['45', '11.5', '10.5', '29.5']] }
    else { sgCols = '1.2fr 1fr 1fr 1fr'; sgHead = c.sgHeadClothes; rows = [['XS', '86-90', '70-74', '88-92'], ['S', '91-96', '75-80', '93-98'], ['M', '97-102', '81-86', '99-104'], ['L', '103-108', '87-92', '105-110'], ['XL', '109-116', '93-100', '111-118']] }
    sgRows = rows.map((r, i) => ({ bg: i % 2 ? 'var(--surface2)' : 'var(--surface)', cells: r.map((v, ci) => ({ v, color: ci === 0 ? 'var(--ink)' : 'var(--muted)', weight: ci === 0 ? '700' : '400' })) }))
  }

  const tabStyle = (active: boolean): CSSProperties => ({ display: 'flex', alignItems: 'center', padding: '11px 14px', borderRadius: 11, cursor: 'pointer', fontSize: 14, fontWeight: 600, transition: '.15s', ...(active ? { background: 'var(--surface3)', color: 'var(--text)' } : { color: 'var(--muted)' }) })
  const addressList = addresses.map((a) => ({ ...a, notDef: !a.def, borderCol: a.def ? 'var(--text)' : 'var(--line)', mkDefault: makeDefault(a.id), del: deleteAddr(a.id) }))

  const themeLabel = theme === 'dark' ? c.themeLight : c.themeDark
  const langLabel = lang === 'en' ? 'EN' : 'ES'
  const accountLabel = user ? user.name.split(' ')[0] : c.account
  const userInitials = user && user.initials
  const userName = user && user.name
  const userEmail = user && user.email
  const shopTitle = q ? (c.resultsFor + ' “' + query + '”') : (c.shopTitles[cat] || c.collection)
  const shippingFmt = shipping === 0 ? c.free : fmt(shipping)
  const shipColor = shipping === 0 ? 'var(--ok)' : 'var(--ink)'
  const freeShipPct = Math.min(100, Math.round(subtotal / freeAt * 100)) + '%'
  const freeShipPctLabel = subtotal >= freeAt ? '100%' : Math.round(subtotal / freeAt * 100) + '%'
  const shipMsg = subtotal >= freeAt ? c.freeShipDone : (c.freeShipNeedPre + fmt(freeAt - subtotal) + c.freeShipNeedSuf)
  const coSteps = [{ n: '1', label: c.coStepInfo, k: 'info' }, { n: '2', label: c.coStepPay, k: 'pay' }].map((s) => { const active = coStep === s.k; return { n: s.n, label: s.label, bg: active ? 'var(--ink)' : 'var(--line2)', color: active ? 'var(--on-ink)' : 'var(--muted2)', txt: active ? 'var(--ink)' : 'var(--muted2)' } })
  const shipOpts = [{ label: c.shipExpress, eta: c.shipExpressEta }, { label: c.shipStd, eta: c.shipStdEta }].map((o, i) => ({ onPick: () => setShipIdx(i), checked: i === shipIdx, label: o.label, eta: o.eta, price: i === 0 ? fmt(EXPRESS_FEE) : c.free, priceColor: i === 0 ? 'var(--ink)' : 'var(--ok)', border: i === shipIdx ? 'var(--ink)' : 'var(--line2)', bg: i === shipIdx ? 'var(--surface2)' : 'var(--surface)', dot: i === shipIdx ? 'var(--ink)' : 'var(--field)', fill: i === shipIdx ? 'var(--ink)' : 'transparent' }))
  const payMethods = [{ k: 'card', label: c.payCardTab }, { k: 'apple', label: c.payAppleTab }, { k: 'klarna', label: c.payKlarnaTab }].map((m) => { const on = payMethod === m.k; return { on, label: m.label, onClick: () => setPayMethod(m.k as 'card' | 'apple' | 'klarna'), border: on ? 'var(--ink)' : 'var(--line2)', bg: on ? 'var(--ink)' : 'var(--surface)', color: on ? 'var(--on-ink)' : 'var(--ink)' } })
  const walletMsg = payMethod === 'apple' ? c.walletApple : c.walletKlarna
  const payCta = (payMethod === 'apple' ? c.payApple : (payMethod === 'klarna' ? c.payKlarna : c.payCard)) + fmt(total)
  const payMsg = c.payMsgs[Math.min(payStep || 0, 3)]
  const payPct = (Math.min(((payStep || 0) + 1) / 3, 1) * 100) + '%'
  const authSubtitle = authTab === 'register' ? c.authRegSub : c.authLoginSub
  const authCta = authTab === 'register' ? c.register : c.login
  const addLabel = canAdd ? c.addToCart : c.chooseSize
  const addBg = canAdd ? 'var(--ink)' : 'var(--surface3)'
  const addColor = canAdd ? 'var(--on-ink)' : 'var(--muted2)'
  const addCursor = canAdd ? 'pointer' : 'not-allowed'
  const trust = TRUST_ICONS.map((icon, i) => ({ icon, title: c.trust[i].title, body: c.trust[i].body }))
  const reviews = REVIEW_META.map((m, i) => ({ ...m, text: c.reviews[i].text, meta: c.reviews[i].meta }))
  const profileLinks = [{ icon: '⚙', label: c.settings, onClick: openSettings }]
  const settingsIsPerfil = (settingsTab || 'perfil') === 'perfil'
  const settingsIsDir = settingsTab === 'direcciones'
  const settingsIsPref = settingsTab === 'preferencias'
  const maskPe: CSSProperties['pointerEvents'] = cartOpen ? 'auto' : 'none'

  return (
    <div ref={rootRef} className="vesper-scope" data-theme={theme} style={{ position: 'relative', background: 'var(--bg)', color: 'var(--text)', minHeight: '100vh', transition: 'background .4s', fontFamily: "var(--f-dmsans),system-ui,sans-serif", overflowX: 'clip' }}>
      <style>{`
        .vesper-scope *{box-sizing:border-box}
        .vesper-scope [data-card]:hover,.vesper-scope [data-card]:focus-within{--qa:1}
        .vesper-scope input::placeholder{color:var(--muted2);text-overflow:ellipsis}
        .vesper-scope{--ring:var(--ink)}
        [data-theme="light"]{--bg:#ffffff;--surface:#ffffff;--surface2:#faf9f7;--surface3:#f4f2ee;--line:#ececec;--line2:#dcd9d3;--field:#8a8680;--text:#171717;--text2:#3a3a3a;--muted:#6b6b6b;--muted2:#6f6c65;--dis:#c4c1ba;--glass:rgba(255,255,255,.9);--ink:#171717;--on-ink:#ffffff;--band:#171717;--on-band:#ffffff;--ok:#2f7d4f;--ok-bg:#eaf6ee;--danger:#c0392b;--danger-bg:#fbecea;--star:#b26a00;--st-ok:#1f7a45;--st-go:#2f5f9a;--st-wait:#8f5a0f;--st-no:#8f3f3f;--av-a:#8a6a2e;--av-b:#5f4720;--swatch-ring:rgba(0,0,0,.14)}
        [data-theme="dark"]{--bg:#121214;--surface:#1b1b1e;--surface2:#17171a;--surface3:#232327;--line:rgba(255,255,255,.08);--line2:rgba(255,255,255,.16);--field:#7a7a84;--text:#ececec;--text2:#c9c9d0;--muted:#a3a3ab;--muted2:#9a9aa3;--dis:#55555c;--glass:rgba(18,18,20,.82);--ink:#ececec;--on-ink:#121214;--band:#232327;--on-band:#ececec;--ok:#5fc58a;--ok-bg:rgba(95,197,138,.14);--danger:#ff7b6b;--danger-bg:rgba(255,123,107,.14);--star:#f5b74a;--st-ok:#7fd6a3;--st-go:#8fb8ee;--st-wait:#f0b96b;--st-no:#e59a9a;--av-a:#8a6a2e;--av-b:#5f4720;--swatch-ring:rgba(255,255,255,.4)}
        .vesper-scope[data-theme="dark"] [data-card],.vesper-scope[data-theme="dark"] aside,.vesper-scope[data-theme="dark"] [role="dialog"]>div{box-shadow:none !important}
        .vesper-scope [role="dialog"]:focus{outline:none}
        .vesper-scope :focus-visible{outline:2px solid var(--ring);outline-offset:2px}
        .vesper-scope .vs-search:focus-within{outline:2px solid var(--ring);outline-offset:2px}
        .vesper-scope .vs-search input:focus-visible{outline:none}
        .vesper-scope [data-card]:focus-within{border-color:var(--ink)}
        /* ---- Tokens de vidrio VESPER (única fuente; nada de valores sueltos en los componentes) ---- */
        .vesper-scope{--vs-studio:#d6d1cc;--vs-studio-grad:radial-gradient(ellipse at 50% 38%,#e3ded9,#cdc7c2);--vs-glass-bg:rgba(255,255,255,.6);--vs-glass-solid:rgba(250,249,247,.95);--vs-glass-border:rgba(255,255,255,.28);--vs-glass-spec:rgba(255,255,255,.85);--vs-glass-blur:20px;--vs-glass-sat:1.5;--vs-glass-shadow:0 12px 32px -14px rgba(0,0,0,.34),0 2px 6px -2px rgba(0,0,0,.12);--vs-glass-red:rgba(192,57,43,.84);--vs-amb-dim:1;--vs-spring:cubic-bezier(.34,1.3,.64,1);--vs-out:cubic-bezier(.22,1,.36,1)}
        .vesper-scope[data-theme="dark"]{--vs-studio:#26262a;--vs-studio-grad:radial-gradient(ellipse at 50% 38%,#34343a,#1f1f23);--vs-glass-bg:rgba(22,22,26,.6);--vs-glass-solid:rgba(27,27,30,.96);--vs-glass-border:rgba(255,255,255,.18);--vs-glass-spec:rgba(255,255,255,.3);--vs-glass-shadow:0 12px 32px -14px rgba(0,0,0,.7);--vs-amb-dim:.5}
        .vesper-scope .vs-glass{position:relative;background:var(--vs-glass-bg);border:1px solid var(--vs-glass-border);box-shadow:inset 0 1px 0 var(--vs-glass-spec),var(--vs-glass-shadow);-webkit-backdrop-filter:blur(var(--vs-glass-blur)) saturate(var(--vs-glass-sat));backdrop-filter:blur(var(--vs-glass-blur)) saturate(var(--vs-glass-sat))}
        .vesper-scope .vs-glass::before{content:'';position:absolute;top:0;left:14px;right:14px;height:1px;background:linear-gradient(90deg,transparent,var(--vs-glass-spec),transparent);pointer-events:none}
        @supports not ((backdrop-filter:blur(1px)) or (-webkit-backdrop-filter:blur(1px))){.vesper-scope .vs-glass{background:var(--vs-glass-solid)}.vesper-scope .vs-gbadge-sale{background:#c0392b}}
        .vesper-scope .vs-gbadge{display:inline-flex;align-items:center;white-space:nowrap;height:26px;padding:0 clamp(8px,2.4vw,11px);border-radius:20px;font-size:12px;font-weight:600;color:var(--text);background:var(--vs-glass-bg);border:1px solid var(--vs-glass-border);box-shadow:inset 0 1px 0 var(--vs-glass-spec);-webkit-backdrop-filter:blur(var(--vs-glass-blur)) saturate(var(--vs-glass-sat));backdrop-filter:blur(var(--vs-glass-blur)) saturate(var(--vs-glass-sat))}
        .vesper-scope .vs-gbadge-sale{background:var(--vs-glass-red);color:#fff;font-weight:700}
        /* ---- Tarjeta de producto ---- */
        .vesper-scope .vs-card{position:relative;display:flex;flex-direction:column;background:var(--vs-studio);border:1px solid var(--line);border-radius:18px;overflow:hidden;box-shadow:0 14px 30px -18px rgba(0,0,0,.34),0 2px 6px -3px rgba(0,0,0,.12);transition:box-shadow .35s,transform .18s ease-out,border-color .35s;will-change:transform;animation:fadeUp .5s ease both}
        .vesper-scope .vs-card-amb{position:absolute;inset:-24px;background-size:cover;background-position:center bottom;filter:blur(26px) saturate(1.1) brightness(var(--vs-amb-dim));transform:scale(1.15);pointer-events:none}
        .vesper-scope .vs-card-media{position:relative;aspect-ratio:4/5;overflow:hidden;cursor:pointer;flex:none}
        .vesper-scope .vs-card-img{position:absolute;inset:0;background-size:cover;background-position:center;-webkit-mask-image:linear-gradient(#000 84%,transparent);mask-image:linear-gradient(#000 84%,transparent);transition:transform 1s var(--vs-out),opacity .5s ease;transform:translate3d(calc(var(--mx,0) * -12px),calc(var(--my,0) * -12px),0) scale(calc(1.02 + var(--qa,0) * .05))}
        .vesper-scope .vs-card-shade{display:none}
        .vesper-scope .vs-card-panel{position:relative;z-index:3;margin:-44px 10px 10px;padding:14px 14px 12px;border-radius:16px;display:flex;flex-direction:column;gap:7px;color:var(--text)}
        .vesper-scope .vs-act{position:absolute;right:8px;width:44px;height:44px;padding:0;border:none;background:none;cursor:pointer;display:flex;align-items:center;justify-content:center;z-index:3;transition:opacity var(--d-ui,.22s) var(--vs-out),transform var(--d-ui,.22s) var(--vs-out);transition-delay:calc(var(--i,0) * 55ms)}
        .vesper-scope .vs-act>span{width:36px;height:36px;border-radius:50%;display:flex;align-items:center;justify-content:center;color:var(--text);background:var(--vs-glass-bg);border:1px solid var(--vs-glass-border);box-shadow:inset 0 1px 0 var(--vs-glass-spec),0 4px 12px -4px rgba(0,0,0,.3);-webkit-backdrop-filter:blur(12px) saturate(var(--vs-glass-sat));backdrop-filter:blur(12px) saturate(var(--vs-glass-sat))}
        .vesper-scope .vs-act[data-on="1"]>span{background:var(--ink);color:var(--on-ink);border-color:var(--ink)}
        @media (hover:hover) and (pointer:fine){.vesper-scope .vs-cmp,.vesper-scope .vs-qvbtn{opacity:0;transform:translateX(10px)}.vesper-scope [data-card]:hover .vs-cmp,.vesper-scope [data-card]:focus-within .vs-cmp,.vesper-scope .vs-cmp[data-on="1"],.vesper-scope [data-card]:hover .vs-qvbtn,.vesper-scope [data-card]:focus-within .vs-qvbtn{opacity:1;transform:none}}
        @media (hover:none),(pointer:coarse){.vesper-scope .vs-qvbtn,.vesper-scope .vs-qa{display:none}}
        .vesper-scope .vs-add{width:100%;min-height:44px;margin-top:4px;border-radius:40px;cursor:pointer;font-family:var(--f-dmsans),sans-serif;font-size:13.5px;font-weight:600;background:transparent!important;color:var(--text)!important;border:1px solid var(--line2)!important;transition:transform .12s,background .2s,color .2s}
        @media (hover:hover) and (pointer:fine){.vesper-scope .vs-add:hover{background:var(--ink)!important;color:var(--on-ink)!important;border-color:var(--ink)!important}}
        .vesper-scope .vs-add:active{transform:scale(.98)}
        @media (prefers-reduced-motion:reduce){.vesper-scope .vs-card-img,.vesper-scope .vs-act,.vesper-scope .vs-qa button{transition:opacity .2s;transform:none!important}.vesper-scope .vs-card{animation:none}}
        /* ---- Objetivos táctiles >= 44px (WCAG 2.5.8 / HIG) ---- */
        .vesper-scope header :is(button,a,select),.vesper-scope [role="dialog"] :is(button,select),.vesper-scope aside :is(button,select){min-height:44px;min-width:44px}
        .vesper-scope .vs-card-panel h3 button{padding:12px 0;margin:-12px 0}
        .vesper-scope .vs-coupon input::placeholder{text-transform:none;letter-spacing:0}
        .vesper-scope .vs-pc,.vesper-scope .vs-quote button{min-width:44px}
        .vesper-scope .vs-cats a{position:relative;display:inline-flex;align-items:center;min-height:44px}
        .vesper-scope .vs-cats a::after{content:'';position:absolute;left:0;right:0;bottom:8px;height:2px;background:var(--ul);transition:background .2s}
        .vesper-scope .vs-pc{min-height:44px}
        /* ---- Ficha rápida ---- */
        .vesper-scope .vs-qv-wrap{position:fixed;inset:0;z-index:90;display:flex;align-items:center;justify-content:center;padding:24px}
        .vesper-scope .vs-qv-scrim{position:absolute;inset:0;background:rgba(14,14,16,.5);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);animation:vsFade .25s ease both}
        .vesper-scope .vs-qv{position:relative;width:min(1080px,96vw);height:min(88vh,780px);height:min(88dvh,780px);display:grid;grid-template-columns:54fr 46fr;grid-template-rows:minmax(0,1fr) auto;grid-template-areas:"media info" "media cta";background:var(--surface);border-radius:20px;overflow:hidden;box-shadow:0 40px 100px -30px rgba(0,0,0,.5);animation:vsQvIn .42s var(--vs-spring) both;transform-origin:50% 55%}
        .vesper-scope .vs-qv-wrap[data-out="1"] .vs-qv{animation:vsQvOut .2s cubic-bezier(.4,0,1,1) both}
        .vesper-scope .vs-qv-wrap[data-out="1"] .vs-qv-scrim{animation:vsFadeOut .2s ease both}
        .vesper-scope .vs-qv-media{grid-area:media;position:relative;min-height:0;overflow:hidden;background:var(--vs-studio-grad)}
        .vesper-scope .vs-qv-stage{position:absolute;inset:0;overflow:hidden;cursor:zoom-in;touch-action:pan-y;user-select:none;-webkit-user-select:none}
        .vesper-scope .vs-qv-img{position:absolute;inset:0;background-size:cover;background-repeat:no-repeat;background-position:center;will-change:transform;animation:vsFade .3s ease both}
        .vesper-scope .vs-qv-img[data-k="look"]{inset:clamp(16px,3%,32px) clamp(16px,3%,32px) 88px;background-size:contain}
        .vesper-scope .vs-qv-badges{position:absolute;top:16px;left:16px;display:flex;gap:7px;flex-wrap:wrap;z-index:3;max-width:calc(100% - 90px)}
        .vesper-scope .vs-qv-thumbs{position:absolute;left:50%;bottom:14px;transform:translateX(-50%);display:flex;gap:8px;padding:6px;border-radius:16px;z-index:3;background:var(--vs-glass-bg);border:1px solid var(--vs-glass-border);box-shadow:inset 0 1px 0 var(--vs-glass-spec),var(--vs-glass-shadow);-webkit-backdrop-filter:blur(var(--vs-glass-blur)) saturate(var(--vs-glass-sat));backdrop-filter:blur(var(--vs-glass-blur)) saturate(var(--vs-glass-sat))}
        .vesper-scope .vs-qv-th{width:48px;height:60px;padding:0;border-radius:10px;border:2px solid transparent;background:none;cursor:pointer;overflow:hidden;transition:border-color .2s,transform .2s var(--vs-out)}
        .vesper-scope .vs-qv-th span{display:block;width:100%;height:100%;border-radius:7px;background-color:var(--vs-studio);background-size:contain;background-repeat:no-repeat;background-position:center}
        .vesper-scope .vs-qv-th[aria-pressed="true"]{border-color:var(--ink)}
        .vesper-scope .vs-qv-info{grid-area:info;min-height:0;overflow-y:auto;overscroll-behavior:contain;padding:0 34px 22px}
        .vesper-scope .vs-qv-bar{position:sticky;top:0;z-index:2;margin:0 -34px 4px;padding:34px 80px 14px 34px;min-height:74px;background:linear-gradient(var(--surface) 78%,transparent)}
        .vesper-scope .vs-qv-cta{grid-area:cta;display:flex;gap:12px;align-items:center;padding:14px 34px 18px;background:var(--surface);border-top:1px solid var(--line);z-index:2}
        .vesper-scope .vs-qv-xw{position:absolute;top:0;right:0;z-index:6}
        .vesper-scope .vs-qv-x{position:absolute;top:14px;right:14px;width:44px;height:44px;border-radius:50%;cursor:pointer;display:flex;align-items:center;justify-content:center;color:var(--text);background:var(--surface3);border:1px solid var(--line2);transition:transform .2s var(--vs-out)}
        @media (hover:hover) and (pointer:fine){.vesper-scope .vs-qv-x:hover{transform:rotate(90deg)}}
        @media (max-width:768px){
          .vesper-scope .vs-qv-wrap{align-items:flex-end;padding:0}
          .vesper-scope .vs-qv{display:block;width:100%;height:auto;max-height:94vh;max-height:94dvh;border-radius:22px 22px 0 0;overflow-y:auto;overscroll-behavior:contain;animation:vsSheetIn .46s var(--vs-out) both}
          .vesper-scope .vs-qv-wrap[data-out="1"] .vs-qv{animation:vsSheetOut .24s cubic-bezier(.4,0,1,1) both}
          .vesper-scope .vs-qv-media{aspect-ratio:4/5;width:100%}
          .vesper-scope .vs-qv-info{overflow:visible;padding:0 18px 18px}
          .vesper-scope .vs-qv-bar{position:static;margin:0 -18px 0;padding:22px 18px 8px;min-height:0;background:none}
          .vesper-scope .vs-qv-cta{position:sticky;bottom:0;padding:12px 16px calc(12px + env(safe-area-inset-bottom,0px))}
          .vesper-scope .vs-qv-xw{position:sticky;height:0;right:auto;width:100%}
          .vesper-scope .vs-qv-x{right:12px;top:12px;background:var(--vs-glass-bg);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);border-color:var(--vs-glass-border)}
          .vesper-scope .vs-qv-badges{max-width:calc(100% - 80px);top:14px;left:14px}
        }
        /* Tablet en vertical: el 4:5 a todo el ancho ocuparía la pantalla; se limita la altura y los lados se rellenan con el estudio. */
        @media (min-width:481px) and (max-width:768px){
          .vesper-scope .vs-qv-media{aspect-ratio:auto;height:min(125vw,56vh);height:min(125vw,56dvh)}
          .vesper-scope .vs-qv-img[data-k="pack"]{background-size:contain;-webkit-mask-image:linear-gradient(90deg,transparent,#000 10%,#000 90%,transparent);mask-image:linear-gradient(90deg,transparent,#000 10%,#000 90%,transparent)}
        }
        @media (prefers-reduced-motion:reduce){.vesper-scope .vs-qv,.vesper-scope .vs-qv-wrap[data-out="1"] .vs-qv{animation-name:vsFade!important;animation-duration:.15s!important}.vesper-scope .vs-qv-wrap[data-out="1"] .vs-qv{animation-name:vsFadeOut!important}}
        @keyframes vsFade{from{opacity:0}to{opacity:1}}
        @keyframes vsFadeOut{to{opacity:0}}
        @keyframes vsQvIn{from{opacity:0;transform:translateY(14px) scale(.94)}to{opacity:1;transform:none}}
        @keyframes vsQvOut{to{opacity:0;transform:translateY(6px) scale(.97)}}
        @keyframes vsSheetIn{from{transform:translateY(100%)}to{transform:none}}
        @keyframes vsSheetOut{to{transform:translateY(100%)}}
        .vesper-scope .vs-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
        .vesper-scope .vs-hero{--vx:max(28px,calc((100vw - 1300px) / 2 + 28px));position:relative;overflow:hidden}
        .vesper-scope .vs-hboard{display:flex;flex-direction:column;height:clamp(560px,calc(100svh - 74px),900px);padding:0 var(--vx)}
        .vesper-scope .vs-htop{display:flex;justify-content:space-between;align-items:flex-start;gap:20px;padding-top:clamp(18px,3svh,34px);position:relative;z-index:6}
        .vesper-scope .vs-hstage{position:relative;flex:1;min-height:0;margin:0 calc(-1 * var(--vx))}
        /* escritorio/tableta: el lienzo se diseñó a ~2,3:1; en lienzos más altos (1024) las prendas se escalan por el ancho y se centran en su franja vertical, así la zapatilla no se recorta y la palabra de fondo se lee */
        @media (min-width:721px){.vesper-scope .vs-hstage{container-type:size}.vesper-scope .vs-hstage .vs-pc{--u:min(1cqh,.45cqw);height:calc(var(--hn) * var(--u));top:calc((var(--tn) + var(--hn) / 2) * 1cqh - var(--hn) * var(--u) / 2)}}
        /* tableta: el lienzo no se estira a todo el alto (sobraba aire arriba y abajo) y las prendas crecen un poco */
        @media (min-width:721px) and (max-width:1100px){.vesper-scope .vs-hboard{height:clamp(560px,88vw,900px)}.vesper-scope .vs-hstage .vs-pc{--u:min(1cqh,.5cqw)}}
        .vesper-scope .vs-hbot{display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px 20px;padding:12px 0 clamp(16px,2.6svh,28px);position:relative;z-index:6}
        .vesper-scope .vs-hcta{min-height:48px;padding:0 28px;border-radius:40px;border:none;background:var(--hink);color:var(--hbg);cursor:pointer;font-family:var(--f-dmsans),sans-serif;font-size:14px;font-weight:600;transition:transform var(--d-ui,.22s) var(--d-ease-out,ease)}
        @media (hover:hover) and (prefers-reduced-motion:no-preference){.vesper-scope .vs-hcta:hover{transform:translateY(-2px)}}
        .vesper-scope .vs-htab{position:relative;overflow:hidden;min-height:44px;padding:0 20px;color:inherit;font-family:var(--f-dmsans),sans-serif;font-size:13.5px;font-weight:600;cursor:pointer;display:inline-flex;align-items:center;opacity:.74;transition:opacity var(--d-ui,.22s)}
        .vesper-scope .vs-htab[data-on="1"],.vesper-scope .vs-htab[aria-pressed]{opacity:1}
        .vesper-scope .vs-prog{position:absolute;left:0;bottom:0;height:3px;width:100%;background:currentColor;transform-origin:left;animation:vsProg 6s linear both}
        .vesper-scope .vs-hboard[data-run="0"] .vs-prog,.vesper-scope .vs-hboard[data-off="1"] .vs-prog{animation-play-state:paused}
        .vesper-scope .vs-word{position:absolute;left:0;right:0;bottom:0;top:2%;display:flex;align-items:center;justify-content:center;overflow:hidden;pointer-events:none;user-select:none}
        .vesper-scope .vs-word span{display:inline-block;font-family:var(--f-bodoni),serif;font-weight:500;letter-spacing:.02em;white-space:nowrap;line-height:1.08;opacity:.13;animation:vsWordBg 700ms var(--vs-ed) both}
        .vesper-scope .vs-hname{animation:vsWord 600ms var(--d-ease-out,cubic-bezier(.23,1,.32,1)) both}
        @keyframes vsProg{from{transform:scaleX(0)}to{transform:scaleX(1)}}
        @keyframes vsWordBg{from{transform:translateY(60%);opacity:0}to{transform:none;opacity:.13}}
        @keyframes vsWord{from{transform:translateY(60%);opacity:0}to{transform:none;opacity:.9}}
        @media (prefers-reduced-motion:reduce){.vesper-scope .vs-word span{animation:none}.vesper-scope .vs-prog{display:none}}
        @media (max-width:720px){.vesper-scope .vs-hero{--vx:20px}.vesper-scope .vs-hboard{height:auto}.vesper-scope .vs-htop{flex-direction:column;gap:14px}.vesper-scope .vs-hsub{display:none}.vesper-scope .vs-hstage{flex:none;aspect-ratio:var(--mar);margin:0 -20px}.vesper-scope .vs-word{display:flex!important}.vesper-scope .vs-hbot{padding:14px 0 22px}.vesper-scope .vs-hcta{width:100%}}
        .vesper-scope [data-w]::before{content:attr(data-w)}
        .vesper-scope .vs-pc{position:absolute;left:var(--l);top:var(--t);height:var(--h);padding:0;border:none;background:none;cursor:pointer;will-change:transform,opacity}
        .vesper-scope .vs-pi{display:block;width:100%;height:100%;transition:transform var(--d-ui,.22s) var(--d-ease-out,ease)}
        .vesper-scope .vs-pi i{display:block;width:100%;height:100%;background:var(--im) center/contain no-repeat;filter:drop-shadow(0 16px 14px rgba(0,0,0,.24));pointer-events:none}
        .vesper-scope .vs-pl{position:absolute;bottom:4%;display:flex;flex-direction:column;gap:2px;padding:8px 12px;border-radius:var(--g-radius);background:var(--g-tint);border:1px solid var(--g-border);box-shadow:inset 0 1px 0 var(--g-spec);-webkit-backdrop-filter:blur(var(--g-blur)) saturate(var(--g-sat));backdrop-filter:blur(var(--g-blur)) saturate(var(--g-sat));color:var(--hink);font-size:12px;line-height:1.3;white-space:nowrap;text-align:left;opacity:0;pointer-events:none;transition:opacity var(--d-ui,.22s) var(--d-ease-out,ease)}
        .vesper-scope .vs-pl-c{left:50%;transform:translateX(-50%)}.vesper-scope .vs-pl-l{left:0}.vesper-scope .vs-pl-r{right:0}
        .vesper-scope .vs-pl span{opacity:.82}
        .vesper-scope .vs-pc:focus-visible .vs-pl{opacity:1}
        @media (hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference){.vesper-scope .vs-pc:hover .vs-pi{transform:translateY(-2px)}}
        @media (hover:hover) and (pointer:fine){.vesper-scope .vs-pc:hover .vs-pl{opacity:1}}
        @media (max-width:720px){.vesper-scope .vs-pc{left:var(--ml);top:var(--mt);height:var(--mh)}.vesper-scope .vs-pl{display:none}}
        .vesper-scope .vs-opt{position:relative}
        .vesper-scope .vs-opt:focus-within{outline:2px solid var(--ring);outline-offset:2px}
        .vesper-scope .vs-sortbar{display:flex;align-items:center;gap:10px;flex-wrap:wrap;font-size:13.5px;color:var(--muted)}
        .vesper-scope .vs-sort{max-width:100%;min-width:0}
        @media (max-width:860px){.vesper-scope .vs-co-sum{order:2;border-right:none !important;border-top:1px solid var(--line)}}
        @media (max-width:720px){.vesper-scope .vs-quote{grid-template-columns:minmax(0,1fr) !important}.vesper-scope .vs-quote>div{max-width:160px}}
        @media (max-width:700px){.vesper-scope .vs-trust{grid-template-columns:minmax(0,1fr) !important;gap:18px !important}}
        @media (max-width:600px){.vesper-scope .vs-sortbar{width:100%}.vesper-scope .vs-sortbar .vs-sort{flex:1}.vesper-scope .vs-sortlbl{flex:0 0 auto}}
        @keyframes fadeUp{from{opacity:0;transform:translateY(20px)}to{opacity:1;transform:none}}
        @keyframes badgePop{0%{transform:scale(0)}60%{transform:scale(1.25)}100%{transform:scale(1)}}
        @keyframes vsBarIn{from{transform:translateY(100%)}to{transform:none}}
        @keyframes vsNoticeIn{from{opacity:0;transform:translate(-50%,-8px)}to{opacity:1;transform:translate(-50%,0)}}
        @keyframes slideToast{from{opacity:0;transform:translate(-50%,16px)}to{opacity:1;transform:translate(-50%,0)}}
        @keyframes kenBurns{from{transform:scale(1.02)}to{transform:scale(1.14)}}
        @keyframes heartPop{0%{transform:scale(1)}35%{transform:scale(1.4)}60%{transform:scale(.9)}100%{transform:scale(1)}}
        @keyframes spin{to{transform:rotate(360deg)}}
        @keyframes shimmer{0%{background-position:200% 0}100%{background-position:-200% 0}}
        @keyframes checkPop{0%{transform:scale(0);opacity:0}55%{transform:scale(1.18)}100%{transform:scale(1);opacity:1}}
        @keyframes ringDraw{0%{stroke-dashoffset:170}100%{stroke-dashoffset:0}}
      `}</style>

      {/* HEADER */}
      <header style={{ position: 'sticky', top: 0, zIndex: 50, background: 'var(--glass)', backdropFilter: 'blur(12px)', borderBottom: '1px solid var(--line)' }}>
        <div className="dnav" style={{ maxWidth: 1300, margin: '0 auto', padding: '12px 28px', display: 'flex', alignItems: 'center', gap: 22 }}>
          {/* Menú hamburguesa (móvil) — categorías */}
          <div className="dnav-only" style={{ position: 'relative', flexShrink: 0 }}>
            <button onClick={() => setMenuOpen((s) => !s)} aria-label={c.menuLbl} aria-expanded={menuOpen} style={{ width: 42, height: 42, borderRadius: 40, border: '1px solid var(--line)', background: 'var(--surface2)', color: 'var(--text)', cursor: 'pointer', alignItems: 'center', justifyContent: 'center', fontSize: 19, lineHeight: 1 }}>{menuOpen
              ? <MaskIcon src="/demos/vesper-dashboard/iconos/ic-close.svg" size={18} style={{ verticalAlign: 'baseline' }} />
              : <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round"><line x1="4" y1="7" x2="20" y2="7" /><line x1="4" y1="12" x2="20" y2="12" /><line x1="4" y1="17" x2="20" y2="17" /></svg>}</button>
            {menuOpen && <div onClick={() => setMenuOpen(false)} style={{ position: 'fixed', inset: 0, zIndex: 89 }} />}
            {menuOpen && (
              <div style={{ position: 'absolute', top: 52, left: 0, minWidth: 200, background: 'var(--surface)', border: '1px solid var(--line)', borderRadius: 14, boxShadow: '0 24px 56px -20px rgba(0,0,0,.25)', padding: 8, zIndex: 90, display: 'flex', flexDirection: 'column', gap: 2 }}>
                {navCats.map((n, i) => (
                  <button key={i} onClick={() => { n.onClick(); setMenuOpen(false) }} style={{ fontSize: 14, fontWeight: n.weight as unknown as number, color: n.color, background: 'none', border: 'none', textAlign: 'left', padding: '12px 14px', borderRadius: 10, cursor: 'pointer' }}>{n.label}</button>
                ))}
                {/* Idioma / tema / moneda / cuenta viven acá en móvil: en el header apilaban una
                    fila propia y lo dejaban de 4 filas. Ocultarlos sin más habría quitado del
                    demo justo lo que muestra (bilingüe, claro/oscuro), así que se mudan al menú
                    —como en cualquier tienda real—. En escritorio siguen en el header. */}
                <div className="vs-menu-extra" style={{ display: 'none', borderTop: '1px solid var(--line)', marginTop: 6, paddingTop: 8, gap: 2, flexDirection: 'column' }}>
                  <button onClick={() => { toggleLang(); setMenuOpen(false) }} style={{ fontSize: 14, color: 'var(--text)', background: 'none', border: 'none', textAlign: 'left', padding: '12px 14px', borderRadius: 10, cursor: 'pointer' }}>{c.ariaLang}</button>
                  <button onClick={() => { toggleTheme(); setMenuOpen(false) }} style={{ fontSize: 14, color: 'var(--text)', background: 'none', border: 'none', textAlign: 'left', padding: '12px 14px', borderRadius: 10, cursor: 'pointer' }}>{themeLabel}</button>
                  <label style={{ fontSize: 14, color: 'var(--text)', padding: '12px 14px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
                    <select aria-label={c.currencyLbl} defaultValue="USD" onChange={onCurrency} style={{ width: '100%', background: 'none', border: '1px solid var(--field)', borderRadius: 8, color: 'var(--text)', fontFamily: 'inherit', fontSize: 14, padding: '10px 8px', minHeight: 44 }}>
                      <option value="USD">$ USD</option>
                      <option value="EUR">€ EUR</option>
                      <option value="GBP">£ GBP</option>
                    </select>
                  </label>
                  <button onClick={() => { openAccount(); setMenuOpen(false) }} style={{ fontSize: 14, color: 'var(--text)', background: 'none', border: 'none', textAlign: 'left', padding: '12px 14px', borderRadius: 10, cursor: 'pointer' }}>{userName}</button>
                </div>
              </div>
            )}
          </div>
          <div style={{ margin: 0, fontWeight: 'inherit', flexShrink: 0 }}><a href="#top" className="vs-logo" style={{ display: 'block', fontFamily: "var(--f-bodoni),serif", fontSize: 23, fontWeight: 500, letterSpacing: '.34em', color: 'var(--text)', textDecoration: 'none', marginRight: '-.34em' }}>VESPER</a></div>
          <nav aria-label={c.nav.all} className="dnav-hide vs-cats" style={{ display: 'flex', gap: 22, alignItems: 'center', flexShrink: 0 }}>
            {navCats.map((n, i) => (
              <a key={i} href="#shop" onClick={n.onClick} style={{ fontSize: 13.5, fontWeight: n.weight as unknown as number, letterSpacing: '.01em', color: n.color, textDecoration: 'none', padding: '4px 0', ['--ul' as string]: n.underline, transition: 'all .2s' }}>{n.label}</a>
            ))}
          </nav>
          {/* El padding vertical va en el <input>, no en el contenedor: en el contenedor sería
              zona muerta que no enfoca al tocar. */}
          <div className="vs-search" style={{ flex: 1, minWidth: 120, display: 'flex', alignItems: 'center', gap: 10, background: 'var(--surface3)', border: '1px solid var(--field)', borderRadius: 40, padding: '0 18px' }}>
            <span aria-hidden style={{ color: 'var(--muted2)', fontSize: 15 }}><MaskIcon src="/demos/vesper-dashboard/iconos/ic-search.svg" size="1em" /></span>
            <input type="search" aria-label={c.searchPh} value={query} onChange={onSearch} placeholder={c.searchPh} style={{ flex: 1, minWidth: 0, alignSelf: 'stretch', padding: '11px 0', minHeight: 44, border: 'none', background: 'transparent', fontFamily: "var(--f-dmsans),sans-serif", fontSize: 14, color: 'var(--text)' }} />
            {q.length > 0 && <button onClick={clearSearch} aria-label={c.clearSearchLbl} style={{ background: 'none', border: 'none', color: 'var(--muted2)', cursor: 'pointer', fontSize: 15, minWidth: 44, minHeight: 44 }}>✕</button>}
          </div>
          <div className="vs-actions" style={{ display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
            {user && <><button aria-label={c.ordersNav} title={c.ordersNav} onClick={openOrders} style={{ background: 'none', border: 'none', padding: '4px 0', minHeight: 44, fontFamily: 'inherit', display: 'flex', alignItems: 'center', gap: 7, fontSize: 13, fontWeight: 500, color: 'var(--muted)', cursor: 'pointer' }}><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M3 8l9-5 9 5v8l-9 5-9-5z" /><path d="M3 8l9 5 9-5M12 13v8" /></svg><span style={{ background: 'var(--ink)', color: 'var(--on-ink)', fontSize: 12, fontWeight: 700, padding: '1px 6px', borderRadius: 10 }}>{orders.length}</span></button><button aria-label={c.favs} title={c.favs} onClick={openFavs} style={{ background: 'none', border: 'none', padding: '4px 0', minHeight: 44, fontFamily: 'inherit', display: 'flex', alignItems: 'center', gap: 7, fontSize: 13, fontWeight: 500, color: 'var(--muted)', cursor: 'pointer' }}><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 20s-7-4.6-9-9.2C1.8 7.2 4 4 7.2 4c1.9 0 3.4 1 4.8 2.8C13.4 5 14.9 4 16.8 4 20 4 22.2 7.200 21 10.800 19 15.400 12 20 12 20z" /></svg>{wish.length > 0 && <span style={{ background: 'var(--ink)', color: 'var(--on-ink)', fontSize: 12, fontWeight: 700, padding: '1px 6px', borderRadius: 10 }}>{wish.length}</span>}</button></>}
            <button onClick={toggleLang} aria-label={c.ariaLang} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minWidth: 44, background: 'none', border: '1px solid var(--line)', cursor: 'pointer', color: 'var(--text)', padding: '8px 14px', borderRadius: 30, fontFamily: "var(--f-dmsans),sans-serif", fontSize: 12.5, fontWeight: 700, letterSpacing: '.03em', textAlign: 'center' }}>{langLabel}</button>
            <button onClick={toggleTheme} aria-label={c.ariaTheme} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 7, minWidth: 44, background: 'none', border: '1px solid var(--line)', cursor: 'pointer', color: 'var(--text)', padding: '8px 14px', borderRadius: 30, fontFamily: "var(--f-dmsans),sans-serif", fontSize: 12.5, fontWeight: 700, letterSpacing: '.03em', textAlign: 'center' }}>
              {theme === 'dark'
                ? <MaskIcon src="/demos/vesper-dashboard/iconos/ic-sun.svg" size={14} style={{ verticalAlign: 'baseline' }} />
                : <MaskIcon src="/demos/vesper-dashboard/iconos/ic-moon.svg" size={14} style={{ verticalAlign: 'baseline' }} />}
              <span className="vs-sr">{themeLabel}</span>
            </button>
            <select aria-label={c.currencyLbl} defaultValue="USD" onChange={onCurrency} style={{ background: 'none', border: '1px solid transparent', borderRadius: 8, color: 'var(--muted)', fontFamily: "var(--f-dmsans),sans-serif", fontSize: 13, cursor: 'pointer', padding: '8px 4px', minHeight: 44 }}>
              <option value="USD">$ USD</option>
              <option value="EUR">€ EUR</option>
              <option value="GBP">£ GBP</option>
            </select>
            <button onClick={openAccount} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text)', padding: '7px 10px 7px 8px', borderRadius: 30, fontSize: 13.5, display: 'flex', alignItems: 'center', gap: 8 }}>{user ? <span style={{ width: 27, height: 27, borderRadius: '50%', background: 'linear-gradient(135deg,var(--av-a),var(--av-b))', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700, letterSpacing: '.03em' }}>{userInitials}</span> : <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="8" r="3.4" /><path d="M5 20c0-3.6 3.1-5.6 7-5.6s7 2 7 5.6" /></svg>}<span>{accountLabel}</span></button>
            <button ref={cartBtnRef} onClick={toggleCart} aria-label={c.cart} style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: 9, background: 'var(--ink)', border: 'none', color: 'var(--on-ink)', padding: '11px 20px', borderRadius: 40, cursor: 'pointer', fontFamily: "var(--f-dmsans),sans-serif", fontSize: 13.5, fontWeight: 500 }}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><circle cx="9.5" cy="20" r="1.2" /><circle cx="18" cy="20" r="1.2" /><path d="M2.5 3.5H5l2.3 11.6a1.4 1.4 0 0 0 1.4 1.1h8.8a1.4 1.4 0 0 0 1.4-1.1L21.5 8H6" /></svg><span className="vs-cart-label">{c.cart}</span>
              {count > 0 && <span style={{ minWidth: 20, height: 20, padding: '0 5px', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', background: 'var(--surface)', color: 'var(--text)', borderRadius: 20, fontSize: 12, fontWeight: 700, animation: 'badgePop .35s ease' }}>{count}</span>}
            </button>
          </div>
        </div>
            </header>

      <main id="main">
      {!(favsOpen || settingsPage || ordersPage) && <h1 style={{ position: 'absolute', width: 1, height: 1, margin: -1, padding: 0, overflow: 'hidden', clip: 'rect(0 0 0 0)', whiteSpace: 'nowrap', border: 0 }}>{c.homeH1}</h1>}
      {/* HÉROE: EL LOOK (arma el look a sangre, fondo por look) */}
      <LookBuilder c={c} catalog={catalog} fmt={fmt} cartRef={cartBtnRef} onPiece={(id, size) => { const qp = catalog.find((p) => p.id === id); if (qp) pushCart(qp, size, 0, 1) }} onLook={addLook} />

      {/* CATEGORÍAS: mosaicos editoriales */}
      <Categories tiles={tiles} label={c.catsLabel} countWord={c.productsWord} cta={c.catCta} />
      {/* SHOP */}
      <section id="shop" ref={shopRef} style={{ maxWidth: 1300, margin: '0 auto', padding: '40px 28px 20px' }}>
        <div style={{ marginBottom: 22 }}>
          <h2 style={H2}>{shopTitle}</h2>
          <p style={{ margin: '6px 0 0', color: 'var(--muted)', fontSize: 14 }}>{products.length} {c.productsWord} · {c.freeShipFrom}</p>
        </div>
        <FilterBar chips={chips} label={c.filtersLabel} dark={theme === 'dark'}>
            <button onClick={toggleFilters} style={{ display: 'flex', alignItems: 'center', gap: 8, background: filtActive ? 'var(--ink)' : 'var(--surface)', border: '1px solid ' + (filtActive ? 'var(--ink)' : 'var(--line2)'), color: filtActive ? 'var(--on-ink)' : 'var(--ink)', padding: '10px 16px', minHeight: 44, borderRadius: 9, cursor: 'pointer', fontFamily: "var(--f-dmsans),sans-serif", fontSize: 13.5, fontWeight: 600 }}><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M3 5h18M6 12h12M10 19h4" /></svg>{c.filters}{activeCount > 0 && <span style={{ minWidth: 18, height: 18, background: '#c0392b', color: '#fff', borderRadius: 18, fontSize: 12, fontWeight: 700, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', padding: '0 4px' }}>{activeCount}</span>}</button>
            <label htmlFor="vs-sort" className="vs-sortlbl">{c.sortBy}</label>
            <select id="vs-sort" className="vs-sort" defaultValue="featured" onChange={onSort} style={{ background: 'var(--surface)', border: '1px solid var(--field)', color: 'var(--text)', padding: '10px 12px', minHeight: 44, borderRadius: 9, fontSize: 13.5, cursor: 'pointer', fontFamily: "var(--f-dmsans),sans-serif" }}>
              <option value="featured">{c.sortFeatured}</option>
              <option value="low">{c.sortLow}</option>
              <option value="high">{c.sortHigh}</option>
            </select>
        </FilterBar>

        {filtersOpen && <div className="vs-fscrim" onClick={toggleFilters} aria-hidden />}
        {filtersOpen && (
          <div className="vs-fpanel" role="region" aria-label={c.filters} onKeyDown={(e) => { if (e.key === 'Escape') toggleFilters() }} style={{ border: '1px solid var(--line)', borderRadius: 0, padding: '22px 24px', marginBottom: 22, background: 'var(--surface2)', animation: 'fadeUp .3s ease both' }}>
            <div className="dcol-3" style={{ display: 'grid', gridTemplateColumns: '1.2fr 1.4fr 1fr', gap: 28 }}>
              <div>
                <div style={{ fontSize: 12, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.05em', color: 'var(--text)', marginBottom: 12 }}>{c.sizeWord}</div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 7 }}>
                  {fSizeOpts.map((s, i) => (
                    <button key={i} onClick={s.onClick} aria-pressed={s.on} style={{ minWidth: 44, minHeight: 44, padding: '8px 10px', borderRadius: 8, border: '1px solid ' + s.border, background: s.bg, color: s.color, cursor: 'pointer', fontFamily: "var(--f-dmsans),sans-serif", fontSize: 12.5, fontWeight: 600, transition: 'all .15s' }}>{s.label}</button>
                  ))}
                </div>
              </div>
              <div>
                <div style={{ fontSize: 12, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.05em', color: 'var(--text)', marginBottom: 12 }}>{c.colorWord}</div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 9 }}>
                  {fColorOpts.map((col, i) => (
                    <button key={i} onClick={col.onClick} aria-pressed={col.on} title={col.name} style={{ display: 'flex', alignItems: 'center', gap: 7, minHeight: 44, padding: '6px 12px 6px 7px', borderRadius: 30, border: '1px solid ' + col.border, background: col.bg, cursor: 'pointer', fontFamily: "var(--f-dmsans),sans-serif", fontSize: 12.5, fontWeight: 500, color: col.txt }}><span style={{ width: 15, height: 15, borderRadius: '50%', background: col.hex, boxShadow: 'inset 0 0 0 1px var(--swatch-ring)' }} />{col.name}</button>
                  ))}
                </div>
              </div>
              <div>
                <div style={{ fontSize: 12, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.05em', color: 'var(--text)', marginBottom: 12 }}>{c.priceUpTo} <b style={{ color: 'var(--danger)' }}>{fmt(priceMax)}</b></div>
                <input type="range" min="190" max="1300" step="10" value={priceMax} onChange={onPrice} style={{ width: '100%', accentColor: 'var(--text)', cursor: 'pointer' }} />
                <label style={{ display: 'flex', alignItems: 'center', gap: 9, marginTop: 18, cursor: 'pointer', fontSize: 13.5, color: 'var(--text)' }}><input type="checkbox" checked={availOnly} onChange={toggleAvail} style={{ width: 17, height: 17, accentColor: 'var(--text)', cursor: 'pointer' }} />{c.onlyAvailable}</label>
              </div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 20, paddingTop: 16, borderTop: '1px solid var(--line2)' }}>
              <button onClick={clearFilters} style={{ background: 'none', border: 'none', color: 'var(--muted)', cursor: 'pointer', fontSize: 13, textDecoration: 'underline', fontFamily: "var(--f-dmsans),sans-serif" }}>{c.clearFilters}</button>
              <button onClick={toggleFilters} style={{ background: 'var(--ink)', color: 'var(--on-ink)', border: 'none', padding: '11px 22px', borderRadius: 30, cursor: 'pointer', fontFamily: "var(--f-dmsans),sans-serif", fontSize: 13, fontWeight: 600 }}>{c.viewWord} {products.length} {c.resultsWord}</button>
            </div>
          </div>
        )}

        <Catalog products={products} s={{ ariaSave: c.ariaSave, qvWord: c.qvWord, addWord: c.addWord, weekPiece: c.weekPiece, addSizeWord: c.addSizeWord }} onTilt={cardTilt} onUntilt={cardUntilt} empty={
          <div className="vs-empty" role="status">
            <h3>{emptyMsg}</h3>
            <p>{c.noResultsBody}</p>
            <div className="vs-empty-act">
              {priceMax < 1300 && <button onClick={() => setPriceMax(1300)}>{c.rmPrice}</button>}
              {cat !== 'all' && <button className="vs-ghost" onClick={() => setCat('all')}>{c.rmCat}</button>}
              <button className="vs-ghost" onClick={clearFilters}>{c.clearAll}</button>
            </div>
          </div>
        } />
      </section>

      {/* RECENTLY VIEWED */}
      {recentItems.length > 0 && (
        <section style={{ maxWidth: 1300, margin: '0 auto', padding: '20px 28px 0' }}>
          <div style={{ fontSize: 13, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.05em', color: 'var(--text)', marginBottom: 16 }}>{c.recentlyViewed}</div>
          <div style={{ display: 'flex', gap: 16, overflowX: 'auto', paddingBottom: 8 }}>
            {recentItems.map((r, i) => (
              <div key={i} data-card onMouseMove={cardTilt} onMouseLeave={cardUntilt} onClick={r.open} style={{ flex: '0 0 160px', cursor: 'pointer', transformStyle: 'preserve-3d', transition: 'transform .18s ease-out', willChange: 'transform' }}>
                <div style={{ aspectRatio: '1/1', borderRadius: 12, overflow: 'hidden', background: 'var(--surface3)', border: '1px solid var(--line)', marginBottom: 9 }}><div style={{ width: '100%', height: '100%', background: 'url(' + r.imgUrl + ') center/cover', transition: 'transform .6s' }} /></div>
                <div style={{ fontSize: 13, fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{r.name}</div>
                <div style={{ fontSize: 13, color: 'var(--muted)' }}>{r.priceFmt}</div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* TRUST */}
      <section style={{ borderTop: '1px solid var(--line)', borderBottom: '1px solid var(--line)', marginTop: 44, background: 'var(--surface2)' }}>
        <div className="vs-trust" style={{ maxWidth: 1300, margin: '0 auto', padding: '34px 28px', display: 'grid', gridTemplateColumns: 'repeat(3,minmax(0,1fr))', gap: 24 }}>
          {trust.map((t, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <div style={{ width: 44, height: 44, borderRadius: '50%', background: 'var(--surface)', border: '1px solid var(--line)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 19, flexShrink: 0 }}><Emo e={t.icon} /></div>
              <div><div style={{ fontSize: 14, fontWeight: 600 }}>{t.title}</div><div style={{ fontSize: 12.5, color: 'var(--muted)' }}>{t.body}</div></div>
            </div>
          ))}
        </div>
      </section>

      {/* REVIEWS */}
      <ReviewQuote c={c} reviews={reviews} />

      {/* PIE EDITORIAL: marquesina de looks + boletín en vidrio */}
      <VesperFooterClose dark={theme === 'dark'} names={[c.lookNames.ciudad, c.lookNames.noche, c.nav.calzado, c.nav.abrigos, c.nav.prendas, c.nav.accesorios]} title={c.nlTitle} sub={c.nlSub} emailLabel={c.emailLbl2} placeholder={c.nlEmailPh} btn={c.nlBtn} errText={c.nlErr} okText={c.nlOk} onSubmit={() => showToast(c.toastSub)} />

      </main>

      {/* FOOTER */}
      <footer style={{ borderTop: '1px solid var(--line)', padding: '52px 0 40px', background: 'var(--surface2)' }}>
        <div style={{ maxWidth: 1300, margin: '0 auto', padding: '0 28px', display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 40 }}>
          <div style={{ maxWidth: 300 }}>
            <div style={{ fontFamily: "var(--f-bodoni),serif", fontSize: 21, letterSpacing: '.34em', paddingLeft: '.34em', marginBottom: 14 }}>VESPER</div>
            <p style={{ fontSize: 13.5, lineHeight: 1.7, color: 'var(--muted)', margin: '0 0 16px' }}>{c.footerTagline}</p>
            <div style={{ display: 'flex', gap: 10, fontSize: 12, color: 'var(--muted2)', fontWeight: 600 }}>{c.footerPay}</div>
          </div>
          <div style={{ display: 'flex', gap: 56, flexWrap: 'wrap', fontSize: 13.5 }}>
            <div><div style={{ fontWeight: 600, marginBottom: 14 }}>{c.footerShop}</div><div style={{ display: 'flex', flexDirection: 'column', gap: 10, color: 'var(--muted)' }}><a href="#shop" className="vs-fl" style={{ color: 'inherit', textDecoration: 'none' }}>{c.footerShopLinks[0]}</a><a href="#shop" className="vs-fl" style={{ color: 'inherit', textDecoration: 'none' }}>{c.footerShopLinks[1]}</a><a href="#shop" className="vs-fl" style={{ color: 'inherit', textDecoration: 'none' }}>{c.footerShopLinks[2]}</a></div></div>
            <div><div style={{ fontWeight: 600, marginBottom: 14 }}>{c.footerHelp}</div><div style={{ display: 'flex', flexDirection: 'column', gap: 10, color: 'var(--muted)' }}><span className="vs-fl">{c.footerHelpLinks[0]}</span><span className="vs-fl">{c.footerHelpLinks[1]}</span><span className="vs-fl">{c.footerHelpLinks[2]}</span></div></div>
            <div><div style={{ fontWeight: 600, marginBottom: 14 }}>{c.footerCompany}</div><div style={{ display: 'flex', flexDirection: 'column', gap: 10, color: 'var(--muted)' }}><span className="vs-fl">{c.footerCompanyLinks[0]}</span><span className="vs-fl">{c.footerCompanyLinks[1]}</span><Link href="/demos/vesper-dashboard" className="vs-fl">{c.footerCompanyLinks[2]}</Link></div></div>
          </div>
        </div>
        <div style={{ maxWidth: 1300, margin: '36px auto 0', padding: '0 28px' }}><div style={{ paddingTop: 22, borderTop: '1px solid var(--line)', fontSize: 12.5, color: 'var(--muted2)' }}>{c.footerRights}</div></div>
      </footer>

      {/* BACKDROP */}
      <div onClick={closeAll} style={{ position: 'fixed', inset: 0, zIndex: 70, background: 'rgba(20,20,20,.4)', opacity: cartOpen ? 1 : 0, pointerEvents: maskPe, transition: 'opacity .35s' }} />

      {/* CART DRAWER */}
      <aside inert={!cartOpen} role="dialog" aria-modal={cartOpen} aria-label={c.yourCart} tabIndex={-1} data-open={cartOpen ? '1' : '0'} className={'vs-drawer dg dg-t-vesper' + (theme === 'dark' ? ' dg-t-vesper-d' : '')}>
        <div className="vs-dr-head">
          <h2>{c.yourCart} <span>({count})</span></h2>
          <button onClick={closeAll} aria-label={c.close} style={{ background: 'var(--surface3)', border: 'none', width: 34, height: 34, borderRadius: '50%', color: 'var(--text)', fontSize: 16, cursor: 'pointer' }}>✕</button>
        </div>
        {removedLine && <div className="vs-undo" role="status"><span>{tname(removedLine.it.id)} · {c.removedWord}</span><button onClick={undoRemove}>{c.undoWord}</button></div>}
        {count > 0 ? (
          <>
            <div style={{ flex: 1, overflowY: 'auto', padding: '6px 24px' }}>
              {cartItems.map((it) => (
                <div key={it.key} className="vs-cl" data-leaving={leavingKey === it.key ? '1' : undefined}><div><div style={{ display: 'flex', gap: 14, padding: '18px 0', borderBottom: '1px solid var(--line)' }}>
                  <div style={{ width: 74, height: 88, borderRadius: 8, overflow: 'hidden', flexShrink: 0, background: 'var(--surface3)' }}><div style={{ width: '100%', height: '100%', background: 'url(' + it.imgUrl + ') center/cover' }} /></div>
                  <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}><h4 style={{ margin: 0, fontSize: 14.5, fontWeight: 600, lineHeight: 1.3 }}>{it.name}</h4><span style={{ fontSize: 14.5, fontWeight: 700, whiteSpace: 'nowrap' }}>{it.lineFmt}</span></div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 5, fontSize: 12.5, color: 'var(--muted)' }}><span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}><span style={{ width: 10, height: 10, borderRadius: '50%', background: it.colorHex, boxShadow: 'inset 0 0 0 1px var(--swatch-ring)' }} />{it.color}</span><span>·</span><span>{c.sizeLabel} {it.size}</span></div>
                    <div style={{ marginTop: 'auto', display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingTop: 12 }}>
                      <div style={{ display: 'flex', alignItems: 'center', border: '1px solid var(--line2)', borderRadius: 30, overflow: 'hidden' }}>
                        <button onClick={it.dec} aria-label={c.decQty} style={{ background: 'none', border: 'none', color: 'var(--text)', width: 30, height: 30, cursor: 'pointer', fontSize: 16 }}>−</button>
                        <span style={{ fontSize: 13, width: 26, textAlign: 'center', fontWeight: 600 }}>{it.qty}</span>
                        <button onClick={it.inc} aria-label={c.incQty} style={{ background: 'none', border: 'none', color: 'var(--text)', width: 30, height: 30, cursor: 'pointer', fontSize: 16 }}>+</button>
                      </div>
                      <button onClick={it.remove} style={{ background: 'none', border: 'none', color: 'var(--muted2)', cursor: 'pointer', fontSize: 12.5, textDecoration: 'underline' }}>{c.remove}</button>
                    </div>
                  </div>
                </div></div></div>
              ))}
              {crossSell.length > 0 && (
                <div style={{ padding: '18px 0 6px' }}>
                  <div style={{ fontSize: 12, fontWeight: 700, letterSpacing: '.02em', marginBottom: 12, color: 'var(--text)' }}>{c.completeLook}</div>
                  {crossSell.map((x, i) => (
                    <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '9px 0' }}>
                      <div style={{ width: 52, height: 60, borderRadius: 8, overflow: 'hidden', flexShrink: 0, background: 'var(--surface3)' }}><div style={{ width: '100%', height: '100%', background: 'url(' + x.imgUrl + ') center/cover' }} /></div>
                      <div style={{ flex: 1, minWidth: 0 }}><div style={{ fontSize: 13, fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{x.name}</div><div style={{ fontSize: 12.5, color: 'var(--muted)' }}>{x.priceFmt}</div></div>
                      <button onClick={x.add} style={{ background: 'var(--surface)', border: '1px solid var(--ink)', color: 'var(--text)', borderRadius: 30, padding: '8px 15px', cursor: 'pointer', fontFamily: "var(--f-dmsans),sans-serif", fontSize: 12.5, fontWeight: 600, whiteSpace: 'nowrap', transition: 'all .2s' }}>{c.addBtn}</button>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div style={{ padding: '20px 24px', borderTop: '1px solid var(--line)', background: 'var(--g-tint-lite)' }}>
              <div style={{ marginBottom: 16 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: 'var(--text)', marginBottom: 7 }}><span>{shipMsg}</span><span style={{ color: 'var(--muted2)' }}>{freeShipPctLabel}</span></div>
                <div className="vs-shipline"><i style={{ width: freeShipPct }} /></div>
                <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 9, display: 'flex', alignItems: 'center', gap: 7 }}><Emo e="📦" /> {c.estDelivery} <b style={{ color: 'var(--text)', fontWeight: 600 }}>{deliveryEst}</b></div>
              </div>
              <div style={{ marginBottom: 14 }}>
                {coupon ? (
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: 'var(--ok-bg)', border: '1px solid var(--ok-bg)', borderRadius: 10, padding: '10px 14px' }}><span style={{ fontSize: 12.5, color: 'var(--ok)', fontWeight: 600 }}>{c.couponAppliedPre}{coupon}{c.couponAppliedSuf}</span><button onClick={removeCoupon} style={{ background: 'none', border: 'none', color: 'var(--muted)', cursor: 'pointer', fontSize: 12, textDecoration: 'underline' }}>{c.remove}</button></div>
                ) : (
                  <>
                    <div className="vs-coupon" style={{ display: 'flex', gap: 8 }}><input value={couponInput} onChange={onCoupon} placeholder={c.couponPh} aria-invalid={couponErr} aria-describedby={couponErr ? 'vs-coupon-err' : undefined} style={{ flex: 1, minWidth: 0, border: couponErr ? '1px solid #c0392b' : '1px solid var(--field)', borderRadius: 10, padding: '11px 13px', fontFamily: "var(--f-dmsans),sans-serif", fontSize: 13, textTransform: 'uppercase' }} /><button onClick={applyCoupon} style={{ flexShrink: 0, background: 'var(--surface3)', border: '1px solid var(--line2)', color: 'var(--text)', borderRadius: 10, padding: '0 16px', cursor: 'pointer', fontFamily: "var(--f-dmsans),sans-serif", fontSize: 13, fontWeight: 600 }}>{c.apply}</button></div>
                    {couponErr && <div id="vs-coupon-err" role="alert" style={{ fontSize: 12, color: '#c0392b', marginTop: 7 }}>{c.toastCouponInvalid}</div>}
                    <div style={{ fontSize: 12, color: 'var(--muted2)', marginTop: 7 }}>{c.couponTry} <b>VESPER10</b> {c.or} <b>BIENVENIDA</b></div>
                  </>
                )}
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: 13.5, color: 'var(--muted)', marginBottom: 14 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>{c.subtotal}</span><span style={{ color: 'var(--text)' }}>{fmt(subtotal)}</span></div>
                {coupon && <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>{c.discount} ({coupon})</span><span style={{ color: 'var(--ok)', fontWeight: 600 }}>−{fmt(discount)}</span></div>}
                <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>{c.shipping}</span><span style={{ color: shipColor }}>{shippingFmt}</span></div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>{c.taxIncl}</span><span style={{ color: 'var(--text)' }}>{fmt(tax)}</span></div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', paddingTop: 14, borderTop: '1px solid var(--line2)', marginBottom: 16 }}><span style={{ fontSize: 16, fontWeight: 700 }}>{c.total}</span><span style={{ fontSize: 22, fontWeight: 700 }}><Odometer text={fmt(total)} /></span></div>
              <button onClick={openCheckout} style={{ width: '100%', background: 'var(--ink)', color: 'var(--on-ink)', border: 'none', padding: 16, borderRadius: 40, cursor: 'pointer', fontSize: 14, fontWeight: 600, transition: 'transform .12s,background .2s' }}>{c.checkout} · {fmt(total)}</button>
              <div style={{ textAlign: 'center', marginTop: 12, fontSize: 12, color: 'var(--muted2)' }}>{c.securePay}</div>
            </div>
          </>
        ) : (
          <div className="vs-box-empty">
            {boxFrame(0) && <div className="vs-box-img" aria-hidden style={{ backgroundImage: 'url(' + boxFrame(0) + ')' }} />}
            <h3>{c.emptyCart}</h3>
            <p>{c.emptyCartBody}</p>
            <button onClick={closeAll}>{c.startShopping}</button>
          </div>
        )}
      </aside>
      {/* FAVORITES PAGE */}
      {favsOpen && (
        <div role="dialog" aria-modal="true" aria-label={c.favs} tabIndex={-1} style={{ position: 'fixed', inset: 0, zIndex: 88, background: 'var(--surface)', overflowY: 'auto', animation: 'fadeUp .3s ease both' }}>
          <div style={{ position: 'sticky', top: 0, zIndex: 2, background: 'var(--glass)', backdropFilter: 'blur(12px)', borderBottom: '1px solid var(--line)', padding: '18px 34px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}><span style={{ fontFamily: "var(--f-bodoni),serif", fontSize: 20, letterSpacing: '.3em', paddingLeft: '.3em' }}>VESPER</span><span style={{ color: 'var(--line2)' }}>/</span><span style={{ fontSize: 15, fontWeight: 600 }}>{c.favs} <span style={{ color: 'var(--muted2)', fontWeight: 500 }}>({wish.length})</span></span></div>
            <button onClick={closeFavs} style={{ display: 'flex', alignItems: 'center', gap: 8, background: 'var(--surface3)', border: 'none', padding: '10px 18px', borderRadius: 30, color: 'var(--text)', fontFamily: "var(--f-dmsans),sans-serif", fontSize: 13.5, fontWeight: 600, cursor: 'pointer' }}>{c.backToStore}</button>
          </div>
          <div style={{ maxWidth: 1300, margin: '0 auto', padding: '38px 34px 70px' }}>
            {wish.length > 0 ? (
              <>
                <div style={{ marginBottom: 26 }}><h1 style={{ fontSize: 'clamp(28px,3.4vw,42px)', margin: '0 0 6px', fontWeight: 700, letterSpacing: '-.01em' }}>{c.wishlistTitle}</h1><p style={{ color: 'var(--muted)', fontSize: 14.5, margin: 0 }}>{c.wishlistSub}</p></div>
                <div className="dcards-4" style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 22 }}>
                  {favItems.map((f) => (
                    <div key={f.id} data-card onMouseMove={cardTilt} onMouseLeave={cardUntilt} style={{ display: 'flex', flexDirection: 'column', background: 'var(--surface)', border: '1px solid var(--line)', borderRadius: 16, overflow: 'hidden', transformStyle: 'preserve-3d', boxShadow: '0 12px 28px -18px rgba(0,0,0,.3),0 2px 6px -3px rgba(0,0,0,.12)', transition: 'box-shadow .35s,transform .18s ease-out,border-color .35s', willChange: 'transform' }}>
                      <div onClick={f.open} style={{ position: 'relative', aspectRatio: '1/1', overflow: 'hidden', cursor: 'pointer', background: 'var(--surface3)' }}><div style={{ position: 'absolute', inset: 0, background: 'url(' + f.imgUrl + ') center/cover', transition: 'transform .8s' }} /><button onClick={f.remove} aria-label={c.ariaRemoveFav} style={{ position: 'absolute', top: 10, right: 10, width: 38, height: 38, borderRadius: '50%', background: 'var(--glass)', backdropFilter: 'blur(6px)', border: '1px solid var(--line)', cursor: 'pointer', color: '#e63329', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 12px -4px rgba(0,0,0,.25)', transition: 'transform .2s' }}><svg width="18" height="18" viewBox="0 0 24 24" fill="#e63329" stroke="#e63329" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"><path d="M12 20.8l-1.7-1.55C5.1 14.55 2.5 12 2.5 8.75 2.5 6.16 4.52 4.2 7.05 4.2c1.5 0 2.94.7 3.88 1.82L12 7.2l1.07-1.18A5.16 5.16 0 0 1 16.95 4.2c2.53 0 4.55 1.96 4.55 4.55 0 3.25-2.6 5.8-7.8 10.5L12 20.8z" /></svg></button></div>
                      <div style={{ padding: '15px 16px 16px', display: 'flex', flexDirection: 'column', gap: 8, flex: 1 }}>
                        <span style={{ fontSize: 12, letterSpacing: '.06em', textTransform: 'uppercase', color: 'var(--muted2)' }}>{f.catLabel}</span>
                        <h3 onClick={f.open} style={{ fontSize: 15.5, margin: 0, fontWeight: 600, lineHeight: 1.28, cursor: 'pointer' }}>{f.name}</h3>
                        <div style={{ fontSize: 18, fontWeight: 700, marginTop: 2 }}>{f.priceFmt}</div>
                        <button onClick={f.open} style={{ marginTop: 'auto', width: '100%', background: 'var(--ink)', color: 'var(--on-ink)', border: 'none', padding: 12, borderRadius: 40, cursor: 'pointer', fontFamily: "var(--f-dmsans),sans-serif", fontSize: 13.5, fontWeight: 600 }}>{c.addToCart}</button>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 18, padding: '90px 40px', textAlign: 'center' }}>
                <div style={{ width: 82, height: 82, borderRadius: '50%', background: 'var(--surface3)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 34, color: 'var(--danger)' }}><Emo e="♥" /></div>
                <div style={{ fontSize: 24, fontWeight: 700 }}>{c.noFavs}</div>
                <p style={{ margin: 0, color: 'var(--muted)', fontSize: 15, maxWidth: 360 }}>{c.noFavsBody}</p>
                <button onClick={closeFavs} style={{ background: 'var(--ink)', color: 'var(--on-ink)', border: 'none', padding: '15px 30px', borderRadius: 40, cursor: 'pointer', fontSize: 14, fontWeight: 600 }}>{c.exploreCollection}</button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* SETTINGS PAGE */}
      {settingsPage && (
        <div role="dialog" aria-modal="true" aria-label={c.settings} tabIndex={-1} style={{ position: 'fixed', inset: 0, zIndex: 88, background: 'var(--surface2)', overflowY: 'auto', animation: 'fadeUp .3s ease both' }}>
          <div style={{ position: 'sticky', top: 0, zIndex: 2, background: 'var(--glass)', backdropFilter: 'blur(12px)', borderBottom: '1px solid var(--line)', padding: '18px 34px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}><span style={{ fontFamily: "var(--f-bodoni),serif", fontSize: 20, letterSpacing: '.3em', paddingLeft: '.3em' }}>VESPER</span><span style={{ color: 'var(--line2)' }}>/</span><span style={{ fontSize: 15, fontWeight: 600 }}>{c.settings}</span></div>
            <button onClick={closeSettings} style={{ display: 'flex', alignItems: 'center', gap: 8, background: 'var(--surface3)', border: 'none', padding: '10px 18px', borderRadius: 30, color: 'var(--text)', fontFamily: "var(--f-dmsans),sans-serif", fontSize: 13.5, fontWeight: 600, cursor: 'pointer' }}>{c.backToStore}</button>
          </div>
          <div className="dcol-2" style={{ maxWidth: 1000, margin: '0 auto', padding: '44px 28px 80px', display: 'grid', gridTemplateColumns: '230px 1fr', gap: 44, alignItems: 'start' }}>
            <aside style={{ position: 'sticky', top: 100, display: 'flex', flexDirection: 'column', gap: 4 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 13, padding: '0 6px 20px' }}><div style={{ width: 46, height: 46, borderRadius: '50%', background: 'linear-gradient(135deg,var(--av-a),var(--av-b))', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16, fontWeight: 700, color: '#fff' }}>{userInitials}</div><div><div style={{ fontSize: 15, fontWeight: 700 }}>{userName}</div><div style={{ fontSize: 12, color: 'var(--muted2)' }}>{c.vipMember}</div></div></div>
              <button onClick={settingsTabHandler('perfil')} aria-current={settingsIsPerfil} style={{ background: 'none', border: 'none', width: '100%', textAlign: 'left', fontFamily: 'inherit', ...tabStyle(settingsIsPerfil) }}>{c.profile}</button>
              <button onClick={settingsTabHandler('direcciones')} aria-current={settingsIsDir} style={{ background: 'none', border: 'none', width: '100%', textAlign: 'left', fontFamily: 'inherit', ...tabStyle(settingsIsDir) }}>{c.addresses}</button>
              <button onClick={settingsTabHandler('preferencias')} aria-current={settingsIsPref} style={{ background: 'none', border: 'none', width: '100%', textAlign: 'left', fontFamily: 'inherit', ...tabStyle(settingsIsPref) }}>{c.preferences}</button>
              <button onClick={logout} style={{ marginTop: 14, textAlign: 'left', background: 'none', border: 'none', color: 'var(--muted)', padding: '11px 14px', borderRadius: 11, cursor: 'pointer', fontFamily: "var(--f-dmsans),sans-serif", fontSize: 14, fontWeight: 600 }}>{c.logout}</button>
            </aside>
            <div>
              {settingsIsPerfil && (
                <div>
                  <h1 style={{ fontSize: 'clamp(24px,3vw,34px)', margin: '0 0 4px', fontWeight: 700, letterSpacing: '-.01em' }}>{c.profile}</h1>
                  <p style={{ color: 'var(--muted)', fontSize: 14.5, margin: '0 0 28px' }}>{c.profileSub}</p>
                  <div style={{ background: 'var(--surface)', border: '1px solid var(--line)', borderRadius: 16, padding: 30, display: 'flex', flexDirection: 'column', gap: 20, maxWidth: 560 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 18, paddingBottom: 22, borderBottom: '1px solid var(--line)' }}>
                      <div style={{ width: 66, height: 66, borderRadius: '50%', background: 'linear-gradient(135deg,var(--av-a),var(--av-b))', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22, fontWeight: 700, color: '#fff' }}>{userInitials}</div>
                      <div><div style={{ fontSize: 18, fontWeight: 700 }}>{userName}</div><div style={{ fontSize: 13, color: 'var(--muted2)' }}>{userEmail}</div></div>
                    </div>
                    <label style={{ display: 'flex', flexDirection: 'column', gap: 7 }}><span style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--muted)' }}>{c.fullName}</span><input defaultValue={userName || ''} style={{ background: 'var(--surface2)', border: '1px solid var(--field)', borderRadius: 10, padding: '13px 14px', fontFamily: "var(--f-dmsans),sans-serif", fontSize: 14, color: 'var(--text)' }} /></label>
                    <label style={{ display: 'flex', flexDirection: 'column', gap: 7 }}><span style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--muted)' }}>{c.email}</span><input defaultValue={userEmail || ''} style={{ background: 'var(--surface2)', border: '1px solid var(--field)', borderRadius: 10, padding: '13px 14px', fontFamily: "var(--f-dmsans),sans-serif", fontSize: 14, color: 'var(--text)' }} /></label>
                    <label style={{ display: 'flex', flexDirection: 'column', gap: 7 }}><span style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--muted)' }}>{c.phone}</span><input placeholder={c.phonePh} style={{ background: 'var(--surface2)', border: '1px solid var(--field)', borderRadius: 10, padding: '13px 14px', fontFamily: "var(--f-dmsans),sans-serif", fontSize: 14, color: 'var(--text)' }} /></label>
                    <div style={{ display: 'flex', gap: 12, marginTop: 6 }}><button onClick={saveProfile} style={{ background: 'var(--ink)', color: 'var(--on-ink)', border: 'none', padding: '13px 26px', borderRadius: 40, cursor: 'pointer', fontFamily: "var(--f-dmsans),sans-serif", fontSize: 13.5, fontWeight: 600 }}>{c.saveChanges}</button></div>
                  </div>
                </div>
              )}
              {settingsIsDir && (
                <div>
                  <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap', marginBottom: 28 }}>
                    <div><h1 style={{ fontSize: 'clamp(24px,3vw,34px)', margin: '0 0 4px', fontWeight: 700, letterSpacing: '-.01em' }}>{c.addresses}</h1><p style={{ color: 'var(--muted)', fontSize: 14.5, margin: 0 }}>{c.addressesSub}</p></div>
                    <button onClick={addAddr} style={{ background: 'var(--ink)', color: 'var(--on-ink)', border: 'none', padding: '12px 22px', borderRadius: 40, cursor: 'pointer', fontFamily: "var(--f-dmsans),sans-serif", fontSize: 13.5, fontWeight: 600, whiteSpace: 'nowrap' }}>{c.addAddress}</button>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(280px,1fr))', gap: 18 }}>
                    {addressList.map((a) => (
                      <div key={a.id} style={{ position: 'relative', background: 'var(--surface)', border: '1px solid ' + a.borderCol, borderRadius: 16, padding: 22 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 9, marginBottom: 12 }}><span style={{ fontSize: 14, fontWeight: 700 }}>{a.label}</span>{a.def && <span style={{ fontSize: 12, fontWeight: 700, letterSpacing: '.04em', textTransform: 'uppercase', background: 'var(--surface3)', color: 'var(--text)', padding: '4px 9px', borderRadius: 20 }}>{c.principal}</span>}</div>
                        <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 5 }}>{a.name}</div>
                        <div style={{ fontSize: 13.5, color: 'var(--muted)', lineHeight: 1.6 }}>{a.line}<br />{a.city}<br />{a.country}</div>
                        <div style={{ fontSize: 13, color: 'var(--muted2)', marginTop: 8 }}>{a.phone}</div>
                        <div style={{ display: 'flex', gap: 16, marginTop: 16, paddingTop: 16, borderTop: '1px solid var(--line)' }}>
                          {a.notDef && <button onClick={a.mkDefault} style={{ background: 'none', border: 'none', padding: 0, minHeight: 44, fontFamily: 'inherit', fontSize: 12.5, fontWeight: 600, color: 'var(--muted)', cursor: 'pointer' }}>{c.makeDefaultWord}</button>}
                          <button onClick={a.del} style={{ background: 'none', border: 'none', padding: 0, minHeight: 44, fontFamily: 'inherit', fontSize: 12.5, fontWeight: 600, color: 'var(--muted)', cursor: 'pointer', marginLeft: 'auto' }}>{c.deleteWord}</button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              {settingsIsPref && (
                <div>
                  <h1 style={{ fontSize: 'clamp(24px,3vw,34px)', margin: '0 0 4px', fontWeight: 700, letterSpacing: '-.01em' }}>{c.preferences}</h1>
                  <p style={{ color: 'var(--muted)', fontSize: 14.5, margin: '0 0 28px' }}>{c.preferencesSub}</p>
                  <div style={{ background: 'var(--surface)', border: '1px solid var(--line)', borderRadius: 16, maxWidth: 560, overflow: 'hidden' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '20px 24px', borderBottom: '1px solid var(--line)' }}><div><div style={{ fontSize: 14.5, fontWeight: 600 }}>{c.darkTheme}</div><div style={{ fontSize: 12.5, color: 'var(--muted2)' }}>{c.darkThemeSub}</div></div><button onClick={toggleTheme} style={{ background: 'var(--surface3)', border: '1px solid var(--line2)', color: 'var(--text)', padding: '9px 18px', borderRadius: 30, cursor: 'pointer', fontFamily: "var(--f-dmsans),sans-serif", fontSize: 13, fontWeight: 600 }}>{themeLabel}</button></div>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '20px 24px', borderBottom: '1px solid var(--line)' }}><div><div style={{ fontSize: 14.5, fontWeight: 600 }}>{c.emailNotif}</div><div style={{ fontSize: 12.5, color: 'var(--muted2)' }}>{c.emailNotifSub}</div></div><Switch on={notifOn} label={c.emailNotif} onToggle={() => setNotifOn((v) => !v)} /></div>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '20px 24px' }}><div><div style={{ fontSize: 14.5, fontWeight: 600 }}>{c.restockAlerts}</div><div style={{ fontSize: 12.5, color: 'var(--muted2)' }}>{c.restockAlertsSub}</div></div><Switch on={restockOn} label={c.restockAlerts} onToggle={() => setRestockOn((v) => !v)} /></div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* LOGOUT CONFIRM */}
      {confirmLogout && (
        <div onClick={cancelLogout} style={{ position: 'fixed', inset: 0, zIndex: 120, background: 'rgba(10,10,12,.55)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24, animation: 'fadeUp .22s ease both' }}>
          <div onClick={stop} role="dialog" aria-modal="true" aria-label={c.logoutQ} tabIndex={-1} style={{ width: 'min(400px,94vw)', background: 'var(--surface)', borderRadius: 18, padding: '34px 32px 28px', textAlign: 'center', boxShadow: '0 30px 80px rgba(0,0,0,.35)', animation: 'fadeUp .28s ease both' }}>
            <div style={{ width: 56, height: 56, borderRadius: '50%', background: 'var(--surface3)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 18px' }}><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#c0392b" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" /><polyline points="16 17 21 12 16 7" /><line x1="21" y1="12" x2="9" y2="12" /></svg></div>
            <h3 style={{ margin: '0 0 8px', fontSize: 20, fontWeight: 700, letterSpacing: '-.01em' }}>{c.logoutQ}</h3>
            <p style={{ margin: '0 0 24px', fontSize: 14, color: 'var(--muted)', lineHeight: 1.55 }}>{c.logoutBody}</p>
            <div style={{ display: 'flex', gap: 12 }}>
              <button onClick={cancelLogout} style={{ flex: 1, background: 'var(--surface2)', color: 'var(--text)', border: '1px solid var(--line2)', padding: 13, borderRadius: 40, cursor: 'pointer', fontFamily: "var(--f-dmsans),sans-serif", fontSize: 14, fontWeight: 600 }}>{c.cancel}</button>
              <button onClick={doLogout} style={{ flex: 1, background: '#c0392b', color: '#fff', border: 'none', padding: 13, borderRadius: 40, cursor: 'pointer', fontFamily: "var(--f-dmsans),sans-serif", fontSize: 14, fontWeight: 600 }}>{c.logout}</button>
            </div>
          </div>
        </div>
      )}

      {/* ORDERS PAGE */}
      {ordersPage && (
        <div role="dialog" aria-modal="true" aria-label={c.ordersNav} tabIndex={-1} style={{ position: 'fixed', inset: 0, zIndex: 88, background: 'var(--surface2)', overflowY: 'auto', animation: 'fadeUp .3s ease both' }}>
          <div style={{ position: 'sticky', top: 0, zIndex: 2, background: 'var(--glass)', backdropFilter: 'blur(12px)', borderBottom: '1px solid var(--line)', padding: '18px 34px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}><span style={{ fontFamily: "var(--f-bodoni),serif", fontSize: 20, letterSpacing: '.3em', paddingLeft: '.3em' }}>VESPER</span><span style={{ color: 'var(--line2)' }}>/</span><span style={{ fontSize: 15, fontWeight: 600 }}>{c.ordersNav}</span></div>
            <button onClick={closeOrders} style={{ display: 'flex', alignItems: 'center', gap: 8, background: 'var(--surface3)', border: 'none', padding: '10px 18px', borderRadius: 30, color: 'var(--text)', fontFamily: "var(--f-dmsans),sans-serif", fontSize: 13.5, fontWeight: 600, cursor: 'pointer' }}>{c.backToStore}</button>
          </div>
          <div style={{ maxWidth: 820, margin: '0 auto', padding: '38px 28px 70px' }}>
            <div style={{ marginBottom: 26 }}><h1 style={{ ...H2, fontSize: 'clamp(32px,4vw,52px)', margin: '0 0 8px' }}>{c.ordersTitle}</h1><p style={{ color: 'var(--muted)', fontSize: 14.5, margin: 0 }}>{c.ordersSub}</p></div>
            {ordersView.length === 0 && <div className="vs-empty" role="status"><h3>{c.ordersEmpty}</h3><div className="vs-empty-act"><button onClick={closeOrders}>{c.backToStore}</button></div></div>}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
              {ordersView.map((o) => (
                <div key={o.id} className="dg-lite dg-t-vesper" style={{ overflow: 'hidden' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '18px 22px', borderBottom: '1px solid var(--line)' }}>
                    <div><div style={{ fontSize: 15, fontWeight: 700 }}>#{o.id}</div><div style={{ fontSize: 12.5, color: 'var(--muted2)' }}>{o.date}</div></div>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7, fontSize: 12.5, fontWeight: 600, color: o.stColor, background: o.stBg, padding: '7px 14px', borderRadius: 20 }}><span style={{ width: 6, height: 6, borderRadius: '50%', background: o.stColor }} />{o.stLabel}</span>
                  </div>
                  <div style={{ padding: '20px 22px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 18 }}>
                      <div style={{ display: 'flex' }}>
                        {o.thumbs.map((t, i) => (
                          <div key={i} style={{ position: 'relative', width: 54, height: 64, borderRadius: 9, overflow: 'hidden', background: 'var(--surface3)', border: '2px solid var(--surface)', marginLeft: -8 }}><div style={{ width: '100%', height: '100%', background: 'url(' + t.imgUrl + ') center/cover' }} />{t.multi && <span style={{ position: 'absolute', bottom: 1, right: 1, background: 'var(--ink)', color: 'var(--on-ink)', fontSize: 12, fontWeight: 700, padding: '1px 4px', borderRadius: 8 }}>×{t.qty}</span>}</div>
                        ))}
                      </div>
                      <div style={{ flex: 1 }}><div style={{ fontSize: 14, fontWeight: 600, lineHeight: 1.35 }}>{o.summary}</div><div style={{ fontSize: 13.5, color: 'var(--muted)', marginTop: 3 }}>{c.total} <b style={{ color: 'var(--text)' }}>{o.totalFmt}</b></div></div>
                    </div>
                    {o.showTrack && (
                      <div style={{ display: 'flex', alignItems: 'center', margin: '4px 0 18px' }}>
                        {o.track.map((s, i) => (
                          <div key={i} style={{ display: 'flex', alignItems: 'center', flex: s.flex as unknown as number }}>
                            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}><span className={s.now ? 'vs-now' : undefined} style={{ width: 17, height: 17, borderRadius: '50%', background: s.dotBg, border: '2px solid ' + s.dotBorder, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--on-ink)', fontSize: 12 }}>{s.mark}</span><span style={{ fontSize: 12, color: s.txt, whiteSpace: 'nowrap' }}>{s.label}</span></div>
                            {s.hasBar && <span style={{ flex: 1, height: 2, background: s.barColor, margin: '0 4px', marginBottom: 16 }} />}
                          </div>
                        ))}
                      </div>
                    )}
                    <div style={{ display: 'flex', gap: 10 }}>
                      {o.actions.map((a, i) => (
                        <button key={i} onClick={a.onClick} style={{ padding: '11px 20px', borderRadius: 30, border: '1px solid ' + a.border, background: a.bg, color: a.color, cursor: 'pointer', fontFamily: "var(--f-dmsans),sans-serif", fontSize: 12.5, fontWeight: 600, transition: 'all .2s' }}>{a.label}</button>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
      {/* QUICK VIEW */}
      {qv && (
        <div className="vs-qv-wrap" data-out={qvOut ? '1' : '0'} onClick={closeQV}>
          <div className="vs-qv-scrim" />
          <div onClick={stop} className="vs-qv" role="dialog" aria-modal="true" aria-label={qv.name} tabIndex={-1}>
            <div className="vs-qv-xw"><button className="vs-qv-x" onClick={closeQV} aria-label={c.close}><MaskIcon src="/demos/vesper-dashboard/iconos/ic-close.svg" size={16} style={{ verticalAlign: 'baseline' }} /></button></div>
            <div className="vs-qv-media">
              {VS_AVAILABLE.reloj && qv.id === 'p9' && qvImg === 99
                ? <WatchViewer poster={qv.gallery[0]} label={qv.name + ' · 360°'} />
                : <QvStage src={qv.gallery[qvImg]} look={qvImg > 0} label={qv.name + ' · ' + (qvImg === 0 ? c.galView : c.galDetail)} />}
              <div className="vs-qv-badges">
                {qv.hasDisc && <span className="vs-gbadge vs-gbadge-sale">{qv.discBadge}</span>}
                {qv.tag && <span className="vs-gbadge">{qv.tag}</span>}
              </div>
              <div className="vs-qv-thumbs" role="group" aria-label={qv.name}>
                {(VS_AVAILABLE.reloj && qv.id === 'p9' ? [qv.gallery[0], '360', ...qv.gallery.slice(1)] : qv.gallery).map((g: string, i: number) => g === '360' ? (
                  <button key="360" onClick={() => setQvImg(99)} aria-label="360°" aria-pressed={qvImg === 99} className="vs-qv-th" style={{ position: "relative" }}>
                    <span style={{ backgroundImage: 'url(' + qv.gallery[0] + ')', filter: 'brightness(.55)' }} />
                    <b style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', color: '#fff', fontFamily: 'ui-monospace,Menlo,monospace', fontSize: 12, letterSpacing: '.04em', fontWeight: 500 }}>360°</b>
                  </button>
                ) : (
                  <button key={i} onClick={() => setQvImg(VS_AVAILABLE.reloj && qv.id === 'p9' && i > 1 ? i - 1 : i)} aria-label={(i === 0 ? c.galView : c.galDetail) + ' ' + (i + 1)} aria-pressed={qvImg === (VS_AVAILABLE.reloj && qv.id === 'p9' && i > 1 ? i - 1 : i)} className="vs-qv-th">
                    <span style={{ backgroundImage: 'url(' + g + ')' }} />
                  </button>
                ))}
              </div>
            </div>
            <div className="vs-qv-info">
              <div className="vs-qv-bar"><span style={{ fontSize: 12, letterSpacing: '.06em', textTransform: 'uppercase', color: 'var(--muted2)' }}>{qv.catLabel}</span></div>
              <h3 style={{ fontSize: 'clamp(22px,2.2vw,28px)', margin: '0 0 6px', fontWeight: 700, lineHeight: 1.1 }}>{qv.name}</h3>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14, fontSize: 13, color: 'var(--muted)', flexWrap: 'wrap' }}><span style={{ color: 'var(--star)' }}>★</span>{qv.rating} · {qv.soldText}</div>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, marginBottom: 18 }}><span style={{ fontSize: 24, fontWeight: 700, color: qv.priceColor }}>{qv.priceFmt}</span>{qv.hasWas && <span style={{ fontSize: 15, color: 'var(--muted2)', textDecoration: 'line-through' }}>{qv.wasFmt}</span>}</div>
              <p style={{ fontSize: 14, lineHeight: 1.65, color: 'var(--muted)', margin: '0 0 20px' }}>{qv.material}</p>
              <div style={{ fontSize: 12, fontWeight: 600, letterSpacing: '.02em', color: 'var(--text)', marginBottom: 10 }}>{c.colorDash} {qv.qvColorName}</div>
              <div style={{ display: 'flex', gap: 11, marginBottom: 22, flexWrap: 'wrap' }}>
                {qv.colors.map((col: { name: string; hex: string; ring: string; onClick: () => void }, i: number) => (
                  <button key={i} onClick={col.onClick} aria-label={col.name} aria-pressed={col.ring !== 'transparent'} style={{ width: 44, height: 44, borderRadius: '50%', background: col.hex, cursor: 'pointer', border: '2px solid ' + col.ring, boxShadow: 'inset 0 0 0 1px var(--swatch-ring)' }} />
                ))}
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}><span style={{ fontSize: 12, fontWeight: 600, color: 'var(--text)' }}>{c.sizeWord}</span><button onClick={openSizeGuide} style={{ background: 'none', border: 'none', padding: 0, minHeight: 44, fontFamily: 'inherit', fontSize: 12, color: 'var(--text)', textDecoration: 'underline', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 5 }}><Emo e="📐" /> {c.sizeGuide}</button></div>
              <div style={{ display: 'flex', gap: 9, flexWrap: 'wrap', marginBottom: 8 }}>
                {qv.sizes.map((z: { label: string; bg: string; color: string; border: string; cursor: string; deco: string; onClick: () => void }, i: number) => (
                  <button key={i} onClick={z.onClick} aria-pressed={z.bg === 'var(--ink)'} style={{ minWidth: 50, minHeight: 44, padding: '11px 6px', borderRadius: 9, border: '1px solid ' + z.border, background: z.bg, color: z.color, cursor: z.cursor, fontSize: 13, fontWeight: 500, textDecoration: z.deco, transition: 'all .15s' }}>{z.label}</button>
                ))}
              </div>
              {qv.sizeHint && <div style={{ fontSize: 12, color: qv.sizeHintColor, marginBottom: 12 }}>{qv.sizeHint}</div>}
              <div style={{ border: '1px solid var(--line)', borderRadius: 12, overflow: 'hidden', margin: '14px 0 22px' }}>
                <div style={{ padding: '11px 16px', background: 'var(--surface3)', fontSize: 12, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.05em', color: 'var(--muted)' }}>{c.specs}</div>
                {qv.specs.map((sp: { label: string; value: string }, i: number) => (
                  <div key={i} style={{ display: 'flex', justifyContent: 'space-between', gap: 14, padding: '10px 16px', borderTop: '1px solid var(--line)', fontSize: 13 }}>
                    <span style={{ color: 'var(--muted)' }}>{sp.label}</span>
                    <span style={{ color: 'var(--text)', fontWeight: 500, textAlign: 'right' }}>{sp.value}</span>
                  </div>
                ))}
              </div>
              <div style={{ paddingTop: 18, borderTop: '1px solid var(--line)' }}>
                <div style={{ fontSize: 12, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.04em', color: 'var(--muted2)', marginBottom: 12 }}>{c.alsoLike}</div>
                <div style={{ display: 'flex', gap: 12 }}>
                  {qv.related.map((rp: { name: string; priceFmt: string; imgUrl: string; open: () => void }, i: number) => (
                    <button key={i} onClick={rp.open} style={{ flex: 1, minWidth: 0, minHeight: 44, cursor: 'pointer', background: 'none', border: 'none', padding: 0, textAlign: 'left', font: 'inherit', color: 'inherit' }}>
                      <div style={{ aspectRatio: '4/5', borderRadius: 10, overflow: 'hidden', background: 'var(--surface3)', marginBottom: 7 }}><div style={{ width: '100%', height: '100%', background: 'url(' + rp.imgUrl + ') center/cover' }} /></div>
                      <div style={{ fontSize: 12, fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{rp.name}</div>
                      <div style={{ fontSize: 12, color: 'var(--muted)' }}>{rp.priceFmt}</div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
            <div className="vs-qv-cta">
              <div style={{ display: 'flex', alignItems: 'center', border: '1px solid var(--line2)', borderRadius: 40, overflow: 'hidden', flex: '0 0 auto' }}>
                <button onClick={qvDec} aria-label={c.decQty} style={{ background: 'none', border: 'none', color: 'var(--text)', width: 44, height: 48, cursor: 'pointer', fontSize: 17 }}>−</button>
                <span style={{ fontSize: 14, width: 26, textAlign: 'center', fontWeight: 600 }}>{qvQty}</span>
                <button onClick={qvInc} aria-label={c.incQty} style={{ background: 'none', border: 'none', color: 'var(--text)', width: 44, height: 48, cursor: 'pointer', fontSize: 17 }}>+</button>
              </div>
              <button onClick={addQV} style={{ flex: 1, minWidth: 0, minHeight: 48, background: addBg, color: addColor, border: 'none', borderRadius: 40, cursor: addCursor, fontSize: 14, fontWeight: 600, padding: '0 16px', fontFamily: "var(--f-dmsans),sans-serif" }}>{addLabel}</button>
            </div>
          </div>
        </div>
      )}

      {/* CHECKOUT */}
      {checkout && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 96, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
          <div onClick={closeCheckout} className="vs-scrim" />
          {checkout === 'form' && (
            <div className={'dcol-2 vs-co dg dg-t-vesper' + (theme === 'dark' ? ' dg-t-vesper-d' : '')} role="dialog" aria-modal="true" aria-label={c.checkout} tabIndex={-1} style={{ width: 'min(920px,96vw)', maxHeight: '90vh', overflow: 'auto', display: 'grid', gridTemplateColumns: '1.1fr 1fr' }}>
              <div className="vs-co-sum" style={{ display: 'flex', flexDirection: 'column', padding: '34px 34px 30px', borderRight: '1px solid var(--line2)', background: 'var(--g-tint-lite)' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 22 }}><div style={{ fontSize: 16, fontWeight: 700 }}>{c.orderSummary}</div><span style={{ fontSize: 12, color: 'var(--muted2)' }}>{count} {c.itemsWord}</span></div>
                {coLoading ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                    {[1, 2, 3].map((k) => (
                      <div key={k} style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
                        <div style={{ width: 58, height: 68, borderRadius: 8, background: 'linear-gradient(90deg,var(--line) 25%,var(--surface3) 50%,var(--line) 75%)', backgroundSize: '200% 100%', animation: 'shimmer 1.3s ease-in-out infinite', flexShrink: 0 }} />
                        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 8 }}><div style={{ height: 12, width: '70%', borderRadius: 6, background: 'linear-gradient(90deg,var(--line) 25%,var(--surface3) 50%,var(--line) 75%)', backgroundSize: '200% 100%', animation: 'shimmer 1.3s ease-in-out infinite' }} /><div style={{ height: 11, width: '40%', borderRadius: 6, background: 'linear-gradient(90deg,var(--line) 25%,var(--surface3) 50%,var(--line) 75%)', backgroundSize: '200% 100%', animation: 'shimmer 1.3s ease-in-out infinite' }} /></div>
                      </div>
                    ))}
                    <div style={{ height: 1, background: 'var(--line2)', margin: '6px 0' }} />
                    <div style={{ height: 14, width: '100%', borderRadius: 6, background: 'linear-gradient(90deg,var(--line) 25%,var(--surface3) 50%,var(--line) 75%)', backgroundSize: '200% 100%', animation: 'shimmer 1.3s ease-in-out infinite' }} />
                    <div style={{ height: 22, width: '55%', borderRadius: 6, background: 'linear-gradient(90deg,var(--line) 25%,var(--surface3) 50%,var(--line) 75%)', backgroundSize: '200% 100%', animation: 'shimmer 1.3s ease-in-out infinite' }} />
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                    {cartItems.map((it) => (
                      <div key={it.key} style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
                        <div style={{ position: 'relative', width: 58, height: 68, flexShrink: 0 }}><div style={{ width: '100%', height: '100%', borderRadius: 8, background: 'var(--surface3) url(' + it.imgUrl + ') center/cover' }} /><span style={{ position: 'absolute', top: -6, right: -6, minWidth: 20, height: 20, background: 'var(--ink)', color: 'var(--on-ink)', borderRadius: 20, fontSize: 12, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{it.qty}</span></div>
                        <div style={{ flex: 1, minWidth: 0 }}><div style={{ fontSize: 13.5, fontWeight: 600, lineHeight: 1.3 }}>{it.name}</div><div style={{ fontSize: 12, color: 'var(--muted)' }}>{it.color} · {c.sizeLabel} {it.size}</div></div>
                        <span style={{ fontSize: 13.5, fontWeight: 600 }}>{it.lineFmt}</span>
                      </div>
                    ))}
                    <div style={{ height: 1, background: 'var(--line2)', margin: '4px 0' }} />
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, color: 'var(--muted)' }}><span>{c.subtotal}</span><span style={{ color: 'var(--text)' }}>{fmt(subtotal)}</span></div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, color: 'var(--muted)' }}><span>{c.shipping}</span><span style={{ color: shipColor }}>{shippingFmt}</span></div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, color: 'var(--muted)' }}><span>{c.taxInclShort}</span><span style={{ color: 'var(--text)' }}>{fmt(tax)}</span></div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', paddingTop: 12, borderTop: '1px solid var(--line2)' }}><span style={{ fontSize: 15, fontWeight: 700 }}>{c.total}</span><span style={{ fontSize: 19, fontWeight: 700 }}>{fmt(total)}</span></div>
                    <div style={{ fontSize: 12, color: 'var(--muted)', display: 'flex', alignItems: 'center', gap: 6, marginTop: 2 }}><Emo e="📦" /> {c.estDeliveryShort} <b style={{ color: 'var(--text)' }}>{deliveryEst}</b></div>
                  </div>
                )}
                <ul style={{ listStyle: 'none', margin: 'auto 0 0', padding: '22px 0 0', display: 'flex', flexDirection: 'column', gap: 10, fontSize: 12.5, color: 'var(--muted)' }}>
                  {c.trust.map((t: { title: string; body: string }) => <li key={t.title}><b style={{ color: 'var(--text)', fontWeight: 600 }}>{t.title}</b> · {t.body}</li>)}
                </ul>
              </div>
              <div style={{ padding: '30px 32px', display: 'flex', flexDirection: 'column' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px 10px', flexWrap: 'wrap', minWidth: 0 }}>
                    {coSteps.map((st, i) => (
                      <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 7 }}><span style={{ width: 22, height: 22, borderRadius: '50%', background: st.bg, color: st.color, fontSize: 12, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{st.n}</span><span style={{ fontSize: 12.5, fontWeight: 600, color: st.txt }}>{st.label}</span></div>
                    ))}
                  </div>
                  <button onClick={closeCheckout} aria-label={c.close} style={{ flexShrink: 0, marginLeft: 10, background: 'var(--surface3)', border: 'none', width: 44, height: 44, borderRadius: '50%', color: 'var(--text)', fontSize: 15, cursor: 'pointer' }}>✕</button>
                </div>
                {coStep === 'info' && (
                  <div key="info" className="vs-step">
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 13 }}>
                      <CoField k="email" label={c.emailWord} value={co.email} onChange={onCo} error={coErr.email} type="email" autoComplete="email" inputMode="email" />
                      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}><CoField k="first" label={c.nameWord} value={co.first} onChange={onCo} error={coErr.first} flex={1} minW={140} autoComplete="given-name" /><CoField k="last" label={c.lastName} value={co.last} onChange={onCo} error={coErr.last} flex={1} minW={140} autoComplete="family-name" /></div>
                      <CoField k="addr" label={c.addressWord} value={co.addr} onChange={onCo} error={coErr.addr} autoComplete="street-address" />
                      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}><CoField k="city" label={c.cityWord} value={co.city} onChange={onCo} error={coErr.city} flex={1.4} minW={140} autoComplete="address-level2" /><CoField k="zip" label={c.zip} value={co.zip} onChange={onCo} error={coErr.zip} flex={1} minW={120} placeholder={c.zip} autoComplete="postal-code" /></div>
                      <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--muted)', marginTop: 4 }}>{c.shipMethod}</div>
                      {shipOpts.map((o, i) => (
                        <label key={i} className="vs-opt" style={{ display: 'flex', alignItems: 'center', gap: 12, minHeight: 44, border: '1px solid ' + o.border, borderRadius: 12, padding: '13px 15px', cursor: 'pointer', background: o.bg }}><input type="radio" name="vs-ship" checked={o.checked} onChange={o.onPick} style={{ position: 'absolute', opacity: 0, width: 1, height: 1 }} /><span style={{ width: 18, height: 18, borderRadius: '50%', border: '2px solid ' + o.dot, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><span style={{ width: 8, height: 8, borderRadius: '50%', background: o.fill }} /></span><div style={{ flex: 1 }}><div style={{ fontSize: 13.5, fontWeight: 600 }}>{o.label}</div><div style={{ fontSize: 12, color: 'var(--muted2)' }}>{o.eta}</div></div><span style={{ fontSize: 13.5, fontWeight: 700, color: o.priceColor }}>{o.price}</span></label>
                      ))}
                    </div>
                    <button onClick={goPay} style={{ marginTop: 20, width: '100%', background: 'var(--ink)', color: 'var(--on-ink)', border: 'none', padding: 16, borderRadius: 40, cursor: 'pointer', fontFamily: "var(--f-dmsans),sans-serif", fontSize: 14, fontWeight: 600 }}>{c.continueToPay}</button>
                  </div>
                )}
                {coStep === 'pay' && (
                  <div key="pay" className="vs-step">
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                      <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--muted)' }}>{c.payMethod}</div>
                      <div style={{ display: 'flex', gap: 9 }}>
                        {payMethods.map((m, i) => (
                          <button key={i} onClick={m.onClick} aria-pressed={m.on} style={{ flex: 1, padding: '13px 6px', borderRadius: 12, border: '1.5px solid ' + m.border, background: m.bg, color: m.color, cursor: 'pointer', fontFamily: "var(--f-dmsans),sans-serif", fontSize: 12.5, fontWeight: 600, transition: 'all .2s' }}>{m.label}</button>
                        ))}
                      </div>
                      {payMethod === 'card' ? (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 4 }}>
                          <PayCard number={co.card} holder={co.first + ' ' + co.last} exp={co.exp} cvc={co.cvc} flipped={cvcFocus} labels={{ number: c.cardNumber, holder: c.nameWord, exp: c.expires, cvc: c.cvc }} />
                          <CoField k="card" label={c.cardNumber} value={co.card} onChange={onCo} error={coErr.card} inputMode="numeric" autoComplete="cc-number" style={{ letterSpacing: '.04em' }} adorn={<span aria-hidden style={{ position: 'absolute', right: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--muted2)', fontSize: 18, display: 'flex' }}><Emo e="💳" /></span>} />
                          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}><CoField k="exp" label={c.expires} value={co.exp} onChange={onCo} error={coErr.exp} flex={1} minW={140} inputMode="numeric" autoComplete="cc-exp" placeholder={lang === 'es' ? 'MM/AA' : 'MM/YY'} /><CoField k="cvc" label={c.cvc} value={co.cvc} onChange={onCo} error={coErr.cvc} flex={1} minW={120} inputMode="numeric" autoComplete="cc-csc" onFocus={() => setCvcFocus(true)} onBlur={() => setCvcFocus(false)} /></div>
                        </div>
                      ) : (
                        <div style={{ background: 'var(--surface2)', border: '1px solid var(--line)', borderRadius: 12, padding: 18, textAlign: 'center', fontSize: 13, color: 'var(--muted)', marginTop: 4 }}>{walletMsg}</div>
                      )}
                    </div>
                    <div style={{ display: 'flex', gap: 10, marginTop: 18 }}>
                      <button onClick={backInfo} aria-label={lang === 'es' ? 'Volver' : 'Back'} style={{ background: 'var(--surface)', color: 'var(--text)', border: '1px solid var(--line2)', padding: '16px 20px', borderRadius: 40, cursor: 'pointer', fontFamily: "var(--f-dmsans),sans-serif", fontSize: 14, fontWeight: 600 }}>←</button>
                      <button onClick={pay} className="vs-paybtn" data-paying={paying ? '1' : undefined} aria-busy={paying} disabled={paying}><span>{paying ? c.payingShort : payCta}</span><i aria-hidden /></button>
                    </div>
                    <div style={{ textAlign: 'center', marginTop: 12, fontSize: 12, color: 'var(--muted2)' }}>{c.sslNote}</div>
                  </div>
                )}
              </div>
            </div>
          )}
          {checkout === 'processing' && (
            <div role="dialog" aria-modal="true" aria-label={c.processingPay} tabIndex={-1} style={{ position: 'relative', width: 'min(420px,94vw)', background: 'var(--surface)', borderRadius: 18, padding: '46px 40px', textAlign: 'center', animation: 'fadeUp .3s ease both' }}>
              <div style={{ width: 64, height: 64, margin: '0 auto 24px', position: 'relative' }}><svg width="64" height="64" viewBox="0 0 50 50" style={{ animation: 'spin 1s linear infinite' }}><circle cx="25" cy="25" r="21" fill="none" stroke="var(--line2)" strokeWidth="4" /><circle cx="25" cy="25" r="21" fill="none" stroke="var(--ink)" strokeWidth="4" strokeLinecap="round" strokeDasharray="90 200" /></svg></div>
              <div style={{ fontSize: 18, fontWeight: 700, marginBottom: 8 }}>{c.processingPay}</div>
              <div style={{ fontSize: 14, color: 'var(--muted)', minHeight: 20 }}>{payMsg}</div>
              <div style={{ height: 5, borderRadius: 5, background: 'var(--line2)', overflow: 'hidden', marginTop: 24 }}><div style={{ height: '100%', width: payPct, background: 'var(--ink)', borderRadius: 5, transition: 'width .5s cubic-bezier(.2,.7,.2,1)' }} /></div>
              <div style={{ marginTop: 18, fontSize: 12, color: 'var(--muted2)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>{c.dontClose}</div>
            </div>
          )}
          {checkout === 'success' && (
            <div role="dialog" aria-modal="true" aria-label={c.paymentConfirmed} tabIndex={-1} className={'vs-co dg dg-t-vesper' + (theme === 'dark' ? ' dg-t-vesper-d' : '')} style={{ width: 'min(460px,94vw)', maxHeight: '92vh', overflow: 'auto', padding: '40px 36px', textAlign: 'center' }}>
              <BoxSeq />
              <div style={{ width: 64, height: 64, margin: '0 auto 20px', borderRadius: '50%', background: 'var(--ok-bg)', display: 'flex', alignItems: 'center', justifyContent: 'center', animation: 'checkPop .5s cubic-bezier(.2,.7,.2,1) both' }}><svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="var(--ok)" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6L9 17l-5-5" style={{ strokeDasharray: 26, animation: 'ringDraw .6s ease .2s both' }} /></svg></div>
              <h2 className="vs-ok-h">{c.paymentConfirmed}</h2>
              <p style={{ fontSize: 14, color: 'var(--muted)', margin: '0 0 20px', lineHeight: 1.6 }}>{c.orderOnWayPre}<b style={{ color: 'var(--text)' }}>#{orderNo}</b>{c.orderOnWaySuf}</p>
              <div style={{ background: 'var(--g-tint-lite)', border: '1px solid var(--line2)', padding: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 22 }}><div style={{ textAlign: 'left' }}><div style={{ fontSize: 12, color: 'var(--muted2)' }}>{c.estDeliveryShort}</div><div style={{ fontSize: 14, fontWeight: 600 }}>{deliveryEst}</div></div><div style={{ textAlign: 'right' }}><div style={{ fontSize: 12, color: 'var(--muted2)' }}>{c.totalPaid}</div><div style={{ fontSize: 14, fontWeight: 700 }}>{fmt(total)}</div></div></div>
              <button onClick={finishOrder} style={{ width: '100%', background: 'var(--ink)', color: 'var(--on-ink)', border: 'none', padding: 15, borderRadius: 0, cursor: 'pointer', fontFamily: "var(--f-dmsans),sans-serif", fontSize: 14, fontWeight: 600 }}>{c.keepShopping}</button>
            </div>
          )}
        </div>
      )}

      {/* ACCOUNT */}
      {account && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 98, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }} onClick={closeAccount}>
          <div style={{ position: 'absolute', inset: 0, background: 'rgba(20,20,20,.5)', backdropFilter: 'blur(3px)' }} />
          {account === 'auth' && (
            <div onClick={stop} role="dialog" aria-modal="true" aria-label={authCta} tabIndex={-1} style={{ position: 'relative', width: 'min(420px,96vw)', background: 'var(--surface)', borderRadius: 18, padding: 32, animation: 'fadeUp .35s ease both' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}><div style={{ fontFamily: "var(--f-bodoni),serif", fontSize: 22, letterSpacing: '.28em', paddingLeft: '.28em' }}>VESPER</div><button onClick={closeAccount} aria-label={c.close} style={{ background: 'var(--surface3)', border: 'none', width: 40, height: 40, borderRadius: '50%', color: 'var(--text)', fontSize: 15, cursor: 'pointer' }}>✕</button></div>
              <div style={{ fontSize: 14, color: 'var(--muted)', marginBottom: 20 }}>{authSubtitle}</div>
              <div style={{ display: 'flex', background: 'var(--surface3)', borderRadius: 30, padding: 4, marginBottom: 22 }}>
                <button onClick={tabLogin} style={{ flex: 1, padding: 10, border: 'none', borderRadius: 30, cursor: 'pointer', fontFamily: "var(--f-dmsans),sans-serif", fontSize: 13, fontWeight: 600, background: authTab === 'login' ? 'var(--surface)' : 'transparent', color: authTab === 'login' ? 'var(--ink)' : 'var(--muted2)', transition: 'all .2s' }}>{c.login}</button>
                <button onClick={tabRegister} style={{ flex: 1, padding: 10, border: 'none', borderRadius: 30, cursor: 'pointer', fontFamily: "var(--f-dmsans),sans-serif", fontSize: 13, fontWeight: 600, background: authTab === 'register' ? 'var(--surface)' : 'transparent', color: authTab === 'register' ? 'var(--ink)' : 'var(--muted2)', transition: 'all .2s' }}>{c.register}</button>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {authTab === 'register' && <input value={regName} onChange={onName} placeholder={c.fullName} style={{ width: '100%', border: '1px solid var(--field)', borderRadius: 10, padding: '13px 14px', fontFamily: "var(--f-dmsans),sans-serif", fontSize: 14 }} />}
                <input value={regEmail} onChange={onEmail} placeholder={c.email} style={{ width: '100%', border: '1px solid var(--field)', borderRadius: 10, padding: '13px 14px', fontFamily: "var(--f-dmsans),sans-serif", fontSize: 14 }} />
                <input type="password" defaultValue="••••••••" placeholder={c.passwordPh} style={{ width: '100%', border: '1px solid var(--field)', borderRadius: 10, padding: '13px 14px', fontFamily: "var(--f-dmsans),sans-serif", fontSize: 14 }} />
              </div>
              <button onClick={doAuth} style={{ marginTop: 18, width: '100%', background: 'var(--ink)', color: 'var(--on-ink)', border: 'none', padding: 15, borderRadius: 40, cursor: 'pointer', fontFamily: "var(--f-dmsans),sans-serif", fontSize: 14, fontWeight: 600 }}>{authCta}</button>
              <div style={{ textAlign: 'center', marginTop: 16, fontSize: 12, color: 'var(--muted2)' }}>{c.termsNote}</div>
            </div>
          )}
          {account === 'profile' && (
            <div onClick={stop} role="dialog" aria-modal="true" aria-label={c.account} tabIndex={-1} style={{ position: 'relative', width: 'min(440px,96vw)', background: 'var(--surface)', borderRadius: 18, overflow: 'hidden', animation: 'fadeUp .35s ease both' }}>
              <div style={{ background: 'var(--band)', color: 'var(--on-band)', padding: '30px 30px 26px', position: 'relative' }}>
                <button onClick={closeAccount} aria-label={c.close} style={{ position: 'absolute', top: 18, right: 18, background: 'rgba(255,255,255,.14)', border: 'none', width: 40, height: 40, borderRadius: '50%', color: '#fff', fontSize: 15, cursor: 'pointer' }}>✕</button>
                <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                  <div style={{ width: 56, height: 56, borderRadius: '50%', background: 'linear-gradient(135deg,var(--av-a),var(--av-b))', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, fontWeight: 700, color: '#fff' }}>{userInitials}</div>
                  <div><div style={{ fontSize: 19, fontWeight: 700 }}>{userName}</div><div style={{ fontSize: 13, color: 'rgba(255,255,255,.6)' }}>{userEmail}</div></div>
                </div>
              </div>
              <div style={{ padding: '22px 30px 26px' }}>
                <div className="dcards-3" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12, marginBottom: 22 }}>
                  <div style={{ background: 'var(--surface2)', border: '1px solid var(--line)', borderRadius: 12, padding: 14, textAlign: 'center' }}><div style={{ fontSize: 20, fontWeight: 700 }}>12</div><div style={{ fontSize: 12, color: 'var(--muted2)', marginTop: 2 }}>{c.ordersStat}</div></div>
                  <div style={{ background: 'var(--surface2)', border: '1px solid var(--line)', borderRadius: 12, padding: 14, textAlign: 'center' }}><div style={{ fontSize: 20, fontWeight: 700 }}>{wish.length}</div><div style={{ fontSize: 12, color: 'var(--muted2)', marginTop: 2 }}>{c.favs}</div></div>
                  <div style={{ background: 'var(--surface2)', border: '1px solid var(--line)', borderRadius: 12, padding: 14, textAlign: 'center' }}><div style={{ fontSize: 20, fontWeight: 700 }}>VIP</div><div style={{ fontSize: 12, color: 'var(--muted2)', marginTop: 2 }}>{c.levelWord}</div></div>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  {profileLinks.map((l, i) => (
                    <button key={i} onClick={l.onClick} style={{ width: '100%', background: 'none', border: 'none', borderTop: '1px solid var(--line)', color: 'inherit', fontFamily: 'inherit', textAlign: 'left', display: 'flex', alignItems: 'center', gap: 13, padding: '13px 4px', cursor: 'pointer', fontSize: 14 }}><span style={{ fontSize: 16, width: 20, textAlign: 'center' }}><Emo e={l.icon} /></span>{l.label}<span aria-hidden style={{ marginLeft: 'auto', color: 'var(--muted2)' }}>›</span></button>
                  ))}
                </div>
                <button onClick={logout} style={{ marginTop: 20, width: '100%', background: 'var(--surface)', color: 'var(--text)', border: '1px solid var(--line2)', padding: 13, borderRadius: 40, cursor: 'pointer', fontFamily: "var(--f-dmsans),sans-serif", fontSize: 13.5, fontWeight: 600 }}>{c.logout}</button>
              </div>
            </div>
          )}
          {account === 'orders' && (
            <div onClick={stop} role="dialog" aria-modal="true" aria-label={c.ordersNav} tabIndex={-1} style={{ position: 'relative', width: 'min(520px,96vw)', maxHeight: '88vh', overflow: 'auto', background: 'var(--surface)', borderRadius: 18, animation: 'fadeUp .35s ease both' }}>
              <div style={{ position: 'sticky', top: 0, background: 'var(--surface)', display: 'flex', alignItems: 'center', gap: 12, padding: '22px 26px', borderBottom: '1px solid var(--line)', zIndex: 2 }}>
                <button onClick={backProfile} aria-label={c.backToStore} style={{ background: 'var(--surface3)', border: 'none', width: 32, height: 32, borderRadius: '50%', color: 'var(--text)', fontSize: 15, cursor: 'pointer' }}>←</button>
                <div style={{ fontSize: 18, fontWeight: 700, flex: 1 }}>{c.ordersNav}</div>
                <button onClick={closeAccount} aria-label={c.close} style={{ background: 'var(--surface3)', border: 'none', width: 40, height: 40, borderRadius: '50%', color: 'var(--text)', fontSize: 15, cursor: 'pointer' }}>✕</button>
              </div>
              <div style={{ padding: '16px 26px 26px', display: 'flex', flexDirection: 'column', gap: 16 }}>
                {ordersView.map((o) => (
                  <div key={o.id} style={{ border: '1px solid var(--line)', borderRadius: 14, overflow: 'hidden' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '15px 18px', background: 'var(--surface2)', borderBottom: '1px solid var(--line)' }}>
                      <div><div style={{ fontSize: 14, fontWeight: 700 }}>#{o.id}</div><div style={{ fontSize: 12, color: 'var(--muted2)' }}>{o.date}</div></div>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7, fontSize: 12, fontWeight: 600, color: o.stColor, background: o.stBg, padding: '6px 12px', borderRadius: 20 }}><span style={{ width: 6, height: 6, borderRadius: '50%', background: o.stColor }} />{o.stLabel}</span>
                    </div>
                    <div style={{ padding: '16px 18px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 14 }}>
                        <div style={{ display: 'flex' }}>
                          {o.thumbs.map((t, i) => (
                            <div key={i} style={{ position: 'relative', width: 46, height: 54, borderRadius: 8, overflow: 'hidden', background: 'var(--surface3)', border: '2px solid var(--surface)', marginLeft: -8 }}><div style={{ width: '100%', height: '100%', background: 'url(' + t.imgUrl + ') center/cover' }} />{t.multi && <span style={{ position: 'absolute', bottom: 1, right: 1, background: 'var(--ink)', color: 'var(--on-ink)', fontSize: 12, fontWeight: 700, padding: '1px 4px', borderRadius: 8 }}>×{t.qty}</span>}</div>
                          ))}
                        </div>
                        <div style={{ flex: 1 }}><div style={{ fontSize: 13.5, fontWeight: 600, lineHeight: 1.35 }}>{o.summary}</div><div style={{ fontSize: 13, color: 'var(--muted)', marginTop: 2 }}>{c.total} <b style={{ color: 'var(--text)' }}>{o.totalFmt}</b></div></div>
                      </div>
                      {o.showTrack && (
                        <div style={{ display: 'flex', alignItems: 'center', margin: '6px 0 16px' }}>
                          {o.track.map((s, i) => (
                            <div key={i} style={{ display: 'flex', alignItems: 'center', flex: s.flex as unknown as number }}>
                              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 5 }}><span style={{ width: 15, height: 15, borderRadius: '50%', background: s.dotBg, border: '2px solid ' + s.dotBorder, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--on-ink)', fontSize: 12 }}>{s.mark}</span><span style={{ fontSize: 12, color: s.txt, whiteSpace: 'nowrap' }}>{s.label}</span></div>
                              {s.hasBar && <span style={{ flex: 1, height: 2, background: s.barColor, margin: '0 3px', marginBottom: 16 }} />}
                            </div>
                          ))}
                        </div>
                      )}
                      <div style={{ display: 'flex', gap: 9 }}>
                        {o.actions.map((a, i) => (
                          <button key={i} onClick={a.onClick} style={{ flex: 1, padding: 11, borderRadius: 30, border: '1px solid ' + a.border, background: a.bg, color: a.color, cursor: 'pointer', fontFamily: "var(--f-dmsans),sans-serif", fontSize: 12.5, fontWeight: 600, transition: 'all .2s' }}>{a.label}</button>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* SIZE GUIDE */}
      {!!sgActive && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 97, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }} onClick={closeSizeGuide}>
          <div style={{ position: 'absolute', inset: 0, background: 'rgba(20,20,20,.5)', backdropFilter: 'blur(3px)' }} />
          <div onClick={stop} role="dialog" aria-modal="true" aria-label={c.sizeGuide} tabIndex={-1} style={{ position: 'relative', width: 'min(560px,96vw)', maxHeight: '88vh', overflow: 'auto', background: 'var(--surface)', borderRadius: 16, padding: 32, animation: 'fadeUp .35s ease both' }}>
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 6 }}><div style={{ fontSize: 20, fontWeight: 700 }}>{c.sizeGuide}</div><button onClick={closeSizeGuide} aria-label={c.close} style={{ background: 'var(--surface3)', border: 'none', width: 40, height: 40, borderRadius: '50%', color: 'var(--text)', fontSize: 15, cursor: 'pointer' }}>✕</button></div>
            <p style={{ fontSize: 13.5, color: 'var(--muted)', margin: '0 0 20px', lineHeight: 1.6 }}>{c.sizeGuideIntro}</p>
            <div style={{ display: 'flex', gap: 8, marginBottom: 18 }}>
              {sgTabs.map((t, i) => (
                <button key={i} onClick={t.onClick} style={{ padding: '9px 16px', borderRadius: 30, border: '1px solid ' + t.border, background: t.bg, color: t.color, fontFamily: "var(--f-dmsans),sans-serif", fontSize: 13, fontWeight: 600, cursor: 'pointer', transition: 'all .2s' }}>{t.label}</button>
              ))}
            </div>
            <div style={{ border: '1px solid var(--line)', borderRadius: 12, overflow: 'hidden' }}>
              <div style={{ display: 'grid', gridTemplateColumns: sgCols, background: 'var(--band)', color: 'var(--on-band)', fontSize: 12, fontWeight: 600 }}>
                {sgHead.map((h, i) => (<div key={i} style={{ padding: '11px 14px' }}>{h}</div>))}
              </div>
              {sgRows.map((r, i) => (
                <div key={i} style={{ display: 'grid', gridTemplateColumns: sgCols, fontSize: 13, borderTop: '1px solid var(--line)', background: r.bg }}>
                  {r.cells.map((cell, ci) => (<div key={ci} style={{ padding: '11px 14px', color: cell.color, fontWeight: cell.weight as unknown as number }}>{cell.v}</div>))}
                </div>
              ))}
            </div>
            <div style={{ marginTop: 16, fontSize: 12, color: 'var(--muted2)', display: 'flex', alignItems: 'center', gap: 7 }}>{c.sgFootnote}</div>
          </div>
        </div>
      )}

      {/* COMPARE BAR */}
      {compare.length > 0 && (
        <div style={{ position: 'fixed', left: 0, right: 0, bottom: 0, zIndex: 86, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', rowGap: 10, alignItems: 'center', gap: 16, background: 'var(--band)', color: 'var(--on-band)', padding: '12px max(20px, calc((100vw - 1300px) / 2 + 28px))', animation: 'vsBarIn .25s ease-out both' }}>
          <span style={{ fontSize: 13, fontWeight: 600, whiteSpace: 'nowrap' }}>{c.compareWord} ({compare.length})</span>
          <div style={{ display: 'flex', gap: 8 }}>
            {compareThumbs.map((ct, i) => (
              <div key={i} style={{ position: 'relative', width: 38, height: 44, borderRadius: 7, overflow: 'hidden', background: '#2a2a2a' }}><div style={{ width: '100%', height: '100%', background: 'url(' + ct.imgUrl + ') center/cover' }} /><button onClick={ct.remove} aria-label={c.removeFromCompare} style={{ position: 'absolute', top: -4, right: -4, width: 16, height: 16, borderRadius: '50%', background: '#c0392b', color: '#fff', border: '1.5px solid var(--band)', fontSize: 12, cursor: 'pointer', lineHeight: 1, padding: 0 }}>✕</button></div>
            ))}
          </div>
          <button onClick={openCompare} style={{ background: 'var(--on-band)', color: 'var(--band)', border: 'none', padding: '11px 22px', borderRadius: 40, cursor: 'pointer', fontFamily: "var(--f-dmsans),sans-serif", fontSize: 13, fontWeight: 600, whiteSpace: 'nowrap' }}>{c.compareNow}</button>
          <button onClick={clearCompare} style={{ background: 'none', border: 'none', color: 'rgba(255,255,255,.6)', cursor: 'pointer', fontSize: 12, textDecoration: 'underline' }}>{c.clearWord}</button>
        </div>
      )}

      {/* COMPARE MODAL */}
      {compareOpenComputed && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 93, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }} onClick={closeCompare}>
          <div style={{ position: 'absolute', inset: 0, background: 'rgba(20,20,20,.55)', backdropFilter: 'blur(4px)' }} />
          <div onClick={stop} role="dialog" aria-modal="true" aria-label={c.compareProducts} tabIndex={-1} style={{ position: 'relative', width: 'min(880px,96vw)', maxHeight: '90vh', overflow: 'auto', background: 'var(--surface)', borderRadius: 18, animation: 'fadeUp .35s ease both' }}>
            <div style={{ position: 'sticky', top: 0, background: 'var(--surface)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '22px 26px', borderBottom: '1px solid var(--line)', zIndex: 2 }}><div style={{ fontSize: 19, fontWeight: 700 }}>{c.compareProducts}</div><button onClick={closeCompare} aria-label={c.close} style={{ background: 'var(--surface3)', border: 'none', width: 40, height: 40, borderRadius: '50%', color: 'var(--text)', fontSize: 15, cursor: 'pointer' }}>✕</button></div>
            <div className="dtable-wrap" style={{ padding: '22px 26px 30px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '130px repeat(' + compare.length + ',1fr)', gap: 0, fontSize: 13.5 }}>
                <div />
                {compareCols.map((cc, i) => (
                  <div key={i} style={{ padding: '0 12px 14px', textAlign: 'center' }}><div style={{ aspectRatio: '1/1', borderRadius: 12, overflow: 'hidden', background: 'var(--surface3)', marginBottom: 10 }}><div style={{ width: '100%', height: '100%', background: 'url(' + cc.imgUrl + ') center/cover' }} /></div><div style={{ fontSize: 14, fontWeight: 700, lineHeight: 1.25 }}>{cc.name}</div></div>
                ))}
                {compareRows.map((row, ri) => (
                  <div key={'r' + ri} style={{ display: 'contents' }}>
                    <div style={{ padding: '14px 8px', fontSize: 12, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '.04em', color: 'var(--muted2)', borderTop: '1px solid var(--line)' }}>{row.label}</div>
                    {row.cells.map((cell, ci) => (
                      <div key={ci} style={{ padding: '14px 12px', textAlign: 'center', borderTop: '1px solid var(--line)', color: cell.color, fontWeight: cell.weight as unknown as number }}>{cell.v}</div>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TOAST */}
      <div role="status" aria-live="polite">{toast && (
        <div style={{ position: 'fixed', top: 84, left: '50%', zIndex: 95, background: 'var(--band)', color: 'var(--on-band)', padding: '11px 18px', borderRadius: 8, fontSize: 13.5, fontWeight: 500, animation: 'vsNoticeIn .2s ease-out both', display: 'flex', alignItems: 'center', gap: 14, maxWidth: 'calc(100vw - 24px)' }}>{toast}{undo && <button onClick={() => { undo(); setToast(null); setUndo(null) }} style={{ background: 'none', border: 'none', color: 'inherit', textDecoration: 'underline', cursor: 'pointer', font: 'inherit', fontWeight: 600, minHeight: 44, padding: '0 4px' }}>{c.undoWord}</button>}</div>
      )}</div>
    </div>
  )
}
