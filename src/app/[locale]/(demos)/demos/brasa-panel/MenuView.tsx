'use client'

import { StrikeInk } from './BpArt'
import { useState } from 'react'
import { tn } from './panelShared'
import DishPh from './DishPh'
import type { PanelCtx } from './useBrasaPanel'

export default function MenuView({ ctx }: { ctx: PanelCtx }) {
  const { c, es, v } = ctx
  const [q, setQ] = useState('')
  const [cat, setCat] = useState('')
  const [just, setJust] = useState('') // el tachado se dibuja solo al agotar un plato, nunca al volver a la vista
  const markOut = (name: string, fn: () => void) => { setJust(name); fn() }
  const cats = Array.from(new Set(v.menuList.map(m => m.cat)))
  const list = v.menuList.filter(m => (!cat || m.cat === cat) && (!q.trim() || tn(m.name).toLowerCase().includes(q.trim().toLowerCase())))
  const hint = cats[0]
  return (
    <>
      <div className="bp-menu-bar">
        <input className="bp-chip bp-search" type="search" value={q} onChange={e => setQ(e.target.value)} placeholder={es ? 'Buscar un plato…' : 'Search a dish…'} aria-label={es ? 'Buscar' : 'Search'} />
        <div className="bp-cats" role="group" aria-label={c.menu.categoria}>
          {[''].concat(cats).map(k => <button key={k || 'all'} type="button" className="bp-cat d-press" aria-pressed={cat === k} onClick={() => setCat(k)}>{k || (es ? 'Todo' : 'All')}</button>)}
        </div>
      </div>
      <ul className="bp-dishes">
        {list.map((m) => {
          return (
            <li key={m.name} className={`bp-dish dg-lite${m.isOut ? ' is-out' : ''}`}>
              <DishPh name={m.name} />
              <div className="bp-dish-t">
                <b className={`bp-strike${just === m.name ? ' is-just' : ''}`}>{tn(m.name)}{m.isOut && <StrikeInk />}</b>
                <small>{tn(m.cat)} · <span className="bp-mono bp-price">{m.price}</span></small>
              </div>
              <div className="bp-dish-a">
                <em className="bp-st" data-tone={m.tone}>{m.stLabel}</em>
                {v.menuEditable && m.isAvail && <><button type="button" className="bp-pill" data-tone="brass" onClick={m.limit}>{c.menu.limitar}</button><button type="button" className="bp-pill" data-tone="ember" onClick={() => markOut(m.name, m.markOut)}>{c.menu.marcarAgotado}</button></>}
                {v.menuEditable && m.isLow && (
                  <>
                    <span className="bp-step"><button type="button" onClick={m.dec} aria-label="−1">−</button><b className="bp-mono">{m.qty}</b><button type="button" onClick={m.inc} aria-label="+1">+</button></span>
                    <button type="button" className="bp-pill" data-tone="ember" onClick={() => markOut(m.name, m.markOut)}>{c.menu.agotar}</button>
                    <button type="button" className="bp-pill" data-tone="ok" onClick={m.restock}>{c.menu.disponible}</button>
                  </>
                )}
                {v.menuEditable && m.isOut && <button type="button" className="bp-pill" data-tone="ok" onClick={m.restock}>{c.menu.reponer}</button>}
              </div>
            </li>
          )
        })}
      </ul>
      {list.length === 0 && (
        <div className="bp-empty-big dg-lite bp-empty" role="status">
          <b className="serif">{es ? 'Ningún plato coincide.' : 'No dish matches.'}</b>
          <span>{es ? 'Prueba con' : 'Try'} <button type="button" className="bp-link" onClick={() => { setQ(''); setCat(hint || '') }}>«{hint}»</button> {es ? 'o limpia la búsqueda.' : 'or clear the search.'}</span>
        </div>
      )}
    </>
  )
}
