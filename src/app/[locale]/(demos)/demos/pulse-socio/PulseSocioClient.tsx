/* eslint-disable @next/next/no-img-element -- webp locales ya optimizados (<= 40 KB) */
'use client'

import dynamic from 'next/dynamic'
import { Link } from '@/i18n/navigation'
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { isFine, isStill } from '@/components/home/fx/caps'
import { useGlbMount } from '../_fx/useGlbMount'
import { useVisibleInterval } from '../useVisibleInterval'
import type { DemoLang } from '../types'
import type { CardCtl, CardText } from './CardScene'
import { qrMatrix } from './qr'
import { PIcon, hasPIcon } from '../pulse-landing/pulseIcons'
import PulseMark from '../pulse-landing/PulseMark'
import { CLS, INITIAL_CLASSES, PLAN_LABEL, PLAN_PRICE, clubClock, type Plan } from '../pulse-dashboard/data'

const GlbStage = dynamic(() => import('../_fx/GlbStage'), { ssr: false })
const CardScene = dynamic(() => import('./CardScene'), { ssr: false })

/* ============================================================
   PULSE · app del socio. Mismo sistema D1 que el panel: grafito, carbón, marfil; la lima solo marca la acción principal y el dato vivo.
   Tarjeta de socio 3D que se voltea al QR · racha de 7 días · rutina por series con «Rutina terminada»
   · clases con barra de aforo y ticket QR · progreso corporal · pagos. Bilingüe (es/en).
   ============================================================ */
const A3D = '/demos/pulse/3d/'

type View = 'inicio' | 'clases' | 'rutina' | 'pagos'

