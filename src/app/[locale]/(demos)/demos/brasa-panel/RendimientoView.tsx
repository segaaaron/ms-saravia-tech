'use client'

import { BpEmo as Emo } from './BpEmo'
import DishPh from './DishPh'
import { tn } from './panelShared'
import { wd } from './bpUtil'
import type { PanelCtx } from './useBrasaPanel'

export default function RendimientoView({ ctx }: { ctx: PanelCtx }) {
  const { c, es, v } = ctx
  return (
    <>
      {v.rendEmpty && <div className="dg-lite bp-empty bp-empty-big"><span className="bp-empty-i"><Emo e="📈" /></span><b>{c.rend.empty1}</b><span>{c.rend.empty2}</span></div>}
      <section className="dg-lite bp-pane bp-pane-m">
        <h3 className="serif">{es ? 'Platos más vendidos' : 'Best-selling dishes'}</h3>
        {v.noTop && <p className="bp-empty-t">{c.resumen.noTop}</p>}
        <ol className="bp-top">
          {v.topDishes.map((t, i) => (
            <li key={i}>
              <DishPh name={t.name} />
              <div><div className="bp-top-r"><b>{tn(t.name)}</b><span className="bp-mono">{t.qty}</span></div><div className="bp-fill" data-tone="ember"><i style={wd(t.pct)} /></div></div>
            </li>
          ))}
        </ol>
      </section>
      <div className="bp-cards bp-cards-3">
        {v.rendStations.map((s, i) => (
          <div key={i} className="dg-lite bp-stat bp-stat-t" data-tone={s.tone}>
            <div className="bp-stat-st"><Emo e={s.emoji} /> {s.label}</div>
            <div className="bp-stat-trio">
              <div><div className="serif bp-stat-n bp-tone">{s.doneLabel}</div><div className="bp-dim">{c.rend.despachados}</div></div>
              <div><div className="serif bp-stat-n">{s.ticketsLabel}</div><div className="bp-dim">{c.rend.comandas}</div></div>
              <div><div className="serif bp-stat-n">{s.avgLabel}</div><div className="bp-dim">{c.rend.prepProm}</div></div>
            </div>
          </div>
        ))}
      </div>
      <div className="dg-lite bp-pane bp-pane-m">
        <h3 className="serif">{c.rend.meseros}</h3>
        <p className="bp-dim bp-sub">{c.rend.meserosSub}</p>
        {v.waiterEmpty && <div className="bp-dim">{c.rend.sinMesas}</div>}
        {v.waiterTables.map((w, i) => (
          <div key={i} className="bp-row bp-row-p">
            <span className="bp-av bp-av-s" aria-hidden>{w.initial}</span>
            <div><div className="bp-row-t">{w.name} · <span className="bp-ok-t">{w.tablesCount}</span></div><div className="bp-dim bp-ell">{w.tablesLabel} · {w.guestsLabel}</div></div>
            <b className="bp-ok-t bp-r">{w.sales}</b>
          </div>
        ))}
      </div>
      <div className="dg-lite bp-pane">
        <h3 className="serif">{c.rend.actividad}</h3>
        {v.rendStaff.map((p, i) => (
          <div key={i} className="bp-row bp-row-p">
            <span className="bp-av bp-av-s" aria-hidden>{p.initial}</span>
            <div><div className="bp-row-t">{p.name}</div><div className="bp-dim">{p.roleLabel}</div></div>
            <span className="bp-dim">{p.actions}</span>
            <b className="bp-ok-t bp-r">{p.sales}</b>
          </div>
        ))}
      </div>
    </>
  )
}
