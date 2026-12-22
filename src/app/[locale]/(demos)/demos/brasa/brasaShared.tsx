'use client'

import { useRef, useEffect, ReactNode, CSSProperties, MouseEvent as ReactMouseEvent } from 'react'
import { DemoLang } from '../types'
import MaskIcon from '../_fx/MaskIcon'


export interface User { name: string; email: string; phone: string }

export interface CartItem { id: string; name: string; price: number; qty: number; cat: string; img: string; note?: string }

export interface TabItem { name: string; qty: number; cat: string; price: number; note: string }

export interface TabRound { code: string; mode: string; modeKey?: string; total: number; items: TabItem[]; time: string; table: string }

export interface MyRes { code: string; date: string; iso?: string; time: string; party: number; table: string; zone: string }

// `iso` y `modeKey` son los datos canónicos (se formatean al pintar con el idioma actual); `when` y `mode` son el texto heredado de pedidos antiguos.
export interface MyOrder { code: string; mode: string; modeKey?: string; total: number; items: TabItem[]; when: string; iso?: string }

export interface ResTable { zone: string; id: string; seats: number }

export const USD_DIVISOR = 6.9

export const toUsd = (base: number) => Math.round(base / USD_DIVISOR)

export const P = (usd: number) => Math.round(usd * USD_DIVISOR * 10) / 10

export const moneyFmt = (base: number) => '$' + toUsd(base).toLocaleString('en-US')

export const nowTime = () => {
  const d = new Date()
  return ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2)
}

export const TODAY = new Date('2026-07-03T12:00:00')

export const dialogStack: object[] = []

export function useDialog(open: boolean, onClose: () => void) {
  const ref = useRef<HTMLDivElement>(null)
  const closeRef = useRef(onClose)
  closeRef.current = onClose
  useEffect(() => {
    if (!open) return
    const me = {}
    dialogStack.push(me)
    const prev = document.activeElement as HTMLElement | null
    const root = ref.current
    const sel = 'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])'
    const items = () => Array.from(root?.querySelectorAll<HTMLElement>(sel) ?? []).filter((e) => e.getClientRects().length > 0)
    ;(items()[0] ?? root)?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (dialogStack[dialogStack.length - 1] !== me) return
      if (e.key === 'Escape') { e.preventDefault(); closeRef.current(); return }
      if (e.key !== 'Tab') return
      const f = items()
      if (!f.length) { e.preventDefault(); return }
      const first = f[0], last = f[f.length - 1], a = document.activeElement
      if (e.shiftKey && (a === first || !root?.contains(a))) { e.preventDefault(); last.focus() }
      else if (!e.shiftKey && (a === last || !root?.contains(a))) { e.preventDefault(); first.focus() }
    }
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('keydown', onKey)
      const i = dialogStack.indexOf(me)
      if (i >= 0) dialogStack.splice(i, 1)
      prev?.focus?.()
    }
  }, [open])
  return ref
}

export type Users = Record<string, { name: string; email: string; phone: string; pass: string; res?: MyRes[]; orders?: MyOrder[] }>

export const readUsers = (): Users => { try { return JSON.parse(localStorage.getItem('brasa_users') || '{}') } catch { return {} } }

export const writeUsers = (u: Users) => { try { localStorage.setItem('brasa_users', JSON.stringify(u)) } catch { /* noop */ } }

export const setSession = (email: string) => { try { localStorage.setItem('brasa_session', email); sessionStorage.removeItem('brasa_demo_logout') } catch { /* noop */ } }

export const saveCartLS = (c: CartItem[]) => { try { localStorage.setItem('brasa_cart', JSON.stringify(c)) } catch { /* noop */ } }

export const saveTabLS = (t: TabRound[]) => { try { localStorage.setItem('brasa_tab', JSON.stringify(t)) } catch { /* noop */ } }

export const DEMO_USER = { name: 'Camila Rojas', email: 'camila@brasa.example', phone: '5550100', pass: 'demo' }

export const ensureDemoSession = (): string => {
  try {
    const existing = localStorage.getItem('brasa_session')
    // La demo anterior sembraba camila@brasa.bo: esa sesión ya no es válida.
    if (existing && existing !== 'camila@brasa.bo' && readUsers()[existing]) return existing
    // Si el usuario cerró sesión a propósito en esta pestaña, NO lo re-logueamos:
    // se respeta el estado guest (para poder mostrar login/registro). El flag vive en
    // sessionStorage → dura hasta cerrar la pestaña; en una visita nueva vuelve el demo.
    if (sessionStorage.getItem('brasa_demo_logout')) return ''
    const users = readUsers()
    if (!users[DEMO_USER.email]) { users[DEMO_USER.email] = { ...DEMO_USER, res: [], orders: [] }; writeUsers(users) }
    localStorage.setItem('brasa_session', DEMO_USER.email)
    return DEMO_USER.email
  } catch { return '' }
}

export const pushGlobal = (key: string, obj: unknown) => {
  try {
    const arr = JSON.parse(localStorage.getItem(key) || '[]')
    arr.unshift(obj)
    localStorage.setItem(key, JSON.stringify(arr))
  } catch { /* noop */ }
}

export const readMyTable = (user: User | null): string => {
  try {
    if (!user) return ''
    const res = JSON.parse(localStorage.getItem('brasa_reservations') || '[]') as Array<{ email?: string; customer?: string; table?: string }>
    const mine = (res || []).find((r) => r.email && user.email && r.email === user.email) || (res || []).find((r) => r.customer === user.name)
    return mine && mine.table ? mine.table : ''
  } catch { return '' }
}

export function qrMatrix(seed: number) {
  const N = 25
  const rnd = (i: number) => { const x = Math.sin((seed + i * 12.9898) * 43758.5453); return x - Math.floor(x) }
  const finder = (r: number, c: number, br: number, bc: number): boolean | null => {
    if (r < br || r > br + 6 || c < bc || c > bc + 6) return null
    const dr = r - br, dc = c - bc
    const ring = (dr === 0 || dr === 6 || dc === 0 || dc === 6)
    const core = (dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4)
    return (ring || core)
  }
  const cells: boolean[] = []
  for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
    let v: boolean | null = finder(r, c, 0, 0)
    if (v === null) v = finder(r, c, 0, N - 7)
    if (v === null) v = finder(r, c, N - 7, 0)
    const nearFinder = (r < 8 && c < 8) || (r < 8 && c >= N - 8) || (r >= N - 8 && c < 8)
    if (v === null) { v = nearFinder ? false : rnd(r * N + c) > 0.52 }
    cells.push(v as boolean)
  }
  return { N, cells }
}

export const QR = qrMatrix(7)

export function QrGrid({ box }: { box: number }) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: `repeat(${QR.N},1fr)`, width: box, height: box }}>
      {QR.cells.map((on, i) => (
        <span key={i} style={{ background: on ? '#17130f' : 'transparent', width: '100%', aspectRatio: '1' }} />
      ))}
    </div>
  )
}

