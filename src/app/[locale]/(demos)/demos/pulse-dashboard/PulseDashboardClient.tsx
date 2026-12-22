'use client'
/* PULSE «Sala de control» (demo del dueño del gimnasio). Concepto: el gimnasio en directo.
   Cáscara: navegación, estado vivo (conteos cada 4 s, un pago cada ~20 s), hojas y avisos.
   Las 5 vistas y sus gráficos están en Views.tsx. Entrada una sola vez por carga (useFirstLoad). */
import './pd.css'
import { Link } from '@/i18n/navigation'
import { useCallback, useEffect, useRef, useState } from 'react'
import type { DemoLang } from '../types'
import { useFirstLoad } from './live'
import { Icon } from './icons'
import PulseMark from '../pulse-landing/PulseMark'
import { INCOMING, INITIAL_CLASSES, MEMBERS, PAYMENTS, PLAN_LABEL, PLAN_PRICE, ROUTINES, ST_LABEL, CLS, ago, clubClock as clock, initials, type Bi, type Cls, type Member, type Pay, type Routine, type View } from './data'
import { AgendaView, ErrorBox, MembersView, PanelView, PaymentsView, RoutinesView, Skeleton, type S } from './Views'

const NAV: [View, string, Bi][] = [['panel', 'layout-dashboard', ['Overview', 'Panel']], ['miembros', 'users', ['Members', 'Miembros']], ['agenda', 'calendar-days', ['Schedule', 'Agenda']], ['rutinas', 'dumbbell', ['Routines', 'Rutinas']], ['pagos', 'credit-card', ['Payments', 'Pagos']]]
const TITLES: Record<View, Bi> = { panel: ['Control room', 'Sala de control'], miembros: ['Members', 'Miembros'], agenda: ['Class schedule', 'Agenda de clases'], rutinas: ['Routines', 'Rutinas'], pagos: ['Payments', 'Pagos'] }
const ERR: Record<View, Bi> = { panel: ["We couldn't load today's overview", 'No pudimos cargar el panel de hoy'], miembros: ["We couldn't load the members", 'No pudimos cargar los miembros'], agenda: ["We couldn't load the schedule", 'No pudimos cargar la agenda'], rutinas: ["We couldn't load the routines", 'No pudimos cargar las rutinas'], pagos: ["We couldn't load today's payments", 'No pudimos cargar los pagos de hoy'] }
const NOTIFS: [string, Bi, string][] = [['user-plus', ['New member: Valentina Ruiz', 'Nuevo socio: Valentina Ruiz'], '30'], ['alert-circle', ['Payment failed · Martín Gómez', 'Pago fallido · Martín Gómez'], '120'], ['calendar-check', ['Functional 12:00 is full', 'Funcional 12:00 llenó el cupo'], '180'], ['flame', ['Camila Rossi hit a 48-day streak', 'Camila Rossi alcanzó 48 días de racha'], '1440']]
const rnd = (a: number, b: number) => a + Math.floor(Math.random() * (b - a + 1))
const hm = (d: Date) => `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`

/* Hoja lateral o modal: Escape, foco al abrir, Tab se queda dentro y el foco vuelve al cerrar. */
function Dialog({ label, onClose, className, closeLabel, children }: { label: string; onClose: () => void; className: string; closeLabel: string; children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null
    ref.current?.querySelector<HTMLElement>('[data-close]')?.focus()
    return () => prev?.focus?.()
  }, [])
  return (
    <>
      <div className="pd-veil" onClick={onClose} />
      <div ref={ref} role="dialog" aria-modal="true" aria-label={label} className={`pd-surf ${className}`} onKeyDown={(e) => {
        if (e.key === 'Escape') onClose()
        if (e.key !== 'Tab' || !ref.current) return
        const f = ref.current.querySelectorAll<HTMLElement>('button:not(:disabled),input,a[href]'), first = f[0], last = f[f.length - 1]
        if (document.activeElement === (e.shiftKey ? first : last)) { e.preventDefault(); (e.shiftKey ? last : first).focus() }
      }}>
        {children}
        <button type="button" data-close className="pd-ibtn" aria-label={closeLabel} onClick={onClose} style={{ position: 'absolute', top: 14, right: 14, zIndex: 2 }}><Icon name="x" size={20} /></button>
      </div>
    </>
  )
}