/* ---- iconos de interfaz (lucide, trazo 1,75 y extremos redondos) ---- */
const ICONS: Record<string, ReactNode> = {
  home: (<><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" /><polyline points="9 22 9 12 15 12 15 22" /></>),
  classes: (<><path d="M8 2v4M16 2v4" /><rect width="18" height="18" x="3" y="4" rx="2" /><path d="M3 10h18" /></>),
  dumbbell: (<><path d="M14.4 14.4 9.6 9.6" /><path d="M18.657 21.485a2 2 0 1 1-2.829-2.828l-1.767 1.768a2 2 0 1 1-2.829-2.829l6.364-6.364a2 2 0 1 1 2.829 2.829l-1.768 1.767a2 2 0 1 1 2.828 2.829z" /><path d="m21.5 21.5-1.4-1.4M3.9 3.9 2.5 2.5" /><path d="M6.404 12.768a2 2 0 1 1-2.829-2.829l1.768-1.767a2 2 0 1 1-2.828-2.829l2.828-2.828a2 2 0 1 1 2.829 2.828l1.767-1.768a2 2 0 1 1 2.829 2.829z" /></>),
  card: (<><rect width="20" height="14" x="2" y="5" rx="2" /><line x1="2" x2="22" y1="10" y2="10" /></>),
  bell: (<><path d="M10.268 21a2 2 0 0 0 3.464 0" /><path d="M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326" /></>),
  check: <path d="M20 6 9 17l-5-5" />,
  download: (<><path d="M12 15V3" /><path d="m7 10 5 5 5-5" /><path d="M5 21h14" /></>),
  flip: (<><path d="M3 12a9 9 0 0 1 15-6.7L21 8" /><path d="M21 3v5h-5" /><path d="M21 12a9 9 0 0 1-15 6.7L3 16" /><path d="M3 21v-5h5" /></>),
  wifi: (<><path d="M5 12.55a11 11 0 0 1 14.08 0" /><path d="M8.53 16.11a6 6 0 0 1 6.95 0" /><path d="M12 20h.01" /></>),
}
/* Contorno de ps-marco-ticket-perforado.svg en línea: bordes rectos que crecen y dos muescas laterales de radio fijo (14 px), centradas. */
function TicketFrame() {
  const line = (cls: string, v: boolean) => (
    <svg className={cls} viewBox={v ? '0 0 2 100' : '0 0 100 2'} preserveAspectRatio="none" fill="none" stroke="currentColor" strokeWidth="2">
      <path d={v ? 'M1 0V100' : 'M0 1H100'} vectorEffect="non-scaling-stroke" />
    </svg>
  )
  return (
    <div className="ps-tkf" aria-hidden>
      {line('ps-tkf-t', false)}
      {line('ps-tkf-b', false)}
      {(['l', 'r'] as const).map((k) => (
        <div key={k} className={`ps-tkf-${k}`}>
          {line('', true)}
          <svg viewBox="0 0 16 28" width="16" height="28" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d={k === 'l' ? 'M1 0A14 14 0 0 1 1 28' : 'M15 0A14 14 0 0 0 15 28'} /></svg>
          {line('', true)}
        </div>
      ))}
    </div>
  )
}
function Icon({ name, size = 20 }: { name: string; size?: number }) {
  if (hasPIcon(name)) return <PIcon name={name} size={size} />
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" aria-hidden>{ICONS[name]}</svg>
}

/* ---- QR de check-in (generado en código: qr.ts) ---- */
function Qr({ text, state = 'idle' }: { text: string; state?: 'idle' | 'scan' | 'ok' }) {
  const d = useMemo(() => {
    const m = qrMatrix(text), q = 4
    return m.map((r, y) => r.map((v, x) => (v ? `M${x + q} ${y + q}h1v1h-1z` : '')).join('')).join('')
  }, [text])
  return (
    <svg className="ps-qr" data-s={state} viewBox="0 0 29 29" role="img" aria-label={`QR ${text}`} shapeRendering="crispEdges">
      <rect width="29" height="29" rx="1.2" fill="#F2EFE9" />
      <path d={d} fill="#0D0E10" />
    </svg>
  )
}

/* ---- datos (lógica, nombres propios, cifras) ---- */
/* Misma agenda que el panel del personal (`INITIAL_CLASSES`); `n` indexa los textos `t.classes` y `t.rooms`. `dow`: 0 = lunes. */
const CLASS_KEYS = ['hiit', 'spin', 'func', 'yoga', 'str', 'box']
const classesOn = (dow: number) => INITIAL_CLASSES.filter((c) => c.day === dow).sort((a, b) => a.start - b.start)
  .map((c) => ({ n: CLASS_KEYS.indexOf(c.k), coach: c.coach, start: c.start, time: hhmm(c.start), cap: CLS[c.k].cap, taken: c.taken }))
const hhmm = (m: number) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`
const dowOf = (d: Date) => (d.getDay() + 6) % 7
const minsNow = (d: Date) => d.getHours() * 60 + d.getMinutes()
// ponytail: la rutina de hoy vive en el cliente; en un producto real llega de la API del coach.
const EX = [
  { reps: 8, kg: 60, sets: 4 }, { reps: 10, kg: 50, sets: 4 }, { reps: 8, kg: 35, sets: 4 }, { reps: 8, kg: 72, sets: 3 },
]
const START_SETS = [[true, true, false, false], [false, false, false, false], [false, false, false, false], [false, false, false]]
const WEIGHT = [78.4, 78.0, 77.9, 77.2, 77.0, 76.6, 76.5, 76.1, 75.8, 75.6, 75.2, 74.9]
const FAT = [21.8, 21.5, 21.2, 20.9, 20.6, 20.1, 19.8, 19.6, 19.2, 18.9, 18.6, 18.4]
const MUSCLE = [33.1, 33.2, 33.4, 33.5, 33.7, 33.8, 34.0, 34.1, 34.3, 34.4, 34.6, 34.8]
const MEMBER_NO = '0042'
const CARDS = [{ brand: 'Visa', last: '4821', exp: '09/28' }, { brand: 'Mastercard', last: '1174', exp: '03/29' }] // ficticias: nunca se piden números
const FAIL_ONCE = 4 // demo del estado «error al reservar»: «Fuerza total» falla la primera vez

const T = {
  es: {
    gym: 'Gimnasio Norte', venue: 'Sede', site: 'Gimnasio Norte · Centro · abierto hasta 22:00', socio: 'Socio', planName: (p: string) => `Plan ${p}`, close: 'Cerrar', unread: 'sin leer', pickPlan: 'Elige tu plan', pickCard: 'Elige cómo pagar', current: 'Actual', invoice: 'Factura',
    nav: ['Inicio', 'Clases', 'Mi rutina', 'Mis pagos'], navS: ['Inicio', 'Clases', 'Rutina', 'Pagos'], navLabel: 'Principal', logout: 'Cerrar sesión',
    hi: 'Hola, Sofía', since: 'Socia desde sep 2026', name: 'SOFÍA MARÍN',
    flip: 'Voltear tarjeta', flipHint: 'Toca la tarjeta para ver tu QR', cardAlt: 'Tarjeta de socio PULSE',
    turnstile: 'Pasar por el torniquete', again: 'Repetir check-in', checkin: 'Check-in', offline: 'Tu QR funciona sin conexión', offlineNow: 'Sin conexión: tu QR sigue funcionando',
    streak: 'Racha', days: 'días', streakNote: 'Completa tu rutina y se marca el día de hoy', streakDone: 'Hoy marcado · tu mejor marca', dayL: ['D', 'L', 'M', 'X', 'J', 'V', 'S'], discOn: 'entrenado', discOff: 'sin entrenar', discToday: 'hoy',
    today: 'Hoy', routineName: 'Tren superior', mins: '52 min', level: 'Intermedio', series: 'series', set: 'Serie',
    exNames: ['Press de banca', 'Remo con barra', 'Press militar', 'Dominadas'], bodyweight: 'peso corporal', max: 'máx',
    done: 'Rutina terminada', moved: 'kg movidos', edit: 'Editar series', setsDone: 'series',
    next: 'Tu próxima clase', ticket: 'Ver ticket', todayClub: 'Hoy en el club', live: 'en vivo', inClub: 'en el club',
    classes: ['Funcional HIIT', 'Spinning', 'Entrenamiento funcional', 'Yoga Flow', 'Fuerza total', 'Boxeo'],
    rooms: ['Sala 2', 'Sala ciclo', 'Zona funcional', 'Estudio', 'Sala 1', 'Ring'],
    clsTitle: 'Clases', clsSub: 'Elige día y hora', book: 'Reservar', booking: 'Reservando…', booked: 'Reservada', cancel: 'Cancelar', full: 'Llena', near: 'Casi llena', over: 'Cerrada', tomorrow: 'Mañana', open: 'Libre', wait: 'Lista de espera', waitIn: 'Lista de espera · eres el 3',
    spot: 'Plaza', free: 'libres', err: 'No se pudo reservar. Tu plaza sigue libre.', retry: 'Reintentar', min50: '50 min', hoy: 'Hoy', ticketLbl: 'Ticket de reserva',
    wd: ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'],
    rutTitle: 'Mi rutina', rutSub: 'Progreso corporal · últimas 12 semanas', weeks: '12 sem', weight: 'Peso', fat: 'Grasa corporal', muscle: 'Masa muscular', wk: 'semanas',
    prs: 'Récords personales', pr1: '1RM', upNext: 'Próximas rutinas', legs: 'Piernas', core: 'Core y cardio', legsM: '58 min · Avanzado', coreM: '35 min · Principiante',
    prsRows: [['Press de banca', '92,5 kg', '+2,5', '3 dic'], ['Sentadilla', '130 kg', '+5', '28 nov'], ['Peso muerto', '155 kg', '+5', '21 nov'], ['Dominadas', '+12 kg', '+2', '9 nov']],
    payTitle: 'Mis pagos', paySub: 'Tu membresía y tus cobros', upToDate: 'Al día', perMonth: '/mes', nextCharge: 'Próximo cobro', nextDate: '5 ene 2027', cardSaved: 'Tarjeta guardada', cardEnd: (d: string) => `vence ${d}`, changeCard: 'Cambiar método', changePlan: 'Cambiar plan', invoices: 'Facturas', paid: 'Pagada', dl: 'Descargar factura', dlDone: 'Descargada',
    pays: [['Cuota mensual · Elite', '5 dic 2026', '$89', 'F-2026-12'], ['Cuota mensual · Elite', '5 nov 2026', '$89', 'F-2026-11'], ['Cuota mensual · Elite', '5 oct 2026', '$89', 'F-2026-10'], ['Cuota mensual · Pro', '5 sep 2026', '$59', 'F-2026-09'], ['Matrícula de ingreso', '2 sep 2026', '$40', 'F-2026-08']],
    notif: 'Notificaciones', loading: 'Cargando tu tarjeta',
  },
  en: {
    gym: 'North Gym', venue: 'Location', site: 'North Gym · Downtown · open until 10 pm', socio: 'Member', planName: (p: string) => `${p} Plan`, close: 'Close', unread: 'unread', pickPlan: 'Choose your plan', pickCard: 'Choose how to pay', current: 'Current', invoice: 'Invoice',
    nav: ['Home', 'Classes', 'My workout', 'My payments'], navS: ['Home', 'Classes', 'Workout', 'Payments'], navLabel: 'Main', logout: 'Sign out',
    hi: 'Hi, Sofía', since: 'Member since Sep 2026', name: 'SOFÍA MARÍN',
    flip: 'Flip card', flipHint: 'Tap the card to see your QR', cardAlt: 'PULSE member card',
    turnstile: 'Walk through the turnstile', again: 'Check in again', checkin: 'Check-in', offline: 'Your QR works offline', offlineNow: 'Offline: your QR still works',
    streak: 'Streak', days: 'days', streakNote: 'Finish your workout to check off today', streakDone: 'Today checked off · your best yet', dayL: ['S', 'M', 'T', 'W', 'T', 'F', 'S'], discOn: 'trained', discOff: 'rest', discToday: 'today',
    today: 'Today', routineName: 'Upper body', mins: '52 min', level: 'Intermediate', series: 'sets', set: 'Set',
    exNames: ['Bench press', 'Barbell row', 'Overhead press', 'Pull-ups'], bodyweight: 'bodyweight', max: 'max',
    done: 'Workout complete', moved: 'kg moved', edit: 'Edit sets', setsDone: 'sets',
    next: 'Your next class', ticket: 'View ticket', todayClub: 'In the club today', live: 'live', inClub: 'in the club',
    classes: ['Functional HIIT', 'Spinning', 'Functional training', 'Yoga Flow', 'Total Strength', 'Boxing'],
    rooms: ['Room 2', 'Cycle room', 'Functional zone', 'Studio', 'Room 1', 'Ring'],
    clsTitle: 'Classes', clsSub: 'Pick a day and a time', book: 'Book', booking: 'Booking…', booked: 'Booked', cancel: 'Cancel', full: 'Full', near: 'Almost full', over: 'Closed', tomorrow: 'Tomorrow', open: 'Open', wait: 'Waitlist', waitIn: "Waitlist · you're #3",
    spot: 'Spot', free: 'left', err: "Couldn't book. Your spot is still open.", retry: 'Try again', min50: '50 min', hoy: 'Today', ticketLbl: 'Booking ticket',
    wd: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
    rutTitle: 'My workout', rutSub: 'Body progress · last 12 weeks', weeks: '12 wk', weight: 'Weight', fat: 'Body fat', muscle: 'Muscle mass', wk: 'weeks',
    prs: 'Personal records', pr1: '1RM', upNext: 'Up next', legs: 'Legs', core: 'Core & cardio', legsM: '58 min · Advanced', coreM: '35 min · Beginner',
    prsRows: [['Bench press', '92.5 kg', '+2.5', 'Dec 3'], ['Squat', '130 kg', '+5', 'Nov 28'], ['Deadlift', '155 kg', '+5', 'Nov 21'], ['Pull-ups', '+12 kg', '+2', 'Nov 9']],
    payTitle: 'My payments', paySub: 'Your membership and billing', upToDate: 'Up to date', perMonth: '/mo', nextCharge: 'Next charge', nextDate: 'Jan 5, 2027', cardSaved: 'Saved card', cardEnd: (d: string) => `expires ${d}`, changeCard: 'Change method', changePlan: 'Change plan', invoices: 'Invoices', paid: 'Paid', dl: 'Download invoice', dlDone: 'Downloaded',
    pays: [['Monthly fee · Elite', 'Dec 5, 2026', '$89', 'F-2026-12'], ['Monthly fee · Elite', 'Nov 5, 2026', '$89', 'F-2026-11'], ['Monthly fee · Elite', 'Oct 5, 2026', '$89', 'F-2026-10'], ['Monthly fee · Pro', 'Sep 5, 2026', '$59', 'F-2026-09'], ['Enrollment fee', 'Sep 2, 2026', '$40', 'F-2026-08']],
    notif: 'Notifications', loading: 'Loading your card',
  },
} as const

const nf = (n: number, lang: DemoLang, d = 0) => n.toLocaleString(lang === 'es' ? 'es-ES' : 'en-US', { minimumFractionDigits: d, maximumFractionDigits: d, useGrouping: 'always' as unknown as boolean })

/* ---- traza de progreso ---- */
function Trace({ data, label }: { data: number[]; label: string }) {
  const lo = Math.min(...data), hi = Math.max(...data), pad = (hi - lo) * 0.18 || 1
  const pts = data.map((v, i) => [(i / (data.length - 1)) * 296 + 2, 8 + (1 - (v - lo + pad) / (hi - lo + pad * 2)) * 64] as const)
  const d = pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join('')
  const [lx, ly] = pts[pts.length - 1]
  return (
    <svg className="ps-trace" viewBox="0 0 300 80" preserveAspectRatio="none" role="img" aria-label={label}>
      <path d={d} className="ps-trace-line" pathLength={1} />
      <circle cx={lx} cy={ly} r="3.2" className="ps-trace-dot" vectorEffect="non-scaling-stroke" />
    </svg>
  )
}

type Book = 'booked' | 'wait' | 'busy' | 'error'

export default function PulseSocioClient({ lang }: { lang: DemoLang }) {
  const t = T[lang]
  const [view, setView] = useState<View>('inicio')
  const [ready, setReady] = useState(false)
  const [sets, setSets] = useState<boolean[][]>(START_SETS)
  const [editing, setEditing] = useState(false)
  const [flip, setFlip] = useState(false)
  const [ci, setCi] = useState<'idle' | 'scan' | 'ok'>('idle')
  const [ciAt, setCiAt] = useState('')
  const [online, setOnline] = useState(true)
  const [day, setDay] = useState(0)
  const [bk, setBk] = useState<Record<string, Book>>({})
  const [nx, setNx] = useState({ d: 0, i: 3 }) // la reserva de muestra: la próxima clase según el reloj del club
  const failed = useRef(false)
  const [dl, setDl] = useState<number | null>(null)
  const [aforo, setAforo] = useState(147)
  const [today, setToday] = useState<Date | null>(null) // la fecha real se fija en el cliente: sin desajuste de hidratación
  useEffect(() => {
    const now = clubClock(), i = classesOn(dowOf(now)).findIndex((c) => c.start > minsNow(now))
    const n = i < 0 ? { d: 1, i: 0 } : { d: 0, i }
    setToday(now); setNx(n); setDay(n.d); setBk({ [`${n.d}-${n.i}`]: 'booked' })
  }, [])
  const classesFor = (d: number) => classesOn(((today ? dowOf(today) : 0) + d) % 7)
  const isPast = (d: number, i: number) => !!today && d === 0 && classesFor(0)[i].start <= minsNow(today)
  const nxKey = `${nx.d}-${nx.i}`, nxC = classesFor(nx.d)[nx.i], nxTime = `${nx.d ? `${t.tomorrow} ` : ''}${nxC.time}`
  const [plan, setPlan] = useState<Plan>('Elite')
  const [card, setCard] = useState(0)
  const [dialog, setDialog] = useState<'plan' | 'card' | null>(null)
  const [notif, setNotif] = useState(false)
  const [read, setRead] = useState(false)
  const actsRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!notif) return
    const off = (e: Event) => { if (e instanceof KeyboardEvent ? e.key === 'Escape' : !actsRef.current?.contains(e.target as Node)) setNotif(false) }
    addEventListener('keydown', off); addEventListener('pointerdown', off)
    return () => { removeEventListener('keydown', off); removeEventListener('pointerdown', off) }
  }, [notif])

  // Primer pintado: la silueta de la tarjeta y líneas (estado «cargando»); con movimiento reducido, directo.
  useEffect(() => { const id = window.setTimeout(() => setReady(true), isStill() ? 0 : 650); return () => clearTimeout(id) }, [])
  useEffect(() => {
    const on = () => setOnline(navigator.onLine)
    on(); window.addEventListener('online', on); window.addEventListener('offline', on)
    return () => { window.removeEventListener('online', on); window.removeEventListener('offline', on) }
  }, [])
  useVisibleInterval(() => setAforo((a) => Math.max(120, Math.min(190, a + Math.round(Math.random() * 6 - 3)))), 4000)

  // Entrada en vivo: solo la primera vez que se pinta Inicio en esta carga.
  const seen = useRef(false)
  const live = !seen.current
  useEffect(() => { if (ready && view === 'inicio') seen.current = true }, [ready, view])

  const total = sets.flat().length, doneN = sets.flat().filter(Boolean).length
  const complete = doneN === total
  const moved = sets.reduce((a, row, i) => a + row.filter(Boolean).length * EX[i].reps * EX[i].kg, 0)
  const showSummary = complete && !editing
  const toggle = (e: number, s: number) => { setSets((p) => p.map((r, i) => (i === e ? r.map((v, j) => (j === s ? !v : v)) : r))); setEditing(false) }

  const cls = classesFor(day)

  const checkIn = () => {
    setFlip(true); setCi('scan')
    window.setTimeout(() => { setCiAt(clubClock().toTimeString().slice(0, 5)); setCi('ok') }, 1500)
  }

  const bookClass = (i: number) => {
    const k = `${day}-${i}`
    const c = classesFor(day)[i]
    if (c.taken >= c.cap) { setBk((p) => ({ ...p, [k]: 'wait' })); return }
    setBk((p) => ({ ...p, [k]: 'busy' }))
    window.setTimeout(() => {
      if (c.n === FAIL_ONCE && !failed.current) { failed.current = true; setBk((p) => ({ ...p, [k]: 'error' })); return }
      setBk((p) => ({ ...p, [k]: 'booked' }))
    }, 700)
  }
  const unbook = (i: number) => setBk((p) => { const n = { ...p }; delete n[`${day}-${i}`]; return n })

  const planName = t.planName(PLAN_LABEL[plan][lang === 'es' ? 1 : 0])
  const price = `$${PLAN_PRICE[plan]}`
  const notices: [string, string, string][] = [
    ...(bk[nxKey] === 'booked' ? [['classes', `${t.next} · ${nxTime}`, `${t.classes[nxC.n]} · ${t.rooms[nxC.n]}`] as [string, string, string]] : []),
    ['card', `${t.nextCharge} · ${t.nextDate}`, `${planName} · ${price}`],
    ['check', `${t.invoice} ${t.pays[0][3]} · ${t.paid}`, `${t.pays[0][1]} · ${t.pays[0][2]}`],
  ]
  /* comprobante en texto: la demo no tiene PDF real */
  const download = (i: number) => {
    const [concept, date, amount, no] = t.pays[i]
    const url = URL.createObjectURL(new Blob([`PULSE · ${t.gym}\n${t.invoice} ${no}\n${concept}\n${date} · ${amount} · ${t.paid}\nDemo\n`], { type: 'text/plain' }))
    Object.assign(document.createElement('a'), { href: url, download: `${no}.txt` }).click()
    URL.revokeObjectURL(url)
    setDl(i); window.setTimeout(() => setDl((v) => (v === i ? null : v)), 1600)
  }

  const idx = ['inicio', 'clases', 'rutina', 'pagos'].indexOf(view)
  const tabs = (cls2: string) => (
    <nav className={`ps-nav ps-surf ${cls2}`} aria-label={t.navLabel} style={{ ['--i' as string]: idx }}>
      <span className="ps-ind" aria-hidden />
      {(['inicio', 'clases', 'rutina', 'pagos'] as View[]).map((k, n) => (
        <button key={k} type="button" className="ps-tab" aria-current={view === k ? 'page' : undefined} onClick={() => setView(k)}>
          <Icon name={['home', 'classes', 'dumbbell', 'card'][n]} size={20} />
          <span className="ps-l">{t.nav[n]}</span><span className="ps-s">{t.navS[n]}</span>
        </button>
      ))}
    </nav>
  )

  /* ---------------- caras de la tarjeta (HTML sobre el plano, 342×216) ---------------- */
  const cardText: CardText = { name: t.name, sub: `N.º ${MEMBER_NO} · ${planName.toUpperCase()}`, checkin: t.checkin, code: `${MEMBER_NO}-1187`, offline: t.offline, qr: `PULSE-${MEMBER_NO}-ELITE` }
  const back = (
    <div className="ps-face ps-face-b">
      <div className="ps-qrbox"><Qr text={`PULSE-${MEMBER_NO}-ELITE`} state={ci} /></div>
      <div className="ps-qrtxt">
        <span className="ps-kick">{t.checkin}</span>
        <span className="ps-mono ps-code">{MEMBER_NO}-1187</span>
        <span className="ps-off"><Icon name="wifi" size={14} />{t.offline}</span>
      </div>
    </div>
  )

  return (
    <div className="ps" data-lang={lang}>
      <style>{CSS}</style>
      {/* Cabecera: escritorio = barra con pestañas; móvil = marca + acciones (las pestañas van abajo) */}
      <header className="ps-top">
        <div className="ps-brand"><PulseMark height={20} /><span className="ps-gym">{t.gym}</span><span className="ps-chip ps-surf">{t.socio}</span></div>
        {tabs('ps-nav-top ps-bar')}
        <div ref={actsRef} className="ps-acts">
          <button type="button" className="ps-ic ps-surf" aria-label={read ? t.notif : `${t.notif} (${t.unread})`} aria-expanded={notif} onClick={() => { setNotif((o) => !o); setRead(true) }}><Icon name="bell" size={18} />{!read && <i className="ps-dot" />}</button>
          {notif && (
            <div className="ps-drop ps-surf" role="region" aria-label={t.notif}>
              <ul>{notices.map(([ic, title, sub]) => <li key={title}><Icon name={ic} size={18} /><span><b>{title}</b><small>{sub}</small></span></li>)}</ul>
            </div>
          )}
          <div className="ps-me"><span className="ps-av">SM</span><span className="ps-who"><b>Sofía Marín</b><small>{planName}</small></span></div>
          <Link href="/demos/pulse-login" className="ps-ic ps-surf" aria-label={t.logout} title={t.logout}><Icon name="log-out" size={18} /></Link>
        </div>
      </header>
      {tabs('ps-nav-bot ps-bar')}

      <main className="ps-main">
        {!ready ? (
          <div className="ps-home" aria-busy="true" aria-label={t.loading}>
            <div className="ps-col-a"><div className="ps-skel ps-skel-card" /><div className="ps-skel ps-skel-l" /><div className="ps-skel ps-skel-l s" /></div>
            <div className="ps-col-b"><div className="ps-skel ps-skel-p" /></div>
            <div className="ps-col-c"><div className="ps-skel ps-skel-l" /><div className="ps-skel ps-skel-l s" /></div>
          </div>
        ) : (
          <div key={view} className="ps-view">
            {view === 'inicio' && (
              <div className="ps-home">
                <section className={`ps-col-a${live ? ' ps-in' : ''}`} style={{ ['--n' as string]: 0 }}>
                  <div className="ps-hello">
                    <h1 className="ps-disp">{t.hi}</h1>
                    <p>{t.since}</p>
                  </div>
                  <CardStage flip={flip} setFlip={setFlip} text={cardText} back={back} ci={ci} t={t} />
                  <div className="ps-ci">
                    <button type="button" className="ps-btn ps-btn-main" onClick={checkIn} disabled={ci === 'scan'}>{ci === 'ok' ? t.again : t.turnstile}</button>
                    <span className="ps-status ps-mono" role="status" aria-live="polite">
                      {ci === 'ok' ? <><i className="ps-ok" />{t.checkin} {ciAt} <Icon name="check" size={14} /></> : !online ? t.offlineNow : ci === 'scan' ? '…' : ''}
                    </span>
                  </div>
                  <div className="ps-streak ps-surf">
                    <span className="ps-kick">{t.streak}</span>
                    <div className="ps-streak-n">
                      <span className="ps-disp ps-big">{complete ? 13 : 12}</span>
                      <span className="ps-unit">{t.days}</span>
                    </div>
                    <div className="ps-week">
                      {t.dayL.map((dayLetter, i) => {
                        const on = i < 6 || complete
                        const l = today ? t.dayL[(today.getDay() + 1 + i) % 7] : dayLetter
                        return (
                          <span key={i} className="ps-dcol">
                            <span className="ps-mark" data-on={on} data-today={i === 6} role="img" aria-label={`${l}: ${i === 6 ? t.discToday : on ? t.discOn : t.discOff}`}>{on && <Icon name="check" size={16} />}</span>
                            <small data-t={i === 6}>{l}</small>
                          </span>
                        )
                      })}
                    </div>
                    <p className="ps-note">{complete ? t.streakDone : t.streakNote}</p>
                  </div>
                </section>

                <section className={`ps-col-b${live ? ' ps-in' : ''}`} style={{ ['--n' as string]: 1 }}>
                  <div className={`ps-routine ps-surf${showSummary ? ' is-done' : ''}`}>
                    <div className="ps-rhead">
                      <div>
                        <span className="ps-kick">{t.today}</span>
                        <h2 className="ps-disp">{t.routineName}</h2>
                        <span className="ps-meta">{t.mins} · {t.level}</span>
                      </div>
                      <span className="ps-count ps-mono">{doneN}/{total} {t.setsDone}</span>
                    </div>
                    <div className="ps-bar-p" aria-hidden><i style={{ transform: `scaleX(${doneN / total})` }} /></div>
                    {showSummary ? (
                      <div className="ps-summary">
                        <svg viewBox="0 0 48 48" width="72" height="72" fill="none" aria-hidden>
                          <circle className="ps-sc" cx="24" cy="24" r="22" pathLength={1} />
                          <path className="ps-sk" d="M 7 25 L 19 37 L 42 11" pathLength={1} />
                        </svg>
                        <h3 className="ps-disp">{t.done}</h3>
                        <p className="ps-moved"><span className="ps-disp">{nf(moved, lang)}</span> {t.moved}</p>
                        <button type="button" className="ps-btn ps-btn-g" onClick={() => setEditing(true)}>{t.edit}</button>
                      </div>
                    ) : (
                      <ul className="ps-ex">
                        {EX.map((e, ei) => (
                          <li key={ei}>
                            <div className="ps-exh">
                              <span className="ps-exn">{t.exNames[ei]}</span>
                              <span className="ps-mono ps-exd">{e.sets} × {ei === 3 ? t.max : e.reps} · {ei === 3 ? t.bodyweight : `${e.kg} kg`}</span>
                            </div>
                            <div className="ps-sets">
                              {sets[ei].map((on, si) => (
                                <button key={si} type="button" className="ps-set" aria-pressed={on} aria-label={`${t.exNames[ei]}, ${t.set} ${si + 1}/${e.sets}`} onClick={() => toggle(ei, si)}>
                                  {on ? <Icon name="check" size={18} /> : <span className="ps-mono">{si + 1}</span>}
                                </button>
                              ))}
                            </div>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </section>

                <section className={`ps-col-c${live ? ' ps-in' : ''}`} style={{ ['--n' as string]: 2 }}>
                  <div className="ps-next ps-surf">
                    <span className="ps-kick">{t.next}</span>
                    <div className="ps-next-t"><span className="ps-mono ps-time">{nxTime}</span><div><b>{t.classes[nxC.n]}</b><small>{t.rooms[nxC.n]} · {nxC.coach} · {t.min50}</small></div></div>
                    <button type="button" className="ps-btn ps-btn-g" onClick={() => { setDay(nx.d); setView('clases') }}>{bk[nxKey] === 'booked' ? t.ticket : t.book}</button>
                  </div>
                  <div className="ps-today ps-surf">
                    <span className="ps-kick">{t.todayClub}</span>
                    {classesFor(0).map((c, i) => ({ c, i })).slice(nx.d ? -3 : Math.min(nx.i, Math.max(0, classesFor(0).length - 3))).slice(0, 3).map(({ c, i }) => (
                      <div key={i} className="ps-mini"><span className="ps-mono">{c.time}</span><span className="ps-mn">{t.classes[c.n]}</span><span className="ps-mt"><Tube taken={c.taken} cap={c.cap} /><small>{isPast(0, i) ? t.over : t[level(c.taken, c.cap)]}</small></span></div>
                    ))}
                  </div>
                  <div className="ps-gymline ps-surf">
                    <span className="ps-kick">{t.venue}</span>
                    <p>{t.site}</p>
                    <div className="ps-gl-n"><b className="ps-mono">{aforo}</b><span className="ps-mono">{t.inClub}</span></div>
                    <div className="ps-aforo"><Tube taken={aforo} cap={220} /><span className="ps-mono">/ 220</span></div>
                  </div>
                </section>
              </div>
            )}

            {view === 'clases' && (
              <div className="ps-page">
                <h1 className="ps-disp ps-h1">{t.clsTitle}</h1>
                <p className="ps-sub">{t.clsSub}</p>
                <div className="ps-days" role="tablist" aria-label={t.clsTitle}>
                  {Array.from({ length: 14 }, (_, d) => {
                    const dt = new Date(today ?? 0)
                    dt.setDate(dt.getDate() + d)
                    return (
                      <button key={d} type="button" role="tab" aria-selected={day === d} className="ps-day" onClick={() => setDay(d)}>
                        <small>{d === 0 ? t.hoy : t.wd[dt.getDay()]}</small><span className="ps-mono">{dt.getDate()}</span>
                      </button>
                    )
                  })}
                </div>
                <ul className="ps-cls">
                  {cls.map((c, i) => {
                    const st = bk[`${day}-${i}`]
                    const full = c.taken >= c.cap
                    const taken = c.taken + (st === 'booked' && `${day}-${i}` !== nxKey ? 1 : 0)
                    return (
                      <li key={i} className="ps-cl ps-surf" data-st={st ?? (full ? 'full' : 'open')}>
                        <div className="ps-cl-r">
                          <span className="ps-mono ps-time">{c.time}</span>
                          <div className="ps-cl-n"><b>{t.classes[c.n]}</b><small>{t.rooms[c.n]} · {c.coach} · {t.min50}</small></div>
                          <div className="ps-cl-t"><Tube taken={Math.min(taken, c.cap)} cap={c.cap} /><small>{isPast(day, i) ? `${taken}/${c.cap}` : full ? t.full : `${level(taken, c.cap) === 'near' ? `${t.near} · ` : ''}${c.cap - taken} ${t.free}`}</small></div>
                          {st === 'booked' ? <button type="button" className="ps-btn ps-btn-ok" onClick={() => unbook(i)} aria-label={`${t.cancel}: ${t.classes[c.n]}`}><Icon name="check" size={16} />{t.booked}</button>
                            : st === 'wait' ? <button type="button" className="ps-btn ps-btn-w" disabled>{t.waitIn}</button>
                            : st === 'busy' ? <button type="button" className="ps-btn" disabled>{t.booking}</button>
                            : isPast(day, i) ? <button type="button" className="ps-btn ps-btn-g" disabled>{t.over}</button>
                            : <button type="button" className={`ps-btn${full ? ' ps-btn-w' : ''}`} onClick={() => bookClass(i)}>{full ? t.wait : st === 'error' ? t.retry : t.book}</button>}
                        </div>
                        {st === 'error' && <p className="ps-err" role="alert">{t.err}</p>}
                        <div className="ps-tk" data-open={st === 'booked'} aria-hidden={st !== 'booked'}>
                          <div className="ps-tk-in">
                            <div className="ps-ticket ps-surf">
                              <TicketFrame />
                              <div className="ps-qrbox s"><Qr text={`R-${MEMBER_NO}-${day}${i}${c.time.slice(0, 2)}`} /></div>
                              <div className="ps-tk-t">
                                <span className="ps-kick">{t.ticketLbl}</span>
                                <b>{t.classes[c.n]}</b>
                                <span className="ps-mono">{c.time} · {t.spot} {taken}</span>
                                <button type="button" className="ps-lnk" onClick={() => unbook(i)} tabIndex={st === 'booked' ? 0 : -1}>{t.cancel}</button>
                              </div>
                            </div>
                          </div>
                        </div>
                      </li>
                    )
                  })}
                </ul>
              </div>
            )}

            {view === 'rutina' && (
              <div className="ps-page">
                <h1 className="ps-disp ps-h1">{t.rutTitle}</h1>
                <p className="ps-sub">{t.rutSub}</p>
                <div className="ps-metrics">
                  {([[t.weight, WEIGHT, 'kg', 1], [t.fat, FAT, '%', 1], [t.muscle, MUSCLE, 'kg', 1]] as const).map(([lb, data, u, dec], i) => {
                    const cur = data[data.length - 1], dlt = cur - data[0]
                    return (
                      <div key={lb} className="ps-metric ps-surf" style={{ ['--n' as string]: i }}>
                        <div className="ps-row-b"><span className="ps-kick">{lb}</span><span className="ps-mono ps-delta" data-good={(i === 2 ? dlt > 0 : dlt < 0)}>{dlt > 0 ? '+' : '−'}{nf(Math.abs(dlt), lang, dec)} {u}</span></div>
                        <div className="ps-streak-n"><span className="ps-disp ps-big">{nf(cur, lang, dec)}</span><span className="ps-unit">{u}</span></div>
                        <Trace data={[...data]} label={`${lb}, ${t.weeks}`} />
                        <div className="ps-axis ps-mono"><span>{t.weeks}</span><span>{lang === 'es' ? 'hoy' : 'now'}</span></div>
                      </div>
                    )
                  })}
                </div>
                <div className="ps-two">
                  <div className="ps-surf ps-panel">
                    <span className="ps-kick">{t.prs} · {t.pr1}</span>
                    <ul className="ps-prs">
                      {t.prsRows.map(([n, v, dd, dt]) => (
                        <li key={n}><b>{n}</b><span className="ps-mono ps-v">{v}</span><span className="ps-mono ps-delta" data-good="true">{dd}</span><small className="ps-mono">{dt}</small></li>
                      ))}
                    </ul>
                  </div>
                  <div className="ps-surf ps-panel">
                    <span className="ps-kick">{t.upNext}</span>
                    <ul className="ps-prs ps-up">
                      <li><b>{t.legs}</b><small className="ps-mono">{t.legsM}</small></li>
                      <li><b>{t.core}</b><small className="ps-mono">{t.coreM}</small></li>
                    </ul>
                  </div>
                </div>
              </div>
            )}

            {view === 'pagos' && (
              <div className="ps-page">
                <h1 className="ps-disp ps-h1">{t.payTitle}</h1>
                <p className="ps-sub">{t.paySub}</p>
                <div className="ps-two ps-pay">
                  <div className="ps-plan ps-surf">
                    <div className="ps-row-b"><span className="ps-kick">{planName}</span><span className="ps-chip ps-surf ps-okc"><i className="ps-ok" />{t.upToDate}</span></div>
                    <div className="ps-streak-n"><span className="ps-disp ps-big">{price}</span><span className="ps-unit">{t.perMonth}</span></div>
                    <p className="ps-note">{t.nextCharge}: <b className="ps-mono">{t.nextDate}</b></p>
                    <div className="ps-actions"><button type="button" className="ps-btn ps-btn-g" onClick={() => setDialog('plan')}>{t.changePlan}</button></div>
                  </div>
                  <div className="ps-cardrow ps-surf">
                    <span className="ps-kick">{t.cardSaved}</span>
                    <div className="ps-pan"><span className="ps-mono">•••• •••• •••• {CARDS[card].last}</span><small>{CARDS[card].brand} · {t.cardEnd(CARDS[card].exp)}</small></div>
                    <div className="ps-actions"><button type="button" className="ps-btn ps-btn-g" onClick={() => setDialog('card')}>{t.changeCard}</button></div>
                  </div>
                </div>
                <h2 className="ps-kick ps-h2">{t.invoices}</h2>
                <ul className="ps-inv">
                  {t.pays.map(([c, d, a, no], i) => (
                    <li key={no} className="ps-surf">
                      <div className="ps-inv-n"><b>{c}</b><small className="ps-mono">{no} · {d}</small></div>
                      <span className="ps-mono ps-amt">{a}</span>
                      <span className="ps-paid"><i className="ps-ok" />{t.paid}</span>
                      <button type="button" className="ps-ic ps-ic-d" aria-label={`${t.dl} ${no}`} onClick={() => download(i)}>
                        <Icon name={dl === i ? 'check' : 'download'} size={18} />
                      </button>
                    </li>
                  ))}
                </ul>
                <span className="ps-sr" role="status" aria-live="polite">{dl !== null ? t.dlDone : ''}</span>
              </div>
            )}
          </div>
        )}
      </main>

      {dialog && (
        <Picker title={dialog === 'plan' ? t.pickPlan : t.pickCard} closeLabel={t.close} onClose={() => setDialog(null)}>
          {dialog === 'plan'
            ? (['Elite', 'Pro', 'Basic'] as Plan[]).map((p) => (
              <button key={p} type="button" className="ps-opt" aria-pressed={plan === p} onClick={() => { setPlan(p); setDialog(null) }}>
                <b>{t.planName(PLAN_LABEL[p][lang === 'es' ? 1 : 0])}</b><span className="ps-mono">${PLAN_PRICE[p]}{t.perMonth}</span><small>{plan === p ? t.current : ''}</small>
              </button>
            ))
            : CARDS.map((c, i) => (
              <button key={c.last} type="button" className="ps-opt" aria-pressed={card === i} onClick={() => { setCard(i); setDialog(null) }}>
                <b>{c.brand}</b><span className="ps-mono">•••• {c.last}</span><small>{card === i ? t.current : t.cardEnd(c.exp)}</small>
              </button>
            ))}
        </Picker>
      )}
    </div>
  )
}

/* Diálogo nativo: foco atrapado, Escape y devolución del foco los pone el navegador. */
function Picker({ title, closeLabel, onClose, children }: { title: string; closeLabel: string; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => { const d = ref.current; if (d && !d.open) d.showModal() }, [])
  return (
    <dialog ref={ref} className="ps-dialog ps-surf" aria-label={title} onClose={onClose} onClick={(e) => { if (e.target === ref.current) ref.current?.close() }}>
      <div>
        <h2 className="ps-disp">{title}</h2>
        {children}
        <button type="button" className="ps-btn ps-btn-g" onClick={() => ref.current?.close()}>{closeLabel}</button>
      </div>
    </dialog>
  )
}

/* ---- barra de aforo: lima = libre, piedra = casi llena, rojo apagado = llena (siempre acompañada de texto) ---- */
const level = (taken: number, cap: number) => (taken >= cap ? 'full' : taken / cap >= 0.85 ? 'near' : 'open')
function Tube({ taken, cap }: { taken: number; cap: number }) {
  return <span className="ps-tube" data-lv={level(taken, cap)} role="img" aria-label={`${taken}/${cap}`}><i style={{ transform: `scaleX(${Math.min(1, taken / cap)})` }} /></span>
}

/* ---- escenario de la tarjeta: GLB en vivo (cursor ±14°, vaivén y arrastre en táctil, toque = voltea) o póster de Blender ---- */
function CardStage({ flip, setFlip, text, back, ci, t }: { flip: boolean; setFlip: (v: boolean | ((p: boolean) => boolean)) => void; text: CardText; back: ReactNode; ci: string; t: (typeof T)[DemoLang] }) {
  const ref = useRef<HTMLDivElement>(null)
  const mount = useGlbMount(ref)
  const [lost, setLost] = useState(false)
  const [ready3d, setReady3d] = useState(false)
  const ctl = useRef<CardCtl>({ flip: false, mx: 0, my: 0, yaw: 0, fine: false })
  useEffect(() => { ctl.current.flip = flip; ctl.current.wake?.() }, [flip])
  useEffect(() => { ctl.current.fine = isFine() }, [])
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const ro = new ResizeObserver(([e]) => el.style.setProperty('--k', String(Math.min(1, (e.contentRect.width * 0.76) / 342))))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  const drag = useRef<{ x: number; moved: boolean; id: number } | null>(null)
  const live3d = mount && !lost
  const onLost = useCallback(() => setLost(true), [])
  const onReady = useCallback(() => setReady3d(true), [])

  const onMove = (e: React.PointerEvent) => {
    const r = ref.current!.getBoundingClientRect()
    const c = ctl.current
    if (c.fine && e.pointerType === 'mouse') { c.mx = ((e.clientX - r.left) / r.width - 0.5) * 2; c.my = ((e.clientY - r.top) / r.height - 0.5) * 2 }
    const d = drag.current
    if (d && d.id === e.pointerId) { const dx = e.clientX - d.x; if (Math.abs(dx) > 6) d.moved = true; if (e.pointerType !== 'mouse') c.yaw = (dx / r.width) * Math.PI }
    c.wake?.()
  }
  const up = (e: React.PointerEvent) => {
    const d = drag.current; drag.current = null
    ctl.current.yaw = 0
    if (d && !d.moved && d.id === e.pointerId) setFlip((v) => !v)
    ctl.current.wake?.()
  }
  return (
    <div className="ps-cardwrap">
      <div
        ref={ref}
        className="ps-stage"
        role="button" tabIndex={0} aria-pressed={flip} aria-label={`${t.cardAlt}. ${t.flip}`}
        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setFlip((v) => !v) } }}
        onPointerDown={(e) => { drag.current = { x: e.clientX, moved: false, id: e.pointerId }; (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId) }}
        onPointerMove={onMove} onPointerUp={up} onPointerCancel={() => { drag.current = null; ctl.current.yaw = 0 }}
        onPointerLeave={() => { ctl.current.mx = 0; ctl.current.my = 0 }}
      >
        {/* póster de Blender: siempre debajo; en 3D se desvanece al estar lista la escena */}
        <div className="ps-poster" data-flip={flip} data-hide={live3d && ready3d}>
          <img className="ps-pf" src={`${A3D}pl-tarjeta-poster.webp`} alt="" width={827} height={549} decoding="async" fetchPriority="high" />
          <img className="ps-pb" src={`${A3D}pl-tarjeta-dorso.webp`} alt="" width={821} height={578} decoding="async" />
          <div className="ps-pq"><div className="ps-pqin">{flip ? back : null}</div></div>
        </div>
        {live3d && (
          <div className="ps-canvas" data-ready={ready3d}>
            <GlbStage env={`${A3D}pl-tarjeta-estudio.hdr`} envIntensity={0.55} camera={{ fov: 15, position: [0, 0, 7.4] }} dprMax={1.5} onLost={onLost}>
              <CardScene ctl={ctl} text={text} ci={ci} onReady={onReady} />
            </GlbStage>
          </div>
        )}
        <span className="ps-flipb" aria-hidden><Icon name="flip" size={16} /></span>
      </div>
      <p className="ps-fliph ps-mono">{live3d && ready3d ? '' : <span className="ps-cap">{text.name} · {text.sub}</span>}</p>
      <p className="ps-fliph ps-mono">{flip ? t.flip : t.flipHint}</p>
    </div>
  )
}

const CSS = `
.ps{--bg:#0D0E10;--surf:#1C1D20;--raise:#25262A;--line:rgba(242,239,233,.1);--line-2:rgba(242,239,233,.2);--ink:#F2EFE9;--sec:#ADA89F;--stone:#8C877E;--volt:#C8FF2E;--alert:#C9675C;--alert-ink:#EBA198;--p-out:cubic-bezier(.16,1,.3,1);
  position:relative;min-height:100dvh;background:var(--bg);color:var(--ink);font-family:var(--f-pulse-ui),system-ui,sans-serif;font-variant-numeric:tabular-nums;overflow-x:clip;color-scheme:dark}
.ps *,.ps *::before,.ps *::after{box-sizing:border-box}
:where(.ps) button{font:inherit;color:inherit;cursor:pointer;background:none;border:0;padding:0;-webkit-tap-highlight-color:transparent}
:where(.ps) button:disabled{cursor:default}
:where(.ps) :is(h1,h2,h3,p,ul){margin:0;padding:0}:where(.ps) ul{list-style:none}
.ps :focus-visible{outline:2px solid var(--ink);outline-offset:2px}
:where(.ps) b{font-weight:600}
:where(.ps) small{font-size:12px;color:var(--sec)}
.ps-disp{font-family:var(--f-pulse-display),system-ui,sans-serif;font-weight:700;letter-spacing:-.02em}
.ps-mono{font-family:var(--f-pulse-mono),ui-monospace,monospace;font-weight:500}
.ps-kick{font-size:13px;font-weight:500;color:var(--sec)}
.ps-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}
.ps-surf{background:var(--surf);border:1px solid var(--line);border-radius:14px}

