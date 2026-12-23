'use client'
// Héroe «La cinta»: cinta de equipaje circular arrastrable (impulso + encaje con resorte), cambio de
// paleta por producto y etiqueta de equipaje de cristal (nombre y precio) que cuelga de un hilo y se balancea con la cinta. Un solo protagonista: la bolsa elegida cae a la
// peana con resorte; las demás solo aparecen mientras la cinta gira. Un tick del bucle global escribe
// `transform`/`opacity` en las bolsas y dibuja en un <canvas> el fotograma de la secuencia de Blender
// (cinta/q-cinta-00..47): avance = vuelta de la cinta + deriva en reposo (12 fps) + scroll del héroe.
import { useEffect, useRef, useState, type CSSProperties, type PointerEvent as RPE } from 'react'
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react'
import type { DemoLang } from '../types'
import { useVisibleInterval } from '../useVisibleInterval'
import { CINTA_M, PRODUCTS, STR, cintaPhone, cintaUrl, fmt, type Product } from './data'
import Img from './Img'
import { useTick } from './loop'
import MaskIcon from '../_fx/MaskIcon'

// Iconos (public/demos/qepi/iconos) para los chips de capacidad (litros) y de portátil; el resto va solo con texto.
const chipIc = (s: string) => /^\d+ L$/.test(s) ? 'ic-droplet' : /laptop|portátil/i.test(s) ? 'ic-laptop' : /kg$/.test(s) ? 'ic-weight' : null

const N = PRODUCTS.length
// Secuencia de la cinta (public/demos/qepi/cinta/q-cinta.json): 1600×860, 7,5°/fotograma, horario.
// Coordenadas medidas sobre el fotograma: centro de la elipse de la banda, semiejes de su línea media y ancho exterior.
const FR = { n: 48, w: 1600, h: 860, cx: 800, cy: 352, rx: 447, ry: 165, outer: 1142, fps: 12, scroll: 24 }
const FRAME_ORDER = [0, 24, 12, 36, 6, 18, 30, 42, ...Array.from({ length: FR.n }, (_, i) => i)].filter((v, i, a) => a.indexOf(v) === i)
const mod = (a: number, n: number) => ((a % n) + n) % n
type Vars = CSSProperties & Record<`--${string}`, string | number>

