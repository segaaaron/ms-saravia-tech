'use client'
// QEPI · tienda online de mochilas de viaje (demo). Raíz: precarga, cabecera, carrito persistente y
// el vuelo de la imagen al carrito. Las secciones viven en Hero / PackTest / Sections / Cart.
import { useCallback, useEffect, useRef, useState } from 'react'
import { Search, ShoppingBag } from 'lucide-react'
import { isStill } from '@/components/home/fx/caps'
import type { DemoLang } from '../types'
import Cart from './Cart'
import { IMG, PRODUCTS, STR, cintaPhone, cintaUrl, type AddFn, type Line } from './data'
import Hero from './Hero'
import { LoopProvider, useDgLive } from './loop'
import PackTest from './PackTest'
import { Catalog, Customizer, Footer, Materials, Reviews, Story } from './Sections'
import './qepi.css'

const KEY = 'qepi-cart'

function Preloader({ lang, still, onDone }: { lang: DemoLang; still: boolean; onDone: () => void }) {
  const t = STR[lang]
  const [pct, setPct] = useState(0)
  const [canSkip, setCanSkip] = useState(false)
  const [out, setOut] = useState(false)
  const fin = useRef(false)
  const finish = useCallback(() => { if (fin.current) return; fin.current = true; setPct(100); setOut(true); try { sessionStorage.setItem('qepi-pre', '1') } catch { /* sin storage */ } }, [])

  useEffect(() => {
    let seen = false
    try { seen = sessionStorage.getItem('qepi-pre') === '1' } catch { /* sin storage */ }
    if (seen) { onDone(); return }
    // progreso real: decodifica la bolsa 1 y la cinta; tope de 1,4 s
    const urls = [IMG(PRODUCTS[0].img), cintaUrl(0, cintaPhone())]
    let n = 0
    urls.forEach((u) => {
      const im = new Image()
      im.src = u
      const done = () => { n++; setPct(Math.round((n / urls.length) * 100)); if (n === urls.length) finish() }
      im.decode().then(done, done)
    })
    const a = setTimeout(finish, 1400)
    const b = setTimeout(() => setCanSkip(true), 1200)
    return () => { clearTimeout(a); clearTimeout(b) }
  }, [finish, onDone])

  useEffect(() => {
    if (!out) return
    const id = setTimeout(onDone, still ? 200 : 1100) // red de seguridad si no llega animationend
    return () => clearTimeout(id)
  }, [out, still, onDone])

  return (
    <div className={`qp-pre ${out ? 'out' : ''} ${still ? 'still' : ''}`} role="status" aria-live="polite" onAnimationEnd={(e) => { if (e.target === e.currentTarget) onDone() }}>
      <p className="qp-pre-logo">QEPI</p>
      <div className="qp-pre-bar" aria-hidden><i style={{ transform: `scaleX(${pct / 100})` }} /></div>
      <p className="qp-pre-t">{t.preloader} {pct} %</p>
      {canSkip && !out && <button type="button" className="qp-pre-skip" onClick={finish}>{t.skip}</button>}
    </div>
  )
}

function Live({ root }: { root: React.RefObject<HTMLElement | null> }) {
  useDgLive(root) // tarjetas de cristal con vida (hook dentro de LoopProvider)
  return null
}

