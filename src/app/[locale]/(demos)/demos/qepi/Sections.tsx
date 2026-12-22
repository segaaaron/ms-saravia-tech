'use client'
// Secciones bajo el héroe: Materiales (ficha de muestra), La línea (volumen sobre una misma base, con FLIP), Arma tu kit,
// Historia, Opiniones y Pie (tarjeta de embarque). Movimientos: solo opacidad/transform (más los `clip-path` puntuales del plan).
import dynamic from 'next/dynamic'
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import { useGlbMount } from '../_fx/useGlbMount'
import { Link } from '@/i18n/navigation'
import type { DemoLang } from '../types'
import { EXTRAS, HAVE, LADO_CM, PRODUCTS, SIZES, STR, SWATCHES, fmt, type AddFn } from './data'
import { clamp01, ease } from './fit'
import Img from './Img'
import { useTick } from './loop'
import Pass from './Pass'
import type { HebState } from './Hebilla3D'

const Hebilla3D = dynamic(() => import('./Hebilla3D'), { ssr: false })

type Vars = CSSProperties & Record<`--${string}`, string | number>

/* ---------------- Materiales: ficha de muestra fijada ---------------- */
// Continúa el verde de la prueba de carga. Con el scroll (p 0–1): la tarjeta de cristal entra sobre el canto de la
// muestra y tres materiales se turnan con su cifra en vivo, su macro y su línea de cota que se traza.
// Hebilla de aluminio en despiece (GLB, Blender): el hueco es `.qp-mat-frame`; cuando HAVE.hebilla sea true se monta GlbStage ahí.
const MAT_CONTAIN = 'q-pack-tapa-interior' // recorte con transparencia: se encuadra sobre musgo
const MAT_START = 0, MAT_STEP = 0.32
export function Materials({ lang, still }: { lang: DemoLang; still: boolean }) {
  const t = STR[lang]
  const sec = useRef<HTMLElement>(null)
  const pin = useRef<HTMLDivElement>(null)
  const items = useRef<(HTMLLIElement | null)[]>([])
  const nums = useRef<(HTMLSpanElement | null)[]>([])
  const pics = useRef<(HTMLDivElement | null)[]>([])
  const last = useRef(-1)
  const heb = useRef<HebState>({ t: 0, invalidate: () => {} })
  const hebMount = useGlbMount(sec) && HAVE.hebilla
  const [hebReady, setHebReady] = useState(false)
  const [hebLost, setHebLost] = useState(false)
  const hebOn = hebMount && !hebLost
  useTick(() => {
    if (still || !sec.current || !pin.current) return
    const r = sec.current.getBoundingClientRect()
    const vh = window.innerHeight
    if (r.bottom < -vh || r.top > 2 * vh) return
    const hh = parseFloat(getComputedStyle(pin.current).top) || 0
    const p = clamp01((hh - r.top) / Math.max(1, r.height - pin.current.offsetHeight))
    if (Math.abs(p - last.current) < 1e-4) return
    last.current = p
    pin.current.style.setProperty('--mo', clamp01(p / 0.05).toFixed(3)) // la ficha aparece al fijarse: sin fragmentos asomando bajo la mochila llena
    heb.current.t = clamp01((p - 0.33) / 0.2); heb.current.invalidate() // despiece de la hebilla mientras la ficha del cierre está a la vista
    t.mats.forEach((m, i) => {
      const s0 = MAT_START + i * MAT_STEP - (i ? 0.03 : 0)
      const uIn = ease(clamp01((p - s0) / 0.06))
      const uOut = i < t.mats.length - 1 ? ease(clamp01((p - (s0 + MAT_STEP - 0.05)) / 0.05)) : 0
      const o = (uIn * (1 - uOut)).toFixed(3), y = ((1 - uIn) * 44 - uOut * 28).toFixed(1)
      const li = items.current[i], pc = pics.current[i]
      if (li) { li.style.opacity = o; li.style.transform = `translate3d(0,${y}px,0)`; li.style.visibility = +o ? 'visible' : 'hidden' }
      if (pc) { pc.style.opacity = o; (pc.firstElementChild as HTMLElement).style.clipPath = `inset(0 0 ${((1 - uIn) * 100).toFixed(1)}% 0)`; pc.style.setProperty('--u', uIn.toFixed(3)); pc.style.visibility = +o ? 'visible' : 'hidden' }
      const n = nums.current[i], mm = /^(\d+)(.*)$/.exec(m.big)
      if (n && mm) n.textContent = `${Math.round(+mm[1] * uIn)}${mm[2]}`
    })
  })
  return (
    <section ref={sec} id="materiales" className={`qp-mat ${still ? 'still' : ''}`}>
      <div ref={pin} className="qp-mat-pin">
        <div className="qp-mat-frame" aria-hidden>
          {t.mats.map((m, i) => (
            <div key={m.img} ref={(el) => { pics.current[i] = el }} className={`qp-mat-pic ${m.img === MAT_CONTAIN ? 'contain' : ''}`} style={still ? undefined : { opacity: 0, visibility: 'hidden' }}>
              <div className="qp-mat-img">
                <Img name={m.img} style={i === 1 && hebOn && hebReady ? { opacity: 0 } : undefined} />
                {i === 1 && hebOn && <Hebilla3D state={heb} dprMax={1.75} onReady={() => setHebReady(true)} onLost={() => setHebLost(true)} />}
              </div>
              <span className="qp-cota"><i /><b>{m.cota}</b></span>
            </div>
          ))}
          <u className="qp-tk a" /><u className="qp-tk b" /><u className="qp-tk c" /><u className="qp-tk d" />
        </div>
        <div className="qp-mat-copy dg dg-t-qepi dg-r-tag qp-dark qp-moss">
          <p className="qp-kick">{t.matKicker}</p>
          <h2 className="qp-h2">{t.matH2}</h2>
          <ol className="qp-mat-list">
            {t.mats.map((m, i) => (
              <li key={m.img} ref={(el) => { items.current[i] = el }} style={still ? undefined : { opacity: 0, visibility: 'hidden' }}>
                {still && <Img name={m.img} className="qp-mat-th" />}
                <span ref={(el) => { nums.current[i] = el }} className="qp-big">{still ? m.big : /^\d/.test(m.big) ? '0' + m.big.replace(/^\d+/, '') : m.big}</span>
                <span className="qp-mat-t">{m.t}</span>
                <span className="qp-mat-c">{m.cota}</span>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}

/* ---------------- La línea ---------------- */
type Filter = 'all' | 'packs' | 'travel' | 'small'
export function Catalog({ lang, still, add, query, onClear }: { lang: DemoLang; still: boolean; add: AddFn; query: string; onClear: () => void }) {
  const t = STR[lang]
  const [filter, setFilter] = useState<Filter>('all')
  const grid = useRef<HTMLUListElement>(null)
  const prev = useRef<Map<string, DOMRect>>(new Map())
  const q = query.trim().toLowerCase()
  const shown = (p: (typeof PRODUCTS)[number]) => (filter === 'all' || p.cats.includes(filter)) && (!q || p.name[lang].toLowerCase().includes(q))

  const pick = (f: Filter) => {
    // FLIP: guarda dónde está cada tarjeta antes de recolocar
    prev.current = new Map()
    grid.current?.querySelectorAll<HTMLElement>('li:not([hidden])').forEach((el) => prev.current.set(el.dataset.id!, el.getBoundingClientRect()))
    setFilter(f)
  }
  useLayoutEffect(() => {
    if (still || !grid.current) return
    grid.current.querySelectorAll<HTMLElement>('li:not([hidden])').forEach((el) => {
      const was = prev.current.get(el.dataset.id!)
      const now = el.getBoundingClientRect()
      if (!was) { el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 180, easing: 'ease-out' }); return }
      const dx = was.left - now.left, dy = was.top - now.top
      if (dx || dy) el.animate([{ transform: `translate(${dx}px,${dy}px)` }, { transform: 'none' }], { duration: 260, easing: 'cubic-bezier(0.23,1,0.32,1)' })
    })
    prev.current = new Map()
  }, [filter, q, still])

  const filters = Object.keys(t.filters) as Filter[]
  const none = PRODUCTS.every((p) => !shown(p))
  const byVolume = [...PRODUCTS].sort((a, b) => a.l - b.l)
  return (
    <section id="linea" className="qp-sec qp-line">
      <div className="qp-wrap">
        <div className="qp-line-head">
          <div>
            <h2 className="qp-h2">{t.lineKicker}</h2>
            <p className="qp-line-sub">{t.lineSub}</p>
          </div>
          <div className="qp-filters" role="group" aria-label={t.lineKicker}>
            {filters.map((f) => (
              <button key={f} type="button" aria-pressed={filter === f} onClick={() => pick(f)}>{t.filters[f]}</button>
            ))}
          </div>
        </div>
        {none && (
          <div className="qp-nomatch" role="status">
            <p>{fmt(t.noMatch, { q: query.trim() || t.filters[filter] })}</p>
            <button type="button" className="qp-btn" onClick={() => { setFilter('all'); onClear() }}>{t.clearSearch}</button>
          </div>
        )}
        <ul ref={grid} className="qp-cards">
          {byVolume.map((p) => {
            // «de lado» (q-{id}-lado) cuando exista; mientras, la foto de producto
            const img = HAVE.lado ? `${p.img}-lado` : p.img
            return (
              <li key={p.id} data-id={p.id} hidden={!shown(p)} className="qp-card" style={{ '--c-bg': p.bg, '--c-fg': p.fg, '--l': p.l, '--hcm': LADO_CM[p.id] } as Vars}>
                <span className="qp-vol-n" aria-hidden><b>{p.l}</b> {t.unitL}</span>
                <Img name={img} alt={p.name[lang]} word={p.word} className={`qp-card-img${HAVE.lado ? ' side' : ''}`} />
                <div className="qp-card-info dg-lite dg-t-qepi">
                  <div><h3>{p.name[lang]}</h3><p>{p.l} {t.unitL} · ${p.price}</p></div>
                </div>
                <button
                  type="button"
                  className="qp-card-add"
                  aria-label={`${t.add} ${p.name[lang]}`}
                  onClick={(e) => add({ key: p.id, name: p.name[lang], price: p.price, img: p.img }, e.currentTarget.closest('li')?.querySelector('img') ?? null)}
                >
                  <span aria-hidden>+</span>
                </button>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}

/* ---------------- Arma tu Commuter ---------------- */
export function Customizer({ lang, add }: { lang: DemoLang; add: AddFn }) {
  const t = STR[lang]
  const [sw, setSw] = useState(0)
  const [size, setSize] = useState(1)
  const [extras, setExtras] = useState<string[]>([])
  const [sheet, setSheet] = useState(false)
  const [out, setOut] = useState<number | null>(null) // mochila que sale por arriba mientras entra la nueva
  const imgRef = useRef<HTMLDivElement>(null)
  const s = SWATCHES[sw]
  const total = SIZES[size].price + EXTRAS.filter((e) => extras.includes(e.id)).reduce((a, e) => a + e.price, 0)
  const toggle = (id: string) => setExtras((x) => (x.includes(id) ? x.filter((v) => v !== id) : [...x, id]))
  const pickColor = (i: number) => { if (i !== sw) { setOut(sw); setSw(i) } }
  useEffect(() => {
    if (out === null) return
    const id = setTimeout(() => setOut(null), 400)
    return () => clearTimeout(id)
  }, [out])
  useEffect(() => {
    if (!sheet) return
    const k = (e: KeyboardEvent) => e.key === 'Escape' && setSheet(false)
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [sheet])

  return (
    <section id="arma" className="qp-sec qp-pz qp-theme" data-tone={s.fg === '#17140F' ? 'light' : 'dark'} style={{ '--q-bg': s.bg, '--q-fg': s.fg, '--q-ac': '#F2B33D' } as Vars}>
      <div className="qp-wrap qp-pz-grid">
        <div className="qp-pz-left">
          <div ref={imgRef} className="qp-pz-img">
            {out !== null && <Img key={`o${out}`} name={SWATCHES[out].img} word="COMMUTER" className="qp-vs out" />}
            <Img key={`i${sw}`} name={s.img} alt={`Commuter 28 · ${s.name[lang]}`} word="COMMUTER" className={out !== null ? 'qp-vs in' : 'qp-vs'} />
          </div>
          <div className="qp-kit dg-lite dg-t-qepi">
            <p className="qp-kick inline">{t.kitH}</p>
            <ul aria-live="polite" aria-label={t.kitH}>
              {EXTRAS.filter((e) => extras.includes(e.id)).map((e) => <li key={e.id} className="qp-drop">{e.name[lang]}</li>)}
              {!extras.length && <li className="qp-kit-empty">{t.kitEmpty}</li>}
            </ul>
          </div>
        </div>
        <div className={`qp-pz-panel dg dg-t-qepi dg-r-tag ${sheet ? 'open' : ''}`} role={sheet ? 'dialog' : undefined} aria-label={t.pzH2}>
          <h2 className="qp-h2">{t.pzH2}</h2>
          <fieldset>
            <legend>{t.pzColor}</legend>
            <div className="qp-sw">
              {SWATCHES.map((c, i) => (
                <button key={c.id} type="button" aria-pressed={i === sw} aria-label={c.name[lang]} onClick={() => pickColor(i)} style={{ '--sw': c.hex } as Vars}>
                  <i /><span>{c.name[lang]}</span>
                </button>
              ))}
            </div>
          </fieldset>
          <fieldset>
            <legend>{t.pzSize}</legend>
            <div className="qp-seg">
              {SIZES.map((z, i) => <button key={z.l} type="button" aria-pressed={i === size} onClick={() => setSize(i)}>{z.l} L — ${z.price}</button>)}
            </div>
          </fieldset>
          <fieldset>
            <legend>{t.pzExtras}</legend>
            <div className="qp-extras">
              {EXTRAS.map((e) => (
                <label key={e.id}>
                  <input type="checkbox" checked={extras.includes(e.id)} onChange={() => toggle(e.id)} />
                  <span>{e.name[lang]}</span><b>+${e.price}</b>
                </label>
              ))}
            </div>
          </fieldset>
          <p className="qp-total" aria-live="polite">{fmt(t.total, { n: total })}</p>
          <button
            type="button"
            className="qp-btn"
            onClick={() => {
              add(
                { key: `c-${sw}-${size}-${extras.join('')}`, name: 'Commuter 28', sub: [s.name[lang], `${SIZES[size].l} L`, ...EXTRAS.filter((e) => extras.includes(e.id)).map((e) => e.name[lang])].join(' · '), price: total, img: s.img },
                imgRef.current?.querySelector('img') ?? null,
              )
              setSheet(false)
            }}
          >
            {fmt(t.pzAdd, { n: total })}
          </button>
          <button type="button" className="qp-sheet-close" onClick={() => setSheet(false)}>{t.pzClose}</button>
        </div>
        <button type="button" className="qp-pz-open" onClick={() => setSheet(true)}>{t.pzOpen} · ${total}</button>
        {sheet && <div className="qp-scrim" onClick={() => setSheet(false)} aria-hidden />}
      </div>
    </section>
  )
}

/* ---------------- Historia ---------------- */
export function Story({ lang, still }: { lang: DemoLang; still: boolean }) {
  const t = STR[lang]
  const sec = useRef<HTMLElement>(null)
  const words = t.story.split(' ')
  const wr = useRef<(HTMLSpanElement | null)[]>([])
  const last = useRef(-1)
  useTick(() => {
    if (still || !sec.current) return
    const r = sec.current.getBoundingClientRect()
    const vh = window.innerHeight
    if (r.bottom < 0 || r.top > vh) return
    const p = clamp01((vh * 0.85 - r.top) / (r.height * 0.7))
    if (Math.abs(p - last.current) < 1e-3) return
    last.current = p
    const n = words.length
    wr.current.forEach((el, i) => { if (el) el.style.opacity = (0.82 + 0.18 * clamp01(p * n * 1.15 - i)).toFixed(3) })
  })
  return (
    <section ref={sec} id="historia" className="qp-story">
      <Img name="q-panorama" className="qp-story-bg" />
      <div className="qp-story-scrim" aria-hidden />
      <div className="qp-wrap qp-story-in">
        <div className="qp-story-card dg dg-t-qepi dg-r-tag qp-dark" data-dg-live>
          <div className="qp-story-txt">
            <p className="qp-kick">{t.storyKicker}</p>
            <p className="qp-story-t">
              {words.map((w, i) => <span key={i} ref={(el) => { wr.current[i] = el }} style={still ? undefined : { opacity: 0.82 }}>{w} </span>)}
            </p>
            <ul className="qp-story-stats">
              {t.storyStats.map((x) => <li key={x.t}><b>{x.n}</b><span>{x.t}</span></li>)}
            </ul>
            <p className="qp-story-n">{t.storyName}</p>
          </div>
          <div className="qp-story-pic" aria-hidden><Img name="q-macro-cierre" /></div>
        </div>
      </div>
    </section>
  )
}

/* ---------------- Opiniones ---------------- */
export function Reviews({ lang }: { lang: DemoLang }) {
  const t = STR[lang]
  return (
    <section id="opiniones" className="qp-sec qp-rev">
      <div className="qp-wrap">
        <ul className="qp-rev-grid">
          {t.reviews.map((r) => {
            const [who, ...city] = r.a.split(', ')
            return <li key={r.a} className="dg dg-t-qepi dg-r-tag" data-dg-live><blockquote>&ldquo;{r.q}&rdquo;</blockquote><cite><b>{who}</b><span>{city.join(', ')}</span></cite></li>
          })}
        </ul>
        <p className="qp-rev-note">{t.reviewsNote}</p>
      </div>
    </section>
  )
}

/* ---------------- Pie: tarjeta de embarque ---------------- */
export function Footer({ lang }: { lang: DemoLang }) {
  const t = STR[lang]
  const [ok, setOk] = useState(false)
  return (
    <footer className="qp-foot">
      <div className="qp-wrap">
        <div className="qp-close">
          <p className="qp-close-t">{t.closeH}</p>
          <a href="#linea" className="qp-btn">{t.closeCta}</a>
        </div>
        <Pass kick={t.bpKick} stub="28 L" label={t.bpGate} className="qp-dark" live>
          <p className="qp-route">
            <span><small>{t.bpFrom}</small>{t.bpFromV}</span>
            <i aria-hidden>→</i>
            <span><small>{t.bpTo}</small>{t.bpToV}</span>
          </p>
          <form className="qp-news" onSubmit={(e) => { e.preventDefault(); setOk(true) }}>
            <p>{t.newsletter}</p>
            {ok ? (
              <p role="status" className="qp-ok">{t.subscribed}</p>
            ) : (
              <div>
                <label className="qp-sr" htmlFor="qp-nl">{t.fEmail}</label>
                <input id="qp-nl" type="email" required placeholder={t.emailPh} autoComplete="email" />
                <button type="submit" className="qp-btn">{t.subscribe}</button>
              </div>
            )}
          </form>
        </Pass>
        <Link href="/demos" className="qp-back">← {t.back2}</Link>
      </div>
    </footer>
  )
}
