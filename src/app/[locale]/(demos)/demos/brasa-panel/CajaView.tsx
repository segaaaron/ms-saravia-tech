'use client'

import type { KeyboardEvent } from 'react'
import { BpEmo as Emo } from './BpEmo'
import Odo from './Odo'
import { BILLS, BPL, COINS } from './bpCopy'
import { wd } from './bpUtil'
import type { PanelCtx } from './useBrasaPanel'

type Copy = (typeof BPL)['es'] | (typeof BPL)['en']

/* Una fila del desglose: etiqueta · − · [ n ] · + · subtotal (zona táctil ≥ 44 px; ↑/↓ cambian el valor). */
function Denom({ d, n, coin, L, set }: { d: string; n: number; coin: boolean; L: Copy; set: (n: number) => void }) {
  const aria = coin ? L.coinsOf('$' + d) : L.billsOf('$' + d)
  const key = (e: KeyboardEvent<HTMLInputElement>) => { if (e.key === 'ArrowUp') { e.preventDefault(); set(n + 1) } else if (e.key === 'ArrowDown') { e.preventDefault(); set(n - 1) } }
  return (
    <li className="bp-dn">
      <b className="bp-mono bp-dn-l">${d}</b>
      <button type="button" className="bp-dn-b d-press" aria-label={`${L.sub} · $${d}`} onClick={() => set(n - 1)}>−</button>
      <input className="bp-chip bp-dn-i bp-mono" type="text" inputMode="numeric" pattern="[0-9]*" maxLength={4} value={String(n)} aria-label={aria} onChange={e => set(parseInt(e.target.value.replace(/\D/g, '') || '0', 10))} onKeyDown={key} />
      <button type="button" className="bp-dn-b d-press" aria-label={`${L.add} · $${d}`} onClick={() => set(n + 1)}>+</button>
      <span className="bp-mono bp-dn-s">${(parseFloat(d) * n).toFixed(2)}</span>
    </li>
  )
}

export default function CajaView({ ctx }: { ctx: PanelCtx }) {
  const { c, es, v } = ctx
  const L = BPL[es ? 'es' : 'en']
  const hasCount = Object.keys(v.counts).length > 0
  const sum = v.cajaNum.contado ?? 0
  const cents = String(Math.round((sum % 1) * 100)).padStart(2, '0')
  const diffN = Math.round(Math.abs(v.cajaNum.diff))
  return (
    <>
      <div className="bp-cards">
        {v.cajaSummary.map((k, i) => (<div key={i} className="dg-lite bp-stat"><div className="bp-stat-h"><span className="bp-eyebrow">{k.label}</span><Emo e={k.emoji} /></div><div className="serif bp-stat-n">{k.value}</div></div>))}
      </div>
      <div className="bp-cols">
        <div className="dg-lite bp-pane">
          <h3 className="serif">{c.caja.ventasMetodo}</h3>
          {v.cajaByMethod.map((m, i) => (
            <div key={i} className="bp-meth">
              <div className="bp-meth-h"><span><Emo e={m.emoji} /> {m.label}</span><span>{m.amount} <span className="bp-dim">· {m.n}</span></span></div>
              <div className="bp-fill" data-tone={m.tone}><i style={wd(m.pct)} /></div>
            </div>
          ))}
        </div>
        <div className="dg bp-pane bp-arqueo">
          <h3 className="serif">{c.caja.arqueoEfectivo}</h3>
          <div className="bp-line-i">
            <label htmlFor="bp-fondo">{c.caja.fondoInicial}</label>
            <input id="bp-fondo" value={v.fondoVal} onChange={v.setFondo} type="number" className="bp-chip bp-num-i" />
          </div>
          <div className="bp-caja-odo"><span className="bp-eyebrow">{c.caja.efvtEsperado}</span><b className="bp-odo-big"><span className="bp-mono">$</span><Odo value={v.cajaNum.esperado} /></b></div>
          {v.cajaRows.map((r, i) => (
            <div key={i} className="bp-row-kv"><span>{r.label}</span><b>{r.value}</b></div>
          ))}
          <p className="bp-dim bp-count-h">{L.countHint}</p>
          <div className="bp-denoms">
            <div><h4 className="bp-eyebrow">{L.bills}</h4><ul>{BILLS.map(d => <Denom key={d} d={d} n={v.counts[d] || 0} coin={false} L={L} set={n => v.setCount(d, n)} />)}</ul></div>
            <div><h4 className="bp-eyebrow">{L.coins}</h4><ul>{COINS.map(d => <Denom key={d} d={d} n={v.counts[d] || 0} coin L={L} set={n => v.setCount(d, n)} />)}</ul></div>
          </div>
          {hasCount && (
            <div className="bp-caja-odo bp-caja-tot"><span className="bp-eyebrow">{L.counted}</span><b className="bp-odo-big"><span className="bp-mono">$</span><Odo value={Math.floor(sum)} pad={1} /><span className="bp-mono bp-cents">.{cents}</span></b></div>
          )}
          <div className="bp-line-i">
            <label htmlFor="bp-contado">{c.caja.efectivoContado}</label>
            <input id="bp-contado" value={v.contadoVal} onChange={v.setContado} type="number" placeholder="0" readOnly={hasCount} aria-readonly={hasCount || undefined} className="bp-chip bp-num-i" />
          </div>
          {hasCount && <button type="button" className="bp-btn" data-v="link" onClick={v.clearCounts}>{L.clear}</button>}
          {v.overShort.show && (
            <div role="status" className="bp-diff" data-tone={v.overShort.tone}>
              <span className="bp-diff-l">{v.overShort.sign === 'ok' ? <Emo e="✓" /> : v.overShort.sign === 'short' ? <Emo e="⚠️" /> : '+'} {v.overShort.label}</span>
              <span className="serif bp-diff-v">{v.overShort.value}</span>
              {v.overShort.sign === 'short' && <span className="bp-diff-m">{L.short(diffN)}</span>}
              {v.overShort.sign === 'over' && <span className="bp-diff-m">{L.over(diffN)}</span>}
            </div>
          )}
          <div className="bp-corte">
            {v.corteConfirm && (
              <div className="bp-inline" data-tone="teja">
                <p>{c.caja.corteConfirm}</p>
                <div className="bp-inline-a">
                  <button type="button" className="bp-btn" data-v="teja" onClick={v.corteZ}>{c.caja.siCerrar}</button>
                  <button type="button" className="bp-btn" data-v="ghost" onClick={v.cancelCorte}>{c.caja.cancel}</button>
                </div>
              </div>
            )}
            {v.showCorteBtn && <button type="button" className="bp-btn bp-corte-b d-press" data-v="ember" onClick={v.askCorte}>{c.caja.cerrarCaja}</button>}
          </div>
        </div>
      </div>
      <div className="bp-cortes">
        <div className="bp-eyebrow">{c.caja.cortesHist}</div>
        {v.cortesEmpty && <div className="dg-lite bp-empty bp-empty-t2">{c.caja.sinCortes}</div>}
        <div className="dg-lite bp-rows">
          {v.cortesList.map((z, i) => (
            <div key={i} className="bp-row bp-row-z">
              <span className="bp-mono bp-zid">{z.id}</span>
              <div><div className="bp-row-t">{z.fecha} · {z.hora}</div><div className="bp-dim">{c.caja.cerradoPor} {z.cerradoPor} · {z.tickets} {c.caja.ticketsWord}</div></div>
              <b>{z.cobrado}</b>
              <span className="bp-mono bp-zdiff" data-tone={z.diffTone}>{z.diffFmt}</span>
            </div>
          ))}
        </div>
      </div>
    </>
  )
}
