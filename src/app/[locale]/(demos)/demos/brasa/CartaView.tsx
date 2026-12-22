'use client'

import { useRef, useState } from 'react'
import { isStill } from '@/components/home/fx/caps'
import { Icon, menuCatDefs, set2x } from './brasaShared'
import Odo from './Odometer'
import ParrillaCarta from './ParrillaCarta'
import SemanaBoard from './SemanaBoard'
import type { BrasaCtx } from './useBrasa'

// Carta como escena-interfaz a 3 columnas (§2.1): riel de categorías (izq.), plato grande sobre la mesa (centro) y la comanda
// glass que se va llenando (der.). < 1100 px: categorías en chips, plato a ancho completo y la comanda pasa a una hoja inferior.
const T = {
  es: { cats: 'Categorías', week: 'Menú de la semana', strip: 'Platos de la categoría', ticket: 'Comanda', empty: 'Tu comanda está vacía. Empieza por la parrilla.', grillAlt: 'Parrilla de leña con brasas', grill: 'Ir a la parrilla', send: 'Enviar a la parrilla', total: 'Total', lines: (n: number) => n + (n === 1 ? ' plato' : ' platos'), open: 'Ver comanda', dec: 'Quitar uno de', inc: 'Añadir uno de' },
  en: { cats: 'Categories', week: 'Weekly menu', strip: 'Dishes in this category', ticket: 'Order ticket', empty: 'Your ticket is empty. Start with the grill.', grillAlt: 'Wood-fired grill with live coals', grill: 'Go to the grill', send: 'Send to the grill', total: 'Total', lines: (n: number) => n + (n === 1 ? ' dish' : ' dishes'), open: 'View ticket', dec: 'Remove one', inc: 'Add one' },
}