/* cabecera */
.ps-top{position:sticky;top:0;z-index:40;background:var(--bg);border-bottom:1px solid var(--line);display:flex;align-items:center;justify-content:space-between;gap:12px;padding:12px 16px;max-width:1320px;margin:0 auto}
.ps-brand{display:flex;align-items:center;gap:10px;min-width:0}
.ps-gym{font-size:14px;color:var(--sec);white-space:nowrap}
.ps-chip{display:inline-flex;align-items:center;gap:6px;padding:3px 10px;border-radius:6px;font-size:12px;font-weight:500;color:var(--sec);white-space:nowrap}
.ps-acts{display:flex;align-items:center;gap:8px}
.ps-ic{position:relative;width:44px;height:44px;flex:none;display:grid;place-items:center;color:var(--ink);border-radius:10px;transition:background .15s}
.ps-ic:hover{background:var(--raise)}
.ps-ic-d{border:1px solid var(--line-2)}
.ps-dot{position:absolute;top:10px;right:11px;width:8px;height:8px;border-radius:50%;background:var(--alert)}
.ps-me{display:flex;align-items:center;gap:10px;padding:3px;min-height:44px;border-radius:999px}
.ps-av{width:36px;height:36px;border-radius:50%;display:grid;place-items:center;background:var(--raise);font-weight:600;font-size:13px}
.ps-who{display:flex;flex-direction:column;line-height:1.2;font-size:13px}
.ps-nav{display:grid;grid-template-columns:repeat(4,1fr);position:relative;padding:4px}
.ps-ind{position:absolute;top:4px;bottom:4px;left:4px;width:calc((100% - 8px)/4);border-radius:10px;background:var(--raise);box-shadow:inset 0 0 0 1px var(--line-2);transform:translateX(calc(var(--i,0)*100%));transition:transform .25s var(--p-out)}
.ps-tab{position:relative;z-index:1;min-height:44px;min-width:0;display:flex;align-items:center;justify-content:center;gap:8px;padding:0 10px;font-size:14px;font-weight:500;color:var(--sec);white-space:nowrap}
.ps-tab[aria-current=page]{color:var(--ink)}
.ps-s{display:none}
.ps-nav-top{display:none;width:min(100%,560px)}
.ps-nav-bot{position:fixed;z-index:60;left:10px;right:10px;bottom:max(10px,env(safe-area-inset-bottom,0px));max-width:480px;margin:0 auto}
.ps-nav-bot .ps-tab{flex-direction:column;gap:2px;font-size:12px;min-height:52px;padding:0 2px}
.ps-nav-bot .ps-l{display:none}.ps-nav-bot .ps-s{display:block}
.ps-me .ps-who,.ps-gym,.ps-brand .ps-chip{display:none}
@media (min-width:480px){.ps-gym,.ps-brand .ps-chip{display:inline-flex}}
@media (min-width:1100px){.ps-top{padding:16px 24px;border-bottom:0;display:grid;grid-template-columns:1fr auto 1fr}.ps-nav-top{display:grid}.ps-nav-bot{display:none}.ps-me{padding:3px 14px 3px 3px}.ps-me .ps-who{display:flex}.ps-acts{justify-self:end}}

