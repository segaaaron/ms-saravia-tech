// Datos de la demo PULSE «Sala de control». Textos bilingües como par [en, es]; sin estado ni React.
export type View = 'panel' | 'miembros' | 'agenda' | 'rutinas' | 'pagos'
export const VIEWS: View[] = ['panel', 'miembros', 'agenda', 'rutinas', 'pagos']
export type Bi = readonly [string, string]
export type Plan = 'Elite' | 'Pro' | 'Basic'
export type St = 'active' | 'new' | 'expired' | 'frozen'

export const ST_LABEL: Record<St, Bi> = { active: ['Active', 'Activo'], new: ['New', 'Nuevo'], expired: ['Expired', 'Vencido'], frozen: ['Frozen', 'Congelado'] }
export const PLAN_LABEL: Record<Plan, Bi> = { Elite: ['Elite', 'Elite'], Pro: ['Pro', 'Pro'], Basic: ['Basic', 'Básico'] }
export const PLAN_PRICE: Record<Plan, number> = { Elite: 89, Pro: 59, Basic: 29 }

export type Member = { n: string; e: string; plan: Plan; st: St; min: number; streak: number; days: boolean[] }
const wk = (s: string) => s.split('').map((c) => c === '1')
export const MEMBERS: Member[] = [
  { n: 'Sofía Marín', e: 'sofia.marin@mail.example', plan: 'Elite', st: 'active', min: 1440, streak: 12, days: wk('1111110') },
  { n: 'Diego Torres', e: 'd.torres@mail.example', plan: 'Pro', st: 'active', min: 1440, streak: 21, days: wk('1101101') },
  { n: 'Valentina Ruiz', e: 'vale.ruiz@mail.example', plan: 'Basic', st: 'new', min: 30, streak: 3, days: wk('0000111') },
  { n: 'Martín Gómez', e: 'm.gomez@mail.example', plan: 'Pro', st: 'expired', min: 17280, streak: 0, days: wk('1000000') },
  { n: 'Camila Rossi', e: 'cami.rossi@mail.example', plan: 'Elite', st: 'active', min: 240, streak: 48, days: wk('1111111') },
  { n: 'Lucas Fernández', e: 'lucasf@mail.example', plan: 'Pro', st: 'frozen', min: 28800, streak: 0, days: wk('0000000') },
  { n: 'Julieta Paz', e: 'juli.paz@mail.example', plan: 'Basic', st: 'active', min: 1440, streak: 9, days: wk('0110110') },
  { n: 'Nicolás Vega', e: 'nico.vega@mail.example', plan: 'Elite', st: 'new', min: 60, streak: 5, days: wk('0001111') },
  { n: 'Florencia Díaz', e: 'flor.diaz@mail.example', plan: 'Pro', st: 'active', min: 360, streak: 26, days: wk('1011111') },
  { n: 'Tomás Herrera', e: 'tomash@mail.example', plan: 'Basic', st: 'expired', min: 12960, streak: 0, days: wk('0100000') },
]
export const initials = (n: string) => n.split(' ').map((x) => x[0]).slice(0, 2).join('')

/** «hace 2 h» / «2 h ago» a partir de minutos. */
export function ago(min: number, es: boolean) {
  if (min < 60) return es ? `hace ${min} min` : `${min} min ago`
  if (min < 1440) return es ? `hace ${Math.round(min / 60)} h` : `${Math.round(min / 60)} h ago`
  const d = Math.round(min / 1440)
  return es ? `hace ${d} d` : `${d} d ago`
}

