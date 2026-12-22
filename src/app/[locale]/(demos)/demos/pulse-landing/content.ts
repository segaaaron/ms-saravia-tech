import type { DemoLang } from '../types'
import type { PanelText } from './LivePanel'

export type Content = {
  nav: { producto: string; funciones: string; precios: string; clientes: string }
  navLogin: string; navTry: string; menu: string
  heroEyebrow: string; heroA: string; heroB: string; heroSub: string; heroCta1: string; heroCta2: string; heroNote: string
  cards: { checkin: string; revenue: string; occ: string; now: string; who: string[] }
  gym: string
  panel: PanelText
  momentTitle: string; momentSub: string; momentSubManual: string
  miles: { h: string; t: string; d: string }[]
  chips: { full: string }
  featEyebrow: string; featTitle: string; featSub: string
  tiles: { t: string; d: string }[]
  frag: { pending: string; paid: string; plan: string; waitlist: string; full: string; turnstile: string; today: string; retention: string; weeks: string }
  facEyebrow: string; facTitle: string; facCaps: [string, string, string, string]; facAlt: string; facLive: string
  pricingEyebrow: string; pricingTitle: string; pricingSub: string
  monthly: string; annual: string; perMonth: string; billingAnnual: string; billingMonthly: string; chosen: string
  ctaFeatured: string; ctaRegular: string
  plans: { name: string; tagline: string; features: string[] }[]
  testimonialsTitle: string; testimonials: string[]; play: string; pause: string
  closeStamp: string; closeTitle: string; closeSub: string; closeCta: string
  footerLinks: { producto: string; precios: string; login: string }; footerRights: string
}