export default function Hero({ lang, still, ready, onAdd }: { lang: DemoLang; still: boolean; ready: boolean; onAdd: (p: Product, el: HTMLElement | null) => void }) {
  const t = STR[lang]
  const [idx, setIdx] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [hint, setHint] = useState(true)
  const [heroVis, setHeroVis] = useState(false)
  const [rowGone, setRowGone] = useState(false) // la fila de compra ya salió por arriba: aparece la barra fija
  const barOn = heroVis && rowGone
  const p = PRODUCTS[idx]

  const heroRef = useRef<HTMLElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
    const buyRef = useRef<HTMLDivElement>(null)
  const swingRef = useRef<HTMLDivElement>(null)
  const wrapRef = useRef<HTMLDivElement>(null)
  const threadRef = useRef<HTMLElement>(null)
  const anchorFn = useRef<() => void>(() => {})
  const idxRef = useRef(0)
  const copyRef = useRef<HTMLDivElement>(null)
  const discRef = useRef<HTMLDivElement>(null)
  const cvRef = useRef<HTMLCanvasElement>(null)
  const halt = useRef(false) // pausa explícita (botón): detiene también la deriva
  const bagRefs = useRef<(HTMLDivElement | null)[]>([])
  const bagImg = useRef<(HTMLImageElement | null)[]>([])
  const s = useRef({
    pos: 0, vel: 0, target: 0, dirty: true, visible: true, hold: 0, 
    W: 0, H: 0, cx: 0, cy: 0, Rx: 0, Ry: 0, bw: [] as number[], bh: [] as number[], z: [] as number[],
    drag: null as null | { x: number; y: number; pos: number; id: number; moved: boolean; hist: { t: number; x: number }[]; tgt: number | null },
    pxBag: 400, k: 1, U: 400,
    fr: 0, drift: 0, sc: 0, shown: -1, cvOn: false, dpr: 1, sw: 0,
    imgs: [] as (HTMLImageElement | undefined)[],
  })
  useEffect(() => { idxRef.current = idx; anchorFn.current() }, [idx])
  const pl = useRef(false)
  useEffect(() => { pl.current = playing })

  useEffect(() => {
    const q = new URLSearchParams(location.search)
    setPlaying(!still && q.get('autoplay') !== '0')
  }, [still])

  /* ---------- precarga progresiva de la secuencia ---------- */
  // el fotograma 00 llega en el <img> (LCP); el resto, tras el idle y en orden de reparto (0, 24, 12, 36…)
  // para que el vecino más cercano ya exista mientras llegan los demás. Movimiento reducido: solo el 00.
  useEffect(() => {
    if (still) return
    let dead = false
    const phone = cintaPhone()
    const go = () => FRAME_ORDER.forEach((i) => {
      const im = new Image()
      im.src = cintaUrl(i, phone)
      im.decode().then(() => { if (!dead) s.current.imgs[i] = im }, () => {})
    })
    const ric = 'requestIdleCallback' in window ? window.requestIdleCallback : undefined
    const id = ric ? ric(go, { timeout: 1500 }) : window.setTimeout(go, 400)
    return () => { dead = true; if (ric) window.cancelIdleCallback(id); else clearTimeout(id) }
  }, [still])

  /* ---------- medida ---------- */
  useEffect(() => {
    const stage = stageRef.current
    if (!stage) return
    // etiqueta: cuelga de un cordón atado al asa de la mochila de delante. Zona de exclusión: nunca pisa la silueta de la
    // bolsa, la cinta ni el bloque de texto (se coloca arriba-izquierda, sobre el borde de la cinta). Móvil: encima de la mochila.
    const anchor = () => {
      const a = s.current, hero = heroRef.current, wrap = wrapRef.current, th = threadRef.current, tag = swingRef.current
      if (!a.W || !hero || !wrap || !th || !tag) return
      const i = idxRef.current, bw = a.bw[i], bh = a.bh[i]
      const tw = tag.offsetWidth, tg = tag.offsetHeight
      const top = a.cy + a.Ry - bh, left = a.cx - bw / 2
      const hx = a.cx, hy = top + bh * 0.05
      const cp = copyRef.current
      const hr = hero.getBoundingClientRect(), cr = cp?.getBoundingClientRect()
      const cl = cr ? cr.left - hr.left : 0, ct = cr ? cr.top - hr.top : 0, cR = cr ? cr.right - hr.left : 0
      let px: number, py: number // el agujero está arriba a la derecha de la etiqueta
      if (a.W < 700) {
        // móvil: encima de la mochila, ≥17 px de su caja y ≥12 px de los bordes; el cordón baja hasta el asa
        const tl = Math.max(12, Math.min(hx - tw / 2, a.W - 12 - tw))
        px = tl + tw - 18
        py = Math.max(8, top - 17 - tg) + 18
      } else {
        const xr = Math.max(8 + tw, left - 24) // borde derecho de la etiqueta
        // borde superior de la cinta bajo ese x (elipse algo holgada + el grosor de la banda)
        const ring = a.cy - a.Ry * Math.sqrt(Math.max(0, 1 - ((xr - a.cx) / (a.Rx * 1.12)) ** 2)) - 30 * a.k
        let bottom = Math.min(hy + tg * 0.45, ring - 6)
        if (cr && xr - tw < cR && xr > cl) bottom = Math.min(bottom, ct - 14) // sobre el texto, nunca encima
        px = xr - 18; py = Math.max(30, bottom - tg + 18)
      }
      wrap.style.transform = `translate3d(${px.toFixed(0)}px,${py.toFixed(0)}px,0)`
      const dx = hx - px, dy = hy - py
      th.style.width = Math.hypot(dx, dy).toFixed(0) + 'px'
      th.style.transform = `translate3d(${px.toFixed(0)}px,${py.toFixed(0)}px,0) rotate(${Math.atan2(dy, dx).toFixed(4)}rad)`
      // el titular y el párrafo no entran en la cinta: ancho máximo hasta su borde izquierdo
      if (a.W < 700 || !cp) hero.style.removeProperty('--lw')
      else hero.style.setProperty('--lw', Math.max(200, a.cx - a.Rx * 1.28 - cl - 16).toFixed(0) + 'px')
    }
    anchorFn.current = anchor
    const measure = () => {
      const a = s.current
      const W = stage.clientWidth, H = stage.clientHeight
      if (!W || !H) return
      const mobile = W < 700
      a.W = W; a.H = H
      // bajo 1300 px la cinta crece (hasta 0,62·W) y se pega a la derecha: la mochila no queda pequeña en tablet
      const t = Math.max(0, Math.min(1, (1300 - W) / 300))
      const ringW = mobile ? W * 0.84 : Math.min(W * (0.5 + 0.12 * t), 960)
      const k = ringW / FR.outer
      a.k = k
      a.Rx = FR.rx * k; a.Ry = FR.ry * k
      a.cx = mobile ? W / 2 : W * 0.6 + t * (W * 0.96 - ringW / 2 - W * 0.6)
      a.cy = (mobile ? H * 0.7 : H * 0.62) - 69 * k // 69 = distancia del centro de la elipse al centro del trazo visible
      const U = Math.min(ringW * 0.52, H * 0.7)
      a.U = U
      a.pxBag = ((2 * Math.PI * a.Rx) / N) * 0.9
      PRODUCTS.forEach((pr, i) => {
        a.bw[i] = pr.box[0] * U; a.bh[i] = pr.box[1] * U
        const el = bagRefs.current[i]
        if (el) { el.style.width = a.bw[i] + 'px'; el.style.height = a.bh[i] + 'px' }
      })
      const disc = discRef.current, cv = cvRef.current
      if (disc) { disc.style.width = FR.w * k + 'px'; disc.style.height = FR.h * k + 'px'; disc.style.left = a.cx - FR.cx * k + 'px'; disc.style.top = a.cy - FR.cy * k + 'px' }
      if (cv) {
        a.dpr = Math.min(window.devicePixelRatio || 1, 2)
        const cw = Math.min(FR.w, Math.round(FR.w * k * a.dpr))
        if (cv.width !== cw) { cv.width = cw; cv.height = Math.round((cw * FR.h) / FR.w); a.shown = -1 }
      }
      a.dirty = true
      anchor()
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(stage)
    const onScroll = () => {
      const r = heroRef.current?.getBoundingClientRect()
      if (r) s.current.sc = Math.max(0, Math.min(1, -r.top / r.height))
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    const io = new IntersectionObserver(([e]) => { s.current.visible = e.isIntersecting; setHeroVis(e.isIntersecting) }, { threshold: 0.12 })
    if (heroRef.current) io.observe(heroRef.current)
    return () => { ro.disconnect(); io.disconnect(); window.removeEventListener('scroll', onScroll) }
  }, [])

  // la barra móvil solo aparece cuando la fila de compra ya quedó arriba (no tapa nada de la primera pantalla)
  useEffect(() => {
    const el = buyRef.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => setRowGone(!e.isIntersecting && e.boundingClientRect.bottom < 0))
    io.observe(el)
    return () => io.disconnect()
  }, [])

  /* ---------- bucle ---------- */
  const place = () => {
    const a = s.current
    for (let i = 0; i < N; i++) {
      const el = bagRefs.current[i]
      if (!el) continue
      const ang = ((i - a.pos) * 2 * Math.PI) / N
      const c = Math.cos(ang), tt = (c + 1) / 2
      const x = a.cx + a.Rx * Math.sin(ang), y = a.cy + a.Ry * c
      const sc = 0.46 + 0.54 * tt
      // oscilación leve de la bolsa sobre la banda, con la fase del fotograma (la cinta la mece al girar)
      const ph = (a.fr * 2 * Math.PI) / 16
      const bob = still ? 0 : Math.sin(ph) * 0.006 * a.U
      el.style.transform = `translate3d(${(x - a.bw[i] / 2).toFixed(1)}px,${(y - a.bh[i] + bob).toFixed(1)}px,0) rotate(${still ? 0 : (Math.sin(ph + 1) * 0.6).toFixed(2)}deg) scale(${sc.toFixed(4)})`
      // un solo protagonista: las demás bolsas solo se ven mientras la cinta gira (en reposo, opacidad 0)
      const op = Math.max(0, Math.min(1, (tt - 0.8) / 0.17))
      el.style.opacity = op.toFixed(3)
      const z = Math.round(100 * tt)
      if (a.z[i] !== z) { a.z[i] = z; el.style.zIndex = String(z) }
    }
  }

  useTick((dt, now) => {
    const a = s.current
    if (!a.W) return
    let moved = a.dirty
    if (!a.drag) {
      const d = a.target - a.pos
      if (still) {
        if (d) { a.pos = a.target; moved = true }
        a.vel = 0
      } else if (Math.abs(d) > 0.0004 || Math.abs(a.vel) > 0.004) {
        a.vel += (170 * d - 26 * a.vel) * dt // resorte: rigidez 170, amortiguación 26 (conserva la velocidad)
        a.pos += a.vel * dt
        moved = true
      } else if (d) { a.pos = a.target; a.vel = 0; moved = true }
    }
    // fotograma: giro de la cinta (pos) + deriva en reposo + avance con el scroll; el 00 fijo con movimiento reducido
    if (!still && a.visible && !halt.current) a.drift += FR.fps * dt
    const f = still ? 0 : a.pos * (FR.n / N) + a.drift + a.sc * FR.scroll
    if (f !== a.fr) { a.fr = f; if (!still) moved = true }
    if (moved) { place(); a.dirty = false }
    // etiqueta: se balancea ±4° con la velocidad de giro y un vaivén lento en reposo
    const sw = still ? 0 : Math.max(-4, Math.min(4, -a.vel * 1.6)) + (a.visible ? Math.sin(now / 1100) * 0.9 : 0)
    a.sw += (sw - a.sw) * Math.min(1, dt * 7)
    if (swingRef.current) swingRef.current.style.transform = `rotate(${a.sw.toFixed(2)}deg)`
    draw(Math.floor(mod(f, FR.n)))
  })

  const draw = (want: number) => {
    const a = s.current, cv = cvRef.current
    if (!cv || still) return
    let im: HTMLImageElement | undefined, idx = -1
    for (let d = 0; d <= FR.n / 2 && !im; d++) {
      for (const j of [mod(want + d, FR.n), mod(want - d, FR.n)]) if (a.imgs[j]) { im = a.imgs[j]; idx = j; break }
    }
    if (!im || idx === a.shown) return
    cv.getContext('2d')?.clearRect(0, 0, cv.width, cv.height)
    cv.getContext('2d')?.drawImage(im, 0, 0, cv.width, cv.height)
    a.shown = idx
    if (!a.cvOn) { a.cvOn = true; discRef.current?.classList.add('cv') } // el <img> del 00 se oculta en el mismo pintado
  }

  /* ---------- selección y arrastre ---------- */
  const setTarget = (tg: number) => { s.current.target = tg; setIdx(mod(Math.round(tg), N)) }
  const touched = () => { setPlaying(false); setHint(false) }
  const step = (d: number) => setTarget(Math.round(s.current.target) + d)
  const go = (i: number) => {
    const base = Math.round(s.current.target)
    setTarget(base + mod(i - base + N / 2, N) - N / 2)
  }

  useVisibleInterval(() => {
    const a = s.current
    if (!pl.current || a.hold || !a.visible || a.drag) return
    step(1)
  }, 4200)

  const down = (e: RPE<HTMLDivElement>) => {
    if (e.button !== 0) return
    const a = s.current
    const tg = (e.target as HTMLElement).closest<HTMLElement>('[data-i]')
    a.drag = { x: e.clientX, y: e.clientY, pos: a.pos, id: e.pointerId, moved: false, hist: [{ t: e.timeStamp, x: e.clientX }], tgt: tg ? Number(tg.dataset.i) : null }
  }
  const move = (e: RPE<HTMLDivElement>) => {
    const a = s.current
    const d = a.drag
    if (!d) return
    const dx = e.clientX - d.x
    if (!d.moved) {
      if (Math.abs(dx) < 6) return // por debajo del umbral cuenta como clic
      d.moved = true
      e.currentTarget.setPointerCapture(d.id)
      touched()
    }
    a.pos = d.pos - dx / a.pxBag
    a.vel = 0
    a.dirty = true
    d.hist.push({ t: e.timeStamp, x: e.clientX })
    while (d.hist.length > 2 && e.timeStamp - d.hist[0].t > 80) d.hist.shift()
  }
  const up = (e: RPE<HTMLDivElement>) => {
    const a = s.current
    const d = a.drag
    if (!d) return
    a.drag = null
    if (!d.moved) {
      if (d.tgt !== null) { touched(); go(d.tgt) }
      return
    }
    const h = d.hist
    const dt = Math.max(16, e.timeStamp - h[0].t) / 1000
    const v = Math.max(-8, Math.min(8, (-(e.clientX - h[0].x) / a.pxBag) / dt)) // posiciones/s
    a.vel = v
    // el impulso llega como mucho a 1,5 posiciones; el resorte lleva al hueco más cercano
    setTarget(Math.round(a.pos + Math.max(-1.5, Math.min(1.5, v * 0.25))))
  }
  const key = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); touched(); step(1) }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); touched(); step(-1) }
  }
  const hold = (n: number) => { s.current.hold = Math.max(0, s.current.hold + n) }

  const theme = { '--q-bg': p.bg, '--q-fg': p.fg, '--q-ac': p.ac } as Vars
  const cta = t.cta

  return (
    <section
      ref={heroRef}
      id="top"
      className={`qp-hero qp-theme ${ready ? 'go' : ''}`}
      style={theme}
      aria-roledescription="carousel"
      aria-label={t.belt}
      onMouseEnter={() => hold(1)}
      onMouseLeave={() => hold(-1)}
      onFocus={() => hold(1)}
      onBlur={() => hold(-1)}
    >
      <button type="button" className="qp-pause" onClick={() => { halt.current = playing; setPlaying((v) => !v) }} aria-label={playing ? t.pause : t.play}>
        {playing ? <Pause size={18} strokeWidth={1.75} aria-hidden /> : <Play size={18} strokeWidth={1.75} aria-hidden />}
      </button>

      <div
        ref={stageRef}
        className="qp-stage"
        tabIndex={0}
        aria-label={t.belt}
        onKeyDown={key}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
      >
        <div ref={discRef} className="qp-disc" aria-hidden>
          {/* fotograma 00 = LCP; el canvas lo reemplaza cuando hay fotogramas decodificados */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <picture><source media={CINTA_M} srcSet={cintaUrl(0, true)} /><img src={cintaUrl(0, false)} alt="" width={FR.w} height={FR.h} draggable={false} decoding="async" fetchPriority="high" /></picture>
          <canvas ref={cvRef} />
        </div>
        <div className="qp-bags">
          {PRODUCTS.map((pr, i) => (
            <div
              key={pr.id}
              ref={(el) => { bagRefs.current[i] = el }}
              data-i={i}
              className="qp-bag"
              role="group"
              aria-roledescription="slide"
              aria-label={`${fmt(t.slide, { n: i + 1, t: N })} · ${pr.name[lang]}`}
              aria-hidden={i !== idx}
            >
              <Img name={pr.img} alt={pr.name[lang]} word={pr.word} eager imgRef={(el) => { bagImg.current[i] = el }} />
            </div>
          ))}
        </div>
        {hint && <span className="qp-hint" aria-hidden>{t.hint} ⟷</span>}
      </div>

      {/* cordón: filete de CSS con arandela (q-hilo.svg se estiraba a media longitud y no llegaba al asa) */}
      <i ref={threadRef} className="qp-thread" aria-hidden />
      <div ref={wrapRef} className="qp-tagwrap">
        <div ref={swingRef} className="qp-swing">
          <div className="qp-tag dg dg-t-qepi dg-r-tag">
            <div key={`t${idx}`} className="qp-txt">
              <h1 className="qp-name">{p.name[lang]}</h1>
              <p className="qp-tag-row"><span className="qp-price">${p.price}</span><span className="qp-tag-l">{p.l} {t.unitL}</span></p>
            </div>
          </div>
        </div>
      </div>

      <div className="qp-ui">
        <div ref={copyRef} className="qp-copy" aria-live={playing ? 'off' : 'polite'}>
          <p key={`k${idx}`} className="qp-kick qp-txt">QEPI · {String(idx + 1).padStart(2, '0')}/{String(N).padStart(2, '0')}</p>
          <p key={`l${idx}`} className="qp-lead qp-txt">{p.lead[lang]}</p>
          <p key={`b${idx}`} className="qp-body qp-txt">{p.body[lang]}</p>
          <div ref={buyRef} className="qp-buy">
            <button type="button" className="qp-btn" onClick={() => onAdd(p, bagImg.current[idx])}>{cta}</button>
            <a className="qp-btn ghost" href="#linea">{t.cta2}</a>
          </div>
        </div>

        <ul key={`c${idx}`} className="qp-chips qp-txt" aria-label={p.name[lang]}>
          {p.chips[lang].slice(1).map((c) => { const ic = chipIc(c); return <li key={c}>{ic && <MaskIcon src={`/demos/qepi/iconos/${ic}.svg`} size="1em" style={{ verticalAlign: 'baseline' }} />}{c}</li> })}
        </ul>

        <div className="qp-ctrl">
          <button type="button" className="qp-arrow" aria-label={t.prev} onClick={() => { touched(); step(-1) }}><ChevronLeft size={20} strokeWidth={1.75} aria-hidden /></button>
          <div className="qp-tabs" role="tablist" aria-label={t.pick} style={{ '--i': idx } as Vars}>
            <i className="qp-ind" aria-hidden />
            {PRODUCTS.map((pr, i) => (
              <button key={pr.id} type="button" role="tab" aria-selected={i === idx} aria-label={pr.name[lang]} tabIndex={i === idx ? 0 : -1} className="qp-tab" onClick={() => { touched(); go(i) }}>
                <Img name={pr.img} word={pr.word.slice(0, 1)} />
              </button>
            ))}
          </div>
          <button type="button" className="qp-arrow" aria-label={t.next} onClick={() => { touched(); step(1) }}><ChevronRight size={20} strokeWidth={1.75} aria-hidden /></button>
        </div>
      </div>

      <div className={`qp-mbar ${barOn ? 'on' : ''}`}>
        <button type="button" className="qp-btn" tabIndex={barOn ? 0 : -1} onClick={() => onAdd(p, bagImg.current[idx])}>{`${cta} — $${p.price}`}</button>
      </div>
    </section>
  )
}
