'use client'
/* «Escultura de barras de latón»: 12 meses × 6 departamentos, la altura sale del dato.
   Hoy es el gráfico de datos en SVG isométrico (código, no un objeto 3D a mano). Cuando exista vd-barras.glb y se active
   VD_READY.barrasGlb, el mismo componente monta el lienzo compartido (_fx/GlbStage) con las mismas alturas; el póster/respaldo
   sigue siendo este SVG (sin lienzo si falta WebGL, movimiento reducido o se pierde el contexto). */
import dynamic from 'next/dynamic'
import { useMemo, useRef, useState } from 'react'
import { isFine, isStill } from '@/components/home/fx/caps'
import { useGlbMount } from '../_fx/useGlbMount'
import { TONES, VD, VD_READY } from './vdAssets'

const GlbStage = dynamic(() => import('../_fx/GlbStage'), { ssr: false })
const BarsScene = dynamic(() => import('./SculptureScene'), { ssr: false })
import type { GlbHover } from './SculptureScene'

/* Reparto por departamento (sin azar): estacional, y cada mes suma EXACTAMENTE la venta del mes. */
const BASE = [0.2, 0.27, 0.15, 0.14, 0.11, 0.13]
const PEAK = [5.5, 8, 6, 9, 4.5, 4] // mes del año fiscal (jul=0) donde cada departamento sube
const AMP = [0.55, 0.2, 0.12, 0.1, 0.35, 0.15]
export function sculptData(months: number[]): number[][] {
  return months.map((tot, m) => {
    const w = BASE.map((b, d) => b * (1 + AMP[d] * Math.cos(((m - PEAK[d]) / 12) * 2 * Math.PI)))
    const s = w.reduce((a, b) => a + b, 0)
    const row = w.map((x) => Math.round((x / s) * tot))
    row[1] += tot - row.reduce((a, b) => a + b, 0)
    return row
  })
}

const AX = 30, AY = 11.5, T = 0.7, HMAX = 150, M = 12, D = 6
const px = (c: number, r: number, h: number): [number, number] => [(c - r) * AX + D * AX, (c + r) * AY - h + HMAX]
const VW = (M + D) * AX, VH = (M + D) * AY + HMAX

type Bar = { m: number; d: number; h: number; top: string; left: string; right: string; tx: number; ty: number; i: number }