export default function PulseDashboardClient({ lang }: { lang: DemoLang }) {
  const es = lang === 'es'
  const t = (en: string, e: string) => (es ? e : en)
  const b = (x: Bi) => x[es ? 1 : 0]
  const first = useFirstLoad('pulse-dashboard')
  const [left, setLeft] = useState(false)
  const play = first && !left
  const [view, setView] = useState<View>('panel')
  const [phase, setPhase] = useState<'loading' | 'ready' | 'error'>('loading')
  const [online, setOnline] = useState(true)
  const [hold, setHold] = useState(false) // ?state=loading mantiene el esqueleto (para pruebas)
  const [now, setNow] = useState<Date | null>(null)
  const [sync, setSync] = useState('--:--')
  const [todayIdx, setTodayIdx] = useState(2)

  const [classes, setClasses] = useState<Cls[]>(INITIAL_CLASSES)
  const [routines, setRoutines] = useState<Routine[]>(ROUTINES)
  const [payments, setPayments] = useState<Pay[]>(PAYMENTS)
  const [club, setClub] = useState(147)
  const [checkins, setCheckins] = useState(312)
  const [revenue, setRevenue] = useState(2840)
  const [toast, setToast] = useState<{ who: string; plan: string; amt: number; out?: boolean } | null>(null)
  const [notifOpen, setNotifOpen] = useState(false)
  const [kiosk, setKiosk] = useState(false)
  const [kq, setKq] = useState('')
  const [done, setDone] = useState<Record<string, string>>({})
  const [member, setMember] = useState<Member | null>(null)
  const [pay, setPay] = useState<Pay | null>(null)
  const [contacted, setContacted] = useState<Set<string>>(new Set())
  const [retrying, setRetrying] = useState<Set<string>>(new Set())
  const [settled, setSettled] = useState<Set<string>>(new Set()) // socios con un cobro hecho hoy: un «Vencido» vuelve a «Activo»
  const [charged, setCharged] = useState<Set<string>>(new Set())

  /* reloj, idioma de la fecha y banderas de prueba (?state=loading|error|offline) */
  useEffect(() => {
    const d = clock()
    setNow(d); setSync(hm(d)); setTodayIdx((d.getDay() + 6) % 7)
    const st = new URLSearchParams(location.search).get('state')
    if (st === 'offline') setOnline(false)
    if (st === 'error') { setPhase('error'); return }
    if (st === 'loading') { setHold(true); return }
    const id = setTimeout(() => setPhase('ready'), 750)
    return () => clearTimeout(id)
  }, [])
  useEffect(() => {
    const on = () => setOnline(true), off = () => setOnline(false)
    setOnline(navigator.onLine && new URLSearchParams(location.search).get('state') !== 'offline')
    addEventListener('online', on); addEventListener('offline', off)
    return () => { removeEventListener('online', on); removeEventListener('offline', off) }
  }, [])

  /* vida: conteos cada 4 s, un pago cada ~20 s. En pausa sin conexión o con la pestaña oculta. */
  const tickN = useRef(0)
  const live = online && phase === 'ready'
  useEffect(() => {
    if (!live) return
    const cnt = setInterval(() => {
      if (document.hidden) return
      tickN.current++
      setClub((v) => Math.max(120, Math.min(190, v + rnd(-1, 3)))); setCheckins((v) => v + rnd(0, 3))
      const d = clock(); setNow(d); setSync(hm(d))
      setClasses((cs) => {
        const open = cs.filter((c) => c.day === todayIdx && c.start > d.getHours() * 60 + d.getMinutes()) // a una clase empezada ya no entran reservas
        const c = open[rnd(0, open.length - 1)]
        if (!c || Math.random() < 0.4) return cs
        return cs.map((x) => (x.id !== c.id ? x : x.taken < CLS[x.k].cap ? { ...x, taken: x.taken + 1 } : { ...x, wait: x.wait + 1 }))
      })
      if (tickN.current === 2 || tickN.current % 5 === 0) {
        const [who, plan] = INCOMING[tickN.current % INCOMING.length]
        setPayments((p) => [{ id: `n${tickN.current}`, who, plan, st: 'paid', min: 0, fresh: true }, ...p.map((x) => ({ ...x, fresh: false })).slice(0, 11)])
        setRevenue((r) => r + PLAN_PRICE[plan]); setToast({ who, plan: b(PLAN_LABEL[plan]), amt: PLAN_PRICE[plan] })
      }
    }, 4000)
    return () => clearInterval(cnt)
    // eslint-disable-next-line react-hooks/exhaustive-deps -- b() solo depende de lang
  }, [live, todayIdx])
  useEffect(() => { // el aviso se va solo a los 4 s
    if (!toast || toast.out) return
    const a = setTimeout(() => setToast((x) => (x ? { ...x, out: true } : x)), 4000)
    return () => clearTimeout(a)
  }, [toast])
  useEffect(() => { if (toast?.out) { const a = setTimeout(() => setToast(null), 300); return () => clearTimeout(a) } }, [toast?.out])

  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') { setNotifOpen(false); setKiosk(false); setMember(null); setPay(null) } }
    addEventListener('keydown', k); return () => removeEventListener('keydown', k)
  }, [])

  const go = useCallback((v: View) => { setView(v); setLeft(true); setNotifOpen(false); window.scrollTo({ top: 0 }) }, [])
  const retryLoad = () => { setPhase('loading'); setHold(false); setTimeout(() => setPhase('ready'), 700) }
  const checkIn = (m: Member) => { setCheckins((v) => v + 1); setClub((v) => v + 1); setDone((d) => ({ ...d, [m.n]: hm(clock()) })) }

  const members = MEMBERS.map((m) => (m.st === 'expired' && settled.has(m.n) ? { ...m, st: 'active' as const } : m))

  const s: S = {
    members,
    es, b, t, club, checkins, hour: now?.getHours() ?? 13, mins: now ? now.getHours() * 60 + now.getMinutes() : 780, revenue, classes,
    today: classes.filter((c) => c.day === todayIdx).sort((a, c) => a.start - c.start), todayIdx, routines, payments,
    go, openMember: setMember, openPay: setPay, contacted, contact: (n) => setContacted((c) => new Set(c).add(n)), retrying,
    addSeat: (id) => setClasses((cs) => cs.map((c) => (c.id !== id ? c : c.taken < CLS[c.k].cap ? { ...c, taken: c.taken + 1 } : { ...c, wait: c.wait + 1 }))),
    moveClass: (id, start) => {
      const c = classes.find((x) => x.id === id)
      if (!c || start < 360 || start + c.dur > 1320) return false
      if (classes.some((o) => o.id !== id && o.day === c.day && CLS[o.k].room === CLS[c.k].room && start < o.start + o.dur && o.start < start + c.dur)) return false
      setClasses((cs) => cs.map((x) => (x.id === id ? { ...x, start } : x))); return true
    },
    toggleEx: (rid, ei) => setRoutines((rs) => rs.map((r) => (r.id !== rid ? r : { ...r, ex: r.ex.map((e, i) => (i === ei ? { ...e, d: !e.d } : e)) }))),
    dupRoutine: (id) => setRoutines((rs) => {
      const i = rs.findIndex((r) => r.id === id)
      if (i < 0 || rs.length >= 8) return rs
      const r = rs[i], copy: Routine = { ...r, id: `${r.id}-${rs.length}`, name: [`${r.name[0]} (copy)`, `${r.name[1]} (copia)`], fresh: true }
      return [...rs.slice(0, i + 1).map((x) => ({ ...x, fresh: false })), copy, ...rs.slice(i + 1).map((x) => ({ ...x, fresh: false }))]
    }),
    retry: (id) => {
      setRetrying((r) => new Set(r).add(id))
      setTimeout(() => {
        setRetrying((r) => { const n = new Set(r); n.delete(id); return n })
        setPayments((ps) => ps.map((p) => (p.id === id ? { ...p, st: 'paid', min: 0 } : p)))
        const p = payments.find((x) => x.id === id)
        if (p) { setRevenue((v) => v + PLAN_PRICE[p.plan]); setSettled((c) => new Set(c).add(p.who)) }
      }, 1300)
    },
  }

  /* Cobro desde la ficha: si el socio tiene uno fallido o pendiente se resuelve ese; si no, se anota uno nuevo en el libro. */
  const recordPayment = (m: Member) => {
    const open = payments.find((p) => p.who === m.n && p.st !== 'paid')
    const plan = open?.plan ?? m.plan
    setPayments((ps) => (open ? ps.map((p) => (p.id === open.id ? { ...p, st: 'paid', min: 0 } : p)) : [{ id: `m${ps.length}`, who: m.n, plan, st: 'paid', min: 0, fresh: true }, ...ps]))
    setRevenue((v) => v + PLAN_PRICE[plan]); setToast({ who: m.n, plan: b(PLAN_LABEL[plan]), amt: PLAN_PRICE[plan] })
    setCharged((c) => new Set(c).add(m.n)); setSettled((c) => new Set(c).add(m.n))
  }

  const sheet = member && (members.find((m) => m.n === member.n) ?? member)
  const dateStr = now ? `${(es ? ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'] : ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'])[now.getDay()]} · ${hm(now)}` : ''
  const kRows = members.filter((m) => !kq.trim() || m.n.toLowerCase().includes(kq.trim().toLowerCase()))

  return (
    <div className={`pd-root${play ? ' pd-first' : ''}`}>
      <div className="pd-app">
        <nav className="pd-surf pd-nav" aria-label={t('Sections', 'Secciones')}>
          <div className="pd-brand" aria-hidden><span className="pd-wm"><PulseMark height={28} /></span><span className="pd-iso"><PulseMark iso height={26} /></span></div>
          <div className="pd-tabs">
            {NAV.map(([k, ic, lab]) => <button key={k} type="button" className="pd-navb" data-tip={b(lab)} aria-current={view === k ? 'page' : undefined} onClick={() => go(k)}><Icon name={ic} size={22} /><span>{b(lab)}</span></button>)}
          </div>
          <div className="pd-me" title="Laura Méndez" aria-hidden>L</div>
        </nav>

        <div className="pd-wrap">
          {!online && <div className="pd-off" role="status"><Icon name="wifi-off" size={18} /> {t(`Offline: showing data from ${sync}`, `Sin conexión: mostrando datos de las ${sync}`)}</div>}
          <header className="pd-head">
            <div><div className="pd-mbrand" aria-hidden><PulseMark height={28} /></div><div className="pd-date">{dateStr || ' '}</div><h1>{b(TITLES[view])}</h1></div>
            <div className="pd-tools">
              <span className="pd-live"><i />{t('Live', 'En vivo')}</span>
              <div style={{ position: 'relative' }}>
                <button type="button" className="pd-ibtn" aria-label={t('Notifications', 'Notificaciones')} aria-expanded={notifOpen} onClick={() => setNotifOpen((o) => !o)}><Icon name="bell" size={22} /><span className="pd-badge">4</span></button>
                {notifOpen && (
                  <div className="pd-surf pd-drop" role="region" aria-label={t('Notifications', 'Notificaciones')}>
                    {NOTIFS.map(([ic, tt, mins]) => <div className="pd-n" key={ic}><span className="pd-ico"><Icon name={ic} size={18} /></span><div className="pd-who"><b style={{ whiteSpace: 'normal' }}>{b(tt)}</b><span>{ago(+mins, es)}</span></div></div>)}
                  </div>
                )}
              </div>
              <button type="button" className="pd-cta" onClick={() => { setKiosk(true); setNotifOpen(false) }} aria-label={t('Log check-in', 'Registrar check-in')}><Icon name="plus" size={18} /><span>{t('Log check-in', 'Registrar check-in')}</span></button>
              <Link href="/demos/pulse-login" className="pd-ibtn" aria-label={t('Sign out', 'Cerrar sesión')} title={t('Sign out', 'Cerrar sesión')}><Icon name="log-out" size={22} /></Link>
            </div>
          </header>

          <main id="pd-main" aria-live="off">
            {phase === 'loading' && <Skeleton view={view} label={t('Loading', 'Cargando')} />}
            {phase === 'error' && <ErrorBox msg={b(ERR[view])} retry={retryLoad} label={t('Retry', 'Reintentar')} />}
            {phase === 'ready' && !hold && (
              <>
                {view === 'panel' && <PanelView s={s} />}
                {view === 'miembros' && <MembersView s={s} />}
                {view === 'agenda' && <AgendaView s={s} />}
                {view === 'rutinas' && <RoutinesView s={s} />}
                {view === 'pagos' && <PaymentsView s={s} />}
              </>
            )}
            {phase === 'ready' && hold && <Skeleton view={view} label={t('Loading', 'Cargando')} />}
          </main>
        </div>
      </div>

      {toast && (
        <div className={`pd-surf pd-toast${toast.out ? ' out' : ''}`} role="status">
          <span className="pd-ico"><Icon name="dollar-sign" size={18} /></span>
          <div className="pd-who"><b>{t('Payment received', 'Pago recibido')} · ${toast.amt}</b><span>{toast.who} · {t(`${toast.plan} plan`, `Plan ${toast.plan}`)}</span></div>
        </div>
      )}

      {sheet && (
        <Dialog label={sheet.n} className="pd-sheet" onClose={() => setMember(null)} closeLabel={t('Close', 'Cerrar')}>
          <div className="pd-sheet-h">
            <span className="pd-av" style={{ width: 52, height: 52 }}>{initials(sheet.n)[0]}</span>
            <div className="pd-who" style={{ paddingRight: 44 }}><b style={{ font: '600 17px var(--f-display)' }}>{sheet.n}</b><span>{sheet.e}</span><div style={{ marginTop: 8 }}><span className={`pd-chip ${sheet.st === 'active' ? 'ok' : sheet.st === 'expired' ? 'bad' : ''}`}>{b(ST_LABEL[sheet.st])}</span></div></div>
          </div>
          <div className="pd-sheet-b">
            <div className="pd-stats" style={{ gridTemplateColumns: 'repeat(3,minmax(0,1fr))' }}>
              {[[String(8 + (sheet.n.length % 12)), t('Visits / month', 'Visitas / mes')], [String(sheet.streak), t('Streak (days)', 'Racha (días)')], [`$${PLAN_PRICE[sheet.plan]}`, t(`${b(PLAN_LABEL[sheet.plan])} plan`, `Plan ${b(PLAN_LABEL[sheet.plan])}`)]].map(([v, l]) => <div key={l} className="pd-box" style={{ padding: 12, textAlign: 'center' }}><div style={{ font: '500 20px var(--f-mono)' }}>{v}</div><div style={{ fontSize: 12, color: 'var(--mute)' }}>{l}</div></div>)}
            </div>
            <div className="pd-dots" role="img" aria-label={`${sheet.days.filter(Boolean).length}/7`}>{sheet.days.map((d, i) => <i key={i} className={d ? 'on' : ''} />)}</div>
            <div>
              <div className="pd-k" style={{ marginBottom: 8 }}>{t('Recent payments', 'Últimos pagos')}</div>
              {payments.filter((p) => p.who === sheet.n && p.st === 'paid').map((p) => <div className="pd-row" key={p.id} style={{ padding: '10px 0', borderTop: '1px solid var(--line)' }}><span>{t(`${b(PLAN_LABEL[p.plan])} fee`, `Cuota ${b(PLAN_LABEL[p.plan])}`)} · {p.min < 1440 ? t('today', 'hoy') : ago(p.min, es)}</span><span className="pd-amt">${PLAN_PRICE[p.plan]}</span></div>)}
              {/* un cobro de este mes en el libro (pagado, pendiente o fallido) es la cuota de diciembre; un socio nuevo aún no tiene meses anteriores */}
              {['Dec', 'Nov', 'Oct'].map((m, i) => (sheet.st === 'new' || (i === 0 && payments.some((p) => p.who === sheet.n))) ? null : <div className="pd-row" key={m} style={{ padding: '10px 0', borderTop: '1px solid var(--line)' }}><span>{t(`${b(PLAN_LABEL[sheet.plan])} fee`, `Cuota ${b(PLAN_LABEL[sheet.plan])}`)} · 5 {es ? ['dic', 'nov', 'oct'][i] : m}</span><span className="pd-amt">${PLAN_PRICE[sheet.plan]}</span></div>)}
            </div>
            <div style={{ display: 'flex', gap: 10, marginTop: 'auto' }}><button type="button" className="pd-btn solid" style={{ flex: 1 }} onClick={() => recordPayment(sheet)} disabled={charged.has(sheet.n) || payments.some((p) => p.who === sheet.n && retrying.has(p.id))}>{charged.has(sheet.n) ? <><Icon name="check" size={16} /> {t('Payment recorded', 'Cobro registrado')}</> : t('Record payment', 'Registrar cobro')}</button>
              <button type="button" className="pd-btn" onClick={() => s.contact(sheet.n)} aria-pressed={contacted.has(sheet.n)} disabled={contacted.has(sheet.n)}>{contacted.has(sheet.n) ? <><Icon name="check" size={16} /> {t('Sent', 'Enviado')}</> : t('Message', 'Mensaje')}</button></div>
          </div>
        </Dialog>
      )}

      {pay && (
        <Dialog label={pay.who} className="pd-sheet" onClose={() => setPay(null)} closeLabel={t('Close', 'Cerrar')}>
          <div className="pd-sheet-h"><span className="pd-av" style={{ width: 52, height: 52 }}>{initials(pay.who)[0]}</span><div className="pd-who" style={{ paddingRight: 44 }}><b style={{ font: '600 17px var(--f-display)' }}>{pay.who}</b><span>{ago(pay.min, es)}</span></div></div>
          <div className="pd-sheet-b">
            <div className="pd-mid" style={{ fontFamily: 'var(--f-mono)' }}>${PLAN_PRICE[pay.plan]}</div>
            {[[t('Plan', 'Plan'), b(PLAN_LABEL[pay.plan])], [t('Status', 'Estado'), pay.st === 'paid' ? t('Paid', 'Pagado') : pay.st === 'pending' ? t('Pending', 'Pendiente') : t('Failed', 'Fallido')], [t('Method', 'Método'), 'Visa ·· 4242'], [t('Reference', 'Referencia'), pay.id.toUpperCase() + '-2026']].map(([k, v]) => <div className="pd-row" key={k} style={{ padding: '10px 0', borderTop: '1px solid var(--line)' }}><span className="pd-k">{k}</span><span>{v}</span></div>)}
          </div>
        </Dialog>
      )}

      {kiosk && (
        <Dialog label={t('Member check-in', 'Check-in de socios')} className="pd-modal" onClose={() => setKiosk(false)} closeLabel={t('Close', 'Cerrar')}>
          <div className="pd-qr">
            <span className="pd-k">{t('Member check-in', 'Check-in de socios')}</span>
            <div className="pd-qr-box"><Icon name="qr-code" size={104} /></div>
            <b>{t('Scan your QR to get in', 'Escanea tu QR para ingresar')}</b>
            <span style={{ color: 'var(--mute)', fontSize: 13 }}>{t('or pick the member →', 'o elige al socio →')}</span>
          </div>
          <div style={{ padding: '22px 22px 18px', display: 'flex', flexDirection: 'column', gap: 12, minWidth: 0 }}>
            <label className="pd-search" style={{ marginRight: 48 }}><Icon name="search" size={18} /><span className="pd-sr">{t('Search member', 'Buscar socio')}</span><input value={kq} onChange={(e) => setKq(e.target.value)} placeholder={t('Search member by name…', 'Buscar socio por nombre…')} /></label>
            <div style={{ overflowY: 'auto', maxHeight: 320, display: 'flex', flexDirection: 'column', gap: 4 }}>
              {kRows.map((m) => (
                <button key={m.n} type="button" className="pd-pay-main" style={{ flex: '0 0 auto' }} onClick={() => checkIn(m)} disabled={!!done[m.n]}>
                  <span className="pd-av">{initials(m.n)[0]}</span><span className="pd-who"><b>{m.n}</b><span>{b(PLAN_LABEL[m.plan])}</span></span>
                  {done[m.n] ? <span className="pd-chip ok"><Icon name="check" size={14} /> {done[m.n]}</span> : <span className="pd-chip">{t('Check in', 'Registrar')}</span>}
                </button>
              ))}
            </div>
          </div>
        </Dialog>
      )}
    </div>
  )
}
