'use client'

import { Icon, hover } from './brasaShared'
import type { BrasaCtx } from './useBrasa'

// Cuenta (§2.1): «el recibo que crece». La cuenta abierta de la mesa es un ticket glass con borde dentado; las rondas enviadas a
// cocina entran como líneas nuevas que se imprimen (steps). Dividir: 1/2/3/4 con el importe por persona; propina en chips.
const T = {
  es: { head: 'BRASA · CUENTA ABIERTA', split: 'Dividir entre', each: 'Por persona', who1: 'Persona', none: 'No hay pedidos pendientes de cobro. Lo que ya se cobró aparece en «Mis pedidos».', tab: 'Cuenta', items: (n: number) => n + (n === 1 ? ' artículo' : ' artículos'), who: (n: number) => n + (n === 1 ? ' persona' : ' personas') },
  en: { tab: 'Bill', items: (n: number) => n + (n === 1 ? ' item' : ' items'), head: 'BRASA · OPEN BILL', split: 'Split between', each: 'Per person', who1: 'Guest', none: 'No pending orders to pay. Anything already paid shows in “My orders”.', who: (n: number) => n + (n === 1 ? ' guest' : ' guests') },
}

export default function CuentaView({ ctx }: { ctx: BrasaCtx }) {
  const { billEmpty, billCount, billItems, billWhere, c, lang, payQR, perPersonUsd, setSplitN, splitBill, splitN, subUsd, tip, tipOptions, tipUsd, totalUsd, usd } = ctx
  const t = T[lang]
  return (
    <div key="v-cuenta" className="ct-view">
      <div className="ct-head"><div className="br-eyebrow">{c.acc.eyebrow}</div><h1 className="serif">{billWhere ? t.tab + ' · ' + billWhere : c.acc.title}</h1><p>{c.acc.desc}</p></div>
      <div style={{ filter: 'drop-shadow(0 22px 26px rgba(0,0,0,.45))' }}>
        <div className="dg dg-r-ticket ct-rc">
          <div className="mono ct-rc-h"><span>{t.head}</span><span>{t.items(billCount)}</span></div>
          <div className="ct-lines">
            {billItems.map((b, i) => (
              <div key={i} className={'ct-line' + (b.fresh ? ' br-print' : '')}>
                <span className="mono ct-q">{b.qty}</span>
                <div className="ct-n"><div>{b.name}</div><div className="ct-note">{b.note}</div></div>
                <span className="mono ct-p">{b.lineFmt}</span>
              </div>
            ))}
          </div>
          <div className="br-rc-rule" aria-hidden="true" />
          <div className="ct-sum mono"><span>{c.acc.subtotal}</span><span>{usd(subUsd)}</span></div>
          <div className="ct-sum mono"><span>{c.acc.tipPre}{tip}{c.acc.tipSuf}</span><span>{usd(tipUsd)}</span></div>
          <div role="group" aria-label={c.acc.tipPre + tip + c.acc.tipSuf} className="ct-chips">
            {tipOptions.map((o, i) => <button key={i} type="button" onClick={o.onClick} aria-pressed={o.on}>{o.label}</button>)}
          </div>
          <div className="ct-total"><span>{c.acc.total}</span><span className="mono" aria-live="polite">{usd(totalUsd)}</span></div>
          <div className="ct-split">
            <span id="brasa-split-l">{t.split}</span>
            <div role="group" aria-labelledby="brasa-split-l" className="ct-chips">
              {[1, 2, 3, 4].map((n) => <button key={n} type="button" aria-pressed={splitN === n} aria-label={t.who(n)} onClick={() => { setSplitN(n); if (n > 1) splitBill() }}>{n}</button>)}
            </div>
            {splitN > 1 && <div className="ct-each mono" aria-live="polite"><span>{t.each}</span><span>{usd(perPersonUsd)}</span></div>}
          </div>
        </div>
      </div>
      {splitN > 1 && (
        <div key={splitN} className="ct-fan" aria-label={t.each}>
          {Array.from({ length: splitN }, (_, k) => (
            <div key={k} className="dg dg-r-ticket ct-fan-t" style={{ ['--k' as string]: k, ['--n' as string]: splitN }}>
              <span className="mono">{t.who1} {k + 1}</span><span className="mono ct-fan-p">{usd(perPersonUsd)}</span>
            </div>
          ))}
        </div>
      )}
      {billEmpty && <p className="ct-call" role="status">{t.none}</p>}
      <button type="button" onClick={payQR} disabled={billEmpty} style={billEmpty ? { opacity: .45 } : undefined} {...(billEmpty ? {} : hover({ background: 'var(--ember)' }, { background: '#a53d1e' }))} className="ct-pay"><Icon name="qr" size={17} /> {c.acc.payQR}</button>
      <p className="ct-call">{c.acc.callWaiter}</p>
    </div>
  )
}
