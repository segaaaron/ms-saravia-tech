'use client'

import { useState } from 'react'
import { EmptyTicket } from './BpArt'
import { BpEmo as Emo } from './BpEmo'
import { BPL } from './bpCopy'
import { ix, one } from './bpUtil'
import type { PanelCtx } from './useBrasaPanel'

type Rcp = { id: string; time: string; code: string; head: string; sub: string; n: string; tail: string; lines: { text: string; guest?: string; price?: string; bar?: boolean }[]; chips: string[]; recall?: () => void; cook?: string }

/* Historiales (cocina, barra, mesero) como pila de recibos: plegados se solapan 10 px; cada uno se alarga sin cerrar a los demás. */
export default function ReceiptStack({ ctx, kind }: { ctx: PanelCtx; kind: 'cocina' | 'barra' | 'mesero' }) {
  const { c, es, v } = ctx
  const L = BPL[es ? 'es' : 'en']
  const [open, setOpen] = useState<Record<string, boolean>>({})
  const stats = kind === 'mesero' ? v.meseroHistStats : kind === 'barra' ? v.barraHistStats : v.cocinaHistStats
  const empty = kind === 'mesero' ? v.meseroHistEmpty : kind === 'barra' ? v.barraHistEmpty : v.cocinaHistEmpty
  const emptyT = kind === 'mesero' ? [c.histm.empty, ''] : kind === 'barra' ? [c.histb.empty1, c.histb.empty2] : [c.histc.empty1, c.histc.empty2]
  const rows: Rcp[] = kind === 'mesero'
    ? v.meseroHist.map(h => ({ id: h.code, time: h.time, code: h.code, head: h.title, sub: h.sub, n: String(Number(h.dishCount) + Number(h.drinkCount)) + ' ' + (es ? 'líneas' : 'lines'), tail: h.total, chips: [L.paidWith + ' ' + h.methodLabel],
      lines: [...h.dishes.map(d => ({ text: d.line, guest: d.guest, price: d.priceFmt })), ...h.drinks.map(d => ({ text: d.line, guest: d.guest, price: d.priceFmt, bar: true }))] }))
    : (kind === 'barra' ? v.barraHist : v.cocinaHist).map(h => ({ id: h.code + h.time, time: h.time, code: h.code, head: h.mode || h.customer, sub: h.itemsLine, n: h.count + ' ' + one(Number(h.count), kind === 'barra' ? c.histb.bebidas : c.histc.platos), tail: h.prep, chips: [(kind === 'barra' ? '' : c.histc.espero + ' ' + h.wait), (kind === 'barra' ? L.prepW : c.histc.coccion) + ' ' + h.prep].filter(Boolean), recall: h.recall, cook: h.cook,
      lines: h.lines.map(l => ({ text: `${l.qty}× ${l.name}`, bar: kind === 'barra' })) }))
  const recallL = kind === 'barra' ? L.returnLine.barra : L.returnLine.cocina
  const recallT = kind === 'barra' ? (es ? 'Devolver esta ronda a la barra' : 'Send this round back to the bar') : (es ? 'Devolver esta comanda a la línea de cocina' : 'Send this ticket back to the kitchen line')
  return (
    <>
      <dl className="bp-ticker bp-ticker-h dg-lite">
        {stats.map((k, i) => (<div key={i}><dt>{k.label}</dt><dd className="bp-mono">{k.value}</dd></div>))}
      </dl>
      {empty && <div className="dg-lite bp-empty bp-empty-big"><EmptyTicket /><b>{emptyT[0]}</b>{emptyT[1] && <span>{emptyT[1]}</span>}</div>}
      <ol className="bp-stack" aria-label={L.receipts}>
        {rows.map((r, i) => (
          <li key={r.id} className="bp-rcp dg-lite" data-open={open[r.id] ? '' : undefined} style={ix(i)}>
            <button type="button" className="bp-rcp-b" aria-expanded={!!open[r.id]} aria-controls={`bp-rc-${r.id}`} onClick={() => setOpen(o => ({ ...o, [r.id]: !o[r.id] }))} title={L.openR}>
              <span className="bp-mono bp-rcp-ok"><Emo e="✓" />{r.time}</span>
              <span className="bp-mono bp-rcp-c">{r.code}</span>
              <span className="bp-kchip">{r.head}</span>
              <span className="bp-rcp-s">{r.sub}</span>
              <span className="bp-rcp-n">{r.n}</span>
              <span className={`bp-mono bp-rcp-t${kind === 'mesero' ? ' bp-rcp-tot' : ''}`}>{r.tail}</span>
            </button>
            <div id={`bp-rc-${r.id}`} className="bp-rcp-x" role="region" aria-label={r.code}>
              <div className="bp-rcp-xi">
                <ul className="bp-rcp-l">
                  {r.lines.map((l, k) => (
                    <li key={k}><span className="bp-ls"><Emo e={l.bar ? '🍸' : '🍳'} /></span><span className="bp-n">{l.text}</span>{l.guest && <small className="bp-dim">{l.guest}</small>}{l.price && <b className="bp-mono">{l.price}</b>}</li>
                  ))}
                </ul>
                <div className="bp-rcp-f">
                  {r.cook && <span className="bp-dim">{kind === 'barra' ? L.bartender : L.cook}: {r.cook}</span>}
                  <span className="bp-chips-s">{r.chips.map(ch => <span key={ch} className="bp-st" data-tone="muted">{ch}</span>)}</span>
                  {r.recall && <button type="button" className="bp-btn" data-v="brass-o" onClick={r.recall} title={recallT}>{kind === 'barra' ? c.histb.recuperar : c.histc.recuperar} · {recallL}</button>}
                </div>
              </div>
            </div>
          </li>
        ))}
      </ol>
    </>
  )
}