export const ICONS: Record<string, ReactNode[]> = {
  flame: [
    <path key="a" d="M12 3s5 4.5 5 9a5 5 0 0 1-10 0c0-1.6.7-2.9 1.4-3.9C9 9.5 9.6 7 12 3z" />,
    <path key="b" d="M12 20a2.4 2.4 0 0 0 2.4-2.4c0-1.6-2.4-3.6-2.4-3.6s-2.4 2-2.4 3.6A2.4 2.4 0 0 0 12 20z" />,
  ],
  sun: [
    <circle key="a" cx={12} cy={12} r={4} />,
    <path key="b" d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5 19 19M19 5l-1.5 1.5M6.5 17.5 5 19" />,
  ],
  moon: [<path key="a" d="M20 14.5A8 8 0 1 1 9.5 4 6.2 6.2 0 0 0 20 14.5Z" />],
  clock: [<circle key="a" cx={12} cy={12} r={9} />, <path key="b" d="M12 7.5V12l3 2" />],
  lock: [<rect key="a" x="3" y="11" width="18" height="11" rx="2" />, <path key="b" d="M7 11V7a5 5 0 0 1 10 0v4" />],
  grill: [
    <path key="a" d="M4 4v9a8 8 0 0 0 16 0V4" />,
    <path key="b" d="M7 4v6M12 4v6M17 4v6" />,
    <path key="c" d="M9 21l1.5-2M15 21l-1.5-2" />,
  ],
  glass: [<path key="a" d="M6 3h12l-1.5 8a4.5 4.5 0 0 1-9 0z" />, <path key="b" d="M12 15v5" />, <path key="c" d="M8.5 21h7" />],
  chair: [<path key="a" d="M6 3v8h12V3" />, <path key="b" d="M5 11h14" />, <path key="c" d="M7 11l-1 10M17 11l1 10" />, <path key="d" d="M6.5 17h11" />],
  leaf: [<path key="a" d="M4 20C4 10 12 4 20 4c0 10-8 16-16 16z" />, <path key="b" d="M4 20 14 10" />],
  table: [<circle key="a" cx={12} cy={12} r={8} />, <path key="b" d="M12 4v16M4 12h16" />],
  qr: [<path key="a" d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4z" />, <path key="b" d="M14 14h3v3h-3zM19 14v6M14 19h6" />],
  users: [<circle key="a" cx={9} cy={8} r={3} />, <path key="b" d="M3.5 20a6 6 0 0 1 11 0" />, <path key="c" d="M16 5.4a3 3 0 0 1 0 5.8" />],
  bag: [<path key="a" d="M6 8h12l-1 12H7z" />, <path key="b" d="M9 8V6a3 3 0 0 1 6 0v2" />],
  plus: [<path key="a" d="M12 5v14M5 12h14" />],
  trash: [<path key="a" d="M4 7h16M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2M6 7l1 13h10l1-13" />],
  bike: [<circle key="a" cx={6} cy={18} r={3} />, <circle key="b" cx={18} cy={18} r={3} />, <path key="c" d="M6 18l4-9h5l3 9M9 6h3l2 6" />],
  bagcheck: [<path key="a" d="M6 8h12l-1 12H7z" />, <path key="b" d="M9 8V6a3 3 0 0 1 6 0v2" />, <path key="c" d="M9.5 14l2 2 3.5-4" />],
}

// `ic-*` = iconos (public/demos/brasa/iconos/ic-*.svg, trazo 1,75), pintados como máscara; el resto, los trazos locales de ICONS.
export function Icon({ name, size = 20 }: { name: string; size?: number }) {
  if (name.startsWith('ic-')) return <MaskIcon src={`/demos/brasa/iconos/${name}.svg`} size={size} />
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round">
      {ICONS[name]}
    </svg>
  )
}

export const hover = (base: CSSProperties, over: CSSProperties) => ({
  onMouseEnter: (e: ReactMouseEvent<HTMLElement>) => { Object.assign(e.currentTarget.style, over) },
  onMouseLeave: (e: ReactMouseEvent<HTMLElement>) => { Object.assign(e.currentTarget.style, base) },
})

export const turnos: Record<'comida' | 'cena', string[]> = {
  comida: ['13:00', '13:30', '14:00', '14:30', '15:00', '15:30', '16:00'],
  cena: ['20:00', '20:30', '21:00', '21:30', '22:00', '22:30', '23:00', '23:30'],
}

export const takenTimes: Record<string, number> = { '14:00': 1, '21:00': 1, '21:30': 1 }

export const nearFree = (t: string): string[] => {
  const list = turnos.comida.includes(t) ? turnos.comida : turnos.cena
  const i = list.indexOf(t)
  const prev = list.slice(0, i).reverse().find((x) => !takenTimes[x])
  const next = list.slice(i + 1).find((x) => !takenTimes[x])
  return [prev, next].filter((x): x is string => !!x)
}

export const zonesData: Array<{ key: string; name: string; icon: string; note: string; tables: Array<{ id: string; seats: number; taken?: boolean }> }> = [
  { key: 'salon', name: 'Salón principal', icon: 'table', note: 'Ambiente cálido junto a la cocina abierta', tables: [
    { id: 'M1', seats: 2 }, { id: 'M2', seats: 2 }, { id: 'M3', seats: 4 }, { id: 'M4', seats: 4, taken: true }, { id: 'M5', seats: 4 }, { id: 'M6', seats: 6 }, { id: 'M7', seats: 2, taken: true }, { id: 'M8', seats: 4 }] },
  { key: 'terraza', name: 'Terraza', icon: 'leaf', note: 'Al aire libre, con braseros', tables: [
    { id: 'T1', seats: 2 }, { id: 'T2', seats: 2 }, { id: 'T3', seats: 4 }, { id: 'T4', seats: 4 }, { id: 'T5', seats: 6, taken: true }, { id: 'T6', seats: 2 }] },
  { key: 'barra', name: 'Barra', icon: 'ic-wine', note: 'Frente al bartender, servicio completo', tables: [
    { id: 'B1', seats: 1 }, { id: 'B2', seats: 1 }, { id: 'B3', seats: 1, taken: true }, { id: 'B4', seats: 1 }, { id: 'B5', seats: 2 }, { id: 'B6', seats: 2 }] },
  { key: 'privado', name: 'Reservado', icon: 'users', note: 'Mesa grande para grupos y eventos', tables: [
    { id: 'P1', seats: 8 }, { id: 'P2', seats: 10, taken: true }] },
]

export const DISH_PHOTO: Record<string, string> = {
  'Sopa del día': 'sopa', 'Entraña': 'entrana', 'Costilla ahumada 12 h': 'costilla', 'Ojo de bife': 'ojo-bife', 'Pollo deshuesado al carbón': 'pollo',
  'Chorizo artesanal': 'chorizo', 'Pesca del día': 'pesca', 'Verduras al rescoldo': 'verduras', 'Flan de la casa': 'flan',
}

export const photoOf = (n: string) => DISH_PHOTO[n] ? `/demos/brasa/br-plato-${DISH_PHOTO[n]}.webp` : ''

export const WEEK_KEY: Record<string, string> = { lunes: 'lun', martes: 'mar', 'miércoles': 'mie', jueves: 'jue', viernes: 'vie', 'sábado': 'sab', domingo: 'dom' }

export const WEEK_MAIN: Record<string, string> = { lunes: 'pollo', martes: 'entrana', 'miércoles': 'pesca', jueves: 'chorizo', viernes: 'verduras', 'sábado': 'ojo-bife', domingo: 'costilla' }

export const WEEK_FLAN = new Set(['miércoles', 'sábado', 'domingo'])

export const SEM_AVAIL = new Set<string>(['postre-dom', 'postre-jue', 'postre-lun', 'postre-mar', 'postre-mie', 'postre-sab', 'postre-vie', 'sopa-dom', 'sopa-jue', 'sopa-lun', 'sopa-mar', 'sopa-mie', 'sopa-sab', 'sopa-vie'])

export const set2x = (src: string, w1: number) => `${src} ${w1}w, ${src.replace('.webp', '-2x.webp')} ${w1 * 2}w`

export const platoSrc = (slug: string) => `/demos/brasa/br-plato-${slug}.webp`

export const semSrc = (kind: 'sopa' | 'postre', day: string): string => {
  const k = `${kind}-${WEEK_KEY[day]}`
  if (SEM_AVAIL.has(k)) return `/demos/brasa/br-sem-${k}.webp`
  if (kind === 'sopa') return platoSrc('sopa')
  return WEEK_FLAN.has(day) ? platoSrc('flan') : ''
}

export type Dish = { name: string; price: number; desc: string; tags: [string, string][] }

export const menuData: Record<string, Dish[]> = {
  entrantes: [
    { name: 'Sopa del día', price: P(5), desc: 'Caldo casero de temporada con verduras y hierbas frescas.', tags: [] },
    { name: 'Ensalada de rúcula', price: P(4), desc: 'Rúcula, parmesano, tomates asados y vinagreta de limón.', tags: [['Vegetariano', 'green']] },
    { name: 'Pan rústico a la brasa', price: P(3), desc: 'Masa madre tostada al carbón con mantequilla de hierbas.', tags: [['Vegetariano', 'green']] },
    { name: 'Alitas ahumadas', price: P(6), desc: 'Ahumadas despacio y glaseadas, con salsa barbacoa de la casa.', tags: [['A la parrilla', 'ember']] },
    { name: 'Queso a la parrilla', price: P(5), desc: 'Queso firme dorado en la brasa, con miel y tomillo.', tags: [['Vegetariano', 'green']] },
    { name: 'Hongos al ajillo', price: P(5), desc: 'Champiñones salteados con ajo, perejil y un toque de vino blanco.', tags: [['Vegetariano', 'green']] },
  ],
  parrilla: [
    { name: 'Entraña', price: P(13), desc: 'Corte largo y de sabor intenso, sellado a la brasa viva con chimichurri.', tags: [['Insignia', 'ember']] },
    { name: 'Costilla ahumada 12 h', price: P(16), desc: 'Doce horas de humo suave y un último golpe de fuego. Se suelta con el tenedor.', tags: [['Especialidad', 'ember']] },
    { name: 'Ojo de bife', price: P(20), desc: 'Corte grueso y marmoleado, al punto que elijas, con sal en escamas.', tags: [['A la brasa', 'ember']] },
    { name: 'Pollo deshuesado al carbón', price: P(11), desc: 'Marinado con hierbas y limón, dorado al carbón hasta que la piel cruje.', tags: [] },
    { name: 'Chorizo artesanal', price: P(6), desc: 'Chorizo de cerdo hecho en casa, a la parrilla, con pan y chimichurri.', tags: [] },
    { name: 'Pesca del día', price: P(14), desc: 'Pescado fresco a la plancha de hierro sobre las brasas, con mantequilla de limón.', tags: [] },
  ],
  principales: [
    { name: 'Parrillada para compartir', price: P(28), desc: 'Entraña, costilla, pollo y chorizo sobre brasas. Para dos o tres personas.', tags: [['Para compartir', 'ember']] },
    { name: 'Hamburguesa de la casa', price: P(10), desc: 'Res a la brasa, queso curado, cebolla caramelizada y papas rústicas.', tags: [] },
    { name: 'Verduras al rescoldo', price: P(8), desc: 'Calabaza, berenjena y pimientos asados en brasa, con yogur de hierbas.', tags: [['Vegetariano', 'green']] },
  ],
  postres: [
    { name: 'Flan de la casa', price: P(3), desc: 'Flan de vainilla con caramelo, suave y sedoso.', tags: [['De la casa', 'ember']] },
    { name: 'Helado artesanal', price: P(3), desc: 'Helado de vainilla con caramelo salado, batido a mano.', tags: [] },
    { name: 'Brownie tibio', price: P(3), desc: 'Chocolate negro y nueces, con una bola de helado.', tags: [] },
  ],
}