/* ---- Agenda: salas (carriles) y clases de la semana (0 = lunes) ---- */
export const ROOMS: Bi[] = [['Strength floor', 'Sala de fuerza'], ['Cycle room', 'Sala de ciclo'], ['Studio', 'Estudio'], ['Functional', 'Funcional']]
export const CLS: Record<string, { n: Bi; room: number; cap: number }> = {
  hiit: { n: ['Functional HIIT', 'Funcional HIIT'], room: 3, cap: 20 },
  spin: { n: ['Spinning', 'Spinning'], room: 1, cap: 24 },
  func: { n: ['Functional', 'Funcional'], room: 3, cap: 16 },
  yoga: { n: ['Yoga Flow', 'Yoga Flow'], room: 2, cap: 18 },
  str: { n: ['Total Strength', 'Fuerza total'], room: 0, cap: 20 },
  box: { n: ['Boxing', 'Boxeo'], room: 3, cap: 14 },
}
export type Cls = { id: string; k: string; coach: string; day: number; start: number; dur: number; taken: number; wait: number }
const T = (h: number, m = 0) => h * 60 + m
const base: [string, string, number, number][] = [['hiit', 'Nadia', T(7), 14], ['spin', 'Bruno', T(8, 30), 22], ['func', 'Elena', T(12), 16], ['yoga', 'Mora', T(18), 9], ['str', 'Iván', T(19), 17], ['box', 'Leo', T(20, 30), 6]]
const weekend: [number, string, string, number, number][] = [[5, 'func', 'Elena', T(10), 12], [5, 'box', 'Leo', T(11, 30), 8], [5, 'yoga', 'Mora', T(9), 10], [6, 'yoga', 'Mora', T(10), 13]]
export const INITIAL_CLASSES: Cls[] = [
  ...[0, 1, 2, 3, 4].flatMap((d) => base.map(([k, coach, start, taken]) => ({ id: `${d}-${k}`, k, coach, day: d, start, dur: 50, taken: Math.max(2, Math.min(CLS[k].cap, taken + ((d * 3 + start) % 5) - 2)), wait: 0 }))),
  ...weekend.map(([d, k, coach, start, taken]) => ({ id: `${d}-${k}`, k, coach, day: d, start, dur: 50, taken, wait: 0 })),
]
// el aforo de las clases llenas (hoy): se fija a propósito para que haya «lista de espera»
INITIAL_CLASSES.forEach((c) => { if (c.k === 'func' && c.start === T(12)) { c.taken = CLS.func.cap; c.wait = 3 } })

/* Los datos son de un día de club en marcha: fuera de 13:00–22:00 la demo se sitúa a las 13 h, para que reloj, cifras y gráfico cuenten lo mismo.
   Lo usan el panel del personal y la app del socio: las dos pantallas viven a la misma hora. */
export const clubClock = () => { const d = new Date(); if (d.getHours() < 13 || d.getHours() >= 22) d.setHours(13); return d }

/* ---- Rutinas ---- */
export type Ex = { n: Bi; sets: number; reps: number; kg: number; d?: boolean }
export type Routine = { id: string; name: Bi; focus: Bi; level: Bi; ex: Ex[]; fresh?: boolean }
export const ROUTINES: Routine[] = [
  { id: 'upper', name: ['Upper body', 'Tren superior'], focus: ['Chest · Back', 'Pecho · Espalda'], level: ['Intermediate', 'Intermedio'], ex: [
    { n: ['Bench press', 'Press de banca'], sets: 4, reps: 8, kg: 70, d: true }, { n: ['Barbell row', 'Remo con barra'], sets: 4, reps: 10, kg: 60, d: true },
    { n: ['Overhead press', 'Press militar'], sets: 4, reps: 8, kg: 40 }, { n: ['Pull-ups', 'Dominadas'], sets: 3, reps: 8, kg: 12 }] },
  { id: 'legs', name: ['Legs', 'Piernas'], focus: ['Quads · Glutes', 'Cuádriceps · Glúteo'], level: ['Advanced', 'Avanzado'], ex: [
    { n: ['Squat', 'Sentadilla'], sets: 5, reps: 5, kg: 100, d: true }, { n: ['Deadlift', 'Peso muerto'], sets: 4, reps: 6, kg: 120 },
    { n: ['Leg press', 'Prensa'], sets: 4, reps: 12, kg: 160 }, { n: ['Lunges', 'Zancadas'], sets: 3, reps: 12, kg: 30 }] },
  { id: 'core', name: ['Core & Cardio', 'Core y cardio'], focus: ['Abs', 'Abdomen'], level: ['Beginner', 'Principiante'], ex: [
    { n: ['Weighted plank', 'Plancha lastrada'], sets: 3, reps: 1, kg: 10, d: true }, { n: ['Russian twist', 'Giro ruso'], sets: 3, reps: 20, kg: 8 },
    { n: ['Cable crunch', 'Crunch en polea'], sets: 3, reps: 15, kg: 25 }, { n: ['Sled push', 'Empuje de trineo'], sets: 4, reps: 4, kg: 60 }] },
  { id: 'full', name: ['Full body express', 'Cuerpo completo exprés'], focus: ['Full body', 'Todo el cuerpo'], level: ['Intermediate', 'Intermedio'], ex: [
    { n: ['Thruster', 'Thruster'], sets: 4, reps: 10, kg: 30, d: true }, { n: ['Kettlebell swing', 'Kettlebell swing'], sets: 4, reps: 15, kg: 24, d: true },
    { n: ['Clean & press', 'Cargada y press'], sets: 4, reps: 6, kg: 45 }, { n: ['Farmer carry', 'Paseo del granjero'], sets: 3, reps: 2, kg: 40 }] },
]
export const volume = (r: Routine) => r.ex.reduce((a, e) => a + e.sets * e.reps * e.kg, 0)

