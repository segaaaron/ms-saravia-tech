'use client'

import SalaView from './SalaView'
import type { PanelCtx } from './useBrasaPanel'

export default function MesasView({ ctx }: { ctx: PanelCtx }) {
  return <SalaView ctx={ctx} tall />
}