export const CONTENT: Record<DemoLang, Content> = {
  es: {
    nav: { producto: 'Producto', funciones: 'Funciones', precios: 'Precios', clientes: 'Clientes' },
    navLogin: 'Ingresar', navTry: 'Probar gratis', menu: 'Menú',
    heroEyebrow: 'Software para gimnasios',
    heroA: 'Tu gimnasio', heroB: 'funciona solo.',
    heroSub: 'Cobros, asistencia, clases con cupo y rutinas en una sola pantalla. Cada check-in y cada pago la actualizan en vivo.',
    heroCta1: 'Empezar gratis · 14 días', heroCta2: 'Ver el panel',
    heroNote: 'Sin tarjeta · listo en 10 minutos',
    cards: { checkin: 'Check-in', revenue: 'Ingresos de hoy', occ: 'Ocupación', now: 'ahora', who: ['Valentina R.', 'Mateo S.', 'Lucía P.', 'Andrés M.'] },
    gym: 'Gimnasio Norte',
    panel: { title: 'Hoy', idle: 'Sin avisos pendientes', checkins: 'Entradas', revenue: 'Ingresos', occ: 'Ocupación', perHour: 'Entradas por hora', classes: 'Clases de hoy', hour: 'Hora', paid: 'Cobro recibido', plan: 'Plan', plans: ['Básico', 'Pro', 'Elite'], classNames: ['Funcional', 'Yoga', 'Spinning'], waitShort: 'Lista de espera 3', waitToast: 'lista de espera 3' },
    momentTitle: 'Un día en tu gimnasio',
    momentSub: 'Desplázate: pasan las horas y el panel se llena solo, de 06:00 a 22:00.',
    momentSubManual: 'Elige una hora: el panel se llena solo, de 06:00 a 22:00.',
    miles: [
      { h: '06:00', t: 'Abren las puertas', d: 'Las primeras entradas llegan antes del amanecer.' },
      { h: '12:00', t: 'Pico del mediodía', d: 'La ocupación sube y las clases se llenan solas.' },
      { h: '19:30', t: 'Lista de espera', d: 'Spinning completo: el sistema abre la lista.' },
      { h: '22:00', t: 'Cierre del día', d: 'Ingresos y asistencia, cuadrados sin planillas.' },
    ],
    chips: { full: 'Spinning completo' },
    featEyebrow: 'Funciones', featTitle: 'Cuatro herramientas, una sola pantalla', featSub: 'Cuando un socio entra, paga o reserva, el panel ya lo sabe.',
    tiles: [
      { t: 'Cobros que se cierran solos', d: 'Débito recurrente, recordatorios y morosidad sin perseguir a nadie.' },
      { t: 'Clases con cupo real', d: 'Reservas, lista de espera y aviso automático si se libera un lugar.' },
      { t: 'Recepción sin filas', d: 'Acceso por QR y conteo de asistencia al instante.' },
      { t: 'Retención a la vista', d: 'Quién viene, quién deja de venir y cuándo escribirle.' },
    ],
    frag: { pending: 'Pendiente', paid: 'Pagado', plan: 'Plan Pro · $59', waitlist: 'Lista de espera', full: 'Completa', turnstile: 'Torniquete', today: 'hoy', retention: 'Retención', weeks: 'semanas' },
    facEyebrow: 'Instalaciones', facTitle: 'Cada sala, medida en vivo', facCaps: ['Sala de fuerza', 'Sala de cardio', 'Estudio', 'Zona funcional'], facAlt: 'Peso libre', facLive: 'ocupación',
    pricingEyebrow: 'Precios', pricingTitle: 'Elige tu carga', pricingSub: 'Cambia de carga cuando tu gimnasio crezca.',
    monthly: 'Mensual', annual: 'Anual', perMonth: '/mes', billingAnnual: 'facturado anual', billingMonthly: 'facturado mensual', chosen: 'Elegido',
    ctaFeatured: 'Probar gratis', ctaRegular: 'Elegir plan',
    plans: [
      { name: 'Básico', tagline: 'Para empezar a ordenarte', features: ['Hasta 150 socios', 'Cobros y recordatorios', 'Control de asistencia', '1 sede'] },
      { name: 'Pro', tagline: 'El favorito de los gimnasios', features: ['Socios ilimitados', 'Clases con reservas', 'Rutinas y programas', 'Reportes avanzados', '3 sedes'] },
      { name: 'Elite', tagline: 'Para cadenas y franquicias', features: ['Todo lo de Pro', 'Sedes ilimitadas', 'App con tu marca', 'Roles y permisos', 'Soporte prioritario'] },
    ],
    testimonialsTitle: 'Lo que dicen los dueños',
    testimonials: [
      'Bajé la morosidad un 30 % el primer mes. Ahora sé quién debe y el sistema le avisa solo.',
      'Pasamos de tres planillas a una pantalla. Recepción registra a alguien en segundos.',
      'Las clases se llenan solas y ya no hay sobrerreservas. Los profes lo aman.',
    ],
    play: 'Reanudar', pause: 'Pausar',
    closeStamp: '22:00 · Cierre', closeTitle: 'Hora de cierre. Abrimos mañana a las 06:00.', closeSub: '', closeCta: 'Empezar gratis · 14 días',
    footerLinks: { producto: 'Producto', precios: 'Precios', login: 'Ingresar' }, footerRights: '© 2026 PULSE · Hecho para gimnasios',
  },
  en: {
    nav: { producto: 'Product', funciones: 'Features', precios: 'Pricing', clientes: 'Customers' },
    navLogin: 'Log in', navTry: 'Start free', menu: 'Menu',
    heroEyebrow: 'Gym management software',
    heroA: 'Your gym', heroB: 'runs itself.',
    heroSub: 'Billing, attendance, classes with capacity and workouts on a single screen. Every check-in and every payment updates it live.',
    heroCta1: 'Start free · 14 days', heroCta2: 'See the dashboard',
    heroNote: 'No card required · ready in 10 minutes',
    cards: { checkin: 'Check-in', revenue: 'Revenue today', occ: 'Occupancy', now: 'now', who: ['Valentina R.', 'Mateo S.', 'Lucía P.', 'Andrés M.'] },
    gym: 'North Gym',
    panel: { title: 'Today', idle: 'No pending alerts', checkins: 'Check‑ins', revenue: 'Revenue', occ: 'Occupancy', perHour: 'Check-ins per hour', classes: 'Today’s classes', hour: 'Time', paid: 'Payment received', plan: 'Plan', plans: ['Basic', 'Pro', 'Elite'], classNames: ['Functional', 'Yoga', 'Spinning'], waitShort: 'Waitlist 3', waitToast: 'waitlist 3' },
    momentTitle: 'A day at your gym',
    momentSub: 'Scroll: the hours go by and the dashboard fills itself, from 06:00 to 22:00.',
    momentSubManual: 'Pick a time: the dashboard fills itself, from 06:00 to 22:00.',
    miles: [
      { h: '06:00', t: 'Doors open', d: 'The first check-ins land before sunrise.' },
      { h: '12:00', t: 'Lunch rush', d: 'Occupancy climbs and classes fill on their own.' },
      { h: '19:30', t: 'Waitlist', d: 'Spinning is full: the system opens the waitlist.' },
      { h: '22:00', t: 'Close of day', d: 'Revenue and attendance, settled with no spreadsheets.' },
    ],
    chips: { full: 'Spinning full' },
    featEyebrow: 'Features', featTitle: 'Four tools, one screen', featSub: 'When a member walks in, pays or books, the dashboard already knows.',
    tiles: [
      { t: 'Billing that closes itself', d: 'Recurring charges, reminders and overdue tracking without chasing anyone.' },
      { t: 'Classes with real capacity', d: 'Booking, waitlists and an automatic alert when a spot opens up.' },
      { t: 'A front desk with no queue', d: 'QR entry and an instant attendance count.' },
      { t: 'Retention at a glance', d: 'Who shows up, who is drifting away and when to reach out.' },
    ],
    frag: { pending: 'Pending', paid: 'Paid', plan: 'Pro plan · $59', waitlist: 'Waitlist', full: 'Full', turnstile: 'Turnstile', today: 'today', retention: 'Retention', weeks: 'weeks' },
    facEyebrow: 'Facilities', facTitle: 'Every room, measured live', facCaps: ['Strength room', 'Cardio floor', 'Studio', 'Functional zone'], facAlt: 'Free weights', facLive: 'occupancy',
    pricingEyebrow: 'Pricing', pricingTitle: 'Pick your load', pricingSub: 'Change load when your gym grows.',
    monthly: 'Monthly', annual: 'Annual', perMonth: '/mo', billingAnnual: 'billed annually', billingMonthly: 'billed monthly', chosen: 'Selected',
    ctaFeatured: 'Start free trial', ctaRegular: 'Choose plan',
    plans: [
      { name: 'Basic', tagline: 'To start getting organized', features: ['Up to 150 members', 'Billing and reminders', 'Attendance tracking', '1 location'] },
      { name: 'Pro', tagline: 'The gyms’ favorite', features: ['Unlimited members', 'Classes with booking', 'Workouts and programs', 'Advanced reports', '3 locations'] },
      { name: 'Elite', tagline: 'For chains and franchises', features: ['Everything in Pro', 'Unlimited locations', 'White-label app', 'Roles and permissions', 'Priority support'] },
    ],
    testimonialsTitle: 'What owners say',
    testimonials: [
      'I cut overdue payments by 30% the first month. Now I know who owes and the system reminds them on its own.',
      'We went from three spreadsheets to one screen. The front desk checks someone in within seconds.',
      'Classes fill up on their own and there is no more overbooking. The instructors love it.',
    ],
    play: 'Play', pause: 'Pause',
    closeStamp: '22:00 · Close', closeTitle: 'Closing time. Open tomorrow at 06:00.', closeSub: '', closeCta: 'Start free · 14 days',
    footerLinks: { producto: 'Product', precios: 'Pricing', login: 'Log in' }, footerRights: '© 2026 PULSE · Built for gyms',
  },
}
