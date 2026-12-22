'use client'

import { tn } from './panelShared'
import IngresosCurve from './IngresosCurve'
import SalaView from './SalaView'
import { BPL } from './bpCopy'
import { ix, wd } from './bpUtil'
import type { PanelCtx } from './useBrasaPanel'

export default function ResumenView({ ctx }: { ctx: PanelCtx }) {
  const { c, es, loading, v } = ctx
  const L = BPL[es ? 'es' : 'en']
  const main = [v.kpis[0], v.kpis[1], v.kpis[2]]
  return (
    <>
      <div className="bp-kpis">
        {main.map((k, i) => (
          <div key={i} className={`bp-kpi ${i === 0 ? 'dg bp-lamp' : 'dg-lite'} bp-in`} style={ix(i)}>
            <div className="bp-eyebrow">{k.label}</div>
            {loading ? <div className="bp-sk bp-sk-n" aria-hidden /> : <div className="bp-num bp-big">{k.value}</div>}
            <div className="bp-kpi-sub">{loading ? <span className="bp-sk bp-sk-l" aria-hidden /> : k.sub}</div>
          </div>
        ))}
      </div>
      <dl className="bp-ticker bp-ticker-g dg-lite bp-in" style={ix(3)}>
        {v.kpis.slice(3).map((k, i) => (
          <div key={i}><dt>{k.label}</dt><dd className="bp-mono">{loading ? '—' : k.value}</dd></div>
        ))}
      </dl>
      <SalaView ctx={ctx} />
      <div className="bp-grid-2">
        <section className="dg-lite bp-pane bp-in" style={ix(5)}>
          <div className="bp-pane-h"><h3 className="serif">{L.revenueHour}</h3><span className="bp-mono bp-dim">USD</span></div>
          <IngresosCurve data={v.hourly} es={es} />
        </section>
        <section className="dg-lite bp-pane bp-in" style={ix(6)}>
          <h3 className="serif">{c.resumen.topDishes}</h3>
          {v.noTop && <p className="bp-empty-t">{c.resumen.noTop}</p>}
          <ol className="bp-rank">
            {v.topDishes.map((t, i) => (
              <li key={i}>
                <div><span>{tn(t.name)}</span><b className="bp-mono">{t.qty}</b></div>
                <div className="bp-fill" data-tone="ember"><i style={wd(t.pct)} /></div>
              </li>
            ))}
          </ol>
        </section>
      </div>
      <div className="bp-grid-2">
        <section className="dg-lite bp-pane">
          <h3 className="serif">{c.resumen.ventasCanal}</h3>
          <ol className="bp-rank">
            {v.byChannel.map((ch, i) => (
              <li key={i}><div><span>{ch.mode}</span><b className="bp-mono">{ch.amount} <small>· {ch.n}</small></b></div><div className="bp-fill" data-tone="ember"><i style={wd(ch.pct)} /></div></li>
            ))}
          </ol>
        </section>
        <section className="dg-lite bp-pane">
          <h3 className="serif">{c.resumen.cocinaBarra}</h3>
          <ol className="bp-rank">
            {v.byStation.map((s, i) => (
              <li key={i}><div><span>{s.label}</span><b className="bp-mono">{s.qty} {c.resumen.platos} · {s.pct}</b></div><div className="bp-fill" data-tone={s.tone}><i style={wd(s.pct)} /></div></li>
            ))}
          </ol>
        </section>
      </div>
    </>
  )
}
