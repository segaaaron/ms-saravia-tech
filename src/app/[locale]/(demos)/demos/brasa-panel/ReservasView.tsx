'use client'

import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import type { PanelCtx } from './useBrasaPanel'
import { dayFmt } from '../brasa/dayFmt'

const H0 = 12, H1 = 24, SPAN = (H1 - H0) * 60, DUR = 120 // el eje cubre 12:00–24:00; cada reserva ocupa 2 h
const toMin = (t: string) => { const [h, m] = t.split(':').map(Number); return (h || 0) * 60 + (m || 0) }
const fmt = (m: number) => String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0')

/* Gantt de mesas × horas. La línea ascua es la hora actual. Arrastrar (o ←/→ con la barra enfocada) cambia la hora y se guarda. */
export default function ReservasView({ ctx }: { ctx: PanelCtx }) {
  const { c, es, v } = ctx
  const [day, setDay] = useState(v.todayIso)
  const box = useRef<HTMLElement>(null)
  const [more, setMore] = useState({ l: false, r: false })
  const drag = useRef<{ code: string; x0: number; m0: number; w: number } | null>(null)
  const [live, setLive] = useState<Record<string, number>>({})
  const rows = Array.from(new Set(v.reservasRaw.filter(r => r.day === day && r.table).map(r => r.table)))
  const list = v.reservasRaw.filter(r => r.day === day)
  const now = new Date(v.now); const nowM = now.getHours() * 60 + now.getMinutes()
  const save = (code: string, m: number) => {
    try { const arr = JSON.parse(localStorage.getItem('brasa_reservations') || '[]') as { code: string; time?: string }[]; localStorage.setItem('brasa_reservations', JSON.stringify(arr.map(r => r.code === code ? { ...r, time: fmt(m) } : r))) } catch { /* noop */ }
    setLive(l => { const n = { ...l }; delete n[code]; return n }); v.refresh()
  }
  const clamp = (m: number) => Math.max(H0 * 60, Math.min(H1 * 60 - 30, Math.round(m / 15) * 15))
  const down = (e: PointerEvent<HTMLElement>, code: string, m0: number) => { const track = e.currentTarget.parentElement as HTMLElement; e.currentTarget.setPointerCapture(e.pointerId); drag.current = { code, x0: e.clientX, m0, w: track.getBoundingClientRect().width } }
  const move = (e: PointerEvent<HTMLElement>) => { const d = drag.current; if (!d) return; const m = clamp(d.m0 + ((e.clientX - d.x0) / d.w) * SPAN); setLive(l => ({ ...l, [d.code]: m })) }
  const up = () => { const d = drag.current; drag.current = null; if (d && live[d.code] != null && live[d.code] !== d.m0) save(d.code, live[d.code]); else if (d) setLive(l => { const n = { ...l }; delete n[d.code]; return n }) }
  const key = (e: KeyboardEvent<HTMLElement>, code: string, m0: number) => { const d = e.key === 'ArrowRight' ? 15 : e.key === 'ArrowLeft' ? -15 : 0; if (!d) return; e.preventDefault(); save(code, clamp(m0 + d)) }
  const days = Array.from(new Set([v.todayIso, v.tomorrowIso, ...v.reservasRaw.map(r => r.day)])).sort()
  const dayLabel = (d: string) => dayFmt(new Date(+d.slice(0, 4), +d.slice(5, 7) - 1, +d.slice(8, 10), 12), d === v.todayIso ? 0 : d === v.tomorrowIso ? 1 : 2, es)
  // Gantt ancho (min 720 px): al cambiar de día se lleva la primera reserva a la vista y un fade en el borde avisa de que hay scroll.
  const edges = () => { const el = box.current; if (el) setMore({ l: el.scrollLeft > 4, r: el.scrollLeft + el.clientWidth < el.scrollWidth - 4 }) }
  useEffect(() => {
    const el = box.current; if (!el) return
    const bars = Array.from(el.querySelectorAll<HTMLElement>('.bp-gb')); const inner = el.querySelector('.bp-gantt-in')
    if (bars.length && inner) { const x = Math.min(...bars.map(b => b.getBoundingClientRect().left)) - inner.getBoundingClientRect().left; el.scrollLeft = Math.max(0, x - 96 - 12) }
    edges()
  }, [day, list.length]) // eslint-disable-line react-hooks/exhaustive-deps
  const hours = Array.from({ length: H1 - H0 }, (_, i) => H0 + i)
  return (
    <>
      <div className="bp-cats bp-day" role="group" aria-label={c.reservas.fechaHora}>
        {days.map(d => <button key={d} type="button" className="bp-cat d-press" aria-pressed={day === d} onClick={() => setDay(d)}>{dayLabel(d)}</button>)}
      </div>
      <section ref={box} onScroll={edges} className={'bp-gantt dg-lite' + (more.l ? ' bp-more-l' : '') + (more.r ? ' bp-more-r' : '')} aria-label={c.reservas.fechaHora}>
        {list.length === 0 ? (
          <div className="bp-empty-big" role="status"><b className="serif">{es ? 'Día sin reservas.' : 'A day with no bookings.'}</b><span>{c.reservas.empty}</span></div>
        ) : (
          <div className="bp-gantt-in" style={{ ['--n' as string]: hours.length }}>
            <div className="bp-gh"><span /> {hours.map(h => <span key={h} className="bp-mono">{String(h).padStart(2, '0')}</span>)}</div>
            {rows.map(tb => (
              <div key={tb} className="bp-gr">
                <b className="serif">{c.tableWord} {tb}</b>
                <div className="bp-gl">
                  {list.filter(r => r.table === tb).map(r => {
                    const m = live[r.code] ?? Math.max(H0 * 60, Math.min(H1 * 60 - 30, toMin(r.time))) // la hora real; la barra se recorta al cierre del eje
                    return (
                      <div key={r.code} role="slider" tabIndex={0} aria-label={`${r.customer}, ${r.party} ${c.reservas.personas}`} aria-valuemin={H0 * 60} aria-valuemax={H1 * 60 - 30} aria-valuenow={m} aria-valuetext={fmt(m)}
                        title={`${r.customer} · ${fmt(m)}`} className="bp-gb" style={{ left: `min(${((m - H0 * 60) / SPAN) * 100}%, calc(100% - 104px))`, width: `max(${(Math.min(DUR, H1 * 60 - m) / SPAN) * 100}%, 104px)` }}
                        onPointerDown={e => down(e, r.code, m)} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onKeyDown={e => key(e, r.code, m)}>
                        <span className="bp-mono">{fmt(m)}</span><span className="bp-gn">{r.customer}</span><span>· {r.party}</span>
                      </div>
                    )
                  })}
                  {day === v.todayIso && nowM >= H0 * 60 && nowM <= H1 * 60 && <i className="bp-now" style={{ left: `${((nowM - H0 * 60) / SPAN) * 100}%` }} aria-hidden />}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
      <p className="bp-hint bp-hint-l">{es ? 'Arrastra una reserva (o usa ← →) para cambiar su hora.' : 'Drag a booking (or use ← →) to change its time.'}</p>
    </>
  )
}
