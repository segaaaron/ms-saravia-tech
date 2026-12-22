'use client'

import ReceiptStack from './ReceiptStack'
import type { PanelCtx } from './useBrasaPanel'

export default function HistBView({ ctx }: { ctx: PanelCtx }) {
  return <ReceiptStack ctx={ctx} kind="barra" />
}
