'use client'
// Las 5 vistas de PULSE «Sala de control» + esqueletos y error. Sin estado global: todo llega en `S`.
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import { isStill } from '@/components/home/fx/caps'
import { Icon } from './icons'
import { CLS, PLAN_LABEL, PLAN_PRICE, OPEN_HOUR, REV30, ROOMS, ST_LABEL, ago, byHour, initials, volume, type Bi, type Cls, type Member, type Pay, type Plan, type Routine, type View } from './data'

export type S = {
  es: boolean; b: (x: Bi) => string; t: (en: string, es: string) => string
  club: number; checkins: number; hour: number; mins: number; revenue: number
  classes: Cls[]; today: Cls[]; todayIdx: number; routines: Routine[]; payments: Pay[]
  members: Member[]; go: (v: View) => void; openMember: (m: Member) => void; openPay: (p: Pay) => void
  contacted: Set<string>; contact: (n: string) => void
  addSeat: (id: string) => void; moveClass: (id: string, start: number) => boolean; dupRoutine: (id: string) => void; toggleEx: (rid: string, ei: number) => void; retry: (id: string) => void; retrying: Set<string>
}
export const money = (n: number, es: boolean) => '$' + n.toLocaleString('en-US').replace(/,/g, es ? '.' : ',')
const hhmm = (m: number) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`
const ev = (i: number): CSSProperties => ({ ['--d' as string]: `${i * 80}ms` })

/* ---------------- Esqueletos con la forma real ---------------- */
const Sk = ({ h, className = '', style }: { h: number | string; className?: string; style?: CSSProperties }) => <div className={`pd-sk ${className}`} style={{ height: h, ...style }} />
export function Skeleton({ view, label }: { view: View; label: string }) {
  return (
    <div role="status" aria-label={label} aria-busy="true">
      {view === 'panel' && (
        <div className="pd-grid">
          <Sk h={340} className="c-now" />
          <Sk h={340} className="c-att" />
          <div className="c-occ pd-surf pd-card">{Array.from({ length: 6 }, (_, i) => <Sk key={i} h={40} />)}</div>
          <Sk h={340} className="c-risk" />
          <Sk h={220} className="c-rev" /><Sk h={220} className="c-goal" /><Sk h={220} className="c-today" />
        </div>
      )}
      {view === 'miembros' && <div className="pd-surf pd-card">{Array.from({ length: 7 }, (_, i) => <Sk key={i} h={48} />)}</div>}
      {view === 'agenda' && <div className="pd-surf pd-card">{Array.from({ length: 4 }, (_, i) => <Sk key={i} h={84} />)}</div>}
      {view === 'rutinas' && <div className="pd-fichas">{Array.from({ length: 4 }, (_, i) => <Sk key={i} h={340} />)}</div>}
      {view === 'pagos' && <div className="pd-tl">{Array.from({ length: 5 }, (_, i) => <Sk key={i} h={68} />)}</div>}
    </div>
  )
}
export function ErrorBox({ msg, retry, label }: { msg: string; retry: () => void; label: string }) {
  return (
    <div className="pd-surf pd-err" role="alert">
      <span className="pd-ico" style={{ color: 'var(--alert)' }}><Icon name="alert-circle" size={20} /></span>
      <b>{msg}</b>
      <button type="button" className="pd-btn solid" onClick={retry}><Icon name="rotate-cw" size={16} /> {label}</button>
    </div>
  )
}

/* ---------------- Panel: qué pasa ahora, qué requiere atención y el resto ---------------- */
type Level = 'free' | 'near' | 'full'
const level = (taken: number, cap: number): Level => (taken >= cap ? 'full' : taken / cap >= 0.85 ? 'near' : 'free')
const LEVEL: Record<Level, Bi> = { free: ['Open', 'Libre'], near: ['Almost full', 'Casi llena'], full: ['Full', 'Completa'] }
/* Una clase de hoy que ya acabó no está «libre»: se marca como terminada. */
const over = (c: Cls, s: S) => c.day === s.todayIdx && c.start + c.dur <= s.mins
const stateOf = (c: Cls, s: S) => (over(c, s) ? s.t('Finished', 'Terminada') : s.b(LEVEL[level(c.taken, CLS[c.k].cap)]))

function HourChart({ s }: { s: S }) {
  const bars = byHour(s.checkins, s.hour), top = Math.ceil(Math.max(...bars) / 20) * 20 || 20
  const peak = bars.indexOf(Math.max(...bars))
  const label = (i: number) => `${String(OPEN_HOUR + i).padStart(2, '0')}:00`
  return (
    <figure className="pd-chart">
      <figcaption><span>{s.t('Check-ins per hour, today', 'Check-ins por hora, hoy')}</span><span>{s.t('Peak', 'Pico')} <b>{label(peak)}</b> · {bars[peak]}</span></figcaption>
      <div className="pd-plot" role="img" aria-label={`${s.t('Check-ins per hour', 'Check-ins por hora')}: ${bars.map((v, i) => `${label(i)} ${v}`).join(', ')}`}>
        <div className="pd-y" aria-hidden><span>{top}</span><span>{top / 2}</span><span>0</span></div>
        <div className="pd-bars" aria-hidden>
          {Array.from({ length: 16 }, (_, i) => (
            <div key={i} className={i === bars.length - 1 ? 'now' : undefined} title={i < bars.length ? `${label(i)} · ${bars[i]}` : undefined}>
              <i style={{ height: i < bars.length ? `${(bars[i] / top) * 100}%` : 0 }} />
              <span>{i % 3 === 0 ? String(OPEN_HOUR + i).padStart(2, '0') : ''}</span>
            </div>
          ))}
        </div>
      </div>
    </figure>
  )
}

function Occupancy({ c, s }: { c: Cls; s: S }) {
  const def = CLS[c.k], lv = over(c, s) ? 'near' : level(c.taken, def.cap)
  return (
    <div className={`pd-occ ${lv}`}>
      <div className="pd-occ-n"><b>{s.b(def.n)}</b><span>{hhmm(c.start)} · {c.coach}</span></div>
      <progress max={def.cap} value={c.taken} aria-label={`${s.b(def.n)}: ${c.taken}/${def.cap}, ${stateOf(c, s)}`} />
      <div className="pd-occ-v">
        <b>{c.taken}/{def.cap}</b>
        <span>{stateOf(c, s)}{lv === 'full' && c.wait > 0 ? ` · ${s.t('waitlist', 'espera')} ${c.wait}` : ''}</span>
      </div>
    </div>
  )
}

export function PanelView({ s }: { s: S }) {
  const risk = s.members.filter((m) => m.st === 'expired' || m.st === 'frozen')
  const next = s.today.find((c) => c.start + c.dur > s.mins)
  const nextT = next && next.start <= s.mins ? s.t('Class in progress', 'Clase en curso') : s.t('Next class', 'Próxima clase')
  const full = s.today.filter((c) => !over(c, s) && c.taken >= CLS[c.k].cap)
  const failed = s.payments.filter((p) => p.st === 'failed'), pending = s.payments.filter((p) => p.st === 'pending')
  const names = (list: Pay[]) => list.map((p) => p.who).join(', ')
  const alerts: { key: string; bad?: boolean; title: string; sub: string; to: View }[] = [
    ...(failed.length ? [{ key: 'failed', bad: true, title: s.t(`${failed.length} failed payments`, failed.length === 1 ? '1 cobro fallido' : `${failed.length} cobros fallidos`), sub: names(failed), to: 'pagos' as View }] : []),
    ...full.map((c) => ({ key: c.id, bad: true, title: s.t(`${s.b(CLS[c.k].n)} is full`, `${s.b(CLS[c.k].n)} completa`), sub: `${hhmm(c.start)} · ${s.t('waitlist', 'lista de espera')} ${c.wait}`, to: 'agenda' as View })),
    ...(pending.length ? [{ key: 'pending', title: s.t(`${pending.length} pending payments`, pending.length === 1 ? '1 cobro pendiente' : `${pending.length} cobros pendientes`), sub: names(pending), to: 'pagos' as View }] : []),
  ]
  const avg = Math.round(REV30.reduce((a, x) => a + x, 0) / REV30.length)
  return (
    <div className="pd-grid">
      <section className="pd-surf pd-card c-now pd-ev" style={ev(0)} aria-label={s.t('Right now', 'Ahora mismo')}>
        <div className="pd-now">
          <div><span className="pd-k">{s.t('In the club now', 'En el club ahora')}</span><b className="pd-big">{s.club}</b></div>
          <div><span className="pd-k">{s.t('Check-ins today', 'Check-ins hoy')}</span><b className="pd-mid">{s.checkins}</b></div>
        </div>
        <HourChart s={s} />
      </section>

      <section className="pd-surf pd-card c-att pd-ev" style={ev(1)} aria-label={s.t('Needs attention', 'Requiere atención')}>
        <h2 className="pd-h">{s.t('Needs attention', 'Requiere atención')}</h2>
        {alerts.length ? (
          <ul className="pd-alerts">
            {alerts.slice(0, 4).map((a) => (
              <li key={a.key}><button type="button" className={a.bad ? 'bad' : undefined} onClick={() => s.go(a.to)}><span className="pd-who"><b>{a.title}</b><span>{a.sub}</span></span><Icon name="chevron-right" size={16} /></button></li>
            ))}
          </ul>
        ) : <p className="pd-note">{s.t('Nothing pending right now.', 'Nada pendiente por ahora.')}</p>}
      </section>

      <section className="pd-surf pd-card c-occ pd-ev" style={ev(2)} aria-label={s.t('Class occupancy', 'Ocupación de clases')}>
        <div className="pd-row"><h2 className="pd-h">{s.t('Class occupancy', 'Ocupación de clases')}</h2><button type="button" className="pd-link" onClick={() => s.go('agenda')}>{s.t('View schedule', 'Ver agenda')} <Icon name="chevron-right" size={16} /></button></div>
        <div>
          {s.today.slice(0, 6).map((c) => <Occupancy key={c.id} c={c} s={s} />)}
          {s.today.length === 0 && <p className="pd-note">{s.t('No classes today.', 'Hoy no hay clases.')}</p>}
        </div>
      </section>

      <section className="pd-surf pd-card c-risk pd-ev" style={ev(3)} aria-label={s.t('Members at risk', 'Socios en riesgo')}>
        <div className="pd-row"><h2 className="pd-h">{s.t('At risk of churn', 'En riesgo de baja')}</h2><button type="button" className="pd-link" onClick={() => s.go('miembros')}>{s.t('All members', 'Ver miembros')} <Icon name="chevron-right" size={16} /></button></div>
        <div>
          {risk.slice(0, 3).map((m) => (
            <div className="pd-risk" key={m.n}>
              <span className="pd-av">{initials(m.n)[0]}</span>
              <div className="pd-who"><b>{m.n}</b><span>{s.t('Last visit', 'Última visita')} {ago(m.min, s.es)} · {s.b(PLAN_LABEL[m.plan])}</span></div>
              <button type="button" className="pd-btn" onClick={() => s.contact(m.n)} aria-pressed={s.contacted.has(m.n)} disabled={s.contacted.has(m.n)}>{s.contacted.has(m.n) ? <><Icon name="check" size={16} /> {s.t('Sent', 'Enviado')}</> : s.t('Contact', 'Contactar')}</button>
            </div>
          ))}
        </div>
      </section>

      <section className="pd-surf pd-card c-rev pd-ev" style={ev(4)} aria-label={s.t('Revenue', 'Ingresos')}>
        <div className="pd-row"><span className="pd-k">{s.t('Revenue today', 'Ingresos de hoy')}</span><span className="pd-chip">+5%</span></div>
        <b className="pd-mid">{money(s.revenue, s.es)}</b>
        <RevLine data={REV30} />
        <div className="pd-cmp">
          <div><span className="pd-k">{s.t('Yesterday', 'Ayer')}</span><b>{money(Math.round(s.revenue / 1.05), s.es)}</b></div>
          <div><span className="pd-k">{s.t('30-day avg', 'Prom. 30 d')}</span><b>{money(avg, s.es)}</b></div>
          <div><span className="pd-k">{s.t('Best day', 'Mejor día')}</span><b>{money(Math.max(...REV30, s.revenue), s.es)}</b></div>
        </div>
      </section>

      <section className="pd-surf pd-card c-goal pd-ev" style={ev(4)} aria-label={s.t('Members by status', 'Socios por estado')}>
        <h2 className="pd-h">{s.t('Members by status', 'Socios por estado')}</h2>
        <dl className="pd-sts">
          {(['active', 'new', 'expired', 'frozen'] as const).map((k) => <div key={k}><dt className="pd-k">{s.b(ST_LABEL[k])}</dt><dd>{s.members.filter((m) => m.st === k).length}</dd></div>)}
        </dl>
        <button type="button" className="pd-link" onClick={() => s.go('miembros')}>{s.t('All members', 'Ver miembros')} <Icon name="chevron-right" size={16} /></button>
      </section>

      <section className="pd-surf pd-card c-today pd-ev" style={ev(4)} aria-label={nextT}>
        <h2 className="pd-h">{nextT}</h2>
        {next ? (
          <>
            <b className="pd-mid">{hhmm(next.start)}</b>
            <p className="pd-note">{s.b(CLS[next.k].n)} · {s.b(ROOMS[CLS[next.k].room])} · {next.coach}</p>
            <div className="pd-row"><p className="pd-note">{next.taken}/{CLS[next.k].cap} · {s.b(LEVEL[level(next.taken, CLS[next.k].cap)])}</p><button type="button" className="pd-link" onClick={() => s.go('agenda')}>{s.t('View schedule', 'Ver agenda')} <Icon name="chevron-right" size={16} /></button></div>
          </>
        ) : <p className="pd-note">{s.t('No more classes today.', 'No quedan clases hoy.')}</p>}
      </section>
    </div>
  )
}

/* Ingresos de 30 días: una línea, con el día de hoy marcado. */
function RevLine({ data }: { data: number[] }) {
  const min = Math.min(...data), max = Math.max(...data), n = data.length
  const pts = data.map((v, i) => [(i / (n - 1)) * 300, 6 + (1 - (v - min) / (max - min)) * 52] as const)
  const [lx, ly] = pts[n - 1]
  return (
    <div className="pd-rev" aria-hidden>
      <svg viewBox="0 0 300 64" preserveAspectRatio="none"><path d={pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join(' ')} fill="none" stroke="currentColor" strokeWidth="1.5" vectorEffect="non-scaling-stroke" strokeLinejoin="round" /></svg>
      <i style={{ left: `${(lx / 300) * 100}%`, top: `${(ly / 64) * 100}%` }} />
    </div>
  )
}

/* ---------------- Miembros ---------------- */
export function MembersView({ s }: { s: S }) {
  const [q, setQ] = useState('')
  const [plan, setPlan] = useState<Plan | null>(null)
  const [streak, setStreak] = useState(false)
  const rows = useMemo(() => s.members.filter((m) => (!plan || m.plan === plan) && (!streak || m.streak > 20) && (!q.trim() || (m.n + m.e + m.plan).toLowerCase().includes(q.trim().toLowerCase()))), [q, plan, streak, s.members])
  const els = useRef(new Map<string, HTMLElement>())
  const prev = useRef(new Map<string, number>())
  const key = rows.map((m) => m.n).join('|')
  useLayoutEffect(() => { // FLIP 320 ms: las filas que se quedan se deslizan a su sitio
    const next = new Map<string, number>()
    els.current.forEach((el, k) => {
      const top = el.offsetTop; next.set(k, top)
      const p = prev.current.get(k)
      if (p !== undefined && Math.abs(p - top) > 1 && !isStill()) el.animate([{ transform: `translateY(${p - top}px)` }, { transform: 'none' }], { duration: 320, easing: 'cubic-bezier(.16,1,.3,1)' })
    })
    prev.current = next
  }, [key])
  const conds = [q.trim() && `“${q.trim()}”`, streak && s.t('streak > 20', 'racha > 20'), plan && s.t(`${s.b(PLAN_LABEL[plan])} plan`, `Plan ${s.b(PLAN_LABEL[plan])}`)].filter(Boolean) as string[]
  const last = conds[conds.length - 1]
  const dropLast = () => { if (plan) setPlan(null); else if (streak) setStreak(false); else setQ('') }
  return (
    <div className="pd-wrap" style={{ gap: 16 }}>
      <div className="pd-bar" role="search">
        <label className="pd-search"><Icon name="search" size={18} /><span className="pd-sr">{s.t('Search members', 'Buscar socios')}</span><input value={q} onChange={(e) => setQ(e.target.value)} placeholder={s.t('Search by name, email or plan…', 'Buscar por nombre, email o plan…')} /></label>
        <div className="pd-chips">
          {(['Elite', 'Pro', 'Basic'] as Plan[]).map((p) => <button key={p} type="button" className="pd-fchip" aria-pressed={plan === p} onClick={() => setPlan(plan === p ? null : p)}>{s.t(`${s.b(PLAN_LABEL[p])} plan`, `Plan ${s.b(PLAN_LABEL[p])}`)}</button>)}
          <button type="button" className="pd-fchip" aria-pressed={streak} onClick={() => setStreak(!streak)}>{s.t('Streak > 20', 'Racha > 20')}</button>
        </div>
        <span className="pd-k" aria-live="polite">{rows.length} {s.t('members', 'miembros')}</span>
      </div>
      <div className="pd-surf pd-list">
        <div className="pd-mrow pd-mrow-h" aria-hidden><span>{s.t('Member', 'Miembro')}</span><span>{s.t('Plan', 'Plan')}</span><span>{s.t('Status', 'Estado')}</span><span>{s.t('Last visit', 'Última visita')}</span><span>{s.t('Streak', 'Racha')}</span></div>
        {rows.map((m) => {
          const isNew = prev.current.size > 0 && !prev.current.has(m.n)
          const tone = m.st === 'expired' ? 'bad' : m.st === 'frozen' ? 'warn' : ''
          return (
            <button key={m.n} type="button" ref={(el) => { if (el) els.current.set(m.n, el); else els.current.delete(m.n) }} className={`pd-mrow${isNew ? ' pd-in' : ''}`} onClick={() => s.openMember(m)}>
              <span className="pd-mname"><span className="pd-av">{initials(m.n)[0]}</span><span className="pd-who"><b>{m.n}</b><span>{m.e}</span></span></span>
              <span>{s.b(PLAN_LABEL[m.plan])}</span>
              <span><span className={`pd-chip ${tone}`}>{s.b(ST_LABEL[m.st])}</span></span>
              <span className="pd-mlast">{ago(m.min, s.es)}</span>
              <span className="pd-dots" role="img" aria-label={`${m.days.filter(Boolean).length}/7 ${s.t('days trained', 'días entrenados')}`}>{m.days.map((d, i) => <i key={i} className={d ? 'on' : ''} />)}</span>
            </button>
          )
        })}
        {rows.length === 0 && (
          <div className="pd-empty" role="status">
            <b>{s.t('No one with ', 'Nadie con ')}{conds.join(' · ')}.</b>
            <button type="button" className="pd-btn solid" onClick={dropLast}>{s.t('Remove', 'Quitar')} {last}</button>
          </div>
        )}
      </div>
    </div>
  )
}

/* ---------------- Agenda: carriles por sala; cada clase es una barra cuyo relleno es su aforo ---------------- */
const T0 = 360, SPAN = 960 // 06:00 → 22:00
function ClassBar({ c, s, selected, onSelect, others }: { c: Cls; s: S; selected: boolean; onSelect: () => void; others: Cls[] }) {
  const def = CLS[c.k], lv = level(c.taken, def.cap)
  const [dx, setDx] = useState<number | null>(null)
  const ref = useRef<{ x: number; w: number; moved: boolean } | null>(null)
  const snap = (px: number, w: number) => Math.round(((px / w) * SPAN) / 30) * 30
  const target = dx === null || !ref.current ? c.start : Math.max(T0, Math.min(1320 - c.dur, c.start + snap(dx, ref.current.w)))
  const ok = !others.some((o) => o.id !== c.id && target < o.start + o.dur && o.start < target + c.dur)
  return (
    <>
      {dx !== null && <i className="pd-slot" style={{ left: `${((target - T0) / SPAN) * 100}%`, width: `${(c.dur / SPAN) * 100}%`, borderColor: ok ? 'var(--ink)' : 'var(--alert)', background: ok ? undefined : 'rgba(208,112,100,.14)' }} />}
      <button
        type="button" className={`pd-cbar ${over(c, s) ? 'near' : lv}${dx !== null ? ' drag' : ''}`} aria-pressed={selected}
        aria-label={`${s.b(def.n)} ${hhmm(c.start)}, ${c.taken}/${def.cap}, ${stateOf(c, s)}. ${s.t('Arrow keys move it by 30 minutes', 'Las flechas la mueven 30 minutos')}`}
        style={{ left: `${((c.start - T0) / SPAN) * 100}%`, width: `${(c.dur / SPAN) * 100}%`, transform: dx !== null ? `translate(${dx}px,-4px)` : undefined }}
        onPointerDown={(e) => { const w = (e.currentTarget.parentElement as HTMLElement).clientWidth; ref.current = { x: e.clientX, w, moved: false }; e.currentTarget.setPointerCapture(e.pointerId) }}
        onPointerMove={(e) => { const r = ref.current; if (!r) return; const d = e.clientX - r.x; if (Math.abs(d) > 4) r.moved = true; if (r.moved) setDx(d) }}
        onPointerUp={() => { const r = ref.current; ref.current = null; if (r?.moved && ok && target !== c.start) s.moveClass(c.id, target); else if (!r?.moved) onSelect(); setDx(null) }}
        onPointerCancel={() => { ref.current = null; setDx(null) }}
        onKeyDown={(e) => {
          if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); s.moveClass(c.id, c.start + (e.key === 'ArrowRight' ? 30 : -30)) }
          else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onSelect() }
        }}
      >
        <span className="pd-cbar-fill" style={{ width: `${Math.min(100, (c.taken / def.cap) * 100)}%` }} />
        <b>{hhmm(c.start)}</b><span title={s.b(def.n)}>{s.b(def.n)}</span><span className="pd-cbar-st">{over(c, s) ? stateOf(c, s) : `${c.taken}/${def.cap} · ${stateOf(c, s)}`}</span>
      </button>
    </>
  )
}

export function AgendaView({ s }: { s: S }) {
  const [day, setDay] = useState(s.todayIdx)
  const [sel, setSel] = useState<string | null>(null)
  const detailRef = useRef<HTMLDivElement>(null)
  const lanesRef = useRef<HTMLDivElement>(null)
  // en móvil la agenda se desplaza de lado: abre en la próxima clase, no a las 06:00
  useEffect(() => {
    const el = lanesRef.current, track = el?.querySelector<HTMLElement>('.pd-track')
    const next = Math.min(...s.today.filter((c) => c.start > s.mins).map((c) => c.start))
    if (el && track) el.scrollLeft = (((Number.isFinite(next) ? next : s.mins) - T0) / SPAN) * track.offsetWidth - 24
    // eslint-disable-next-line react-hooks/exhaustive-deps -- solo al abrir la vista: después manda el usuario
  }, [])
  // en móvil el detalle queda bajo la barra fija: al elegir una clase se trae a la vista (scroll-margin en CSS)
  useEffect(() => { if (sel) detailRef.current?.scrollIntoView({ block: 'nearest', behavior: isStill() ? 'auto' : 'smooth' }) }, [sel])
  const dn = s.es ? ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'] : ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
  const dayCls = s.classes.filter((c) => c.day === day)
  const cur = s.classes.find((c) => c.id === sel)
  const hours = Array.from({ length: 9 }, (_, i) => 6 + i * 2)
  return (
    <div className="pd-wrap" style={{ gap: 16 }}>
      <div className="pd-days" role="group" aria-label={s.t('Day of the week', 'Día de la semana')}>
        {dn.map((d, i) => <button key={d} type="button" className="pd-day" aria-pressed={day === i} onClick={() => { setDay(i); setSel(null) }}>{d}<small>{i === s.todayIdx ? s.t('today', 'hoy') : '\u00a0'}</small></button>)}
      </div>
      <div ref={lanesRef} className="pd-surf pd-lanes" tabIndex={0} aria-label={s.t('Weekly schedule by room (scrolls sideways)', 'Agenda por sala (se desplaza de lado)')}>
        <div className="pd-lanes-in">
          <div className="pd-hours"><div /><div>{hours.map((h) => <span key={h} style={{ left: `${((h * 60 - T0) / SPAN) * 100}%` }}>{String(h).padStart(2, '0')}:00</span>)}</div></div>
          {ROOMS.map((r, ri) => {
            const list = dayCls.filter((c) => CLS[c.k].room === ri)
            return (
              <div className="pd-lane" key={ri}>
                <b>{s.b(r)}</b>
                <div className="pd-track">{list.map((c) => <ClassBar key={c.id} c={c} s={s} selected={sel === c.id} onSelect={() => setSel(c.id)} others={list} />)}</div>
              </div>
            )
          })}
        </div>
      </div>
      <div ref={detailRef} className="pd-surf pd-detail" aria-live="polite">
        {cur ? (
          <>
            <div style={{ flex: '1 1 220px' }}><h2 className="pd-h">{s.b(CLS[cur.k].n)}</h2><span style={{ color: 'var(--mute)', fontSize: 13 }}>{hhmm(cur.start)}–{hhmm(cur.start + cur.dur)} · {cur.coach} · {s.b(ROOMS[CLS[cur.k].room])}</span></div>
            <span className="pd-amt">{cur.taken}/{CLS[cur.k].cap}</span>
            {cur.wait > 0 && <span className="pd-chip bad">{s.t('Waitlist', 'Lista de espera')} {cur.wait}</span>}
            <button type="button" className="pd-btn solid" onClick={() => s.addSeat(cur.id)}><Icon name="user-plus" size={16} /> {cur.taken >= CLS[cur.k].cap ? s.t('Join waitlist', 'Anotar en espera') : s.t('Book a spot', 'Reservar lugar')}</button>
          </>
        ) : <span style={{ color: 'var(--mute)' }}>{s.t('Pick a class, or drag it to another slot.', 'Elige una clase, o arrástrala a otra franja.')}</span>}
      </div>
    </div>
  )
}

/* ---------------- Rutinas ---------------- */
export function RoutinesView({ s }: { s: S }) {
  return (
    <div className="pd-fichas">
      {s.routines.map((r) => (
        <article key={r.id} className={`pd-surf pd-ficha${r.fresh ? ' fresh' : ''}`}>
          <div className="pd-row" style={{ alignItems: 'flex-start' }}>
            <div><h2 className="pd-h" style={{ fontSize: 17 }}>{s.b(r.name)}</h2><span style={{ fontSize: 12, color: 'var(--mute)' }}>{s.b(r.focus)}</span></div>
            <span className="pd-chip">{s.b(r.level)}</span>
          </div>
          <div className="pd-prog" aria-live="polite"><progress max={r.ex.length} value={r.ex.filter((e) => e.d).length} aria-label={s.t('Routine progress', 'Avance de la rutina')} /><b>{r.ex.filter((e) => e.d).length}/{r.ex.length}</b></div>
          <div>{r.ex.map((e, ei) => <label className={`pd-ex${e.d ? ' done' : ''}`} key={e.n[0]}><input type="checkbox" checked={!!e.d} onChange={() => s.toggleEx(r.id, ei)} /><span className="pd-ex-n">{s.b(e.n)}</span><span>{e.sets} × {e.reps} · {e.kg} kg</span></label>)}</div>
          <div className="pd-vol"><div><span className="pd-k">{s.t('Total volume', 'Volumen total')}</span><br /><b className="pd-num">{volume(r).toLocaleString('en-US').replace(/,/g, s.es ? '.' : ',')} kg</b></div>
            <button type="button" className="pd-btn" onClick={() => s.dupRoutine(r.id)} disabled={s.routines.length >= 8}><Icon name="copy" size={16} /> {s.t('Duplicate', 'Duplicar')}</button></div>
        </article>
      ))}
      <Adherence s={s} />
    </div>
  )
}

/* Adherencia semanal: series completadas / planeadas, alimentada en vivo por las casillas de s.routines.
   Los días anteriores son datos de muestra; hoy sale de las casillas. */
const PAST = [72, 85, 64, 78, 90, 58, 70]
function Adherence({ s }: { s: S }) {
  const sets = (r: Routine, only = false) => r.ex.reduce((a, e) => a + (only && !e.d ? 0 : e.sets), 0)
  const plan = s.routines.reduce((a, r) => a + sets(r), 0), did = s.routines.reduce((a, r) => a + sets(r, true), 0)
  const pct = plan ? Math.round((did / plan) * 100) : 0
  const days = s.es ? ['L', 'M', 'X', 'J', 'V', 'S', 'D'] : ['M', 'T', 'W', 'T', 'F', 'S', 'S']
  return (
    <section className="pd-surf pd-card pd-adh" aria-label={s.t('Weekly adherence', 'Adherencia semanal')}>
      <div className="pd-row"><h2 className="pd-h">{s.t('Weekly adherence', 'Adherencia semanal')}</h2><span className="pd-chip">{pct}%</span></div>
      <div className="pd-adh-b">
        <div className="pd-adh-k">
          <span className="pd-k">{s.t('Sets completed', 'Series completadas')}</span>
          <div className="pd-adh-n"><b className="pd-num">{did}</b><em>/ {plan}</em></div>
          <span style={{ fontSize: 13, color: 'var(--mute)' }}>{s.t('Tick exercises in any routine and this updates.', 'Marca ejercicios en cualquier rutina y esto se actualiza.')}</span>
        </div>
        <div className="pd-adh-days" role="img" aria-label={days.map((d, i) => `${d} ${i === s.todayIdx ? pct : i < s.todayIdx ? PAST[i] : 0}%`).join(', ')}>
          {days.map((d, i) => {
            const v = i === s.todayIdx ? pct : i < s.todayIdx ? PAST[i] : 0
            return <div key={i} className={i === s.todayIdx ? 'today' : ''}><span className="pd-adh-col"><i style={{ height: `${Math.max(v, 3)}%` }} /></span><b>{d}</b></div>
          })}
        </div>
        <div className="pd-adh-r">
          {s.routines.map((r) => {
            const a = sets(r, true), p = sets(r)
            return <div key={r.id}><div className="pd-row" style={{ fontSize: 13 }}><span>{s.b(r.name)}</span><span style={{ font: '500 12px var(--f-mono)', color: 'var(--mute)' }}>{a}/{p}</span></div><progress max={p} value={a} aria-label={s.b(r.name)} /></div>
          })}
        </div>
      </div>
    </section>
  )
}

/* ---------------- Pagos: libro de cobros ---------------- */
export function PaymentsView({ s }: { s: S }) {
  const paid = s.payments.filter((p) => p.st === 'paid').reduce((a, p) => a + PLAN_PRICE[p.plan], 0)
  const open = s.payments.filter((p) => p.st !== 'paid')
  const tone = { paid: '', pending: 'warn', failed: 'bad' } as const
  const lab: Record<Pay['st'], Bi> = { paid: ['Paid', 'Pagado'], pending: ['Pending', 'Pendiente'], failed: ['Failed', 'Fallido'] }
  return (
    <div className="pd-wrap" style={{ gap: 20 }}>
      <div className="pd-stats">
        <div className="pd-surf"><span className="pd-k">MRR</span><b className="pd-num">{money(48200, s.es)}</b><span className="pd-note">{s.t('+6.4% monthly', '+6,4 % mensual')}</span></div>
        <div className="pd-surf"><span className="pd-k">{s.t('Collected on this ledger', 'Cobrado en este libro')}</span><b className="pd-num">{money(paid, s.es)}</b><span className="pd-note">{s.payments.filter((p) => p.st === 'paid').length} {s.t('successful charges', 'cobros exitosos')}</span></div>
        <div className="pd-surf"><span className="pd-k">{s.t('Open', 'Por cobrar')}</span><b className="pd-num">{open.length}</b><span className="pd-note" style={open.some((p) => p.st === 'failed') ? { color: 'var(--alert-ink)' } : undefined}>{open.filter((p) => p.st === 'failed').length} {s.t('failed charges', 'cobros fallidos')}</span></div>
      </div>
      <div className="pd-tl">
        {s.payments.map((p) => {
          const busy = s.retrying.has(p.id)
          return (
            <div key={p.id} className={`pd-surf pd-pay ${p.st}${p.fresh ? ' fresh' : ''}`}>
              <button type="button" className="pd-pay-main" onClick={() => s.openPay(p)}>
                <span className="pd-av">{initials(p.who)[0]}</span>
                <span className="pd-who"><b>{p.who}</b><span>{s.t(`${s.b(PLAN_LABEL[p.plan])} plan`, `Plan ${s.b(PLAN_LABEL[p.plan])}`)} · {ago(p.min, s.es)}</span></span>
              </button>
              <span className="pd-amt">${PLAN_PRICE[p.plan]}</span>
              <span className={`pd-chip ${tone[p.st]}`}>{s.b(lab[p.st])}</span>
              {p.st === 'failed' && <button type="button" className="pd-btn bad" disabled={busy} onClick={() => s.retry(p.id)} aria-busy={busy}>{busy ? <Icon name="rotate-cw" size={16} style={{ animation: 'pd-spin .8s linear infinite' }} /> : <Icon name="rotate-cw" size={16} />} {busy ? s.t('Retrying…', 'Reintentando…') : s.t('Retry', 'Reintentar')}</button>}
            </div>
          )
        })}
      </div>
    </div>
  )
}
