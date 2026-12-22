'use client'

import { BpEmo as Emo } from './BpEmo'
import { BPL } from './bpCopy'
import { ix } from './bpUtil'
import type { PanelCtx } from './useBrasaPanel'

export default function MeseroView({ ctx }: { ctx: PanelCtx }) {
  const { c, es, v } = ctx
  const L = BPL[es ? 'es' : 'en']
  return (
    <>
      {v.hasUnavailAlerts && (
        <div className="dg-lite bp-strip">
          <span className="bp-eyebrow bp-strip-t">{c.mesero.noOfrecer}</span>
          {v.unavailAlerts.map((u, i) => (<span key={i} className="bp-st" data-tone={u.tone}><span className="bp-st-s">{u.station}</span> {u.name} · {u.label}</span>))}
        </div>
      )}
      {v.meseroEmpty && <div className="dg-lite bp-empty bp-empty-big"><span className="bp-empty-i"><Emo e="🍽️" /></span><b>{c.mesero.sinServicios}</b><span>{c.mesero.sinServicios2}</span></div>}
      <div className="bp-tgrid">
        {v.meseroTables.map((t, ti) => (
          <article key={t.key} className="dg bp-card bp-tcard bp-in" data-tone={t.cardTone} style={ix(ti)}>
            <header className="bp-tc-h">
              <div>
                <div className="bp-tc-t"><Emo e={t.headerIcon} /><h2 className="serif">{t.title}</h2></div>
                <div className="bp-dim">{t.sub}</div>
              </div>
              <span className="bp-timer bp-mono" data-tone={t.tone} title={t.flag ? L.lateT(t.flag) : undefined}><Emo e="⏱" />{t.timerLabel}{t.flag && <b className="bp-flag" aria-label={L.lateT(t.flag)}> · {L.late(t.flag)}</b>}</span>
            </header>
            {t.guestsSub && <div className="bp-dim bp-tc-g">{t.guestsSub}</div>}
            {t.dlv && <p className="bp-dlv bp-dlv-w"><Emo e="🛵" /><span>{t.dlv}</span></p>}
            <div className="bp-chips-s">
              {t.statusChips.map((s, i) => (<span key={i} className="bp-st" data-tone={s.tone}>{s.label}</span>))}
            </div>
            <div className="bp-guests">
              {t.guestLines.map((g, gi) => (
                <div key={gi} className="bp-guest">
                  <div className="bp-eyebrow bp-guest-n">{g.guest}</div>
                  <ul className="bp-gitems">
                    {g.items.map((it, ii) => (
                      <li key={ii} className={it.served ? 'is-served' : undefined}>
                        <span className="bp-gi-l">
                          <span className="bp-ls" title={it.bar ? c.station.barra : c.station.cocina}><Emo e={it.bar ? '🍸' : '👨‍🍳'} /><span className="bp-sr">{it.bar ? c.station.barra : c.station.cocina}</span></span>
                          <span className="bp-mono bp-q">{it.qty}×</span>
                          <span className="bp-n">{it.name}</span>
                          {it.showSeat && <span className="bp-st bp-st-s" data-tone="muted" title={(es ? 'Asiento ' : 'Seat ') + it.seat}><Emo e="🪑" />{it.seat}</span>}
                          {it.tap
                            ? <button type="button" className="bp-st bp-st-b" data-tone={it.tone} onClick={it.tap} title={it.tapTitle}>{it.badgeLabel}</button>
                            : <span className="bp-st" data-tone={it.tone}>{it.badgeLabel}</span>}
                        </span>
                        <span className="bp-mono bp-gi-p">{it.priceFmt}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
            {t.showDecision && (
              <div className="bp-inline" data-tone="brass">
                <p>{c.mesero.decisionIntro} <strong>{c.mesero.preguntaComensal}</strong></p>
                <div className="bp-inline-a">
                  <button type="button" className="bp-btn" data-v="ok" onClick={t.setAsReady}>{c.mesero.servirListo}</button>
                  <button type="button" className="bp-btn" data-v="brass" onClick={t.setTogether}>{c.mesero.esperarTodo}</button>
                </div>
              </div>
            )}
            {t.showHold && (
              <div className="dg-lite bp-hold"><Emo e="⏳" /><span>{c.mesero.holdMsg}</span><button type="button" className="bp-btn" data-v="link" onClick={t.setAsReady}>{c.mesero.servirYa}</button></div>
            )}
            <footer className="bp-tc-f">
              <div><div className="bp-eyebrow">{t.billLabel}</div><div className="serif bp-tc-total">{t.totalFmt}</div>{t.showSplit && <div className="bp-dim">{c.mesero.dividido} {t.splitFmt}</div>}</div>
              <div className="bp-tc-b">
                {t.canDeliver && <button type="button" className="bp-btn d-press" data-v="ok" onClick={t.deliver}>{t.deliverLabel}</button>}
                {t.showChargeBtn && <button type="button" className="bp-btn d-press" data-v="ember" onClick={t.openCharge}>{t.chargeLabel}</button>}
              </div>
            </footer>
            {t.isTender && (
              <div className="bp-tender">
                <div className="bp-eyebrow">{c.mesero.cobrar} {t.totalFmt} · {c.mesero.comoPaga}</div>
                <div className="bp-pay">
                  <button type="button" className="bp-btn bp-pay-b d-press" data-v="ghost" onClick={t.payEfectivo}><Emo e="💵" /><span>{c.pay.Efectivo}</span></button>
                  <button type="button" className="bp-btn bp-pay-b d-press" data-v="ghost" onClick={t.payTarjeta}><Emo e="💳" /><span>{c.pay.Tarjeta}</span></button>
                  <button type="button" className="bp-btn bp-pay-b d-press" data-v="ghost" onClick={t.payQR}><Emo e="📱" /><span>{c.pay.QR}</span></button>
                </div>
                <button type="button" className="bp-btn bp-tender-c" data-v="link" onClick={t.cancelTender}>{c.mesero.cancel}</button>
              </div>
            )}
          </article>
        ))}
      </div>
    </>
  )
}