export default function Sculpture({ es, months, depts, data, play, fmt, title, sub, rangeLabel, allLabel, totalLabel }: {
  es: boolean; months: string[]; depts: string[]; data: number[][]; play: boolean; fmt: (n: number) => string
  title: string; sub: string; rangeLabel: string; allLabel: string; totalLabel: string
}) {
  const [mi, setMi] = useState(M - 1)
  const [di, setDi] = useState(-1)
  const [hv, setHv] = useState<{ m: number; d: number } | null>(null)
  const [hl, setHl] = useState(-1)
  const [gtip, setGtip] = useState<GlbHover>(null)
  const [lost, setLost] = useState(false)
  const stage = useRef<HTMLDivElement>(null)
  const mount = useGlbMount(stage) && VD_READY.barrasGlb && !lost

  const max = useMemo(() => Math.max(...data.flat()), [data])
  const bars = useMemo<Bar[]>(() => {
    const out: Bar[] = []
    for (let m = 0; m < M; m++) for (let d = 0; d < D; d++) {
      const h = Math.max(4, (data[m][d] / max) * HMAX)
      const c0 = m + (1 - T) / 2, c1 = c0 + T, r0 = d + (1 - T) / 2, r1 = r0 + T
      const pt = (c: number, r: number, hh: number) => px(c, r, hh).map((v) => v.toFixed(1)).join(',')
      const [tx, ty] = px((c0 + c1) / 2, (r0 + r1) / 2, h)
      out.push({
        m, d, h, tx, ty, i: m * D + d,
        top: [pt(c0, r0, h), pt(c1, r0, h), pt(c1, r1, h), pt(c0, r1, h)].join(' '),
        left: [pt(c0, r1, 0), pt(c1, r1, 0), pt(c1, r1, h), pt(c0, r1, h)].join(' '),
        right: [pt(c1, r0, 0), pt(c1, r1, 0), pt(c1, r1, h), pt(c1, r0, h)].join(' '),
      })
    }
    return out.sort((a, b) => a.m + a.d - (b.m + b.d) || a.m - b.m)
  }, [data, max])

  const f = hv ?? (gtip ? { m: gtip.m, d: gtip.d } : { m: mi, d: di })
  const val = f.d >= 0 ? data[f.m][f.d] : data[f.m].reduce((a, b) => a + b, 0)
  const tip = hv ? bars.find((b) => b.m === hv.m && b.d === hv.d) : null

  // Inclinación ±15° con el cursor (solo puntero fino y sin movimiento reducido; caps.ts es la única fuente).
  const tilt = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isFine() || isStill()) return
    const r = e.currentTarget.getBoundingClientRect()
    const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5
    e.currentTarget.style.setProperty('--ry', `${(x * 30).toFixed(1)}deg`)
    e.currentTarget.style.setProperty('--rx', `${(-y * 10).toFixed(1)}deg`)
  }
  const flat = (e: React.PointerEvent<HTMLDivElement>) => { e.currentTarget.style.removeProperty('--ry'); e.currentTarget.style.removeProperty('--rx'); setHv(null) }

  const floor = [[0, 0], [M, 0], [M, D], [0, D]].map(([c, r]) => px(c, r, 0).join(',')).join(' ')
  return (
    <section className="vd-scu dg dg-r-slab is-on" aria-label={title}>
      <div className="vd-scu-side">
        <h2 className="vd-h2">{title}</h2>
        <p className="vd-sub">{sub}</p>
        <div className="vd-scu-read" aria-live="polite">
          <span className="vd-scu-k">{months[f.m]} · {f.d >= 0 ? depts[f.d] : allLabel}</span>
          <strong className="vd-num">{fmt(val)}</strong>
          <span className="vd-scu-t">{f.d >= 0 ? `${totalLabel} ${fmt(data[f.m].reduce((a, b) => a + b, 0))}` : rangeLabel}</span>
        </div>
        <label className="vd-scu-slide">
          <span className="vd-sr">{es ? 'Mes' : 'Month'}</span>
          <input type="range" min={0} max={M - 1} value={mi} onChange={(e) => setMi(+e.target.value)} aria-valuetext={months[mi]} />
          <span className="vd-scu-ends" aria-hidden><span>{months[0]}</span><span>{months[M - 1]}</span></span>
        </label>
        <div className="vd-scu-leg" role="group" aria-label={es ? 'Departamentos' : 'Departments'}>
          {depts.map((n, d) => (
            <button type="button" key={d} className="vd-btn vd-leg" aria-pressed={di === d} onClick={() => setDi(di === d ? -1 : d)} onPointerEnter={() => setHl(d)} onPointerLeave={() => setHl(-1)} onFocus={() => setHl(d)} onBlur={() => setHl(-1)}>
              <i style={{ background: TONES[d] }} aria-hidden />{n}
            </button>
          ))}
        </div>
      </div>
      <div ref={stage} className="vd-scu-stage" onPointerMove={tilt} onPointerLeave={flat}>
        {mount ? (
          <GlbStage env={VD.estudioHdr} dprMax={1.5} camera={{ fov: 22, near: 0.05, far: 10, position: [0.62, 0.62, 0.95] }} onLost={() => setLost(true)}>
            <BarsScene data={data} max={max} focus={f} dept={hl >= 0 ? hl : di} onHover={setGtip} />
          </GlbStage>
        ) : (
          <div className="vd-scu-tilt">
            <svg viewBox={`0 0 ${VW} ${VH}`} className={`vd-scu-svg${play ? ' is-grow' : ''}`} role="img" aria-label={`${title}: ${es ? '12 meses por 6 departamentos' : '12 months by 6 departments'}`}>
              <polygon points={floor} className="vd-floor" />
              {Array.from({ length: M + 1 }, (_, c) => <line key={'c' + c} className="vd-floor-l" x1={px(c, 0, 0)[0]} y1={px(c, 0, 0)[1]} x2={px(c, D, 0)[0]} y2={px(c, D, 0)[1]} />)}
              {Array.from({ length: D + 1 }, (_, r) => <line key={'r' + r} className="vd-floor-l" x1={px(0, r, 0)[0]} y1={px(0, r, 0)[1]} x2={px(M, r, 0)[0]} y2={px(M, r, 0)[1]} />)}
              {bars.map((b) => {
                const on = (di < 0 || b.d === di) && (hv ? hv.m === b.m || hv.d === b.d : true)
                const sel = b.m === f.m && (f.d < 0 || b.d === f.d)
                return (
                  <g key={b.i} className={`vd-bar${on ? '' : ' is-dim'}${sel ? ' is-sel' : ''}`} style={{ ['--c' as string]: TONES[b.d], ['--i' as string]: b.m * D + b.d }}
                    onPointerEnter={() => setHv({ m: b.m, d: b.d })} onClick={() => { setMi(b.m); setDi(b.d) }}>
                    <polygon className="vd-bl" points={b.left} />
                    <polygon className="vd-br" points={b.right} />
                    <polygon className="vd-bt" points={b.top} />
                  </g>
                )
              })}
            </svg>
            {tip && (
              <div className="vd-tip dg" role="presentation" style={{ left: `${(tip.tx / VW) * 100}%`, top: `${(tip.ty / VH) * 100}%` }}>
                <span>{months[tip.m]} · {depts[tip.d]}</span><b className="vd-num">{fmt(data[tip.m][tip.d])}</b>
              </div>
            )}
          </div>
        )}
        {mount && gtip && (
          <div className="vd-tip dg" role="presentation" style={{ left: gtip.x, top: gtip.y }}>
            <span>{months[gtip.m]} · {depts[gtip.d]}</span><b className="vd-num">{fmt(data[gtip.m][gtip.d])}</b>
          </div>
        )}
      </div>
    </section>
  )
}