export type Drink = { name: string; price: number; desc: string; prep: string }

export const barData: Record<string, Drink[]> = {
  cocteles: [
    { name: 'Mojito', price: P(6), desc: 'Ron, hierbabuena fresca, limón y soda. Refrescante.', prep: 'Al momento' },
    { name: 'Old Fashioned', price: P(7), desc: 'Bourbon, azúcar, angostura y piel de naranja.', prep: 'Clásico' },
    { name: 'Brisa de playa', price: P(7), desc: 'Vodka, licor de durazno, naranja y arándano.', prep: 'Coctel' },
    { name: 'Highball de la casa', price: P(6), desc: 'Whisky, soda y limón. Seco y burbujeante.', prep: 'De la casa' },
    { name: 'Cuba Libre', price: P(6), desc: 'Ron, cola y un toque de limón.', prep: 'Clásico' },
    { name: 'Piña Colada', price: P(6), desc: 'Ron, piña y crema de coco. Batido y cremoso.', prep: 'Batido' },
    { name: 'Margarita', price: P(6), desc: 'Tequila, triple sec y limón, con escarcha de sal.', prep: 'Clásico' },
    { name: 'Tequila Sunrise', price: P(6), desc: 'Tequila, jugo de naranja y granadina en degradado.', prep: 'Coctel' },
    { name: 'Daiquiri de fresa', price: P(6), desc: 'Ron, fresa fresca y limón. Batido con hielo.', prep: 'Frozen' },
    { name: 'Gin Tonic de la casa', price: P(7), desc: 'Gin premium, tónica y botánicos frescos.', prep: 'Con botánicos' },
    { name: 'Spritz de la casa', price: P(7), desc: 'Aperitivo amargo, espumoso y soda. Burbujeante y cítrico.', prep: 'Con espumoso' },
    { name: 'Cosmopolitan', price: P(7), desc: 'Vodka, triple sec, arándano y limón.', prep: 'Coctel' },
  ],
  cervezas: [
    { name: 'Cerveza rubia de la casa', price: P(3), desc: 'Rubia ligera y refrescante. Botella 620 ml.', prep: 'De la casa' },
    { name: 'Cerveza IPA de la casa', price: P(4), desc: 'Lúpulo cítrico y final amargo.', prep: 'De la casa' },
    { name: 'Cerveza ámbar de la casa', price: P(3), desc: 'Ámbar de cuerpo medio. Bien fría.', prep: 'De la casa' },
    { name: 'Cerveza negra de la casa', price: P(4), desc: 'Negra maltosa, con notas de caramelo.', prep: 'Negra' },
    { name: 'Lager importada', price: P(5), desc: 'Lager europea, cuerpo equilibrado. Botella 330 ml.', prep: 'Importada' },
    { name: 'Cerveza sin alcohol', price: P(3), desc: 'Rubia sin alcohol, bien fría.', prep: 'Sin alcohol' },
  ],
  naturales: [
    { name: 'Jugo de naranja natural', price: P(3), desc: 'Naranja exprimida al momento.', prep: 'Recién hecho' },
    { name: 'Refresco de maracuyá', price: P(3), desc: 'Fruta prensada, ligeramente ácida.', prep: 'Prensado en frío' },
    { name: 'Jugo de piña y jengibre', price: P(3), desc: 'Piña fresca con un toque de jengibre.', prep: 'Recién hecho' },
    { name: 'Té helado de durazno', price: P(2), desc: 'Té negro infusionado con durazno, sin azúcar añadida.', prep: 'De la casa' },
    { name: 'Agua de pepino y menta', price: P(2), desc: 'Pepino, menta y limón. Muy fresca.', prep: 'De la casa' },
    { name: 'Zumo verde', price: P(3), desc: 'Manzana verde, pepino, apio y limón.', prep: 'Prensado en frío' },
  ],
  vinos: [
    { name: 'Tinto de la casa', price: P(9), desc: 'Intenso y frutal, de taninos suaves.', prep: 'Copa' },
    { name: 'Blanco de la casa', price: P(8), desc: 'Notas cítricas, servido bien frío.', prep: 'Copa' },
    { name: 'Brandy de uva', price: P(7), desc: 'Destilado de uva envejecido en roble, servido en copa.', prep: 'Trago' },
  ],
  sinalcohol: [
    { name: 'Limonada de la casa', price: P(3), desc: 'Limón fresco y hierbabuena, recién exprimida.', prep: 'Al momento' },
    { name: 'Refresco de frutos rojos', price: P(2), desc: 'Frutos rojos, piña y especias. Sin alcohol.', prep: 'De la casa' },
    { name: 'Infusión de hierbas', price: P(2), desc: 'Infusión caliente de hierbas frescas.', prep: 'Caliente' },
  ],
}

export const BAR_SLUG: Record<string, string[]> = {
  cocteles: ['mojito', 'old-fashioned', 'beach-breeze', 'highball', 'cuba-libre', 'pina-colada', 'margarita', 'tequila-sunrise', 'daiquiri-fresa', 'gin-tonic', 'spritz', 'cosmopolitan'],
  cervezas: ['lager', 'ipa', 'amber-ale', 'negra', 'lager-importada', 'sin-alcohol'],
  naturales: ['naranja', 'maracuya', 'pina-jengibre', 'te-durazno', 'pepino-menta', 'verde'],
  vinos: ['tinto', 'blanco', 'brandy'],
  sinalcohol: ['limonada', 'frutos-rojos', 'infusion'],
}

export const BAR_AVAIL = new Set<string>(['amber-ale', 'beach-breeze', 'blanco', 'brandy', 'cosmopolitan', 'cuba-libre', 'daiquiri-fresa', 'frutos-rojos', 'gin-tonic', 'highball', 'infusion', 'ipa', 'lager', 'lager-importada', 'limonada', 'maracuya', 'margarita', 'mojito', 'naranja', 'negra', 'old-fashioned', 'pepino-menta', 'pina-colada', 'pina-jengibre', 'sin-alcohol', 'spritz', 'te-durazno', 'tequila-sunrise', 'tinto', 'verde'])

export const barPhoto = (cat: string, i: number) => { const s = BAR_SLUG[cat]?.[i]; return s && BAR_AVAIL.has(s) ? `/demos/brasa/br-bar-${s}.webp` : '' }

export const billData = [
  { name: 'Parrillada para compartir', qty: 1, price: P(28), note: 'Para compartir' },
  { name: 'Ojo de bife', qty: 1, price: P(20), note: 'Punto medio' },
  { name: 'Mojito', qty: 2, price: P(6), note: 'Bien frío' },
  { name: 'Flan de la casa', qty: 1, price: P(3), note: '' },
]

export type Almuerzo = { d: string; ent: string; sDet: string; pri: string; priDet: string; pos: string; posDet: string; beb: string; fin: boolean; precio: number }