.ps-main{max-width:1320px;margin:0 auto;padding:16px 16px 110px}
@media (min-width:1100px){.ps-main{padding:8px 24px 48px}}
.ps-view{animation:psView .3s var(--p-out) both}
@keyframes psView{from{opacity:0;transform:translateY(8px)}}
.ps-in{animation:psView .4s var(--p-out) both;animation-delay:calc(var(--n,0)*60ms)}

/* avisos y diálogos */
.ps-acts{position:relative}
.ps-drop{position:absolute;top:52px;right:0;width:min(320px,calc(100vw - 32px));background:var(--raise);border-color:var(--line-2);z-index:50}
.ps-drop li{display:flex;gap:12px;align-items:center;padding:12px 14px;min-height:60px}
.ps-drop li+li{border-top:1px solid var(--line)}
.ps-drop li>span{display:flex;flex-direction:column;gap:2px;min-width:0}
.ps-drop b{font-size:13px}
.ps-dialog{margin:auto;width:min(400px,calc(100vw - 24px));padding:0;color:var(--ink);border-color:var(--line-2)}
.ps-dialog::backdrop{background:rgba(5,6,7,.7)}
.ps-dialog>div{display:flex;flex-direction:column;gap:8px;padding:20px}
.ps-dialog h2{font-size:18px;margin-bottom:6px}
:where(.ps) .ps-opt{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:2px 12px;align-items:center;min-height:56px;padding:10px 14px;border-radius:10px;border:1px solid var(--line-2);text-align:left}
.ps-opt:hover{background:var(--raise)}
.ps-opt[aria-pressed=true]{border-color:var(--ink)}
.ps-opt small{grid-column:1/-1;min-height:15px}

