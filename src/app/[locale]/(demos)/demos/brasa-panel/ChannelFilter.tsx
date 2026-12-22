'use client'

import { BpEmo as Emo } from './BpEmo'
import { BPL } from './bpCopy'
import type { PanelCtx } from './useBrasaPanel'

/* Canal (todas las vistas de tablero) y, solo para el admin en Operaciones, estación: Todas · Cocina · Barra. */
export default function ChannelFilter({ ctx }: { ctx: PanelCtx }) {
  const { es, v } = ctx
  const L = BPL[es ? 'es' : 'en']
  return (
    <div className="bp-filters">
      {v.stationChips.length > 0 && (
        <div className="bp-chips" role="group" aria-label={L.stations}>
          <span className="bp-chips-l" aria-hidden>{L.stations}</span>
          {v.stationChips.map(k => (
            <button key={k.label} type="button" className="bp-fchip d-press" aria-pressed={k.on} onClick={k.onClick}><Emo e={k.icon} />{k.label}<span className="bp-mono">{k.count}</span></button>
          ))}
        </div>
      )}
      <div className="bp-chips" role="group" aria-label={L.channel}>
        <span className="bp-chips-l" aria-hidden>{L.channel}</span>
        {v.channelChips.map(k => (
          <button key={k.label} type="button" className="bp-fchip d-press" aria-pressed={k.on} onClick={k.onClick}>{k.label}<span className="bp-mono">{k.count}</span></button>
        ))}
      </div>
    </div>
  )
}
