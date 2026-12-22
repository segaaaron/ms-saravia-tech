'use client'

import { ChevronDown } from 'lucide-react'
import { useEffect, useState } from 'react'
import { BpEmo as Emo } from './BpEmo'
import { BP_READY } from './bpAssets'
import { BPL } from './bpCopy'
import { ix } from './bpUtil'
import type { PanelCtx } from './useBrasaPanel'

/* Riel de comandas: las últimas comandas bajo una barra de acero (`br-riel-m`). Sin pinza hasta que llegue `br-pinza-comanda` (BP_READY.pinza). */
export default function Rail({ ctx }: { ctx: PanelCtx }) {
  const { es, loading, v } = ctx
  const L = BPL[es ? 'es' : 'en']
  const live = v.kpis[1].value // todas las comandas activas, no solo las 6 que caben en el riel
  /* ≤1100 px el riel pasa a ser una franja sobre el contenido: plegado por defecto para no empujarlo bajo el pliegue (en 390 ocupaba ~330 de 844 px). */
  const [narrow, setNarrow] = useState(false)
  const [open, setOpen] = useState(false)
  useEffect(() => { const m = matchMedia('(max-width:1100px)'); const f = () => setNarrow(m.matches); f(); m.addEventListener('change', f); return () => m.removeEventListener('change', f) }, [])
  const fold = narrow && !open
  const head = <><span className="bp-eyebrow">{L.rail}</span><b className="bp-mono">{live}</b></>
  return (
    <aside className="bp-rail" aria-label={L.rail} data-fold={fold ? '' : undefined}>
      {narrow
        ? <button type="button" className="bp-rail-t bp-rail-h" aria-expanded={open} aria-controls="bp-rail-body" onClick={() => setOpen(o => !o)}>{head}<ChevronDown className="bp-ch" aria-hidden size={18} strokeWidth={1.75} /></button>
        : <div className="bp-rail-h">{head}</div>}
      {BP_READY.riel && <div className="bp-bar" aria-hidden />}
      {loading && <ol className="bp-rail-list" aria-hidden>{[0, 1, 2].map(i => <li key={i} className="bp-tk-wrap"><div className="bp-sk bp-sk-tk" /></li>)}</ol>}
      {!loading && v.noOrders && <div className="bp-rail-empty serif">{L.clean}<small>{L.noTickets}</small></div>}
      {!loading && (
        <ol id="bp-rail-body" className="bp-rail-list">
          {v.recentOrders.map((o, i) => (
            <li key={o.code} className={`bp-tk-wrap bp-in${o.fresh ? ' bp-print' : ''}`} style={ix(i)}>
              <article className="bp-tk dg-lite" data-age={o.done ? 'x' : o.mins >= 12 ? 2 : o.mins >= 8 ? 1 : 0}>
                <header><span className="bp-tk-id"><b className="bp-mono">{o.code}</b><span className="bp-kchip">{o.chip}</span></span><span className="bp-mono bp-age">{o.done ? <Emo e="✓" /> : `${o.mins}′`}</span></header>
                <div className="bp-tk-c">{o.customer}</div>
                <div className="bp-tk-s">{o.summary}</div>
                {o.dlv && <div className="bp-tk-d" title={o.dlv}><Emo e="🛵" /><span>{o.dlv}</span></div>}
                <footer><b className="serif">{o.totalFmt}</b><em className="bp-st" data-tone={o.tone}>{o.stLabel}</em></footer>
              </article>
            </li>
          ))}
        </ol>
      )}
    </aside>
  )
}
