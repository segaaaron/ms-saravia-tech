'use client'

import Lanes from './Lanes'
import type { PanelCtx } from './useBrasaPanel'

/* Operaciones del admin: los tres rieles de todas las estaciones (el mismo componente que usan cocina y barra). */
export default function KanbanView({ ctx }: { ctx: PanelCtx }) {
  return <Lanes ctx={ctx} />
}