export default function CartaView({ ctx }: { ctx: BrasaCtx }) {
  const { c, cart, cartCount, cartItems, isAuthed, isGuest, lang, menuCat, menuCatLabel, menuCats, menuItems, money, openCart, openLogin, pricesNote } = ctx
  const t = T[lang]
  const [week, setWeek] = useState(false)
  const [sel, setSel] = useState(0)
  const [bump, setBump] = useState(0)
  const [flip, setFlip] = useState(0)
  const plateRef = useRef<HTMLImageElement>(null)
  const comRef = useRef<HTMLDivElement>(null)
  const m = menuItems[Math.min(sel, menuItems.length - 1)]
  const total = money(cart.reduce((s, i) => s + i.price * i.qty, 0))

  // FLIP del plato hacia la comanda (520 ms, con el rebote del riel). Solo con la comanda a la vista y movimiento permitido.
  const fly = (src: string) => {
    const a = plateRef.current?.getBoundingClientRect(), b = comRef.current?.getBoundingClientRect()
    if (!a || !b || !src || isStill() || innerWidth < 1100) return
    const el = document.createElement('img')
    el.src = src; el.alt = ''; el.setAttribute('aria-hidden', 'true')
    el.style.cssText = `position:fixed;z-index:90;pointer-events:none;border-radius:12px;object-fit:cover;left:${a.left}px;top:${a.top}px;width:${a.width}px;height:${a.height}px;will-change:transform,opacity`
    document.body.appendChild(el)
    const dx = b.left + b.width / 2 - (a.left + a.width / 2), dy = b.top + 90 - (a.top + a.height / 2)
    el.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${dx}px,${dy}px) scale(.12)`, opacity: .2 }], { duration: 520, easing: 'cubic-bezier(.2,.9,.25,1.15)' }).onfinish = () => el.remove()
  }
  const add = () => { if (!m) return; fly(m.photo); m.onAddQuiet(); setBump((n) => n + 1) }
  const pickCat = (i: number) => { setWeek(false); setSel(0); menuCats[i].onClick() }

  return (
    <div key="v-carta" className="cm-view">
      <header className="cm-head">
        <div className="br-eyebrow">{c.carta.eyebrow}</div>
        <h1 className="serif">{c.carta.title}</h1>
      </header>

      <div className="cm-scene">
        <nav className="cm-rail" aria-label={t.cats}>
          {menuCats.map((cat, i) => (
            <button key={i} type="button" className="dg-lite cm-cat" onClick={() => pickCat(i)} aria-pressed={!week && menuCat === menuCatDefs[i][0]}>{cat.label}</button>
          ))}
          <button type="button" className="dg-lite cm-cat cm-cat-week" onClick={() => setWeek(true)} aria-pressed={week}>{t.week}</button>
          <ParrillaCarta assets={ctx.assets} zone={Math.max(0, menuCats.findIndex((_, i) => menuCat === menuCatDefs[i][0])) % 3} bump={bump} flip={flip} label={t.grillAlt} />
        </nav>

        {week ? <SemanaBoard ctx={ctx} /> : (
          <>
            <section className="b-dark cm-stage" aria-label={menuCatLabel}>
              {m && (
                <article key={menuCat + m.num} className="cm-plate">
                  <div className="cm-photo">
                    {m.photo
                      // eslint-disable-next-line @next/next/no-img-element
                      ? <img ref={plateRef} src={m.photo} srcSet={set2x(m.photo, 960)} sizes="(max-width:1100px) 92vw, 560px" alt={m.name} decoding="async" width={960} height={720} />
                      : <div className="cm-nophoto serif" aria-hidden="true">{m.name}</div>}
                  </div>
                  <div className="cm-info">
                    <div className="cm-tags">{m.tags.map((tg, ti) => <span key={ti} style={{ color: tg.color, background: tg.bg }}>{tg.label}</span>)}</div>
                    <div className="cm-title"><h2 className="serif">{m.name}</h2><span className="mono cm-price">{m.price}</span></div>
                    <p>{m.desc}</p>
                    {isAuthed && <button type="button" className="cm-add" onClick={add} aria-label={c.a11y.add(m.name)}><Icon name="plus" size={16} />{c.carta.addToOrder}</button>}
                    {isGuest && <button type="button" className="cm-add cm-add-ghost" onClick={openLogin}>{c.carta.loginToOrder}</button>}
                  </div>
                </article>
              )}
              <div className="cm-strip" role="group" aria-label={t.strip}>
                {menuItems.map((it, i) => (
                  <button key={menuCat + it.num} type="button" className="dg-lite cm-chip" style={{ animationDelay: i * 45 + 'ms' }} aria-pressed={i === sel} onClick={() => { setSel(i); setFlip((n) => n + 1) }}>
                    <span className="cm-chip-ph">{it.photo
                      // eslint-disable-next-line @next/next/no-img-element
                      ? <img src={it.photo} alt="" loading="lazy" decoding="async" width={160} height={120} /> : <span className="serif" aria-hidden="true">{it.name.charAt(0)}</span>}</span>
                    <span className="cm-chip-t"><span className="serif">{it.name}</span><span className="mono">{it.price}</span></span>
                  </button>
                ))}
              </div>
              <div className="cm-note">{pricesNote}</div>
            </section>

            <aside ref={comRef} className="dg dg-r-ticket cm-ticket" aria-label={t.ticket}>
              <div className="mono cm-tk-h"><span>{t.ticket}</span><span>{t.lines(cartCount)}</span></div>
              {cartItems.length === 0 ? (
                <div className="cm-tk-empty">
                  <p>{t.empty}</p>
                  <button type="button" className="cm-add cm-add-ghost" onClick={() => pickCat(1)}>{t.grill}</button>
                </div>
              ) : (
                <ul className="cm-tk-list">
                  {cartItems.map((l) => (
                    <li key={l.id} className="br-print">
                      <span className="cm-tk-name">{l.name}</span>
                      <span className="cm-tk-qty">
                        <button type="button" onClick={l.dec} aria-label={t.dec + ' ' + l.name}>−</button>
                        <span className="mono"><Odo value={l.qty} /></span>
                        <button type="button" onClick={l.inc} aria-label={t.inc + ' ' + l.name}>+</button>
                      </span>
                      <span className="mono cm-tk-line">{l.lineFmt}</span>
                    </li>
                  ))}
                </ul>
              )}
              <div className="br-rc-rule" aria-hidden="true" />
              <div className="cm-tk-total"><span className="mono">{t.total}</span><span className="mono">{total}</span></div>
              <button type="button" className="cm-add" onClick={isGuest ? openLogin : openCart} disabled={isAuthed && cartCount === 0}>{isGuest ? c.carta.loginToOrder : t.send}</button>
            </aside>
          </>
        )}
      </div>

      {/* < 1100 px: la comanda pasa a hoja inferior con el total fijo */}
      {cartCount > 0 && !week && (
        <button type="button" className="dg b-dark cm-sheet" onClick={openCart}>
          <span className="mono">{t.lines(cartCount)}</span><span className="mono cm-sheet-t">{total}</span><span>{t.open}</span>
        </button>
      )}
    </div>
  )
}