export default function QepiClient({ lang }: { lang: DemoLang }) {
  const t = STR[lang]
  const [still, setStill] = useState(false)
  const [pre, setPre] = useState(true)
  const [lines, setLines] = useState<Line[]>([])
  const [open, setOpen] = useState(false)
  const [bump, setBump] = useState(0)
  const [toast, setToast] = useState('')
  const [online, setOnline] = useState(true)
  const [query, setQuery] = useState('')
  const cartBtn = useRef<HTMLButtonElement>(null)
  const rootRef = useRef<HTMLDivElement>(null)
  const headRef = useRef<HTMLElement>(null)
  const loaded = useRef(false)
  const stillRef = useRef(false)

  useEffect(() => {
    const s = isStill()
    stillRef.current = s
    setStill(s)
    try { const raw = localStorage.getItem(KEY); if (raw) setLines(JSON.parse(raw)) } catch { /* sin storage */ }
    loaded.current = true
    setOnline(navigator.onLine)
    const on = () => setOnline(true), off = () => setOnline(false)
    window.addEventListener('online', on); window.addEventListener('offline', off)
    return () => { window.removeEventListener('online', on); window.removeEventListener('offline', off) }
  }, [])

  // alto real de la cabecera fija: las escenas fijadas se anclan debajo de ella (--hh)
  useEffect(() => {
    const h = headRef.current, r = rootRef.current
    if (!h || !r) return
    const ro = new ResizeObserver(() => r.style.setProperty('--hh', h.offsetHeight + 'px'))
    ro.observe(h)
    return () => ro.disconnect()
  }, [])

  useEffect(() => {
    if (!loaded.current) return
    try { localStorage.setItem(KEY, JSON.stringify(lines)) } catch { setToast(t.errAdd) }
  }, [lines, t.errAdd])
  useEffect(() => {
    if (!toast) return
    const id = setTimeout(() => setToast(''), 3500)
    return () => clearTimeout(id)
  }, [toast])

  const fly = (from: HTMLElement | null, img: string) => {
    const to = cartBtn.current
    if (!from || !to || stillRef.current) return
    const a = from.getBoundingClientRect(), b = to.getBoundingClientRect()
    if (!a.width) return
    const el = document.createElement('img')
    el.src = IMG(img)
    el.setAttribute('aria-hidden', 'true')
    Object.assign(el.style, { position: 'fixed', left: '0', top: '0', width: Math.min(a.width, 160) + 'px', height: 'auto', zIndex: '120', pointerEvents: 'none', transformOrigin: '0 0' })
    document.body.appendChild(el)
    const sx = a.left + a.width / 2 - Math.min(a.width, 160) / 2, sy = a.top + a.height / 2 - 40
    const ex = b.left + b.width / 2, ey = b.top + b.height / 2
    el.animate(
      [
        { transform: `translate(${sx}px,${sy}px) scale(1)`, opacity: 1 },
        { transform: `translate(${(sx + ex) / 2}px,${Math.min(sy, ey) - 80}px) scale(.55)`, opacity: 1, offset: 0.55 },
        { transform: `translate(${ex}px,${ey}px) scale(.1)`, opacity: 0.4 },
      ],
      { duration: 520, easing: 'cubic-bezier(0.77,0,0.175,1)' },
    ).finished.then(() => el.remove(), () => el.remove())
  }

  const add: AddFn = useCallback((line, from) => {
    setLines((cur) => {
      const f = cur.find((l) => l.key === line.key)
      return f ? cur.map((l) => (l.key === line.key ? { ...l, qty: Math.min(99, l.qty + 1) } : l)) : [...cur, { ...line, qty: 1 }]
    })
    fly(from, line.img)
    setTimeout(() => setBump((n) => n + 1), stillRef.current ? 0 : 480)
  }, [])
  const qty = useCallback((key: string, d: number) => setLines((cur) => cur.flatMap((l) => (l.key !== key ? [l] : l.qty + d > 0 ? [{ ...l, qty: Math.min(99, l.qty + d) }] : []))), [])
  const count = lines.reduce((a, l) => a + l.qty, 0)

  return (
    <LoopProvider>
      <div ref={rootRef} className={`qp ${still ? 'still' : ''}`} lang={lang}>
        <Live root={rootRef} />
        {pre && <Preloader lang={lang} still={still} onDone={() => setPre(false)} />}
        {!online && <p className="qp-offline" role="status">{t.offline}</p>}
        {toast && <p className="qp-toast" role="alert">{toast}</p>}

        <div className="qp-topbar">{t.topbar}</div>
        <header ref={headRef} className="qp-head">
          <a href="#top" className="qp-logo" aria-label="QEPI">QEPI</a>
          <nav aria-label="QEPI">
            <a href="#linea">{t.nav.shop}</a>
            <a href="#prueba">{t.nav.test}</a>
            <a href="#materiales">{t.nav.materials}</a>
          </nav>
          <label className="qp-search">
            <Search size={18} strokeWidth={1.75} aria-hidden />
            <span className="qp-sr">{t.search}</span>
            <input type="search" value={query} placeholder={t.search} onChange={(e) => setQuery(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') location.hash = 'linea' }} />
          </label>
          <button ref={cartBtn} type="button" className="qp-cartbtn" aria-label={`${t.cart} (${count})`} onClick={() => setOpen(true)}>
            <ShoppingBag size={20} strokeWidth={1.75} aria-hidden />
            {count > 0 && <span key={bump} className={`qp-count ${bump ? 'bump' : ''}`} aria-hidden>{count}</span>}
          </button>
        </header>

        <main>
          <Hero lang={lang} still={still} ready={!pre} onAdd={(p, el) => add({ key: p.id, name: p.name[lang], price: p.price, img: p.img }, el)} />
          <PackTest lang={lang} still={still} onAdd={(el) => add({ key: PRODUCTS[0].id, name: PRODUCTS[0].name[lang], price: PRODUCTS[0].price, img: PRODUCTS[0].img }, el)} />
          <Materials lang={lang} still={still} />
          <Catalog lang={lang} still={still} add={add} query={query} onClear={() => setQuery('')} />
          <Customizer lang={lang} add={add} />
          <Story lang={lang} still={still} />
          <Reviews lang={lang} />
        </main>
        <Footer lang={lang} />
        <Cart lang={lang} open={open} lines={lines} onClose={() => setOpen(false)} onQty={qty} onClear={() => setLines([])} />
      </div>
    </LoopProvider>
  )
}
