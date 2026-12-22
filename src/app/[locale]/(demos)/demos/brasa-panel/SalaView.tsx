'use client'

import dynamic from 'next/dynamic'
import { useRef, useState } from 'react'
import { BpEmo as Emo } from './BpEmo'
import { useGlbMount } from '../_fx/useGlbMount'
import { BP, BP_READY } from './bpAssets'
import { BPL } from './bpCopy'
import { ix, one } from './bpUtil'
import type { TableKind } from './SalaScene'
import type { PanelCtx } from './useBrasaPanel'

const GlbStage = dynamic(() => import('../_fx/GlbStage'), { ssr: false })
const SalaScene = dynamic(() => import('./SalaScene'), { ssr: false })

const KINDS: TableKind[] = ['free', 'busy', 'bill', 'held']
const L = {
  es: { title: 'La sala', free: 'Libre', busy: 'Ocupada', bill: 'Pide la cuenta', held: 'Reservada', full: 'Sala llena', wait: 'con mesa asignada', zoneFree: 'libres', pick: 'Toca una mesa para ver su pedido.', noOrders: 'Sin pedidos abiertos.', close: 'Cerrar', stage: 'Plano de la sala con el estado de cada mesa' },
  en: { title: 'The floor', free: 'Free', busy: 'Occupied', bill: 'Asking for the bill', held: 'Reserved', full: 'Floor full', wait: 'tables spoken for', zoneFree: 'free', pick: 'Tap a table to see its order.', noOrders: 'No open orders.', close: 'Close', stage: 'Floor plan with the state of each table' },
}

export default function SalaView({ ctx, tall = false }: { ctx: PanelCtx; tall?: boolean }) {
  const { c, es, loading, v } = ctx
  const t = L[es ? 'es' : 'en']
  const room3d = BPL[es ? 'es' : 'en'].room3d
  const stageRef = useRef<HTMLDivElement>(null)
  const mount = useGlbMount(stageRef) && BP_READY.salaGlb
  const [lost, setLost] = useState(false)
  const [ready, setReady] = useState(false)
  const flat = v.zonesView.flatMap(z => z.tables)
  const kinds = flat.map(x => (loading ? 'free' : x.kind) as TableKind) // cargando: la sala en gris, sin color
  const count = (k: TableKind) => kinds.filter(x => x === k).length
  const full = count('free') === 0
  const selIdx = flat.findIndex(x => x.sel)
  const sel = selIdx >= 0 ? flat[selIdx] : null
  let n = 0
  return (
    <section className={`bp-sala dg bp-lamp${tall ? ' is-tall' : ''}${lost ? ' is-lost' : ''}`} aria-label={t.title}>
      <div className="bp-sala-head">
        <h2 className="serif bp-h2">{t.title}</h2>
        <ul className="bp-legend" aria-label={es ? 'Leyenda' : 'Legend'}>
          {KINDS.map(k => <li key={k} className={`bp-lg bp-k-${k}`}><i aria-hidden />{t[k]}<b className="bp-mono">{count(k)}</b></li>)}
        </ul>
      </div>
      {full && <div role="status" className="bp-band bp-band-s" data-tone="brass"><Emo e="⚠️" /> {t.full} · {count('held') + count('bill')} {t.wait}</div>}
      <div ref={stageRef} className="bp-sala-stage">
        <div className={`bp-3d${mount && !lost ? ' on' : ''}${ready ? ' is-ready' : ''}`}>
          {mount && !lost && <GlbStage env={BP.salaEnv} envIntensity={.75} dprMax={1.5} camera={{ fov: 13.5, far: 140, position: [34, 34, 34] }} onLost={() => setLost(true)}><SalaScene ids={flat.map(x => x.id)} kinds={kinds} selected={selIdx} onReady={() => setReady(true)} onPick={i => flat[i]?.onClick()} /></GlbStage>}
            <div className="bp-iso-wrap" role="group" aria-label={t.stage}>
              <div className="bp-iso">
                {v.zonesView.map((z, zi) => (
                  <div key={zi} className={`bp-zone bp-z${zi}`}>
                    <span className="bp-zone-name">{z.name}</span>
                    <div className="bp-zone-grid">
                      {z.tables.map(tb => { const i = n++; return (
                        <button key={tb.id} type="button" onClick={tb.onClick} aria-pressed={tb.sel} aria-label={`${c.tableWord} ${tb.id}: ${t[tb.kind as TableKind]}`} className={`bp-tb bp-k-${tb.kind}${tb.sel ? ' is-sel' : ''}`} style={ix(i)}>
                          <span className="bp-tb-top"><span className="bp-tb-txt serif">{tb.id}</span></span>
                        </button>
                      ) })}
                    </div>
                  </div>
                ))}
              </div>
            </div>
        </div>
        <div className="bp-flat">
          <p className="bp-hint bp-hint-l">{room3d}</p>
          {v.zonesView.map((z, zi) => (
            <div key={zi}>
              <div className="bp-flat-h"><h3 className="serif">{z.name}</h3><span>{z.free} {one(z.free, t.zoneFree)}</span></div>
              <div className="bp-flat-g">
                {z.tables.map(tb => (
                  <button key={tb.id} type="button" onClick={tb.onClick} aria-pressed={tb.sel} className={`bp-ft bp-k-${tb.kind}${tb.sel ? ' is-sel' : ''}`}>
                    <span className="serif">{tb.id}</span><small>{t[tb.kind as TableKind]}</small>
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
        {sel && (
          <aside className="bp-sheet dg" aria-label={`${c.tableWord} ${sel.id}`}>
            <div className="bp-sheet-h"><h3 className="serif">{c.tableWord} {sel.id}</h3><button type="button" className="bp-x" onClick={sel.onClick} aria-label={t.close}>✕</button></div>
            {v.tableDetail ? (
              <>
                <p className="bp-sheet-sub">{v.tableDetail.sub}</p>
                {[[v.tableDetail.dishes, c.mesas.platos, '🍳'], [v.tableDetail.drinks, c.mesas.bebidas, '🍸']].map(([rows, label, ic], gi) => (
                  (rows as typeof v.tableDetail.dishes).length > 0 && (
                    <div key={gi} className="bp-sheet-g">
                      <div className="bp-eyebrow"><Emo e={ic as string} /> {label as string}</div>
                      {(rows as typeof v.tableDetail.dishes).map((d, i) => (
                        <div key={i} className="bp-sheet-r"><div><b>{d.line}</b><small>{d.guest}</small></div><span className="bp-mono">{d.priceFmt}</span><em className="bp-st" data-tone={d.tone}>{d.stLabel}</em></div>
                      ))}
                    </div>
                  )
                ))}
                <div className="bp-sheet-f"><span>{v.tableDetail.pendLabel}</span><b className="serif">{v.tableDetail.total}</b></div>
              </>
            ) : <p className="bp-sheet-sub">{t[sel.kind as TableKind]} · {t.noOrders}</p>}
          </aside>
        )}
      </div>
      {!sel && <p className="bp-hint">{t.pick}</p>}
    </section>
  )
}