export const almuerzoData: Almuerzo[] = [
  { d: 'domingo', ent: 'Crema de calabaza', sDet: 'Crema suave de calabaza asada con semillas tostadas.', pri: 'Costilla ahumada', priDet: 'Costilla de cerdo ahumada, papas rústicas y ensalada fresca.', pos: 'Flan de la casa', posDet: 'Con caramelo casero.', beb: 'Limonada de la casa', fin: true, precio: P(8) },
  { d: 'lunes', ent: 'Sopa de verduras', sDet: 'Caldo ligero de verduras de temporada y hierbas.', pri: 'Pollo al carbón', priDet: 'Pollo deshuesado dorado al carbón, con puré y ensalada.', pos: 'Helado artesanal', posDet: 'Vainilla con caramelo salado.', beb: 'Refresco de maracuyá', fin: false, precio: P(7) },
  { d: 'martes', ent: 'Sopa de tomate asado', sDet: 'Tomates asados a la brasa, albahaca y pan tostado.', pri: 'Entraña a la brasa', priDet: 'Entraña con chimichurri, papas rústicas y ensalada.', pos: 'Brownie tibio', posDet: 'Chocolate negro y nueces.', beb: 'Té helado de durazno', fin: false, precio: P(7) },
  { d: 'miércoles', ent: 'Crema de champiñones', sDet: 'Crema espesa de champiñones y un toque de tomillo.', pri: 'Pesca del día', priDet: 'Pescado a la plancha con mantequilla de limón y verduras.', pos: 'Flan de la casa', posDet: 'Suave y cremoso, con caramelo casero.', beb: 'Jugo de naranja natural', fin: false, precio: P(7) },
  { d: 'jueves', ent: 'Sopa de lentejas', sDet: 'Lentejas estofadas con verduras y especias suaves.', pri: 'Chorizo artesanal', priDet: 'Chorizo a la parrilla con pan, papas y chimichurri.', pos: 'Helado artesanal', posDet: 'Cremoso, hecho en casa.', beb: 'Agua de pepino y menta', fin: false, precio: P(7) },
  { d: 'viernes', ent: 'Sopa de cebolla', sDet: 'Cebolla caramelizada con pan y queso gratinado.', pri: 'Verduras al rescoldo', priDet: 'Calabaza, berenjena y pimientos asados en brasa, con yogur de hierbas.', pos: 'Brownie tibio', posDet: 'Refrescante, para cerrar la semana.', beb: 'Refresco de maracuyá', fin: false, precio: P(7) },
  { d: 'sábado', ent: 'Sopa de pollo y fideos', sDet: 'Caldo de pollo casero con fideos finos y hierbas.', pri: 'Ojo de bife', priDet: 'Corte a la brasa con papas rústicas y ensalada.', pos: 'Flan de la casa', posDet: 'Con caramelo de la casa.', beb: 'Limonada de la casa', fin: true, precio: P(8) },
]

export const carData = [
  { name: 'Ojo de bife', price: P(20) },
  { name: 'Costilla ahumada 12 h', price: P(16) },
  { name: 'Entraña', price: P(13) },
  { name: 'Pollo deshuesado al carbón', price: P(11) },
  { name: 'Pesca del día', price: P(14) },
]

export const carEs: CarTxt[] = [
  { name: 'Ojo de bife', meta: 'Plato insignia', fire: 'Brasa viva · 4 min por lado',
    story: 'Un corte grueso y marmoleado, sellado a la brasa viva y reposado antes de servir: costra oscura, centro jugoso y sal en escamas.',
    ing: ['Ojo de bife', 'Sal en escamas', 'Papas rústicas', 'Chimichurri', 'Ensalada de hojas'] },
  { name: 'Costilla ahumada 12 h', meta: 'Para compartir', fire: 'Rescoldo · 12 h de humo',
    story: 'Doce horas de humo suave y un último golpe de fuego: tierna, lacada y lista para soltarse del hueso con solo el tenedor.',
    ing: ['Costilla de cerdo', 'Glaseado de la casa', 'Pan rústico', 'Encurtidos', 'Salsa barbacoa'] },
  { name: 'Entraña', meta: 'De la brasa', fire: 'Brasa viva · 3 min por lado',
    story: 'Un corte largo y de sabor profundo, marcado a fuego fuerte y cortado a contrafibra, con chimichurri recién hecho.',
    ing: ['Entraña', 'Chimichurri', 'Papas rústicas', 'Limón asado', 'Sal en escamas'] },
  { name: 'Pollo deshuesado al carbón', meta: 'De la brasa', fire: 'Brasa media · 12 min por lado',
    story: 'Pollo marinado en hierbas y limón, aplastado y dorado al carbón hasta que la piel cruje y el interior queda jugoso.',
    ing: ['Pollo deshuesado', 'Hierbas y limón', 'Papas doradas', 'Ensalada fresca', 'Salsa picante'] },
  { name: 'Pesca del día', meta: 'De temporada', fire: 'Brasa media · 5 min por lado',
    story: 'Lo que llega fresco esa mañana, a la plancha de hierro sobre las brasas y terminado con mantequilla de limón.',
    ing: ['Pescado fresco', 'Mantequilla de limón', 'Verduras asadas', 'Limón asado', 'Hierbas frescas'] },
]

export const dayCap: Record<string, string> = { domingo: 'Domingo', lunes: 'Lunes', martes: 'Martes', 'miércoles': 'Miércoles', jueves: 'Jueves', viernes: 'Viernes', 'sábado': 'Sábado' }

export const weekOrder = ['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo']

export const menuCatDefs: [string, string][] = [['entrantes', 'Entrantes & sopas'], ['parrilla', 'Cortes a la brasa'], ['principales', 'Platos de la casa'], ['postres', 'Postres']]

export const barCatDefs: [string, string][] = [['cocteles', 'Cócteles'], ['cervezas', 'Cervezas'], ['naturales', 'Bebidas naturales'], ['vinos', 'Vinos & destilados'], ['sinalcohol', 'Sin alcohol']]

export const hoursRows = [{ day: 'Lun – Vie', time: '12:00 – 23:00' }, { day: 'Sábado', time: '12:00 – 23:30' }, { day: 'Domingo', time: '12:00 – 16:00' }]

export type MenuTxt = { name: string; desc: string; tags: [string, string][] }

export type BarTxt = { name: string; desc: string; prep: string }

export type AlmTxt = { ent: string; sDet: string; pri: string; priDet: string; pos: string; posDet: string; beb: string }

export type CarTxt = { name: string; meta: string; story: string; ing: string[]; fire: string }

export type ZoneTxt = { name: string; note: string }

export type BillTxt = { name: string; note: string }

export type Content = {
  dow: string[]
  mon: string[]
  numLocale: string
  nav: { inicio: string; reservar: string; carta: string; bar: string; cuenta: string }
  header: { login: string; reserveTable: string; themeTitle: string; cartTitle: string }
  acct: { ostat: Record<string, string>; by: string; myRes: string; noRes: string; myOrders: string; logout: string; partySuf: string; profile: string }
  auth: {
    regTitle: string; regDesc: string; loginTitle: string; loginDesc: string
    nameLabel: string; namePh: string; phoneLabel: string; phonePh: string
    emailLabel: string; emailPh: string; passLabel: string; passPh: string
    createBtn: string; loginBtn: string; haveAccount: string; loginLink: string; noAccount: string; registerLink: string
  }
  msg: {
    needName: string; invalidEmail: string; shortPass: string; emailExists: string
    welcome: (n: string) => string; badCreds: string; hiAgain: (n: string) => string; loggedOut: string
    needAccountOrder: string; orderAdded: (code: string) => string; orderSent: (code: string) => string; clientFallback: string; tabClosed: string
    pickTime: string; needAccountRes: string; pickTable: string; billSplit: string; paymentReceived: string
  }
  mode: { mesa: string; llevar: string; delivery: string }
  cart: {
    title: string; tabTitle: string; tabSentPre: string; tabSentSuf: string; roundPre: string; tabTotal: string
    addDishes: string; addDishesSub: string; orderDrink: string; orderDrinkSub: string; requestBillPre: string
    payTitle: string; payDesc: string; payTotal: string; payFooter: string; paidClose: string; keepOrdering: string
    emptyTitle: string; emptyDesc: string; viewMenu: string; howWant: string; tableNum: string; mesaPh: string
    oneTabPre: string; oneTabBold: string; oneTabSuf: string; notePh: string; total: string; confirmOrder: string
  }
  home: {
    openBadge: string; heroTitle: string; heroDesc: string; qFecha: string; qComensales: string; qHora: string; searchTable: string
    addr: string; sigEyebrow: string; sigTitle: string; seeFullMenu: string; whatItHas: string
    hoursTitle: string; alwaysTitle: string; alwaysDesc: string; whereTitle: string; reserveNow: string
  }
  hoursRows: { day: string; time: string }[]
  res: {
    eyebrow: string; title: string; steps: string[]; chooseDay: string; comensales: string; moreThan8: string; hora: string
    turnoComida: string; turnoCena: string; chooseTable: string; free: string; selected: string; taken: string
    pickTablePrompt: string; tablePre: string; seats: (n: number) => string; tooSmall: (n: number) => string; past: string; errPast: string; smallNote: (n: number) => string; continueBtn: string; backBtn: string
    yourData: string; fullName: string; yourNamePh: string; phone: string; phonePh: string; email: string; emailPh: string
    noteLabel: string; notePh: string; summary: string; sumFecha: string; sumHora: string; sumComensales: string; sumMesa: string
    holdNote: string; confirmRes: string; changeTable: string; doneTitle: string; doneDesc: string; resCodeLabel: string
    viewMenu: string; newRes: string; today: string; tomorrow: string; todayComma: string; anyTime: string
    personSing: string; personPlur: string; personPlus: string
    errName: string; errPhone: string; errEmail: string; errTime: string; errTable: string
    noSlot: (t: string) => string; noSlotPick: (t: string) => string; fixFields: string
  }
  zones: ZoneTxt[]
  carta: {
    eyebrow: string; title: string; desc: string; lunchBadge: string; weekTitle: string; fromPre: string; perPersonFull: string
    soupOfDay: string; tagToday: string; tagWeekend: string; sideSegundo: string; sidePostre: string; sideRefresco: string
    refrescoDetail: string; fullMenu: string; lunchIncludes: string; perPerson: string; servedNote: string
    orderLunch: string; lunchOnlyToday: string; availOnPre: string; loginToOrder: string; lunchItemPre: string; nightNote: string
    alaCarta: string; addToOrder: string
  }
  dayCap: Record<string, string>
  menuCats: string[]
  barCats: string[]
  menu: Record<string, MenuTxt[]>
  bar: Record<string, BarTxt[]>
  alm: AlmTxt[]
  car: CarTxt[]
  bill: BillTxt[]
  barView: { eyebrow: string; title: string; desc: string; addBtn: string }
  acc: {
    eyebrow: string; title: string; desc: string; consumo: string; itemsSuf: string; subtotal: string
    tipPre: string; tipSuf: string; noTip: string; total: string; splitBill: string; payQR: string; callWaiter: string
  }
  pay: {
    secure: string; scanToPay: string; tablePre: string; waiting: string; simulate: string; simulateFail: string
    failed: string; retry: string; payCashier: string; paid: (amt: string, ref: string) => string; done: string; methods: string[]; cashierNote: string
  }
  a11y: { close: string; prev: string; next: string; pause: string; play: string; add: (n: string) => string; slide: (i: number, n: number) => string; dish: string; mainNav: string }
}