/* inicio */
.ps-home{display:grid;gap:16px;grid-template-columns:minmax(0,1fr);align-items:start}
.ps-col-a,.ps-col-b,.ps-col-c{display:flex;flex-direction:column;gap:16px;min-width:0}
@media (min-width:720px){.ps-home{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}.ps-col-c{grid-column:1/-1;display:grid;grid-template-columns:repeat(2,minmax(0,1fr))}.ps-col-c>.ps-gymline{grid-column:1/-1}}
@media (min-width:1100px){.ps-home{grid-template-columns:4fr 5fr 3.4fr}.ps-col-c{grid-column:auto;display:flex}}
.ps-hello h1{font-size:clamp(24px,3vw,28px);line-height:1.15}
.ps-hello p{color:var(--sec);font-size:14px;margin-top:4px}
.ps-cardwrap{display:flex;flex-direction:column;align-items:center;gap:4px}
.ps-stage{position:relative;width:100%;max-width:460px;aspect-ratio:16/10;touch-action:pan-y;user-select:none;-webkit-user-select:none;border-radius:14px;cursor:grab;outline-offset:4px}
.ps-poster{position:absolute;inset:0;transition:opacity .35s}
.ps-poster[data-hide=true]{opacity:0;pointer-events:none}
.ps-pf,.ps-pb{position:absolute;left:50%;top:50%;width:88%;height:auto;transform:translate(-50%,-50%);transition:opacity .28s}
.ps-pb{opacity:0}.ps-poster[data-flip=true] .ps-pb{opacity:1}.ps-poster[data-flip=true] .ps-pf{opacity:0}
.ps-pq{position:absolute;inset:0;display:grid;place-items:center;pointer-events:none}
.ps-pqin{width:342px;height:216px;opacity:0;transform:scale(var(--k,1)) rotateY(-70deg);transition:opacity .3s .12s,transform .5s var(--p-out) .08s}
.ps-poster[data-flip=true] .ps-pqin{opacity:1;transform:scale(var(--k,1))}
.ps-canvas{position:absolute;inset:0;opacity:0;transition:opacity .4s}.ps-canvas[data-ready=true]{opacity:1}
.ps-flipb{position:absolute;right:6px;bottom:6px;width:32px;height:32px;display:grid;place-items:center;border-radius:50%;border:1px solid var(--line-2);color:var(--sec);pointer-events:none}
.ps-fliph{font-size:12px;color:var(--sec);min-height:18px;text-align:center}
.ps-face{width:342px;height:216px;position:relative}
.ps-cap{letter-spacing:.08em}
.ps-face-b{display:flex;align-items:center;gap:18px;padding:22px 24px;background:var(--surf);border-radius:12px;border:1px solid var(--line-2)}
.ps-qrbox{flex:none;width:136px;height:136px;padding:2px;border-radius:10px}
.ps-qrbox.s{width:104px;height:104px}
.ps-qr{display:block;width:100%;height:100%;border-radius:8px}
.ps-qr[data-s=scan]{animation:psScan .6s ease-in-out 2}
.ps-qr[data-s=ok]{box-shadow:0 0 0 2px var(--volt)}
@keyframes psScan{0%,100%{box-shadow:0 0 0 2px var(--volt)}50%{box-shadow:0 0 0 5px var(--volt)}}
.ps-qrtxt{display:flex;flex-direction:column;gap:8px;min-width:0}
.ps-code{font-size:15px;letter-spacing:.06em}
.ps-off{display:flex;align-items:center;gap:6px;font-size:12px;color:var(--sec);line-height:1.25}
.ps-ci{display:flex;align-items:center;gap:12px;flex-wrap:wrap;min-height:44px}
.ps-status{display:inline-flex;align-items:center;gap:8px;font-size:13px}
.ps-ok{display:inline-block;width:7px;height:7px;border-radius:50%;background:var(--stone)}
.ps-status .ps-ok{background:var(--volt)}
.ps-btn{min-height:44px;padding:0 16px;border-radius:10px;border:1px solid var(--ink);background:var(--ink);color:var(--bg);font-weight:600;font-size:14px;display:inline-flex;align-items:center;justify-content:center;gap:8px;white-space:nowrap;transition:transform .14s var(--p-out),background .15s}
.ps-btn:hover:not(:disabled){background:#fff}.ps-btn:active:not(:disabled){transform:scale(.97)}
.ps-btn:disabled{opacity:.7}
.ps-btn-main{background:var(--volt);border-color:var(--volt)}.ps-btn-main:hover:not(:disabled){background:#B5EA1F}
.ps-btn-g,.ps-btn-ok,.ps-btn-w{background:transparent;color:var(--ink);border-color:var(--line-2)}
.ps-btn-g:hover:not(:disabled),.ps-btn-ok:hover:not(:disabled),.ps-btn-w:hover:not(:disabled){background:var(--raise)}
.ps-btn-w{color:var(--alert-ink);border-color:var(--alert)}

/* racha: una marca por día */
.ps-streak,.ps-next,.ps-today,.ps-gymline,.ps-metric,.ps-panel,.ps-plan,.ps-cardrow{padding:20px}
.ps-row-b{display:flex;align-items:center;justify-content:space-between;gap:10px}
.ps-streak-n{display:flex;align-items:baseline;gap:8px;margin-top:6px}
.ps-big{font-family:var(--f-pulse-mono),ui-monospace,monospace;font-weight:500;letter-spacing:-.03em;font-size:40px;line-height:1.05}
.ps-unit{color:var(--sec);font-size:14px}
.ps-week{display:grid;grid-template-columns:repeat(7,1fr);gap:6px;margin-top:16px}
.ps-dcol{display:flex;flex-direction:column;align-items:center;gap:6px;min-width:0}
.ps-dcol small[data-t=true]{color:var(--ink);font-weight:600}
.ps-mark{display:grid;place-items:center;width:100%;max-width:36px;aspect-ratio:1;border-radius:8px;border:1px solid var(--line-2)}
.ps-mark[data-on=true]{background:var(--raise);border-color:var(--raise);color:var(--ink)}
.ps-mark[data-today=true]{border:1px dashed var(--stone)}
.ps-mark[data-today=true][data-on=true]{border:1px solid var(--volt);background:var(--volt);color:var(--bg)}
.ps-note{font-size:13px;color:var(--sec);margin-top:12px;line-height:1.4}

/* rutina por series */
.ps-routine{padding:20px;min-width:0}
.ps-rhead{display:flex;justify-content:space-between;align-items:flex-start;gap:12px}
.ps-rhead h2{font-size:20px;margin-top:4px;line-height:1.2}
.ps-meta{font-size:13px;color:var(--sec);display:block;margin-top:4px}
.ps-count{font-size:13px;white-space:nowrap}
.ps-bar-p{height:6px;border-radius:3px;background:var(--line);margin:16px 0 4px;overflow:hidden}
.ps-bar-p i{display:block;height:100%;transform-origin:0 50%;background:var(--volt);transition:transform .4s var(--p-out)}
.ps-ex li{padding:14px 0;border-top:1px solid var(--line)}
.ps-ex li:first-child{border-top:0}.ps-ex li:last-child{padding-bottom:0}
.ps-exh{display:flex;justify-content:space-between;align-items:baseline;gap:10px;flex-wrap:wrap}
.ps-exn{font-weight:600;font-size:15px}.ps-exd{font-size:12px;color:var(--sec)}
.ps-sets{display:flex;gap:8px;margin-top:10px}
.ps-set{flex:1;min-width:44px;min-height:44px;border-radius:10px;border:1px solid var(--line-2);display:grid;place-items:center;font-size:14px;color:var(--sec);transition:background .15s,color .15s}
.ps-set:hover{background:var(--raise)}
.ps-set[aria-pressed=true]{background:var(--ink);border-color:var(--ink);color:var(--bg)}
.ps-summary{display:flex;flex-direction:column;align-items:center;text-align:center;gap:10px;padding:18px 0 6px;animation:psView .3s var(--p-out) both}
.ps-summary h3{font-size:20px}
.ps-sc{stroke:var(--line-2);stroke-width:2}
.ps-sk{stroke:var(--ink);stroke-width:3;stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:1;stroke-dashoffset:1;animation:psDraw .4s var(--p-out) .15s forwards}
@keyframes psDraw{to{stroke-dashoffset:0}}
.ps-moved{color:var(--sec);font-size:15px}.ps-moved .ps-disp{color:var(--ink);font-size:28px;margin-right:4px}

/* clase siguiente, aforo */
.ps-next{display:flex;flex-direction:column;gap:12px}
.ps-next-t{display:flex;align-items:center;gap:14px}.ps-next-t b{display:block}
.ps-time{font-size:22px;letter-spacing:-.02em}
.ps-today,.ps-gymline{display:flex;flex-direction:column;gap:12px}
.ps-mini{display:grid;grid-template-columns:auto minmax(0,1fr) 72px;align-items:center;gap:10px;font-size:14px;min-height:44px}
.ps-mini+.ps-mini{border-top:1px solid var(--line);padding-top:8px}
.ps-mini .ps-mono{color:var(--sec);font-size:13px}.ps-mn{line-height:1.3}
.ps-mt{display:flex;flex-direction:column;gap:6px;align-items:flex-end;text-align:right}.ps-mt .ps-tube{width:100%}
.ps-gymline p{font-size:14px;color:var(--sec)}
.ps-gl-n{display:flex;align-items:baseline;gap:10px}.ps-gl-n b{font-size:40px;font-weight:500;line-height:1}.ps-gl-n span{font-size:12px;color:var(--sec)}
.ps-aforo{display:flex;align-items:center;gap:12px}.ps-aforo .ps-tube{flex:1}.ps-aforo .ps-mono{font-size:12px;color:var(--sec);white-space:nowrap}
.ps-tube{display:block;height:6px;border-radius:3px;background:var(--line);overflow:hidden;min-width:48px}
.ps-tube i{display:block;height:100%;transform-origin:0 50%;background:var(--volt);transition:transform .4s var(--p-out)}
.ps-tube[data-lv=near] i{background:var(--stone)}
.ps-tube[data-lv=full] i{background:var(--alert)}

/* páginas */
.ps-page{max-width:1080px;margin:0 auto;display:flex;flex-direction:column;gap:14px}
.ps-h1{font-size:clamp(22px,3vw,28px);line-height:1.15}.ps-sub{color:var(--sec);font-size:14px;margin-top:-8px}
.ps-h2{margin-top:10px}
.ps-days{display:flex;gap:6px;overflow-x:auto;scroll-snap-type:x proximity;scroll-padding-inline:16px;padding:2px 16px 6px;margin:0 -16px;scrollbar-width:none}
.ps-days::-webkit-scrollbar{display:none}
@media (min-width:1100px){.ps-days{margin:0;padding-inline:2px}}
.ps-day{flex:1 0 56px;scroll-snap-align:start;min-height:60px;border-radius:10px;border:1px solid var(--line);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;transition:background .15s}
.ps-day span{font-size:17px}
.ps-day[aria-selected=true]{background:var(--ink);border-color:var(--ink);color:var(--bg)}.ps-day[aria-selected=true] small{color:var(--bg)}
.ps-cls{display:grid;gap:12px;grid-template-columns:minmax(0,1fr);align-items:start}
@media (min-width:1100px){.ps-cls{grid-template-columns:repeat(2,minmax(0,1fr))}}
.ps-cl{padding:16px;min-width:0}
.ps-cl[data-st=booked]{border-color:var(--line-2)}.ps-cl[data-st=wait],.ps-cl[data-st=error]{border-color:var(--alert)}
.ps-cl-r{display:grid;grid-template-columns:auto minmax(0,1fr);gap:8px 14px;align-items:center}
.ps-cl-n{min-width:0}.ps-cl-n b{display:block}
.ps-cl-t{grid-column:1/-1;display:flex;align-items:center;gap:12px}.ps-cl-t .ps-tube{flex:1}.ps-cl-t small{white-space:nowrap;min-width:64px;text-align:right}
.ps-cl-r>.ps-btn{grid-column:1/-1;width:100%;white-space:normal;line-height:1.25}
@media (min-width:480px){.ps-cl-r{grid-template-columns:auto minmax(0,1fr) 150px}.ps-cl-t{grid-column:2/3;grid-row:2}.ps-cl-r>.ps-btn{grid-column:3;grid-row:1/3;width:auto}}
.ps-err{margin-top:10px;font-size:13px;color:var(--alert-ink)}
.ps-tk{display:grid;grid-template-rows:0fr;transition:grid-template-rows .3s var(--p-out)}
.ps-tk[data-open=true]{grid-template-rows:1fr}
.ps-tk-in{overflow:hidden;min-height:0;visibility:hidden;transition:visibility 0s .3s}
.ps-tk[data-open=true] .ps-tk-in{visibility:visible;transition:none}
.ps-ticket{margin-top:14px;padding:14px;display:flex;gap:16px;align-items:center;background:var(--raise);border-color:transparent;position:relative}
.ps-tkf{position:absolute;inset:0;pointer-events:none;color:var(--line-2);display:grid;grid-template:2px 1fr 2px/2px 1fr 2px}
.ps-tkf-t,.ps-tkf-b{grid-column:2;width:100%;height:2px}.ps-tkf-t{grid-row:1}.ps-tkf-b{grid-row:3}
.ps-tkf-l,.ps-tkf-r{grid-row:1/4;display:flex;flex-direction:column;align-items:flex-start;min-height:0}.ps-tkf-l{grid-column:1}.ps-tkf-r{grid-column:3;align-items:flex-end}
.ps-tkf-l>svg:not([width]),.ps-tkf-r>svg:not([width]){flex:1;width:2px;min-height:0}.ps-tkf-l>svg[width],.ps-tkf-r>svg[width]{overflow:visible}
.ps-ticket>:not(.ps-tkf){position:relative}
.ps-tk-t{display:flex;flex-direction:column;gap:6px;align-items:flex-start;min-width:0}
.ps-lnk{min-height:44px;padding:0 4px;color:var(--sec);text-decoration:underline;text-underline-offset:3px;font-size:13px}
.ps-metrics{display:grid;gap:12px;grid-template-columns:minmax(0,1fr)}
@media (min-width:720px){.ps-metrics{grid-template-columns:repeat(3,minmax(0,1fr))}}
.ps-trace{display:block;width:100%;height:72px;margin-top:10px;overflow:visible}
.ps-trace path{fill:none;stroke:var(--stone);stroke-width:1.5;stroke-linecap:round;stroke-linejoin:round;vector-effect:non-scaling-stroke}
.ps-trace-dot{fill:var(--ink)}
.ps-axis{display:flex;justify-content:space-between;font-size:12px;color:var(--sec);margin-top:4px}
.ps-delta{font-size:12px;color:var(--alert-ink)}.ps-delta[data-good=true]{color:var(--sec)}
.ps-two{display:grid;gap:12px;grid-template-columns:minmax(0,1fr)}
@media (min-width:900px){.ps-two{grid-template-columns:minmax(0,3fr) minmax(0,2fr)}.ps-pay{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}}
.ps-prs{display:flex;flex-direction:column;margin-top:8px}
.ps-prs li{display:grid;grid-template-columns:minmax(0,1fr) auto auto auto;gap:12px;align-items:center;min-height:52px;border-top:1px solid var(--line)}
.ps-prs li:first-child{border-top:0}.ps-v{font-size:15px}
.ps-up li{grid-template-columns:minmax(0,1fr) auto}
.ps-plan{min-width:0}.ps-actions{margin-top:14px;display:flex;gap:10px}
.ps-okc{border:1px solid var(--line-2);color:var(--ink)}
.ps-pan{display:flex;flex-direction:column;gap:4px;margin-top:10px}.ps-pan .ps-mono{font-size:18px;letter-spacing:.04em}
.ps-inv{display:flex;flex-direction:column;gap:8px}
.ps-inv li{display:grid;grid-template-columns:minmax(0,1fr) auto auto auto;gap:14px;align-items:center;padding:10px 12px 10px 18px;min-height:64px}
.ps-inv-n{min-width:0}.ps-inv-n b{display:block;font-size:14px;line-height:1.3}
.ps-amt{font-size:15px}.ps-paid{display:inline-flex;align-items:center;gap:8px;font-size:13px;color:var(--sec)}
@media (max-width:560px){.ps-inv li{grid-template-columns:minmax(0,1fr) auto auto;gap:10px;padding-left:14px}.ps-paid{display:none}}

/* cargando */
.ps-skel{border-radius:14px;background:var(--surf);animation:psSk 1.4s ease-in-out infinite}
@keyframes psSk{50%{opacity:.55}}
.ps-skel-card{aspect-ratio:85.6/54;width:100%;max-width:420px;margin:0 auto}.ps-skel-l{height:84px}.ps-skel-l.s{height:48px;width:60%}.ps-skel-p{height:380px}

@media (prefers-reduced-motion:reduce){
  .ps *,.ps *::before,.ps *::after{animation:none !important;transition:none !important}
  .ps-sk{stroke-dashoffset:0}
}
`
