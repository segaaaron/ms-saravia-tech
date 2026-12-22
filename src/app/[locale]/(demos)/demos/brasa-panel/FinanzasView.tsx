'use client'

import { BpEmo as Emo } from './BpEmo'
import Waterfall from './Waterfall'
import { wd } from './bpUtil'
import type { PanelCtx } from './useBrasaPanel'

export default function FinanzasView({ ctx }: { ctx: PanelCtx }) {
  const { c, v } = ctx
  return (
    <>
      <div className="bp-cards bp-cards-3">
        {v.finKpis.map((k, i) => (
          <div key={i} className="dg-lite bp-stat bp-stat-t" data-tone={k.tone}>
            <div className="bp-stat-h"><span className="bp-eyebrow">{k.label}</span><Emo e={k.emoji} /></div>
            <div className="serif bp-stat-n bp-tone">{k.value}</div>
            <div className="bp-dim">{k.sub}</div>
          </div>
        ))}
      </div>
      <Waterfall ctx={ctx} />
      <div className="bp-cols bp-cols-fin">
        <div className="dg-lite bp-pane">
          <h3 className="serif">{c.fin.registrarGasto}</h3>
          <p className="bp-dim bp-sub">{c.fin.registrarSub}</p>
          <input value={v.expConcepto} onChange={v.setExpConcepto} placeholder={c.fin.conceptoPh} aria-label={c.fin.conceptoPh} className="bp-chip bp-full" />
          <div className="bp-chips-s bp-cats-e" role="group">
            {v.expCats.map((k, i) => (<button key={i} type="button" className="bp-pill bp-pill-f d-press" data-tone={k.tone} aria-pressed={k.on} onClick={k.onClick}>{k.label}</button>))}
          </div>
          <div className="bp-add">
            <div className="bp-chip bp-amount"><span className="bp-dim">$</span><input value={v.expMonto} onChange={v.setExpMonto} type="number" placeholder="0" aria-label="USD" /></div>
            <button type="button" className="bp-btn d-press" data-v="ember" onClick={v.addExpense} disabled={v.addDisabled}>{c.fin.agregarGasto}</button>
          </div>
          <div className="bp-gastos">
            <div className="bp-eyebrow">{c.fin.gastosHoy}</div>
            {v.gastosEmpty && <div className="bp-chip bp-empty bp-empty-t2">{c.fin.sinGastos}</div>}
            <div className="bp-glist">
              {v.gastosList.map((g) => (
                <div key={g.id} className="bp-chip bp-gasto">
                  <i className="bp-dot" data-tone={g.tone} aria-hidden />
                  <div><div className="bp-row-t">{g.concepto}</div><div className="bp-dim">{g.cat} · {g.hora} · {g.by}</div></div>
                  <b className="bp-neg">− {g.monto}</b>
                  <button type="button" className="bp-x-s" onClick={g.remove} title={c.fin.eliminar} aria-label={c.fin.eliminar}>✕</button>
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className="bp-stack-c">
          <div className="dg-lite bp-pane">
            <h3 className="serif">{c.fin.gastosCategoria}</h3>
            {v.gastosByCatEmpty && <div className="bp-dim">{c.fin.sinDesglosar}</div>}
            {v.gastosByCat.map((m, i) => (
              <div key={i} className="bp-meth">
                <div className="bp-meth-h"><span>{m.label}</span><span>{m.amount} <span className="bp-dim">· {m.pct}</span></span></div>
                <div className="bp-fill" data-tone={m.tone}><i style={wd(m.pct)} /></div>
              </div>
            ))}
          </div>
          <div className="dg-lite bp-pane">
            <h3 className="serif">{c.fin.inversion}</h3>
            <p className="bp-dim bp-sub">{c.fin.inversionSub}</p>
            <div className="bp-line-i"><label htmlFor="bp-inv">{c.fin.inversionInicial}</label><input id="bp-inv" value={v.inversionVal} onChange={v.setInversion} type="number" className="bp-chip bp-num-i" /></div>
            {v.hasInversion && (
              <>
                <div className="bp-row-kv"><span>{c.fin.recuperado}</span><b className="bp-brass-t">{v.recupPct}</b></div>
                <div className="bp-fill bp-fill-l" data-tone="brass"><i style={wd(v.recupPct)} /></div>
              </>
            )}
          </div>
        </div>
      </div>
    </>
  )
}
