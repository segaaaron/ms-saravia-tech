'use client'

import { useEffect, useRef, useState } from 'react'
import { BpEmo as Emo } from './BpEmo'
import { BPL } from './bpCopy'
import { ix } from './bpUtil'
import ChannelFilter from './ChannelFilter'
import type { PanelCtx } from './useBrasaPanel'

type Table = PanelCtx['v']['meseroTables'][number]

/* Una sola anatomía para mesa, para llevar y delivery: quién y cuánto espera, avance con la acción de servir, platos en columnas fijas, y cuenta con la acción de cobrar. */
type Say = (text: string, key: string, sel?: string) => void
function TableCard({ t, i, ctx, say }: { t: Table; i: number; ctx: PanelCtx; say: Say }) {
  const { c, es } = ctx
  const L = BPL[es ? 'es' : 'en'], M = c.mesero
  const now = () => { t.setAsReady(); say(M.said.now(t.title), t.key) }
  const pay = (go: () => void, m: string) => { go(); say(M.said.paid(t.title, t.totalFmt, m.toLowerCase().replace('qr', 'QR')), '') }
  return (
    <article className={'bp-card bp-tcard bp-in' + (t.guestLines.length > 2 ? ' is-big' : '')} data-k={t.key} style={ix(i)}>
      <header className="bp-tc-h" data-tone={t.tone}>
        <h3 className="serif" tabIndex={-1}>{t.title}</h3>
        <span className={'bp-tc-time' + (/\d/.test(t.timerLabel) ? ' bp-mono' : '')}>{t.timerLabel}</span>
        <p>{t.sub}</p>
        {t.flag && <span className="bp-tc-late" title={L.lateT(t.flag)}>{L.late(t.flag)} min</span>}
      </header>
      <div className="bp-tc-pr">
        <div aria-hidden>{t.progress.map(x => <i key={x.st} data-st={x.st} style={{ flexGrow: x.n }} />)}</div>
        <p>{t.progress.map(x => <span key={x.st} data-st={x.st}>{x.label}</span>)}</p>
      </div>
      {t.showDecision && (
        <>
          <p className="bp-tc-q">{M.decisionIntro} <strong>{M.preguntaComensal}</strong></p>
          <div className="bp-tc-a">
            <button type="button" className="bp-btn d-press" data-v="ok" onClick={now}>{M.servirListo}</button>
            <button type="button" className="bp-btn d-press" data-v="ghost" onClick={() => { t.setTogether(); say(M.said.hold(t.title), t.key) }}>{M.esperarTodo}</button>
          </div>
        </>
      )}
      {t.showHold && <div className="bp-hold"><Emo e="⏳" /><span>{M.holdMsg}</span><button type="button" className="bp-btn" data-v="link" onClick={now}>{M.servirYa}</button></div>}
      {t.canDeliver && <div className="bp-tc-a"><button type="button" className="bp-btn d-press" data-v="ok" onClick={() => { t.deliver(); say(M.said.servedAll(t.title), t.key) }}>{t.deliverLabel}</button></div>}
      <div className="bp-guests">
        {t.guestLines.map(g => (
          <section key={g.guest} className="bp-guest">
            {t.guestLines.length > 1 && <h4>{g.guest}<span>{M.seat(g.seat)}</span></h4>}
            <ul className="bp-gitems">
              {g.items.map((it, ii) => (
                <li key={ii} data-st={it.st}>
                  <span className="bp-ls" title={it.bar ? c.station.barra : c.station.cocina}><Emo e={it.bar ? '🍸' : '👨‍🍳'} /><span className="bp-sr">{it.bar ? c.station.barra : c.station.cocina}</span></span>
                  <span className="bp-mono bp-q">{it.qty}×</span>
                  <span className="bp-n">{it.name}{it.note && <small>{it.note}</small>}</span>
                  {it.tap
                    ? <button type="button" className="bp-gi-b" onClick={() => { it.tap?.(); say(M.said.served(it.name, t.title), t.key) }} aria-label={M.serveAria(it.name)}>{M.serve}</button>
                    : <span className="bp-gi-st" data-st={it.st}>{it.stLabel}</span>}
                  <span className="bp-mono bp-gi-p">{it.priceFmt}</span>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
      <footer className="bp-tc-f">
        <span>{t.billLabel}{t.splitFmt && <small>{t.splitFmt}</small>}</span>
        <b className="serif bp-tc-total">{t.totalFmt}</b>
      </footer>
      {t.showChargeBtn && <div className="bp-tc-a"><button type="button" className="bp-btn d-press" data-v={t.canDeliver ? 'ghost' : 'ember'} data-charge onClick={() => { t.openCharge(); say('', t.key, '.bp-pay-b') }}>{t.chargeLabel}</button></div>}
      {t.isTender && (
        <div className="bp-tender">
          <p>{M.cobrar} {t.totalFmt}, {M.comoPaga}</p>
          <div className="bp-pay">
            <button type="button" className="bp-btn bp-pay-b d-press" data-v="ghost" onClick={() => pay(t.payEfectivo, c.pay.Efectivo)}><Emo e="💵" /><span>{c.pay.Efectivo}</span></button>
            <button type="button" className="bp-btn bp-pay-b d-press" data-v="ghost" onClick={() => pay(t.payTarjeta, c.pay.Tarjeta)}><Emo e="💳" /><span>{c.pay.Tarjeta}</span></button>
            <button type="button" className="bp-btn bp-pay-b d-press" data-v="ghost" onClick={() => pay(t.payQR, c.pay.QR)}><Emo e="📱" /><span>{c.pay.QR}</span></button>
          </div>
          <button type="button" className="bp-btn bp-tender-c" data-v="link" onClick={() => { t.cancelTender(); say('', t.key, '[data-charge]') }}>{M.cancel}</button>
        </div>
      )}
    </article>
  )
}

export default function MeseroView({ ctx }: { ctx: PanelCtx }) {
  const { c, v } = ctx
  const M = c.mesero
  // Cada acción confirma en una línea y devuelve el foco: a su tarjeta (que puede haber cambiado de zona) o, si se cobró, al título de la zona.
  const root = useRef<HTMLDivElement>(null)
  const [msg, setMsg] = useState({ text: '', key: '', sel: 'h3', n: 0 })
  const say: Say = (text, key, sel = 'h3') => setMsg(m => ({ text, key, sel, n: m.n + 1 }))
  useEffect(() => {
    if (!msg.n) return
    const el = root.current
    ;(el?.querySelector<HTMLElement>(`[data-k="${msg.key}"] ${msg.sel}`) ?? el?.querySelector<HTMLElement>('h2'))?.focus({ preventScroll: true })
    const id = setTimeout(() => setMsg(m => (m.n === msg.n ? { ...m, text: '', n: 0 } : m)), 5000)
    return () => clearTimeout(id)
  }, [msg])
  const now = v.meseroTables.filter(t => t.attend), prep = v.meseroTables.filter(t => !t.attend)
  const zone = (cls: string, title: string, sub: string, list: Table[]) => (
    <section className={cls} aria-label={title}>
      <div className="bp-mz-h"><h2 className="serif" tabIndex={-1}>{title}</h2><span className="bp-mono">{list.length}</span><p>{sub}</p></div>
      {list.length ? <div className="bp-tgrid">{list.map((t, i) => <TableCard key={t.key} t={t} i={i} ctx={ctx} say={say} />)}</div> : <p className="bp-mz-none">{M.attendNone}</p>}
    </section>
  )
  return (
    <div ref={root}>
      <div role="status" className="bp-said">{msg.text && <p key={msg.n}><Emo e="✓" />{msg.text}</p>}</div>
      <div className="bp-mz-bar">
        <ChannelFilter ctx={ctx} />
        {v.hasUnavailAlerts && (
          <dl className="bp-strip">
            <dt>{M.noOfrecer}</dt>
            {v.unavailAlerts.map(u => <dd key={u.name} data-tone={u.tone}>{u.name} <b>{u.label.toLowerCase()}</b></dd>)}
          </dl>
        )}
      </div>
      {v.meseroEmpty
        ? <div className="dg-lite bp-empty bp-empty-big"><span className="bp-empty-i"><Emo e="🍽️" /></span><b>{M.sinServicios}</b><span>{M.sinServicios2}</span></div>
        : <div className={'bp-mz' + (prep.length ? ' is-split' : '')}>
            {zone('bp-mz-now', M.attend, M.attendSub, now)}
            {prep.length > 0 && zone('bp-mz-prep', M.prep, M.prepSub, prep)}
          </div>}
    </div>
  )
}
