'use client'

import Lanes from './Lanes'
import type { PanelCtx } from './useBrasaPanel'

/* Cocina y barra: los mismos tres rieles, filtrados por la estación del rol. */
export default function StationView({ ctx }: { ctx: PanelCtx }) {
  return <Lanes ctx={ctx} />
}