/* ---- Pagos ---- */
export type PayStatus = 'paid' | 'pending' | 'failed'
export type Pay = { id: string; who: string; plan: Plan; st: PayStatus; min: number; fresh?: boolean }
export const PAYMENTS: Pay[] = [
  { id: 'p1', who: 'Camila Rossi', plan: 'Elite', st: 'paid', min: 12 },
  { id: 'p2', who: 'Diego Torres', plan: 'Pro', st: 'paid', min: 95 },
  { id: 'p3', who: 'Lucas Fernández', plan: 'Pro', st: 'pending', min: 200 },
  { id: 'p4', who: 'Valentina Ruiz', plan: 'Basic', st: 'paid', min: 1400 },
  { id: 'p5', who: 'Martín Gómez', plan: 'Pro', st: 'failed', min: 4300 },
  { id: 'p6', who: 'Nicolás Vega', plan: 'Elite', st: 'paid', min: 5760 },
  { id: 'p7', who: 'Tomás Herrera', plan: 'Basic', st: 'failed', min: 8640 },
]
export const INCOMING: [string, Plan][] = [['Renata Solís', 'Elite'], ['Bautista Ledesma', 'Basic'], ['Carolina Prado', 'Pro'], ['Ignacio Luna', 'Elite']]

/** Ingresos de los últimos 30 días (USD). */
export const REV30 = [1620, 1710, 1580, 1890, 2010, 1760, 1400, 1650, 1830, 1790, 2100, 2240, 1950, 1530, 1720, 1960, 2050, 2180, 2320, 2090, 1810, 1970, 2140, 2260, 2410, 2380, 2050, 2200, 2650, 2840]

/* ---- Check-ins por hora (06–21 h). El perfil suma 312 hasta las 13 h, el total con el que arranca la demo. ---- */
export const OPEN_HOUR = 6
const HOURLY = [38, 52, 44, 30, 24, 34, 46, 44, 22, 26, 34, 48, 58, 66, 40, 20]
/** Reparte `total` entre las horas ya transcurridas (hasta `hour`); la suma de las barras es siempre `total`. */
export function byHour(total: number, hour: number) {
  const w = HOURLY.slice(0, Math.max(1, Math.min(HOURLY.length, hour - OPEN_HOUR + 1)))
  const sum = w.reduce((a, x) => a + x, 0), base = Math.min(total, 312)
  const bars = w.map((x) => Math.round((x / sum) * base))
  bars[bars.length - 1] += total - bars.reduce((a, x) => a + x, 0)
  return bars
}
