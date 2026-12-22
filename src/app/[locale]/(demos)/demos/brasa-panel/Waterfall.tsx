'use client'

import type { PanelCtx } from './useBrasaPanel'
import type { Tone } from './panelShared'

/* P&L en cascada: ingresos (ascua) → cada categoría de gasto cae en humo → utilidad. Datos reales de caja y gastos. */
export default function Waterfall({ ctx }: { ctx: PanelCtx }) {
  const { c, es, v } = ctx
  const { ing, net, cats } = v.finWf
  const gas = cats.reduce((s, x) => s + x.val, 0)
  const top = Math.max(ing, gas, 1)
  let lvl = ing
  const steps: { label: string; from: number; to: number; tone: Tone; val: number; kind: string }[] = [
    { label: c.fin.ingresos, from: 0, to: ing, tone: 'ember', val: ing, kind: 'in' },
    ...cats.map(x => { const to = lvl; lvl -= x.val; return { label: x.label, from: Math.max(0, lvl), to, tone: 'muted' as Tone, val: -x.val, kind: 'out' } }),
    { label: c.fin.ganancia, from: 0, to: Math.max(0, net), tone: (net >= 0 ? 'ok' : 'ember') as Tone, val: net, kind: 'net' },
  ]
  const usd = (n: number) => (n < 0 ? '−' : '') + '$' + Math.abs(Math.round(n)).toLocaleString('en-US')
  return (
    <section className="dg-lite bp-pane bp-wfp" aria-label={es ? 'Cascada de resultados' : 'Profit waterfall'}>
      <div className="bp-pane-h"><h3 className="serif">{es ? 'De ingresos a utilidad' : 'From revenue to profit'}</h3><span className="bp-mono bp-dim">USD</span></div>
      {ing === 0 && gas === 0 && <p className="bp-empty-t">{es ? 'Aún no hay cobros ni gastos: la cascada se arma con el primer cobro.' : 'No sales or expenses yet: the waterfall builds with the first payment.'}</p>}
      <div className="bp-wf" role="img" aria-label={`${c.fin.ingresos} ${usd(ing)}, ${c.fin.gastos} ${usd(-gas)}, ${c.fin.ganancia} ${usd(net)}`}>
        {steps.map((s, i) => (
          <div key={i} className="bp-wf-c">
            <span className="bp-wf-v bp-mono" data-tone={s.tone}>{usd(s.val)}</span>
            <div className="bp-wf-plot">
              <i className="bp-wf-bar" data-tone={s.tone} data-kind={s.kind} style={{ bottom: `${(s.from / top) * 100}%`, height: `${Math.max(1.5, ((s.to - s.from) / top) * 100)}%` }} />
            </div>
            <span className="bp-wf-l">{s.label}</span>
          </div>
        ))}
      </div>
    </section>
  )
}
