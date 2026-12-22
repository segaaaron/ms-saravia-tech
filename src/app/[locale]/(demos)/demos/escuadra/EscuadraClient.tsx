'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import type { CSSProperties, FormEvent, KeyboardEvent } from 'react'
import { ChevronLeft, ChevronRight, Menu, Minus, Plus, Search, ShoppingCart, X } from 'lucide-react'
import { isStill } from '@/components/home/fx/caps'
import type { DemoLang } from '../types'
import { LoopProvider, useDgLive } from '../_fx/loop'
import { ASSETS, CONTACT, COPY, DEPTS, STORES, TOOLS, money } from './data'
import Cotizador from './Cotizador'
import Icon from './Icons'
import Kits from './Kits'
import PlanMap from './PlanMap'
import Taller from './Taller'
import type { Frame } from './Taller'
import './escuadra.css'

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v))

const MAX_QTY = 99
type Line = { id: string; name: string; price: number; qty: number; img: string }

// Un único bucle rAF bajo demanda: scroll, resize y puntero lo despiertan, cada escena escribe
// transform/opacity directamente y devuelve true mientras necesite otro fotograma.
function useLoop() {
  const fns = useRef(new Set<Frame>())
  const raf = useRef(0)
  const run = useRef<(t: number) => void>(() => {})
  run.current = (t) => {
    raf.current = 0
    let again = false
    fns.current.forEach((f) => { if (f(t)) again = true })
    if (again) raf.current = requestAnimationFrame((x) => run.current(x))
  }
  const kick = useCallback(() => { if (!raf.current) raf.current = requestAnimationFrame((x) => run.current(x)) }, [])
  useEffect(() => {
    window.addEventListener('scroll', kick, { passive: true })
    window.addEventListener('resize', kick)
    return () => { window.removeEventListener('scroll', kick); window.removeEventListener('resize', kick); cancelAnimationFrame(raf.current); raf.current = 0 }
  }, [kick])
  const add = useCallback((f: Frame) => { fns.current.add(f); kick(); return () => { fns.current.delete(f) } }, [kick])
  return { add, kick }
}

// Cifra que cuenta de 0 al valor cuando entra al viewport (una vez). Con movimiento reducido: ya final.
function Count({ text, lang }: { text: string; lang: DemoLang }) {
  const m = /^([\d.,]+)(.*)$/.exec(text)
  const ref = useRef<HTMLElement>(null)
  useEffect(() => {
    const el = ref.current
    if (!el || !m || isStill()) return
    const to = parseInt(m[1].replace(/\D/g, ''), 10)
    const fmt = new Intl.NumberFormat(lang)
    el.textContent = '0' + m[2]
    let raf = 0
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return
      io.disconnect()
      const t0 = performance.now()
      const step = (t: number) => {
        const u = Math.min(1, (t - t0) / 1100)
        el.textContent = fmt.format(Math.round(to * (1 - Math.pow(1 - u, 3)))) + m[2]
        if (u < 1) raf = requestAnimationFrame(step)
      }
      raf = requestAnimationFrame(step)
    }, { threshold: 0.6 })
    io.observe(el)
    return () => { io.disconnect(); cancelAnimationFrame(raf) }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text, lang])
  return <b ref={ref}>{text}</b>
}

function Logo() {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" fill="currentColor"><path d="M4 2h8v18h16v8H4z" /></svg>
  )
}

export default function EscuadraClient({ lang }: { lang: DemoLang }) {
  return <LoopProvider><Escuadra lang={lang} /></LoopProvider>
}