export const CONTENT: Record<DemoLang, Content> = {
  es: {
    dow: ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'],
    mon: ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'],
    numLocale: 'es-US',
    nav: { inicio: 'Inicio', reservar: 'Reservar', carta: 'Carta', bar: 'Bar', cuenta: 'Cuenta' },
    header: { login: 'Ingresar', reserveTable: 'Reservar mesa', themeTitle: 'Tema', cartTitle: 'Tu pedido' },
    acct: { ostat: { nuevo: 'Recibido', preparando: 'En cocina', listo: 'Listo', entregado: 'Entregado', cobrado: 'Cobrado', cancelado: 'Cancelado' }, by: 'por', myRes: 'Mis reservas', noRes: 'Aún no tienes reservas. Reserva tu mesa y aparecerá aquí.', myOrders: 'Mis pedidos', logout: 'Cerrar sesión', partySuf: 'p', profile: 'Mis recibos y reservas' },
    auth: {
      regTitle: 'Crea tu cuenta', regDesc: 'Regístrate para reservar mesas, guardar tu historial y pagar con QR sin filas.',
      loginTitle: 'Bienvenido de vuelta', loginDesc: 'Inicia sesión para ver tus reservas y continuar.',
      nameLabel: 'Nombre completo', namePh: 'Tu nombre', phoneLabel: 'Teléfono', phonePh: '+1 555 0100',
      emailLabel: 'Correo', emailPh: 'tucorreo@ejemplo.com', passLabel: 'Contraseña', passPh: 'Mínimo 4 caracteres',
      createBtn: 'Crear cuenta', loginBtn: 'Ingresar', haveAccount: '¿Ya tienes cuenta? ', loginLink: 'Inicia sesión', noAccount: '¿No tienes cuenta? ', registerLink: 'Regístrate gratis',
    },
    msg: {
      needName: 'Escribe tu nombre', invalidEmail: 'Correo no válido', shortPass: 'La contraseña debe tener al menos 4 caracteres', emailExists: 'Ya existe una cuenta con ese correo. Inicia sesión.',
      welcome: (n) => '¡Bienvenido a BRASA, ' + n + '!', badCreds: 'Correo o contraseña incorrectos', hiAgain: (n) => 'Hola de nuevo, ' + n, loggedOut: 'Sesión cerrada',
      needAccountOrder: 'Crea tu cuenta (o inicia sesión) para enviar tu pedido.', orderAdded: (code) => 'Pedido ' + code + ' agregado a tu cuenta', orderSent: (code) => 'Pedido ' + code + ' enviado · síguelo en Mis pedidos', clientFallback: 'Cliente', tabClosed: 'Cuenta cerrada. ¡Gracias por tu visita!',
      pickTime: 'Elige una hora', needAccountRes: 'Crea tu cuenta (o inicia sesión) para confirmar la reserva.', pickTable: 'Elige una mesa', billSplit: 'Cuenta dividida entre los comensales', paymentReceived: '¡Pago recibido! Gracias por tu visita',
    },
    mode: { mesa: 'En mesa', llevar: 'Para llevar', delivery: 'Delivery' },
    cart: {
      title: 'Tu pedido', tabTitle: 'Tu cuenta abierta', tabSentPre: 'Pedido ', tabSentSuf: ' enviado a cocina · sigue pidiendo cuando quieras', roundPre: 'Ronda ', tabTotal: 'Total de la cuenta',
      addDishes: 'Agregar platos', addDishesSub: 'Sumar a esta cuenta', orderDrink: 'Pedir un trago', orderDrinkSub: 'Del bar a tu mesa', requestBillPre: 'Pedir la cuenta · ',
      payTitle: 'Paga tu cuenta', payDesc: 'Escanea el QR desde tu banca móvil. Un mesero pasará a confirmar.', payTotal: 'Total a pagar', payFooter: 'BRASA · Pago QR', paidClose: 'Ya pagué · Cerrar cuenta', keepOrdering: 'Seguir pidiendo',
      emptyTitle: 'Tu pedido está vacío', emptyDesc: 'Explora la carta y añade tus platos favoritos para pedir en mesa, para llevar o a domicilio.', viewMenu: 'Ver la carta', howWant: '¿Cómo lo quieres?', tableNum: 'Nº de mesa', mesaPh: 'ej. M3',
      oneTabPre: 'Todos los de tu mesa pagan en ', oneTabBold: 'una sola cuenta', oneTabSuf: '. Cada quien pide lo suyo con este número.', notePh: 'Nota: sin cebolla, sin picante…', total: 'Total', confirmOrder: 'Confirmar pedido',
    },
    home: {
      openBadge: 'Abierto hoy · 13:00 – 23:30', heroTitle: 'Cocina de fuego, mesa de encuentro.', heroDesc: 'Almuerzos caseros que cambian cada día y parrillas al carbón por la noche. Cocina de fuego, coctelería y bebidas naturales. Abierto también sábados y domingos.',
      qFecha: 'Fecha', qComensales: 'Comensales', qHora: 'Hora', searchTable: 'Buscar mesa',
      addr: 'Av. Central 200, piso 8', sigEyebrow: 'De la brasa', sigTitle: 'Platos que definen la casa', seeFullMenu: 'Ver la carta completa →', whatItHas: 'Lo que lleva',
      hoursTitle: 'Horarios', alwaysTitle: 'Siempre a la mesa', alwaysDesc: 'Cocina abierta todos los días. Reserva en segundos o pide la cuenta con un código QR desde tu mesa.', whereTitle: 'Dónde', reserveNow: 'Reservar ahora',
    },
    hoursRows: hoursRows,
    res: {
      eyebrow: 'Reserva', title: 'Reserva tu mesa', steps: ['Fecha y hora', 'Mesa', 'Datos'], chooseDay: 'Elige el día', comensales: 'Comensales', moreThan8: '¿Más de 8? Escríbenos para eventos y mesa privada.', hora: 'Hora',
      turnoComida: 'Comida', turnoCena: 'Cena', chooseTable: 'Elegir mesa →', free: 'Libre', selected: 'Seleccionada', taken: 'Ocupada',
      pickTablePrompt: 'Elige una mesa disponible', tablePre: 'Mesa ', seats: (n) => n + (n === 1 ? ' asiento' : ' asientos'), tooSmall: () => 'Muy pequeña', past: 'Pasada', errPast: 'Esa hora ya pasó. Elige una hora más tarde.', smallNote: (n) => 'Para ' + n + (n === 8 ? '+' : '') + ' comensales, las mesas más pequeñas aparecen atenuadas.', continueBtn: 'Continuar →', backBtn: '← Atrás',
      yourData: 'Tus datos', fullName: 'Nombre completo', yourNamePh: 'Tu nombre', phone: 'Teléfono', phonePh: '+1 555 0100', email: 'Correo', emailPh: 'tu@correo.example',
      noteLabel: 'Nota (alergias, ocasión…)', notePh: 'Cumpleaños, sin gluten, mesa tranquila…', summary: 'Resumen', sumFecha: 'Fecha', sumHora: 'Hora', sumComensales: 'Comensales', sumMesa: 'Mesa',
      holdNote: 'Guardamos tu mesa 15 min. Cancela gratis hasta 3 h antes.', confirmRes: 'Confirmar reserva', changeTable: '← Cambiar mesa', doneTitle: '¡Mesa reservada!', doneDesc: 'Te enviamos la confirmación. Muestra este código al llegar.', resCodeLabel: 'Código de reserva',
      viewMenu: 'Ver la carta', newRes: 'Nueva reserva', today: 'Hoy', tomorrow: 'Mañana', todayComma: 'Hoy, ', anyTime: 'Cualquier hora', personSing: ' persona', personPlur: ' personas', personPlus: '+ personas',
      errName: 'Escribe tu nombre completo', errPhone: 'Escribe un teléfono válido (7 dígitos o más)', errEmail: 'Escribe un correo válido, por ejemplo tu@correo.example', errTime: 'Elige una hora para continuar', errTable: 'Elige una mesa libre para continuar',
      noSlot: (t) => 'No quedan mesas a las ' + t + '.', noSlotPick: (t) => 'Reservar a las ' + t, fixFields: 'Revisa los campos marcados',
    },
    zones: zonesData,
    carta: {
      eyebrow: 'Carta', title: 'Cocina de fuego', desc: 'Cocina de siempre — a la brasa y al fuego lento. Almuerzo casero cada día y la carta completa por las noches.',
      lunchBadge: 'Almuerzo · 12:00 a 15:00', weekTitle: 'Menú de la semana', fromPre: 'Desde ', perPersonFull: 'por persona · sopa, segundo, postre y refresco',
      soupOfDay: 'Sopa del día', tagToday: 'Hoy', tagWeekend: 'Fin de semana · Especial', sideSegundo: 'Segundo', sidePostre: 'Postre', sideRefresco: 'Refresco', refrescoDetail: 'Bebida natural de la casa.',
      fullMenu: 'Menú completo', lunchIncludes: 'El almuerzo incluye', perPerson: 'por persona', servedNote: 'Servido de 12:00 a 15:00, todos los días.', orderLunch: 'Pedir este almuerzo', lunchOnlyToday: 'Solo puedes pedir el almuerzo del día en curso',
      availOnPre: 'Disponible el ', loginToOrder: 'Inicia sesión para pedir', lunchItemPre: 'Almuerzo · ', nightNote: 'Por las noches servimos la carta completa a la brasa y al carbón.', alaCarta: 'A la carta · todas las noches', addToOrder: 'Agregar al pedido',
    },
    dayCap: dayCap,
    menuCats: menuCatDefs.map(([, l]) => l),
    barCats: barCatDefs.map(([, l]) => l),
    menu: menuData,
    bar: barData,
    alm: almuerzoData,
    car: carEs,
    bill: billData,
    barView: { eyebrow: 'Bar', title: 'Barra & bebidas', desc: 'Coctelería de autor preparada al momento, zumos y fermentos naturales de la casa, y una bodega viva.', addBtn: 'Agregar' },
    acc: {
      eyebrow: 'Tu mesa', title: 'Cuenta · Mesa M3', desc: 'Pide la cuenta y paga desde tu móvil con un código QR.', consumo: 'Consumo', itemsSuf: ' artículos', subtotal: 'Subtotal',
      tipPre: 'Propina · opcional (', tipSuf: '%)', noTip: 'Sin propina', total: 'Total', splitBill: 'Dividir cuenta', payQR: 'Pagar con QR', callWaiter: 'También puedes llamar a tu camarero desde aquí.',
    },
    pay: {
      secure: 'Pago seguro', scanToPay: 'Escanea para pagar', tablePre: 'Mesa ', waiting: 'Esperando el pago…', simulate: 'Simular pago recibido', simulateFail: 'Simular un fallo',
      failed: 'No se pudo confirmar el pago. Reintentar o pagar en caja.', retry: 'Reintentar', payCashier: 'Pagar en caja', paid: (amt, ref) => 'Pagado · ' + amt + ' · ' + ref, done: 'Listo', methods: ['Tarjeta', 'Billetera', 'Transferencia'], cashierNote: 'Pasa por caja cuando quieras. Tu mesa sigue abierta.',
    },
    a11y: { close: 'Cerrar', prev: 'Anterior', next: 'Siguiente', pause: 'Pausar la rotación', play: 'Reanudar la rotación', add: (n) => 'Agregar ' + n, slide: (i, n) => 'Plato ' + i + ' de ' + n, dish: 'Plato', mainNav: 'Secciones' },
  },
  en: {
    dow: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
    mon: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
    numLocale: 'en-US',
    nav: { inicio: 'Home', reservar: 'Reserve', carta: 'Menu', bar: 'Bar', cuenta: 'Bill' },
    header: { login: 'Sign in', reserveTable: 'Book a table', themeTitle: 'Theme', cartTitle: 'Your order' },
    acct: { ostat: { nuevo: 'Received', preparando: 'In the kitchen', listo: 'Ready', entregado: 'Delivered', cobrado: 'Paid', cancelado: 'Cancelled' }, by: 'by', myRes: 'My reservations', noRes: 'You have no reservations yet. Book your table and it will show up here.', myOrders: 'My orders', logout: 'Sign out', partySuf: 'p', profile: 'My receipts & reservations' },
    auth: {
      regTitle: 'Create your account', regDesc: 'Sign up to book tables, save your history and pay by QR with no lines.',
      loginTitle: 'Welcome back', loginDesc: 'Sign in to see your reservations and continue.',
      nameLabel: 'Full name', namePh: 'Your name', phoneLabel: 'Phone', phonePh: '+1 555 0100',
      emailLabel: 'Email', emailPh: 'you@example.com', passLabel: 'Password', passPh: 'At least 4 characters',
      createBtn: 'Create account', loginBtn: 'Sign in', haveAccount: 'Already have an account? ', loginLink: 'Sign in', noAccount: "Don't have an account? ", registerLink: 'Sign up free',
    },
    msg: {
      needName: 'Enter your name', invalidEmail: 'Invalid email', shortPass: 'Password must be at least 4 characters', emailExists: 'An account with that email already exists. Sign in.',
      welcome: (n) => 'Welcome to BRASA, ' + n + '!', badCreds: 'Incorrect email or password', hiAgain: (n) => 'Welcome back, ' + n, loggedOut: 'Signed out',
      needAccountOrder: 'Create your account (or sign in) to send your order.', orderAdded: (code) => 'Order ' + code + ' added to your tab', orderSent: (code) => 'Order ' + code + ' sent · follow it in My orders', clientFallback: 'Guest', tabClosed: 'Tab closed. Thanks for visiting!',
      pickTime: 'Pick a time', needAccountRes: 'Create your account (or sign in) to confirm the reservation.', pickTable: 'Pick a table', billSplit: 'Bill split between guests', paymentReceived: 'Payment received! Thanks for visiting',
    },
    mode: { mesa: 'Dine-in', llevar: 'Takeout', delivery: 'Delivery' },
    cart: {
      title: 'Your order', tabTitle: 'Your open tab', tabSentPre: 'Order ', tabSentSuf: ' sent to the kitchen · keep ordering whenever you like', roundPre: 'Round ', tabTotal: 'Tab total',
      addDishes: 'Add dishes', addDishesSub: 'Add to this tab', orderDrink: 'Order a drink', orderDrinkSub: 'From the bar to your table', requestBillPre: 'Request the bill · ',
      payTitle: 'Pay your tab', payDesc: 'Scan the QR from your mobile banking app. A server will come by to confirm.', payTotal: 'Total to pay', payFooter: 'BRASA · QR payment', paidClose: 'I paid · Close tab', keepOrdering: 'Keep ordering',
      emptyTitle: 'Your order is empty', emptyDesc: 'Browse the menu and add your favorite dishes to order at your table, for takeout or delivery.', viewMenu: 'View the menu', howWant: 'How would you like it?', tableNum: 'Table no.', mesaPh: 'e.g. M3',
      oneTabPre: 'Everyone at your table pays on ', oneTabBold: 'a single tab', oneTabSuf: '. Each person orders their own with this number.', notePh: 'Note: no onion, not spicy…', total: 'Total', confirmOrder: 'Confirm order',
    },
    home: {
      openBadge: 'Open today · 1:00 PM – 11:30 PM', heroTitle: 'Cooked over fire, shared at one table.', heroDesc: 'Homestyle lunches that change every day and charcoal grills at night. Fire cooking, craft cocktails and natural drinks. Open weekends too.',
      qFecha: 'Date', qComensales: 'Guests', qHora: 'Time', searchTable: 'Find a table',
      addr: '200 Market Street, Suite 8', sigEyebrow: 'From the grill', sigTitle: 'Dishes that define the house', seeFullMenu: 'See the full menu →', whatItHas: "What's in it",
      hoursTitle: 'Hours', alwaysTitle: 'Always a seat for you', alwaysDesc: 'Kitchen open every day. Reserve in seconds or request the bill with a QR code right from your table.', whereTitle: 'Where', reserveNow: 'Reserve now',
    },
    hoursRows: [{ day: 'Mon – Fri', time: '12:00 – 23:00' }, { day: 'Saturday', time: '12:00 – 23:30' }, { day: 'Sunday', time: '12:00 – 16:00' }],
    res: {
      eyebrow: 'Reservation', title: 'Book your table', steps: ['Date & time', 'Table', 'Details'], chooseDay: 'Choose the day', comensales: 'Guests', moreThan8: 'More than 8? Write to us for events and private tables.', hora: 'Time',
      turnoComida: 'Lunch', turnoCena: 'Dinner', chooseTable: 'Choose table →', free: 'Free', selected: 'Selected', taken: 'Taken',
      pickTablePrompt: 'Pick an available table', tablePre: 'Table ', seats: (n) => n + (n === 1 ? ' seat' : ' seats'), tooSmall: () => 'Too small', past: 'Past', errPast: 'That time has already passed. Pick a later time.', smallNote: (n) => 'For ' + n + (n === 8 ? '+' : '') + ' guests, smaller tables are dimmed.', continueBtn: 'Continue →', backBtn: '← Back',
      yourData: 'Your details', fullName: 'Full name', yourNamePh: 'Your name', phone: 'Phone', phonePh: '+1 555 0100', email: 'Email', emailPh: 'you@email.example',
      noteLabel: 'Note (allergies, occasion…)', notePh: 'Birthday, gluten-free, quiet table…', summary: 'Summary', sumFecha: 'Date', sumHora: 'Time', sumComensales: 'Guests', sumMesa: 'Table',
      holdNote: 'We hold your table for 15 min. Free cancellation up to 3 h before.', confirmRes: 'Confirm reservation', changeTable: '← Change table', doneTitle: 'Table booked!', doneDesc: 'We sent you the confirmation. Show this code when you arrive.', resCodeLabel: 'Reservation code',
      viewMenu: 'View the menu', newRes: 'New reservation', today: 'Today', tomorrow: 'Tomorrow', todayComma: 'Today, ', anyTime: 'Any time', personSing: ' guest', personPlur: ' guests', personPlus: '+ guests',
      errName: 'Enter your full name', errPhone: 'Enter a valid phone number (7 digits or more)', errEmail: 'Enter a valid email, for example you@email.example', errTime: 'Pick a time to continue', errTable: 'Pick a free table to continue',
      noSlot: (t) => 'No tables left at ' + t + '.', noSlotPick: (t) => 'Book at ' + t, fixFields: 'Check the highlighted fields',
    },
    zones: [
      { name: 'Main dining room', note: 'Warm setting next to the open kitchen' },
      { name: 'Terrace', note: 'Outdoors, with fire braziers' },
      { name: 'Bar', note: 'Facing the bartender, full service' },
      { name: 'Private room', note: 'Large table for groups and events' },
    ],
    carta: {
      eyebrow: 'Menu', title: 'Fire cooking', desc: 'Timeless cooking — grilled and slow-cooked over fire. Homestyle lunch every day and the full menu at night.',
      lunchBadge: 'Lunch · 12:00 to 15:00', weekTitle: 'Menu of the week', fromPre: 'From ', perPersonFull: 'per person · soup, main, dessert and a drink',
      soupOfDay: 'Soup of the day', tagToday: 'Today', tagWeekend: 'Weekend · Special', sideSegundo: 'Main', sidePostre: 'Dessert', sideRefresco: 'Drink', refrescoDetail: 'House natural drink.',
      fullMenu: 'Full menu', lunchIncludes: 'The lunch includes', perPerson: 'per person', servedNote: 'Served from 12:00 to 15:00, every day.', orderLunch: 'Order this lunch', lunchOnlyToday: "You can only order the current day's lunch",
      availOnPre: 'Available on ', loginToOrder: 'Sign in to order', lunchItemPre: 'Lunch · ', nightNote: 'At night we serve the full menu grilled and over charcoal.', alaCarta: 'À la carte · every night', addToOrder: 'Add to order',
    },
    dayCap: { domingo: 'Sunday', lunes: 'Monday', martes: 'Tuesday', 'miércoles': 'Wednesday', jueves: 'Thursday', viernes: 'Friday', 'sábado': 'Saturday' },
    menuCats: ['Starters & soups', 'Cuts from the grill', 'House dishes', 'Desserts'],
    barCats: ['Cocktails', 'Beers', 'Natural drinks', 'Wines & spirits', 'Non-alcoholic'],
    menu: {
      entrantes: [
        { name: 'Soup of the day', desc: 'Homestyle seasonal broth with vegetables and fresh herbs.', tags: [] },
        { name: 'Arugula salad', desc: 'Arugula, parmesan, roasted tomatoes and lemon vinaigrette.', tags: [['Vegetarian', 'green']] },
        { name: 'Grilled rustic bread', desc: 'Sourdough toasted over charcoal with herb butter.', tags: [['Vegetarian', 'green']] },
        { name: 'Smoked wings', desc: 'Slow-smoked and glazed, with house barbecue sauce.', tags: [['Grilled', 'ember']] },
        { name: 'Grilled cheese', desc: 'Firm cheese seared over the coals, with honey and thyme.', tags: [['Vegetarian', 'green']] },
        { name: 'Garlic mushrooms', desc: 'Mushrooms sautéed with garlic, parsley and a splash of white wine.', tags: [['Vegetarian', 'green']] },
      ],
      parrilla: [
        { name: 'Skirt steak', desc: 'A long, deeply flavored cut seared over live coals, with chimichurri.', tags: [['Signature', 'ember']] },
        { name: '12-hour smoked rib', desc: 'Twelve hours of gentle smoke and a final blast of fire. Falls off the bone.', tags: [['Specialty', 'ember']] },
        { name: 'Ribeye', desc: 'Thick, well-marbled cut cooked to your liking, with flaky salt.', tags: [['Over the coals', 'ember']] },
        { name: 'Boneless charcoal chicken', desc: 'Marinated with herbs and lemon, golden over charcoal until the skin crackles.', tags: [] },
        { name: 'House-made chorizo', desc: 'Pork chorizo made in house, grilled, with bread and chimichurri.', tags: [] },
        { name: 'Catch of the day', desc: 'Fresh fish on an iron griddle over the coals, with lemon butter.', tags: [] },
      ],
      principales: [
        { name: 'Grill platter to share', desc: 'Skirt steak, rib, chicken and chorizo over the coals. For two or three.', tags: [['To share', 'ember']] },
        { name: 'House burger', desc: 'Grilled beef, aged cheese, caramelized onion and rustic fries.', tags: [] },
        { name: 'Coal-roasted vegetables', desc: 'Squash, eggplant and peppers roasted in the embers, with herb yogurt.', tags: [['Vegetarian', 'green']] },
      ],
      postres: [
        { name: 'House flan', desc: 'Vanilla flan with caramel, soft and silky.', tags: [['House', 'ember']] },
        { name: 'Artisan ice cream', desc: 'Vanilla ice cream with salted caramel, churned by hand.', tags: [] },
        { name: 'Warm brownie', desc: 'Dark chocolate and walnuts, with a scoop of ice cream.', tags: [] },
      ],
    },
    bar: {
      cocteles: [
        { name: 'Mojito', desc: 'Rum, fresh mint, lime and soda. Refreshing.', prep: 'Made to order' },
        { name: 'Old Fashioned', desc: 'Bourbon, sugar, bitters and orange peel.', prep: 'Classic' },
        { name: 'Beach Breeze', desc: 'Vodka, peach liqueur, orange and cranberry.', prep: 'Cocktail' },
        { name: 'House highball', desc: 'Whisky, soda and lime. Dry and bubbly.', prep: 'House' },
        { name: 'Cuba Libre', desc: 'Rum, cola and a touch of lime.', prep: 'Classic' },
        { name: 'Piña Colada', desc: 'Rum, pineapple and coconut cream. Blended and creamy.', prep: 'Blended' },
        { name: 'Margarita', desc: 'Tequila, triple sec and lime, with a salt rim.', prep: 'Classic' },
        { name: 'Tequila Sunrise', desc: 'Tequila, orange juice and grenadine in a gradient.', prep: 'Cocktail' },
        { name: 'Strawberry Daiquiri', desc: 'Rum, fresh strawberry and lime. Blended with ice.', prep: 'Frozen' },
        { name: 'House Gin & Tonic', desc: 'Premium gin, tonic and fresh botanicals.', prep: 'With botanicals' },
        { name: 'House Spritz', desc: 'Bitter aperitif, sparkling wine and soda. Bubbly and citrusy.', prep: 'With sparkling' },
        { name: 'Cosmopolitan', desc: 'Vodka, triple sec, cranberry and lime.', prep: 'Cocktail' },
      ],
      cervezas: [
        { name: 'House lager', desc: 'Light and refreshing. 620 ml bottle.', prep: 'House' },
        { name: 'House IPA', desc: 'Citrusy hops and a bitter finish.', prep: 'House' },
        { name: 'House amber ale', desc: 'Medium-bodied amber. Ice cold.', prep: 'House' },
        { name: 'House dark beer', desc: 'Dark and malty, with notes of caramel.', prep: 'Dark' },
        { name: 'Imported lager', desc: 'European lager, balanced body. 330 ml bottle.', prep: 'Imported' },
        { name: 'Alcohol-free beer', desc: 'Alcohol-free lager, ice cold.', prep: 'Alcohol-free' },
      ],
      naturales: [
        { name: 'Fresh orange juice', desc: 'Orange squeezed to order.', prep: 'Freshly made' },
        { name: 'Passion fruit cooler', desc: 'Pressed fruit, slightly tart.', prep: 'Cold pressed' },
        { name: 'Pineapple & ginger juice', desc: 'Fresh pineapple with a touch of ginger.', prep: 'Freshly made' },
        { name: 'Peach iced tea', desc: 'Black tea infused with peach, no added sugar.', prep: 'House' },
        { name: 'Cucumber & mint water', desc: 'Cucumber, mint and lime. Very fresh.', prep: 'House' },
        { name: 'Green juice', desc: 'Green apple, cucumber, celery and lemon.', prep: 'Cold pressed' },
      ],
      vinos: [
        { name: 'House red', desc: 'Intense and fruity, with soft tannins.', prep: 'Glass' },
        { name: 'House white', desc: 'Citrus notes, served ice cold.', prep: 'Glass' },
        { name: 'Grape brandy', desc: 'Oak-aged grape spirit, served in a snifter.', prep: 'Shot' },
      ],
      sinalcohol: [
        { name: 'House lemonade', desc: 'Fresh lemon and mint, freshly squeezed.', prep: 'Made to order' },
        { name: 'Red berry cooler', desc: 'Red berries, pineapple and spices. Alcohol-free.', prep: 'House' },
        { name: 'Herbal infusion', desc: 'Hot infusion of fresh herbs.', prep: 'Hot' },
      ],
    },
    alm: [
      { ent: 'Pumpkin cream', sDet: 'Smooth roasted pumpkin cream with toasted seeds.', pri: 'Smoked rib', priDet: 'Smoked pork rib, rustic potatoes and a fresh salad.', pos: 'House flan', posDet: 'With homemade caramel.', beb: 'House lemonade' },
      { ent: 'Vegetable soup', sDet: 'Light broth of seasonal vegetables and herbs.', pri: 'Charcoal chicken', priDet: 'Boneless chicken golden over charcoal, with mash and salad.', pos: 'Artisan ice cream', posDet: 'Vanilla with salted caramel.', beb: 'Passion fruit cooler' },
      { ent: 'Roasted tomato soup', sDet: 'Tomatoes roasted over the coals, basil and toasted bread.', pri: 'Grilled skirt steak', priDet: 'Skirt steak with chimichurri, rustic potatoes and salad.', pos: 'Warm brownie', posDet: 'Dark chocolate and walnuts.', beb: 'Peach iced tea' },
      { ent: 'Mushroom cream', sDet: 'Thick mushroom cream with a hint of thyme.', pri: 'Catch of the day', priDet: 'Griddled fish with lemon butter and vegetables.', pos: 'House flan', posDet: 'Soft and creamy, with homemade caramel.', beb: 'Fresh orange juice' },
      { ent: 'Lentil soup', sDet: 'Stewed lentils with vegetables and mild spices.', pri: 'House-made chorizo', priDet: 'Grilled chorizo with bread, potatoes and chimichurri.', pos: 'Artisan ice cream', posDet: 'Creamy, made in house.', beb: 'Cucumber & mint water' },
      { ent: 'Onion soup', sDet: 'Caramelized onion with bread and melted cheese.', pri: 'Embers-roasted vegetables', priDet: 'Squash, eggplant and peppers roasted over the coals, with herb yogurt.', pos: 'Warm brownie', posDet: 'Refreshing, to close out the week.', beb: 'Passion fruit cooler' },
      { ent: 'Chicken noodle soup', sDet: 'Homemade chicken broth with fine noodles and herbs.', pri: 'Ribeye', priDet: 'Grilled cut with rustic potatoes and salad.', pos: 'House flan', posDet: 'With house caramel.', beb: 'House lemonade' },
    ],
    car: [
      { name: 'Ribeye', meta: 'Signature dish', fire: 'Live coals · 4 min per side', story: 'A thick, well-marbled cut seared over live coals and rested before serving: dark crust, juicy center and flaky salt.', ing: ['Ribeye', 'Flaky salt', 'Rustic potatoes', 'Chimichurri', 'Leaf salad'] },
      { name: '12-hour smoked rib', meta: 'To share', fire: 'Embers · 12 h of smoke', story: 'Twelve hours of gentle smoke and a final blast of fire: tender, lacquered and ready to slip off the bone with just a fork.', ing: ['Pork rib', 'House glaze', 'Rustic bread', 'Pickles', 'Barbecue sauce'] },
      { name: 'Skirt steak', meta: 'From the grill', fire: 'Live coals · 3 min per side', story: 'A long, deeply flavored cut, seared hard and sliced against the grain, with freshly made chimichurri.', ing: ['Skirt steak', 'Chimichurri', 'Rustic potatoes', 'Grilled lemon', 'Flaky salt'] },
      { name: 'Boneless charcoal chicken', meta: 'From the grill', fire: 'Medium coals · 12 min per side', story: 'Chicken marinated in herbs and lemon, flattened and browned over charcoal until the skin crackles and the inside stays juicy.', ing: ['Boneless chicken', 'Herbs & lemon', 'Golden potatoes', 'Fresh salad', 'Chili salsa'] },
      { name: 'Catch of the day', meta: 'Seasonal', fire: 'Medium coals · 5 min per side', story: 'Whatever arrives fresh that morning, on an iron griddle over the coals and finished with lemon butter.', ing: ['Fresh fish', 'Lemon butter', 'Roasted vegetables', 'Grilled lemon', 'Fresh herbs'] },
    ],
    bill: [
      { name: 'Grill platter to share', note: 'To share' },
      { name: 'Ribeye', note: 'Medium' },
      { name: 'Mojito', note: 'Ice cold' },
      { name: 'House flan', note: '' },
    ],
    barView: { eyebrow: 'Bar', title: 'Bar & drinks', desc: 'Craft cocktails made to order, house natural juices and ferments, and a lively cellar.', addBtn: 'Add' },
    acc: {
      eyebrow: 'Your table', title: 'Bill · Table M3', desc: 'Request the bill and pay from your phone with a QR code.', consumo: 'Your order', itemsSuf: ' items', subtotal: 'Subtotal',
      tipPre: 'Tip · optional (', tipSuf: '%)', noTip: 'No tip', total: 'Total', splitBill: 'Split bill', payQR: 'Pay with QR', callWaiter: 'You can also call your server from here.',
    },
    pay: {
      secure: 'Secure payment', scanToPay: 'Scan to pay', tablePre: 'Table ', waiting: 'Waiting for payment…', simulate: 'Simulate payment received', simulateFail: 'Simulate a failure',
      failed: 'We could not confirm the payment. Retry or pay at the register.', retry: 'Retry', payCashier: 'Pay at the register', paid: (amt, ref) => 'Paid · ' + amt + ' · ' + ref, done: 'Done', methods: ['Card', 'Wallet', 'Transfer'], cashierNote: 'Stop by the register whenever you like. Your table stays open.',
    },
    a11y: { close: 'Close', prev: 'Previous', next: 'Next', pause: 'Pause rotation', play: 'Resume rotation', add: (n) => 'Add ' + n, slide: (i, n) => 'Dish ' + i + ' of ' + n, dish: 'Dish', mainNav: 'Sections' },
  },
}


