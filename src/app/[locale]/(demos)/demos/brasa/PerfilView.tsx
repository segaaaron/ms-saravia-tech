'use client'

import { useState } from 'react'
import type { BrasaCtx } from './useBrasa'
import StatusPill from './StatusPill'
import { RutaPedido } from './TrazosBrasa'

// Perfil y pedidos (§2.1): el historial es una pila de recibos. Cada pedido pasado es un ticket `.dg-lite`; tocarlo lo despliega
// (clip-path 420 ms) y «Repetir pedido» devuelve sus líneas al carrito. Las reservas se listan como tickets cortos.
const T = {
  es: { eyebrow: 'Tu cuenta', title: 'Mis recibos y reservas', res: 'Reservas', orders: 'Pedidos', noOrders: 'Aún no has pedido. Tu primer ticket se imprimirá aquí.', noRes: 'Aún no tienes reservas. Reserva tu mesa y aparecerá aquí.', repeat: 'Repetir pedido', guest: 'Ingresa para ver tu historial.', toMenu: 'Ver la carta', toRes: 'Reservar mesa', total: 'Total', route: ['Comanda', 'Cocina'], end: { mesa: 'Mesa', llevar: 'Retiro', delivery: 'Entrega' }, party: (n: number) => n + (n === 1 ? ' persona' : ' personas') },
  en: { eyebrow: 'Your account', title: 'My receipts & reservations', res: 'Reservations', orders: 'Orders', noOrders: 'You have not ordered yet. Your first ticket will print here.', noRes: 'You have no reservations yet. Book your table and it will show up here.', repeat: 'Repeat order', guest: 'Sign in to see your history.', toMenu: 'See the menu', toRes: 'Reserve a table', total: 'Total', route: ['Order', 'Kitchen'], end: { mesa: 'Table', llevar: 'Pickup', delivery: 'Delivery' }, party: (n: number) => n + (n === 1 ? ' guest' : ' guests') },
}

export default function PerfilView({ ctx }: { ctx: BrasaCtx }) {
  const { dayLabel, modeLabel, orderStatus, c, goCarta, goReservar, isGuest, lang, money, myOrders, myRes, openLogin, repeatOrder, user } = ctx
  const t = T[lang]
  const [open, setOpen] = useState<string | null>(null)
  return (
    <div key="v-perfil" className="pf-view">
      <header className="pf-head">
        <div className="br-eyebrow">{t.eyebrow}</div>
        <h1 className="serif">{t.title}</h1>
        {user && <p>{user.name} · {user.email}</p>}
      </header>
      {isGuest ? (
        <div className="dg-lite pf-empty"><p>{t.guest}</p><button type="button" className="cm-add" onClick={openLogin}>{c.header.login}</button></div>
      ) : (
        <>
          <section aria-labelledby="brasa-pf-r">
            <h2 id="brasa-pf-r" className="mono pf-h">{t.res}</h2>
            {myRes.length === 0 ? (
              <div className="dg-lite pf-empty"><p>{t.noRes}</p><button type="button" className="cm-add" onClick={goReservar}>{t.toRes}</button></div>
            ) : (
              <ul className="pf-list">
                {myRes.map((r) => (
                  <li key={r.code} className="dg-lite dg-r-ticket pf-res">
                    <span className="mono pf-code">{r.code}</span>
                    <span>{dayLabel(r.iso, r.date)} · <span className="mono">{r.time}</span></span>
                    <span>{t.party(r.party)}{r.table ? ' · ' + r.table : ''}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>
          <section aria-labelledby="brasa-pf-o">
            <h2 id="brasa-pf-o" className="mono pf-h">{t.orders}</h2>
            {myOrders.length === 0 ? (
              <div className="dg-lite pf-empty"><p>{t.noOrders}</p><button type="button" className="cm-add" onClick={goCarta}>{t.toMenu}</button></div>
            ) : (
              <ul className="pf-list pf-stack">
                {myOrders.map((o) => {
                  const on = open === o.code
                  return (
                    <li key={o.code} className="dg-lite dg-r-ticket pf-ord">
                      <button type="button" className="pf-ord-h" aria-expanded={on} aria-controls={'brasa-pf-' + o.code} onClick={() => setOpen(on ? null : o.code)}>
                        <span className="mono pf-code">{o.code}</span>
                        <span className="pf-meta">{dayLabel(o.iso, o.when)} · {modeLabel(o)}<StatusPill st={orderStatus(o.code)} /></span>
                        <span className="mono pf-tot">{money(o.total)}</span>
                      </button>
                      {on && (
                        <div id={'brasa-pf-' + o.code} className="pf-body br-unroll">
                          {(() => {
                            const st = orderStatus(o.code)
                            if (!st || st.k === 'cancelado') return null
                            const step = st.k === 'nuevo' ? 0 : st.k === 'preparando' ? 1 : 2
                            const names = [...t.route, t.end[o.modeKey as 'mesa' | 'llevar' | 'delivery'] ?? t.end.delivery]
                            return (
                              <div className="pf-route" role="img" aria-label={names.join(' → ') + ': ' + st.label}>
                                <RutaPedido step={step} className="pf-route-art" />
                                <ol aria-hidden="true">{names.map((n, i) => <li key={i} className="mono" data-on={i <= step ? '1' : '0'}>{n}</li>)}</ol>
                              </div>
                            )
                          })()}
                          <ul>
                            {o.items.map((it, i) => <li key={i}><span className="mono">{it.qty}×</span><span>{it.name}</span><span className="mono">{money(it.price * it.qty)}</span></li>)}
                          </ul>
                          <button type="button" className="cm-add" onClick={() => repeatOrder(o)}>{t.repeat}</button>
                        </div>
                      )}
                    </li>
                  )
                })}
              </ul>
            )}
          </section>
        </>
      )}
    </div>
  )
}