function Escuadra({ lang }: { lang: DemoLang }) {
  const T = COPY[lang]
  const { add: addFrame, kick } = useLoop()

  /* ───────── carrito, hojas y cabecera ───────── */
  const [lines, setLines] = useState<Line[]>([])
  const [pulse, setPulse] = useState(0)
  const [sheet, setSheet] = useState<number | null>(null)
  const [cartOpen, setCartOpen] = useState(false)
  const [done, setDone] = useState(false)
  const [menu, setMenu] = useState(false)
  const [query, setQuery] = useState('')
  const [miss, setMiss] = useState<string | null>(null)
  const [online, setOnline] = useState(true)
  const rootRef = useRef<HTMLDivElement>(null)
  useDgLive(rootRef)
  const [store, setStore] = useState(0)
  const chromeRef = useRef<HTMLDivElement>(null)
  const hhRef = useRef(104)
  const sheetRef = useRef<HTMLDialogElement>(null)
  const cartRef = useRef<HTMLDialogElement>(null)
  const count = lines.reduce((n, l) => n + l.qty, 0)
  const total = lines.reduce((n, l) => n + l.qty * l.price, 0)

  const addLine = (id: string, name: string, price: number, img: string) => {
    setLines((ls) => (ls.some((l) => l.id === id) ? ls.map((l) => (l.id === id ? { ...l, qty: Math.min(MAX_QTY, l.qty + 1) } : l)) : [...ls, { id, name, price, qty: 1, img }]))
    setPulse((n) => n + 1)
  }
  const buy = (id: string, name: string, price: number, img: string) => { addLine(id, name, price, img); setDone(false); setCartOpen(true) }
  const setQty = (id: string, d: number) => setLines((ls) => ls.flatMap((l) => (l.id !== id ? [l] : l.qty + d > 0 ? [{ ...l, qty: Math.min(MAX_QTY, l.qty + d) }] : [])))
  const removeLine = (id: string) => setLines((ls) => ls.filter((l) => l.id !== id))
  // La hoja conserva su contenido mientras se desliza hacia fuera (el cierre ya no es instantáneo).
  const [sheetShown, setSheetShown] = useState<number | null>(null)
  if (sheet !== null && sheet !== sheetShown) setSheetShown(sheet)
  const sh = sheetShown

  useEffect(() => {
    setOnline(navigator.onLine)
    const on = () => setOnline(true), off = () => setOnline(false)
    window.addEventListener('online', on); window.addEventListener('offline', off)
    return () => { window.removeEventListener('online', on); window.removeEventListener('offline', off) }
  }, [])

  // Altura de barra + cabecera fijas → --hh (héroe, escena fijada, tickets y anclas la usan).
  useEffect(() => {
    const el = chromeRef.current, root = rootRef.current
    if (!el || !root) return
    const ro = new ResizeObserver(() => {
      const h = el.getBoundingClientRect().height
      hhRef.current = h
      root.style.setProperty('--hh', `${h}px`)
      kick()
    })
    ro.observe(el)
    return () => ro.disconnect()
  }, [kick])

  useEffect(() => {
    const d = sheetRef.current
    if (!d) return
    if (sheet !== null && !d.open) d.showModal()
    if (sheet === null && d.open) d.close()
  }, [sheet])
  useEffect(() => {
    const d = cartRef.current
    if (!d) return
    if (cartOpen && !d.open) d.showModal()
    if (!cartOpen && d.open) d.close()
  }, [cartOpen])

  /* ───────── héroe: el tablero ───────── */
  const [idx, setIdx] = useState(0)
  const [lift, setLift] = useState<number | null>(0)
  const [fail, setFail] = useState<number[]>([])
  const idxRef = useRef(0)
  const trackRef = useRef<HTMLDivElement>(null)
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([])
  const settleT = useRef(0)

  const onScroll = () => {
    const t = trackRef.current
    const first = t?.firstElementChild as HTMLElement | null
    if (!t || !first) return
    const i = clamp(Math.round(t.scrollLeft / (first.clientWidth || 1)), 0, DEPTS.length - 1)
    if (i !== idxRef.current) {
      idxRef.current = i
      setIdx(i); setLift(null)
    }
    // Se «descuelga» solo al encajar: scrollend, o 140 ms sin scroll donde no exista.
    window.clearTimeout(settleT.current)
    settleT.current = window.setTimeout(() => setLift(idxRef.current), 140)
  }
  useEffect(() => {
    const t = trackRef.current
    if (!t) return
    const end = () => { window.clearTimeout(settleT.current); setLift(idxRef.current) }
    t.addEventListener('scrollend', end)
    return () => { t.removeEventListener('scrollend', end); window.clearTimeout(settleT.current) }
  }, [])

  // En móvil las pestañas se desplazan: la activa se mantiene centrada.
  const listRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const l = listRef.current, b = tabRefs.current[idx]
    if (l && b && l.scrollWidth > l.clientWidth) l.scrollTo({ left: b.offsetLeft - (l.clientWidth - b.offsetWidth) / 2, behavior: isStill() ? 'auto' : 'smooth' })
  }, [idx])

  const goTo = (i: number) => {
    const t = trackRef.current
    const first = t?.firstElementChild as HTMLElement | null
    if (!t || !first) return
    t.scrollTo({ left: clamp(i, 0, DEPTS.length - 1) * first.clientWidth, behavior: isStill() ? 'auto' : 'smooth' })
  }

  const onTabKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return
    e.preventDefault()
    const n = clamp(idx + (e.key === 'ArrowRight' ? 1 : -1), 0, DEPTS.length - 1)
    goTo(n)
    if ((e.target as HTMLElement).closest('.esc-track')) window.setTimeout(() => trackRef.current?.querySelector<HTMLElement>(`[data-slot="${n}"]`)?.focus({ preventScroll: true }), 0)
    else tabRefs.current[n]?.focus()
  }

  const search = (e: FormEvent) => {
    e.preventDefault()
    const q = query.trim().toLowerCase()
    if (!q) return
    const i = TOOLS.findIndex((t, k) => [t.sku, t.name.en, t.name.es, DEPTS[k].dept.en, DEPTS[k].dept.es].some((s) => s.toLowerCase().includes(q)))
    if (i >= 0) { setMiss(null); goTo(i); document.getElementById('tablero')?.scrollIntoView({ behavior: isStill() ? 'auto' : 'smooth' }) } else setMiss(query.trim())
  }

  const stockLine = (ti: number) => {
    const first = TOOLS[ti].stock.findIndex((n) => n > 0)
    return first >= 0 ? `${T.sheetPickup} ${STORES[first].name[lang]}` : T.sheetOut
  }
  const heroStyle = { '--e-bg': DEPTS[idx].bg, '--e-ink': DEPTS[idx].ink } as CSSProperties

  return (
    <div className="esc dg-t-escuadra" ref={rootRef}>
      <div className="esc-chrome" ref={chromeRef}>
      <div className="esc-top">{T.topbar}</div>
      <header className="esc-hd">
        <a href="#tablero" className="esc-logo" aria-label="ESCUADRA"><Logo />ESCUADRA</a>
        <nav className="esc-nav" aria-label="ESCUADRA">
          {T.nav.map(([h, l]) => <a key={h} href={h}>{l}</a>)}
        </nav>
        <form className="esc-search" role="search" onSubmit={search}>
          <Search aria-hidden="true" />
          <input type="search" value={query} onChange={(e) => { setQuery(e.target.value); setMiss(null) }} placeholder={T.search} aria-label={T.search} />
        </form>
        <button type="button" className="esc-ib" aria-label={`${T.cart} (${count})`} onClick={() => { setDone(false); setCartOpen(true) }}>
          <ShoppingCart aria-hidden="true" strokeWidth={2} strokeLinecap="square" />
          {count > 0 && <span key={pulse} className="esc-count pulse" aria-hidden="true">{count}</span>}
        </button>
        <button type="button" className="esc-ib esc-menu" aria-label={T.menu} aria-expanded={menu} onClick={() => setMenu((m) => !m)}>
          {menu ? <X aria-hidden="true" strokeLinecap="square" /> : <Menu aria-hidden="true" strokeLinecap="square" />}
        </button>
        <nav className="esc-drop" hidden={!menu} aria-label={T.menu}>
          {T.nav.map(([h, l]) => <a key={h} href={h} onClick={() => setMenu(false)}>{l}</a>)}
          <form className="esc-search" role="search" onSubmit={(e) => { search(e); setMenu(false) }}>
            <Search aria-hidden="true" />
            <input type="search" value={query} onChange={(e) => { setQuery(e.target.value); setMiss(null) }} placeholder={T.search} aria-label={T.search} />
          </form>
        </nav>
      </header>
      {(miss !== null || !online) && (
        <div className="esc-msg" role="status">
          {miss !== null && <span>{T.noRes} «{miss}». {T.noResHint} <button type="button" onClick={() => { setQuery(''); setMiss(null) }}>{T.clear}</button></span>}
          {!online && <span>{T.offline}</span>}
        </div>
      )}
      </div>

      <main>
        {/* ── Héroe: el tablero ── */}
        <section id="tablero" className="esc-hero" style={heroStyle} aria-label={T.tabs}>
          <div className="esc-stage">
            <span className="esc-hint" aria-hidden="true">{T.hint} →</span>

            <div ref={trackRef} className="esc-track" data-settled={lift !== null || undefined} role="group" aria-label={T.track} onScroll={onScroll} onKeyDown={onTabKey}>
              {TOOLS.map((t, i) => {
                const s = i === lift ? 'lift' : i === idx ? 'cur' : 'rest'
                const src = `${ASSETS}${t.file}.webp`
                return (
                  <div key={t.file} className="esc-slot" data-s={s}>
                    <button type="button" tabIndex={i === idx ? 0 : -1} data-slot={i} aria-label={`${t.name[lang]} ${money(t.price, lang)}`} onClick={() => (i === idx ? setSheet(i) : goTo(i))}>
                      <span className="esc-peg" aria-hidden="true" />
                      <span className={`esc-tool${fail.includes(i) ? ' fail' : ''}`}>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img className="sh" src={src} alt="" aria-hidden="true" draggable={false} />
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={src} alt="" draggable={false} decoding="async" fetchPriority={i === 0 ? 'high' : undefined} loading={i < 2 ? 'eager' : 'lazy'}
                          onError={() => setFail((f) => (f.includes(i) ? f : [...f, i]))} />
                        <span className="esc-fb" aria-hidden="true">{t.name[lang]}</span>
                        <span className="esc-cota" aria-hidden="true" style={{ '--r': t.nat[0] / t.nat[1], '--x0': `${(t.bb[0] / t.nat[0]) * 100}%`, '--x1': `${(t.bb[2] / t.nat[0]) * 100}%`, '--y0': `${(t.bb[1] / t.nat[1]) * 100}%`, '--y1': `${(t.bb[3] / t.nat[1]) * 100}%` } as CSSProperties}>
                          <i className="h" /><i className="v" />
                          <b className="h esc-mono">{t.mm[0]} mm</b><b className="v esc-mono">{t.mm[1]} mm</b>
                        </span>
                      </span>
                    </button>
                  </div>
                )
              })}
            </div>

            <div className="esc-tabs" onKeyDown={onTabKey}>
              <button type="button" className="esc-arrow" aria-label={T.prev} disabled={idx === 0} onClick={() => goTo(idx - 1)}><ChevronLeft aria-hidden="true" strokeLinecap="square" /></button>
              <div ref={listRef} role="tablist" aria-label={T.tabs} className="esc-tablist">
                {DEPTS.map((d, i) => (
                  <button key={d.key} ref={(el) => { tabRefs.current[i] = el }} type="button" role="tab" className="esc-tab" aria-selected={i === idx} tabIndex={i === idx ? 0 : -1} onClick={() => goTo(i)}>
                    {d.short[lang]}
                  </button>
                ))}
              </div>
              <button type="button" className="esc-arrow" aria-label={T.next} disabled={idx === DEPTS.length - 1} onClick={() => goTo(idx + 1)}><ChevronRight aria-hidden="true" strokeLinecap="square" /></button>
            </div>
          </div>

          <div className="esc-copy">
            {/* La celda mide lo que el titular más largo: las pestañas no saltan al cambiar de departamento. */}
            <div className="esc-tw">
              <div key={'t' + idx} className="esc-txt" aria-live="polite">
                <span className="esc-kicker">{DEPTS[idx].dept[lang]}</span>
                <h1 className="esc-cond">{DEPTS[idx].line[lang]}</h1>
              </div>
              {DEPTS.map((d) => (
                <div key={d.key} className="esc-size" aria-hidden="true">
                  <span className="esc-kicker">{d.dept[lang]}</span>
                  <p className="esc-cond esc-h1">{d.line[lang]}</p>
                </div>
              ))}
            </div>
            <div className="esc-tw esc-sign dg dg-r-screws" data-dg-live>
              <div key={'r' + idx} className="r esc-txt">
                <span className="esc-price">{T.from}<b>{money(DEPTS[idx].from, lang)}</b></span>
                <button type="button" className="esc-btn" onClick={() => setSheet(idx)}>{DEPTS[idx].cta[lang]}</button>
                <span className="pk"><Icon n="store" size={20} />{T.pickup}</span>
              </div>
              {DEPTS.map((d) => (
                <div key={d.key} className="r esc-size" aria-hidden="true">
                  <span className="esc-price">{T.from}<b>{money(d.from, lang)}</b></span>
                  <span className="esc-btn">{d.cta[lang]}</span>
                  <span className="pk"><Icon n="store" size={20} />{T.pickup}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── El taller: el taladro por dentro ── */}
        <Taller lang={lang} copy={T} add={addFrame} onAdd={() => { addLine('EP-D20-129-kit', lang === 'es' ? 'Taladro ESCUADRA Pro 20 V + 2 baterías' : 'ESCUADRA Pro 20 V drill + 2 batteries', 129, `${ASSETS}kit/e-taladro-ensamblado.webp`); setDone(false); setCartOpen(true) }} />

        {/* ── Kits ── */}
        <Kits lang={lang} copy={T} onAdd={buy} />

        {/* ── Cotizador ── */}
        <Cotizador lang={lang} copy={T} onAdd={buy} />

        {/* ── Recogida ── */}
        <section id="recoger" className="esc-pick" aria-labelledby="pick-h">
          <div className="esc-pick-hd">
            <div><span className="esc-kicker">{T.pickKicker}</span><h2 id="pick-h" className="esc-cond">{T.pickH2}</h2></div>
            <div className="ph" aria-hidden="true" />
          </div>
          <div className="esc-stats">
            {T.pickStats.map(([n, l]) => <div key={l}><Count text={n} lang={lang} />{l}</div>)}
          </div>
          <ol className="esc-steps">{T.pickSteps.map((s, i) => <li key={s}><Icon n={(['grid', 'shield', 'barcode'] as const)[i] ?? 'grid'} size={28} />{s}</li>)}</ol>
        </section>

        {/* ── Cuenta Pro ── */}
        <section id="pro" className="esc-pro" aria-labelledby="pro-h">
          <span className="esc-kicker">{T.proKicker}</span>
          <h2 id="pro-h" className="esc-cond">{T.proH2}</h2>
          <div className="grid">
            <div>
              <ul>{T.proPerks.map((p, i) => <li key={p}><Icon n={(['grid', 'shield', 'truck'] as const)[i] ?? 'grid'} size={22} />{p}</li>)}</ul>
              <button type="button" className="esc-btn safe">{T.proCta}</button>
              <table><tbody>{T.proTable.map(([a, b]) => <tr key={a}><td>{a}</td><td>{b}</td></tr>)}</tbody></table>
              <p className="note">{T.proNote}</p>
            </div>
            <div className="pic">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`${ASSETS}e-bateria-recorte.webp`} alt="" width={420} height={190} loading="lazy" decoding="async" draggable={false} />
            </div>
          </div>
        </section>

        {/* ── Sucursales ── */}
        <section id="sucursales" className="esc-stores" aria-labelledby="st-h">
          <span className="esc-kicker">{T.storesKicker}</span>
          <h2 id="st-h" className="esc-cond">{T.storesH2}</h2>
          <div className="esc-stores-in">
            <div className="esc-store-grid" role="group" aria-label={T.mapPick}>
              {STORES.map((st, i) => (
                <button key={st.name.en} type="button" className="esc-store" aria-pressed={i === store} onClick={() => setStore(i)}>
                  <span className="esc-cond nm">{st.name[lang]}</span>
                  <span className="st">{st.street}</span>
                  <span className="hrs esc-mono"><span>{T.hours[0]}</span><span>{T.hours[1]}</span></span>
                </button>
              ))}
            </div>
            <div className="esc-mapbox">
              <PlanMap lang={lang} copy={T} sel={store} onSel={setStore} />
              <div key={store} className="esc-store-card dg dg-r-screws esc-dark" role="status">
                <span className="esc-kicker">{T.mapRow}</span>
                <b className="esc-cond">{STORES[store].name[lang]}</b>
                <span>{STORES[store].street}</span>
                <span className="esc-mono">{T.hours[0]} · {T.hours[1]}</span>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="esc-foot">
        <div className="esc-tape" aria-hidden="true">
          <ol className="esc-mono">{Array.from({ length: 40 }, (_, n) => <li key={n}>{n}</li>)}</ol>
        </div>
        <div className="esc-foot-in">
          <div className="lead">
            <p className="esc-cond">{T.boardH}</p>
            <span>{T.boardNote}</span>
            <a href="#tablero" className="esc-btn sig">{T.closeCta}</a>
          </div>
          <div className="col">
            <h3 className="esc-kicker">{T.footContact}</h3>
            <a href={`tel:${CONTACT.tel.replace(/[^\d+]/g, '')}`} className="esc-mono">{CONTACT.tel}</a>
            <a href={`mailto:${CONTACT.mail}`} className="esc-mono">{CONTACT.mail}</a>
            <h3 className="esc-kicker">{T.footHours}</h3>
            <span className="esc-mono">{T.hours[0]}</span>
            <span className="esc-mono">{T.hours[1]}</span>
          </div>
          <div className="col">
            <h3 className="esc-kicker">{T.footStores}</h3>
            <ul className="esc-mono">{STORES.map((st) => <li key={st.name.en}><b>{st.name[lang]}</b> {st.street}</li>)}</ul>
          </div>
        </div>
        <div className="row">
          <nav aria-label={T.footNav}>{T.nav.map(([h, l]) => <a key={h} href={h}>{l}</a>)}</nav>
          <div className="mid"><Logo /><span>{T.foot}</span></div>
          <span>{T.footNote}</span>
        </div>
      </footer>

      {/* ── Ficha de producto ── */}
      <dialog ref={sheetRef} className="esc-dlg" aria-labelledby="sheet-h" onClose={() => setSheet(null)} onClick={(e) => { if (e.target === e.currentTarget) setSheet(null) }}>
        {sh !== null && (
          <div className="in">
            <button type="button" className="esc-ib x" aria-label={T.close} onClick={() => setSheet(null)}><X aria-hidden="true" strokeLinecap="square" /></button>
            <figure className="esc-dlg-img" style={{ '--dbg': DEPTS[sh].bg } as CSSProperties}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`${ASSETS}${TOOLS[sh].file}.webp`} alt="" draggable={false} decoding="async" />
            </figure>
            <span className="esc-kicker">{DEPTS[sh].dept[lang]} · {T.sku} {TOOLS[sh].sku}</span>
            <h2 id="sheet-h" className="esc-cond">{TOOLS[sh].name[lang]}</h2>
            <div className="esc-cond" style={{ font: 'var(--t-h2)' }}>{money(TOOLS[sh].price, lang)}</div>
            <h3 className="esc-kicker">{T.sheetStock}</h3>
            <ul className="stock">
              {TOOLS[sh].stock.map((q, n) => <li key={n}><span>{STORES[n].name[lang]}</span><span className={q ? '' : 'out'}>{q ? q : T.sheetOut}</span></li>)}
            </ul>
            <button type="button" className="esc-btn sig esc-stick" onClick={() => { const t = TOOLS[sh]; addLine(t.sku, t.name[lang], t.price, `${ASSETS}kit/${t.file}.webp`); setSheet(null) }}>{T.add}</button>
            <span className="esc-demo"><Icon n="store" size={14} className="esc-ico-i" /> {stockLine(sh)}</span>
          </div>
        )}
      </dialog>

      {/* ── Carrito ── */}
      <dialog ref={cartRef} className="esc-dlg" aria-labelledby="cart-h" onClose={() => setCartOpen(false)} onClick={(e) => { if (e.target === e.currentTarget) setCartOpen(false) }}>
        <div className="in">
          <button type="button" className="esc-ib x" aria-label={T.close} onClick={() => setCartOpen(false)}><X aria-hidden="true" strokeLinecap="square" /></button>
          {done ? (
            <>
              <h2 id="cart-h" className="esc-cond">{T.okTitle}</h2>
              <article className="esc-paper ok">
                <div className="code">{T.okCodeLabel} {T.okCode}</div>
                <span className="esc-mono">{T.okBody}</span>
              </article>
              <button type="button" className="esc-btn solid" onClick={() => { setCartOpen(false); window.setTimeout(() => { setLines([]); setDone(false) }, 300) }}>{T.okBack}</button>
            </>
          ) : (
            <>
              <h2 id="cart-h" className="esc-cond">{T.cartTitle}</h2>
              {lines.length === 0 ? (
                <div className="esc-empty">
                  <div className="pad" aria-hidden="true">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={`${ASSETS}e-martillo.webp`} alt="" draggable={false} decoding="async" />
                  </div>
                  <h3 className="esc-cond">{T.cartEmpty}</h3>
                  <button type="button" className="esc-btn solid" onClick={() => { setCartOpen(false); document.getElementById('tablero')?.scrollIntoView() }}>{T.cartEmptyCta}</button>
                </div>
              ) : (
                <>
                  <div>{lines.map((l) => (
                    <div key={l.id} className="esc-line">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img className="th" src={l.img} alt="" width={48} height={48} draggable={false} />
                      <div>
                        <span>{l.name}</span>
                        <div className="esc-qty">
                          <button type="button" aria-label={`${T.less} ${l.name}`} onClick={() => setQty(l.id, -1)}><Minus aria-hidden="true" strokeLinecap="square" /></button>
                          <output aria-live="polite">{l.qty}</output>
                          <button type="button" aria-label={`${T.more} ${l.name}`} aria-disabled={l.qty >= MAX_QTY || undefined} onClick={() => setQty(l.id, 1)}><Plus aria-hidden="true" strokeLinecap="square" /></button>
                          <button type="button" className="rm" aria-label={`${T.remove} ${l.name}`} onClick={() => removeLine(l.id)}>{T.remove}</button>
                          {l.qty >= MAX_QTY && <span className="esc-demo" role="status">{T.qtyMax}</span>}
                        </div>
                      </div>
                      <span className="px">{money(l.qty * l.price, lang)}</span>
                    </div>
                  ))}</div>
                  <div className="esc-tot"><span>{T.cartTotal}</span><span>{money(total, lang)}</span></div>
                  <p className="esc-demo">{T.cartPickup} · {T.cartDemo}</p>
                  <button type="button" className="esc-btn sig esc-stick" onClick={() => setDone(true)}>{T.cartCheckout}</button>
                </>
              )}
            </>
          )}
        </div>
      </dialog>
    </div>
  )
}
