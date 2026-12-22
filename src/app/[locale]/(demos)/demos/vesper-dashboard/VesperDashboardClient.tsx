'use client'
/* eslint-disable @next/next/no-img-element -- fotos locales pequeñas de demo */

import { useEffect, useRef, useState, type ReactNode } from 'react'
import { CountText, stag, useFirstLoad } from '../pulse-dashboard/live'
import { Link } from '@/i18n/navigation'
import type { DemoLang } from '../types'
import { LoopProvider, useDgLive } from '../_fx/loop'
import VIcon, { isVIcon } from './Icons'
import MaskIcon from '../_fx/MaskIcon'
import { Chip, KIND, Mono, PER, Pager, Sheet, Track, pager, sliceList } from './parts'
import Sculpture, { sculptData } from './Sculpture'
import { VD, VD_READY } from './vdAssets'
import './vd.css'

/* ============================================================
   VESPER — Panel de e-commerce (demo). Port nativo Next.js del
   diseño original .dc.html, misma info y mismo diseño.
   Bilingüe (es/en) según el sitio: la data interna se mantiene
   en español (sirve como clave estable) y CONTENT[lang] traduce
   solo lo que se muestra.
   ============================================================ */

/* ---- types ---- */
interface AttrDef { k: string; label: string; opts?: string[]; unit?: string; num?: boolean }
interface ProductType { key: string; label: string; icon: string; sku: string; cat: string; axis: string; attrs: AttrDef[] }
interface Product {
  id: string; name: string; sku: string; cat: string; price: number; compare: number; cost: number
  stock: number; status: string; img: string; sizes: string[]; committed: number; vendor: string
  type?: string; desc?: string; attrs?: Record<string, string>
}
interface Draft {
  id: string | null; type: string; name: string; cat: string; price: string; compare: string; cost: string
  stock: string; sku: string; status: string; sizes: string[]; desc: string; img: string; vendor: string
  variants: Record<string, string>; attrs: Record<string, string>
}
interface MovItem { type: string; label: string; time: string; amount: number }
interface OrderRow { id: string; name: string; items: string; total: number; pay: string; ship: string; time: string }
interface ClientRow { name: string; email: string; seg: string; orders: number; spent: number; last: string }
interface CouponRow { code: string; type: string; value: string; uses: string; status: string; expires: string; fresh?: boolean }
interface PaymentRow { tx: string; name: string; brand?: string; bc?: string; last4?: string; amt: number; st: string; date: string }

/* ---- SVG icon builders ---- */

const P = (d: string, k: number) => <path key={k} d={d} />
const C = (cx: number, cy: number, r: number, k: number) => <circle key={k} cx={cx} cy={cy} r={r} />
const L = (x1: number, y1: number, x2: number, y2: number, k: number) => <line key={k} x1={x1} y1={y1} x2={x2} y2={y2} />

const ICON_PATHS: Record<string, ReactNode[]> = {
  percent: [L(19, 5, 5, 19, 0), C(7.4, 7.4, 2.1, 1), C(16.6, 16.6, 2.1, 2)],
  shirt: [P('M8.5 3 4 5.8l1.8 3L8 8v10.5h8V8l2.2.8L20 5.8 15.5 3a3.5 3.5 0 0 1-7 0z', 0)],
}

/* Iconos (iconos/ic-*.svg por máscara, y Icons.tsx) donde existen; el resto (UI general y tipos de prenda sin icono propio) sigue con el trazo propio. */
const VMASK: Record<string, string> = { shoe: 'shoe', belt: 'belt', coat: 'coat', bag: 'bag', bag2: 'bag-small', tag: 'tag', layers: 'layers', users: 'users', card: 'card', wallet: 'wallet', bell: 'bell', search: 'search', sun: 'sun', moon: 'moon', watch: 'watch', glasses: 'glasses', gem: 'gem', plus: 'plus' }
function ic(name: string, size = 17): ReactNode {
  if (VMASK[name]) return <MaskIcon src={`/demos/vesper-dashboard/iconos/ic-${VMASK[name]}.svg`} size={size} style={{ verticalAlign: 'baseline' }} />
  if (isVIcon(name)) return <VIcon n={name} size={size} />
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round">
      {ICON_PATHS[name] ?? []}
    </svg>
  )
}

/* ---- formatting helpers ---- */
let SEP = ','
let DEC = '.'
const fmt = (n: number) => '$' + Math.round(n).toLocaleString('en-US').replace(/,/g, SEP)
/* «%+7» en un texto = la fecha de dentro de 7 días: los cupones de la demo nunca quedan caducados. */
const relDate = (t: string, es: boolean) => t.replace(/%([+-]\d+)/, (_, n) => new Date(Date.now() + Number(n) * 864e5).toLocaleDateString(es ? 'es' : 'en-US', { day: 'numeric', month: 'short', year: 'numeric' }))
/* Los 12 últimos meses, terminando en el actual (las etiquetas del texto van de Jul a Jun). */
const lastMonths = (m: string[]) => { const k = (new Date().getMonth() + 7) % 12; return m.slice(k).concat(m.slice(0, k)) }
const fmtK = (n: number) => (n >= 1000 ? '$' + (n / 1000).toFixed(n >= 10000 ? 0 : 1).replace('.', DEC) + 'k' : '$' + n)
const fmtMx = (n: number) => '$' + (Number.isInteger(n) ? n.toLocaleString('en-US') : n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })).replace(/[,.]/g, (ch) => (ch === ',' ? SEP : DEC))
// Fotos propias de la tienda VESPER (public/demos/vesper-store): el panel muestra el mismo catálogo.
const img = (key: string) => `/demos/vesper-store/${key}.webp`
const initialsOf = (name: string) => {
  const p = name.trim().split(/\s+/)
  return (p[0][0] + (p[1] ? p[1][0] : '')).toUpperCase()
}

/* ---- chart data ---- */
const CUR_12 = [142, 158, 150, 171, 168, 190, 205, 198, 224, 238, 229, 285].map((v) => v * 1000)
const PREV_12 = [118, 132, 125, 142, 140, 158, 171, 165, 187, 198, 191, 241].map((v) => v * 1000)
// Serie determinista con forma de semana/mes que suma EXACTAMENTE `total` (los KPI salen de la misma suma).
function mk(n: number, total: number, seed: number) {
  const raw = Array.from({ length: n }, (_, i) => 1 + 0.1 * Math.sin((i * 4 * Math.PI) / n + seed) + 0.05 * Math.sin(i * 2.3 + seed * 2) + (0.4 * i) / Math.max(1, n - 1))
  const sum = raw.reduce((a, b) => a + b, 0)
  const arr = raw.map((v) => Math.round((v / sum) * total))
  arr[n - 1] += total - arr.reduce((a, b) => a + b, 0)
  return arr
}
type RangeKey = '7d' | '30d' | '3m' | '12m'
const RANGE_DATA: Record<RangeKey, { cur: number[]; prev: number[] }> = {
  '7d': { cur: mk(7, 66400, 0.4), prev: mk(7, 56900, 1.7) },
  '30d': { cur: mk(30, 284920, 0.9), prev: mk(30, 240600, 2.1) },
  '3m': { cur: mk(13, 752000, 0.2), prev: mk(13, 630000, 1.1) },
  '12m': { cur: CUR_12, prev: PREV_12 },
}
const SCULPT = sculptData(CUR_12)
const AOV = 222, CONV = 0.0486, CONV_PREV = 0.0516, AOV_GROWTH = 1.046

type Scale = { mx: number; mn: number }
const scaleOf = (cur: number[], prev: number[]): Scale => {
  const hi = Math.max(...cur, ...prev), lo = Math.min(...cur, ...prev) * 0.85
  const raw = (hi - lo) / 4, pow = Math.pow(10, Math.floor(Math.log10(raw))), step = ([1, 2, 2.5, 5, 10].find((m) => m * pow >= raw) ?? 10) * pow
  const mn = Math.floor(lo / step) * step
  return { mn, mx: mn + 4 * step }
}
function buildPath(vals: number[], close: boolean, sc: Scale) {
  const n = vals.length, { mx, mn } = sc
  const pts = vals.map((v, i) => ({ x: (i / (n - 1)) * 100, y: 100 - ((v - mn) / ((mx - mn) || 1)) * 100 }))
  let d = 'M' + pts[0].x.toFixed(2) + ',' + pts[0].y.toFixed(2)
  for (let i = 0; i < n - 1; i++) {
    const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2
    const c1x = p1.x + (p2.x - p0.x) / 6, c1y = p1.y + (p2.y - p0.y) / 6
    const c2x = p2.x - (p3.x - p1.x) / 6, c2y = p2.y - (p3.y - p1.y) / 6
    d += 'C' + c1x.toFixed(2) + ',' + c1y.toFixed(2) + ' ' + c2x.toFixed(2) + ',' + c2y.toFixed(2) + ' ' + p2.x.toFixed(2) + ',' + p2.y.toFixed(2)
  }
  if (close) d += 'L100,100 L0,100 Z'
  return d
}
function pointAt(vals: number[], i: number, sc: Scale) {
  return { x: (i / (vals.length - 1)) * 100, y: 100 - ((vals[i] - sc.mn) / ((sc.mx - sc.mn) || 1)) * 100 }
}

/* ---- product type system ---- */
const PRODUCT_TYPES: ProductType[] = [
  { key: 'Calzado', label: 'Tenis / Calzado', icon: 'shoe', sku: 'CAL', cat: 'Calzado', axis: 'shoe',
    attrs: [{ k: 'material', label: 'Material', opts: ['Piel', 'Ante', 'Malla', 'Knit', 'Sintético'] }, { k: 'sole', label: 'Suela', opts: ['Goma', 'Caucho', 'EVA', 'Cuero'] }, { k: 'gender', label: 'Género', opts: ['Hombre', 'Mujer', 'Unisex'] }, { k: 'drop', label: 'Drop', unit: 'mm', num: true }] },
  { key: 'Cartera', label: 'Cartera / Bolso', icon: 'wallet', sku: 'MAR', cat: 'Accesorios', axis: 'color',
    attrs: [{ k: 'material', label: 'Material', opts: ['Piel', 'Piel grano', 'Ante', 'Lona', 'Sintético'] }, { k: 'closure', label: 'Cierre', opts: ['Cremallera', 'Solapa', 'Broche', 'Imán'] }, { k: 'slots', label: 'Ranuras de tarjeta', num: true }, { k: 'strap', label: 'Correa', opts: ['Sin correa', 'Fija', 'Desmontable'] }] },
  { key: 'Reloj', label: 'Reloj', icon: 'watch', sku: 'REL', cat: 'Accesorios', axis: 'color',
    attrs: [{ k: 'movement', label: 'Movimiento', opts: ['Automático', 'Cuarzo', 'Solar', 'Cuerda'] }, { k: 'case', label: 'Material de caja', opts: ['Acero', 'Titanio', 'Oro', 'Cerámica'] }, { k: 'diameter', label: 'Diámetro', unit: 'mm', num: true }, { k: 'wr', label: 'Resistencia al agua', opts: ['3 ATM', '5 ATM', '10 ATM', '20 ATM'] }] },
  { key: 'Ropa', label: 'Ropa', icon: 'hanger', sku: 'PRE', cat: 'Prendas', axis: 'apparel',
    attrs: [{ k: 'material', label: 'Material', opts: ['Algodón', 'Lana', 'Lino', 'Merino', 'Cachemir', 'Denim'] }, { k: 'fit', label: 'Corte', opts: ['Slim', 'Regular', 'Oversize', 'Recto'] }, { k: 'gender', label: 'Género', opts: ['Hombre', 'Mujer', 'Unisex'] }, { k: 'season', label: 'Temporada', opts: ['Primavera/Verano', 'Otoño/Invierno', 'Todo el año'] }] },
  { key: 'Abrigo', label: 'Abrigo', icon: 'coat', sku: 'ABR', cat: 'Abrigos', axis: 'apparel',
    attrs: [{ k: 'material', label: 'Material', opts: ['Lana', 'Cachemir', 'Plumón', 'Gabardina', 'Piel'] }, { k: 'lining', label: 'Forro', opts: ['Sí', 'No', 'Desmontable'] }, { k: 'gender', label: 'Género', opts: ['Hombre', 'Mujer', 'Unisex'] }, { k: 'season', label: 'Temporada', opts: ['Otoño/Invierno', 'Entretiempo'] }] },
  { key: 'Gafas', label: 'Gafas', icon: 'glasses', sku: 'GAF', cat: 'Accesorios', axis: 'color',
    attrs: [{ k: 'frame', label: 'Montura', opts: ['Acetato', 'Metal', 'TR90'] }, { k: 'lens', label: 'Lente', opts: ['Solar', 'Graduable', 'Filtro azul', 'Espejo'] }, { k: 'uv', label: 'Protección', opts: ['UV400', 'Polarizada', 'UV380'] }] },
  { key: 'Cinturón', label: 'Cinturón', icon: 'belt', sku: 'CIN', cat: 'Accesorios', axis: 'apparel',
    attrs: [{ k: 'material', label: 'Material', opts: ['Piel', 'Piel grano', 'Trenzado', 'Lona'] }, { k: 'buckle', label: 'Hebilla', opts: ['Metal', 'Automática', 'Doble anilla'] }, { k: 'width', label: 'Ancho', unit: 'cm', num: true }] },
  { key: 'Joyería', label: 'Joyería', icon: 'gem', sku: 'JOY', cat: 'Accesorios', axis: 'color',
    attrs: [{ k: 'metal', label: 'Metal', opts: ['Oro 18k', 'Plata 925', 'Acero', 'Oro rosa'] }, { k: 'stone', label: 'Piedra', opts: ['Ninguna', 'Diamante', 'Zafiro', 'Perla', 'Circonita'] }, { k: 'weight', label: 'Peso', unit: 'g', num: true }] },
  { key: 'Accesorio', label: 'Otro accesorio', icon: 'bag2', sku: 'ACC', cat: 'Accesorios', axis: 'unica',
    attrs: [{ k: 'material', label: 'Material', opts: ['Algodón', 'Lana', 'Piel', 'Sintético'] }] },
]
const AXIS_PRESETS: Record<string, string[]> = { shoe: ['38', '39', '40', '41', '42', '43', '44', '45'], apparel: ['XS', 'S', 'M', 'L', 'XL', 'XXL'], color: ['Negro', 'Marrón', 'Cognac', 'Marfil', 'Azul', 'Verde oliva'], unica: ['Única'] }
const CAT_TO_TYPE: Record<string, string> = { Calzado: 'Calzado', Prendas: 'Ropa', Abrigos: 'Abrigo', Accesorios: 'Accesorio' }
const typeOf = (key: string) => PRODUCT_TYPES.find((t) => t.key === key) || PRODUCT_TYPES[3]

const DENOM_DEFS = [{ v: 1000 }, { v: 500 }, { v: 200 }, { v: 100 }, { v: 50 }, { v: 20 }, { v: 10 }, { v: 5 }, { v: 2 }, { v: 1 }]

/* ---- initial + generated data (deterministic) ---- */
const INITIAL_PRODUCTS: Product[] = [
  { id: 'p1', name: 'Abrigo Sculpted Wool', sku: 'VS-ABR-01', cat: 'Abrigos', price: 1290, compare: 0, cost: 520, stock: 14, status: 'Activo', img: 'pack-abrigo', sizes: ['S', 'M', 'L', 'XL'], committed: 2, vendor: 'VESPER Atelier' },
  { id: 'p2', name: 'Sneaker Aero Knit', sku: 'VS-CAL-04', cat: 'Calzado', price: 420, compare: 520, cost: 150, stock: 3, status: 'Activo', img: 'pack-sneaker-aero', sizes: ['40', '41', '42', '43'], committed: 1, vendor: 'VESPER Atelier' },
  { id: 'p3', name: 'Camisa Merino Zero', sku: 'VS-PRE-02', cat: 'Prendas', price: 240, compare: 0, cost: 78, stock: 38, status: 'Activo', img: 'pack-camisa', sizes: ['S', 'M', 'L'], committed: 4, vendor: 'VESPER Atelier' },
  { id: 'p4', name: 'Pantalón Tailored Flow', sku: 'VS-PRE-07', cat: 'Prendas', price: 320, compare: 0, cost: 110, stock: 22, status: 'Activo', img: 'pack-pantalon', sizes: ['S', 'M', 'L', 'XL'], committed: 3, vendor: 'VESPER Atelier' },
  { id: 'p5', name: 'Bolso Structured Handle', sku: 'VS-ACC-03', cat: 'Accesorios', price: 780, compare: 0, cost: 290, stock: 7, status: 'Activo', img: 'pack-bolso', sizes: ['Única'], committed: 1, vendor: 'Maison Cuir' },
  { id: 'p6', name: 'Reloj Classic Steel', sku: 'VS-ACC-09', cat: 'Accesorios', price: 1150, compare: 0, cost: 430, stock: 0, status: 'Borrador', img: 'pack-reloj', sizes: ['Única'], committed: 0, vendor: 'Horoge' },
  { id: 'p7', name: 'Sneaker Runner Carbon', sku: 'VS-CAL-11', cat: 'Calzado', price: 490, compare: 560, cost: 190, stock: 1, status: 'Activo', img: 'pack-sneaker-runner', sizes: ['41', '42', '43', '44'], committed: 0, vendor: 'VESPER Atelier' },
  { id: 'p8', name: 'Punto Cashmere Fold', sku: 'VS-PRE-15', cat: 'Prendas', price: 304, compare: 380, cost: 140, stock: 0, status: 'Borrador', img: 'pack-punto', sizes: ['S', 'M', 'L', 'XL'], committed: 0, vendor: 'VESPER Atelier' },
  { id: 'p9', name: 'Chaqueta Tech Shell', sku: 'VS-ABR-02', cat: 'Abrigos', price: 690, compare: 0, cost: 270, stock: 11, status: 'Activo', img: 'pack-chaqueta', sizes: ['S', 'M', 'L', 'XL'], committed: 2, vendor: 'VESPER Atelier' },
]

const PHOTO_BY_CAT: Record<string, string> = { Abrigos: 'pack-abrigo', Calzado: 'pack-sneaker-aero', Prendas: 'pack-camisa', Accesorios: 'pack-bolso' }

const _FN = ['Elena', 'Marco', 'Lucía', 'Adrián', 'Paula', 'Hugo', 'Valentina', 'Iker', 'Noa', 'Bruno', 'Carla', 'Diego', 'Alba', 'Mateo', 'Julia', 'Pablo', 'Emma', 'Álvaro', 'Daniela', 'Leo', 'Sara', 'Nico', 'Irene', 'Gael', 'Vera', 'Unai', 'Lola', 'Enzo', 'Nora', 'Aitor', 'Chloé', 'Louis', 'Anaïs', 'Lars', 'Freya', 'Milan', 'Ingrid', 'Otto', 'Bianca', 'Timo']
const _LN = ['Serrano', 'Bauer', 'Moreau', 'Costa', 'Navarro', 'Vidal', 'Rossi', 'Berg', 'Duarte', 'Klein', 'Marchetti', 'Fischer', 'Lombardi', 'Nowak', 'Haas', 'Blanco', 'Méndez', 'Roy', 'Sauer', 'Prieto', 'Lindqvist', 'Petit', 'Romano', 'Weber', 'Soto']
const DIACRITICS = /[̀-ͯ]/g
const _cleanEmail = (name: string) => name.toLowerCase().normalize('NFD').replace(DIACRITICS, '').replace(/[^a-z ]/g, '').trim().replace(/ +/g, '.')
const _pname = (i: number) => _FN[i % _FN.length] + ' ' + _LN[(i * 7 + 3) % _LN.length]

function buildMoreClients(): ClientRow[] {
  const segs = ['Recurrente', 'Nuevo', 'VIP', 'Recurrente', 'Nuevo', 'Recurrente']
  const lasts = ['Hoy', 'Ayer', 'Hace 2 d', 'Hace 4 d', 'Hace 1 sem', 'Hace 2 sem', 'Hace 3 sem']
  const out: ClientRow[] = []
  for (let i = 0; i < 40; i++) {
    const name = _pname(i + 5), seg = segs[i % segs.length]
    const orders = seg === 'VIP' ? 9 + (i % 8) : seg === 'Nuevo' ? 1 + (i % 2) : 3 + (i % 6)
    const spent = orders * (190 + ((i * 53) % 560))
    out.push({ name, email: _cleanEmail(name) + '@mail.example', seg, orders, spent, last: lasts[i % lasts.length] })
  }
  return out
}
function buildMoreOrders(): OrderRow[] {
  const tots = [420, 480, 1290, 780, 320, 490, 690, 608] // suma de precios del catálogo
  const items = ['Sneaker Aero Knit ×1', 'Camisa Merino Zero ×2', 'Abrigo Sculpted Wool ×1', 'Bolso Structured Handle ×1', 'Pantalón Tailored Flow ×1', 'Sneaker Runner Carbon ×1', 'Chaqueta Tech Shell ×1', 'Punto Cashmere Fold ×2']
  const pays = ['Pagado', 'Pagado', 'Pagado', 'Pendiente', 'Pagado', 'Reembolsado', 'Pagado']
  const ships = ['Entregado', 'Enviado', 'Preparando', 'Sin cumplir', 'Enviado', 'Devuelto', 'Entregado', 'Preparando']
  const out: OrderRow[] = []
  for (let i = 0; i < 22; i++) {
    const name = _pname(i + 2), total = tots[i % items.length]
    out.push({ id: '#VS-' + (4814 - i), name, items: items[i % items.length], total, pay: pays[i % pays.length], ship: ships[i % ships.length], time: '0' + Math.floor((419 - i * 7) / 60) + ':' + String((419 - i * 7) % 60).padStart(2, '0') })
  }
  return out
}
const MORE_CLIENTS = buildMoreClients()
const BASE_ORDERS: OrderRow[] = [
  { id: '#VS-4821', name: 'Marina Ovalle', items: 'Abrigo Sculpted Wool ×1', total: 1290, pay: 'Pagado', ship: 'Preparando', time: '09:02' },
  { id: '#VS-4820', name: 'Théo Laurent', items: 'Sneaker Aero Knit ×2', total: 840, pay: 'Pagado', ship: 'Enviado', time: '08:47' },
  { id: '#VS-4819', name: 'Sofía Klein', items: 'Camisa Merino Zero ×1, Pantalón Tailored Flow ×1', total: 560, pay: 'Pendiente', ship: 'Sin cumplir', time: '08:31' },
  { id: '#VS-4818', name: 'Rafael Ibáñez', items: 'Reloj Classic Steel ×1', total: 1150, pay: 'Pagado', ship: 'Entregado', time: '08:12' },
  { id: '#VS-4817', name: 'Nadia Ferrand', items: 'Bolso Structured Handle ×1', total: 780, pay: 'Reembolsado', ship: 'Devuelto', time: '07:58' },
  { id: '#VS-4816', name: 'Liam Whitmore', items: 'Punto Cashmere Fold ×1', total: 304, pay: 'Pagado', ship: 'Preparando', time: '07:44' },
  { id: '#VS-4815', name: 'Camille Dumas', items: 'Sneaker Runner Carbon ×1', total: 490, pay: 'Pagado', ship: 'Enviado', time: '07:21' },
  ...buildMoreOrders(),
]

const OPEN_FLOAT = 3000

/* ============================================================
   i18n — CONTENT[lang]. Las claves canónicas (estados, categorías,
   tipos, etc.) siguen en español dentro de la data; aquí sólo se
   traduce el texto visible.
   ============================================================ */
interface TypeContent { label: string; attrs: Record<string, { label: string; opts?: Record<string, string> }> }
interface Content {
  locale: string
  months: string[]
  cat: Record<string, string>
  st: Record<string, string>
  seg: Record<string, string>
  rel: Record<string, string>
  mov: Record<string, string>
  navLabels: Record<'inicio' | 'pedidos' | 'productos' | 'inventario' | 'clientes' | 'pagos' | 'descuentos' | 'caja' | 'analiticas' | 'ajustes', string>
  crumbs: Record<'inicio' | 'pedidos' | 'productos' | 'formEdit' | 'formNew' | 'inventario' | 'clientes' | 'pagos' | 'descuentos' | 'caja' | 'ajustes', string>
  types: Record<string, TypeContent>
  axisVals: Record<string, string>
  axisLabel: Record<string, string>
  variantsWord: string
  selectPh: string
  searchPh: string; noResults: string
  groupProducts: string; groupOrders: string; groupClients: string
  viewStore: string; owner: string
  ranges: { d7: string; d30: string; m3: string; m12: string }
  recentPrefix: string; recentSuffix: string
  themeLight: string; themeDark: string
  notifTitle: string; markAllRead: string; viewAllActivity: string
  notifs: { title: string; text: string; time: string }[]
  greeting: string; perfPre: string
  kpiLabels: string[]
  salesTotal: string; thisPeriod: string; prev: string
  funnelTitle: string
  funnel: { label: string; rate: string }[]
  channelTitle: string; channels: string[]
  donutLabel: string; bestSellers: string; viewAll: string; recentOrdersTitle: string
  searchByTitle: string; filterAll: string; addProduct: string
  thProducto: string; thEstado: string; thInventario: string; thCategoria: string; thPrecio: string
  edit: string; outOfStock: string; inStock: string; noResultsDot: string
  formTitleEdit: string; formTitleNew: string
  typeOfProduct: string; typeHint: string
  fTitle: string; fTitlePh: string; fDesc: string; fDescPh: string
  media: string; mediaHint: string; mainPhoto: string; addSlot: string
  pricing: string; fPrice: string; comparePrice: string; costPerItem: string; marginLbl: string; profitLbl: string
  specs: string; specsHint: string
  invWord: string; skuCode: string; qtyAvailable: string
  variantHint: string; thVariante: string; thStock: string
  statusWord: string; organization: string; storeCategory: string; autoByType: string; vendorWord: string; vendorPh: string
  saveEdit: string; saveNew: string; discard: string
  invStats: string[]
  thSku: string; thCommitted: string; thAvailable: string; thAdjust: string
  lowStock: string; available: string
  orderFilters: string[]
  thPedido: string; thCliente: string; thArticulos: string; thTotal: string; thPago: string; thEnvio: string; thHora: string
  orderWord: string; todayAt: string; shipTracking: string; itemsHdr: string
  subtotal: string; shippingWord: string; vat: string; totalWord: string; free: string
  shipAddress: string; markShipped: string; refundWord: string
  clientStats: string[]
  searchClient: string
  thCorreo: string; thSegmento: string; thGastado: string; thUltCompra: string
  payStats: { label: string; note: string }[]
  thTransaccion: string; thMonto: string; thFecha: string
  thCodigo: string; thTipo: string; thValor: string; thUsos: string; thVence: string
  discounts: { type: string; value: string; uses: string; exp: string }[]
  shiftOpen: string; cashierLine: string; exportCut: string; closeReg: string
  cashCards: string[]
  cashCount: string; cashCountHint: string; totalCounted: string
  reconcile: string; expectedDrawer: string; difference: string; balanced: string; over: string; short: string
  shiftMovements: string; conceptPh: string; recordTitle: string
  netEarnings: string; plToday: string; plHint: string
  pnlRows: string[]
  netProfit: string; netMargin: string
  movInit: MovItem[]
  movAdd: Record<string, string>
  storePrefs: string; storeControls: string
  setDefs: { label: string; desc: string }[]
  toastTitle: string; toastUpdated: string; toastCreated: string; toastAmount: string; toastAmountMax: string; toastAmountFmt: string; amountLabel: string; toastMov: string; toastExport: string; toastCashClosed: string; toastShipped: string; toastRefunded: string
  csv: { title: string; date: string; register: string; denom: string; units: string; subtotal: string; openFloat: string; cashIn: string; withdrawals: string; expected: string; counted: string; difference: string; movements: string; type: string; concept: string; time: string; amount: string }
}

const CONTENT: Record<DemoLang, Content> = {
  es: {
    locale: 'es-MX',
    months: ['Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic', 'Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun'],
    cat: { Abrigos: 'Abrigos', Calzado: 'Calzado', Prendas: 'Prendas', Accesorios: 'Accesorios' },
    st: { Activo: 'Activo', Borrador: 'Borrador', Programado: 'Programado', Expirado: 'Expirado', Pagado: 'Pagado', Pendiente: 'Pendiente', Reembolsado: 'Reembolsado', Completado: 'Completado', Preparando: 'Preparando', Enviado: 'Enviado', Entregado: 'Entregado', 'Sin cumplir': 'Sin cumplir', Devuelto: 'Devuelto', Confirmado: 'Confirmado' },
    seg: { VIP: 'VIP', Recurrente: 'Recurrente', Nuevo: 'Nuevo' },
    rel: { Hoy: 'Hoy', Ayer: 'Ayer', 'Hace 2 d': 'Hace 2 d', 'Hace 3 d': 'Hace 3 d', 'Hace 4 d': 'Hace 4 d', 'Hace 5 d': 'Hace 5 d', 'Hace 1 sem': 'Hace 1 sem', 'Hace 2 sem': 'Hace 2 sem', 'Hace 3 sem': 'Hace 3 sem' },
    mov: { Ingreso: 'Ingreso', Retiro: 'Retiro', Gasto: 'Gasto', Apertura: 'Apertura' },
    navLabels: { inicio: 'Inicio', pedidos: 'Pedidos', productos: 'Productos', inventario: 'Inventario', clientes: 'Clientes', pagos: 'Pagos', descuentos: 'Descuentos', caja: 'Caja', analiticas: 'Analíticas', ajustes: 'Ajustes' },
    crumbs: { inicio: 'Inicio', pedidos: 'Pedidos', productos: 'Productos', formEdit: 'Productos › Editar', formNew: 'Productos › Nuevo', inventario: 'Inventario', clientes: 'Clientes', pagos: 'Pagos', descuentos: 'Descuentos', caja: 'Caja · Arqueo', ajustes: 'Ajustes' },
    types: {
      Calzado: { label: 'Tenis / Calzado', attrs: { material: { label: 'Material' }, sole: { label: 'Suela' }, gender: { label: 'Género' }, drop: { label: 'Drop' } } },
      Cartera: { label: 'Cartera / Bolso', attrs: { material: { label: 'Material' }, closure: { label: 'Cierre' }, slots: { label: 'Ranuras de tarjeta' }, strap: { label: 'Correa' } } },
      Reloj: { label: 'Reloj', attrs: { movement: { label: 'Movimiento' }, case: { label: 'Material de caja' }, diameter: { label: 'Diámetro' }, wr: { label: 'Resistencia al agua' } } },
      Ropa: { label: 'Ropa', attrs: { material: { label: 'Material' }, fit: { label: 'Corte' }, gender: { label: 'Género' }, season: { label: 'Temporada' } } },
      Abrigo: { label: 'Abrigo', attrs: { material: { label: 'Material' }, lining: { label: 'Forro' }, gender: { label: 'Género' }, season: { label: 'Temporada' } } },
      Gafas: { label: 'Gafas', attrs: { frame: { label: 'Montura' }, lens: { label: 'Lente' }, uv: { label: 'Protección' } } },
      Cinturón: { label: 'Cinturón', attrs: { material: { label: 'Material' }, buckle: { label: 'Hebilla' }, width: { label: 'Ancho' } } },
      Joyería: { label: 'Joyería', attrs: { metal: { label: 'Metal' }, stone: { label: 'Piedra' }, weight: { label: 'Peso' } } },
      Accesorio: { label: 'Otro accesorio', attrs: { material: { label: 'Material' } } },
    },
    axisVals: {},
    axisLabel: { shoe: 'Tallas disponibles', apparel: 'Tallas disponibles', color: 'Colores disponibles', unica: 'Variante' },
    variantsWord: 'Variantes',
    selectPh: 'Selecciona…',
    searchPh: 'Buscar productos, pedidos…', noResults: 'Sin resultados',
    groupProducts: 'Productos', groupOrders: 'Pedidos', groupClients: 'Clientes',
    viewStore: 'Ver tienda', owner: 'Propietario',
    ranges: { d7: '7 días', d30: '30 días', m3: '3 meses', m12: '12 meses' },
    recentPrefix: '', recentSuffix: ' recientes',
    themeLight: 'Claro', themeDark: 'Oscuro',
    notifTitle: 'Notificaciones', markAllRead: 'Marcar todo leído', viewAllActivity: 'Ver toda la actividad',
    notifs: [
      { title: 'Nuevo pedido', text: '#VS-4821 · Marina Ovalle · $1,290', time: 'Hace 3 min' },
      { title: 'Stock bajo', text: 'Sneaker Aero Knit · 3 uds.', time: 'Hace 22 min' },
      { title: 'Reembolso', text: 'Nadia Ferrand · $780', time: 'Hace 1 h' },
      { title: 'Nuevo cliente', text: 'Camille Dumas se registró', time: 'Hace 2 h' },
      { title: 'Cupón', text: 'FLASH40 empieza en 7 días', time: 'Ayer' },
    ],
    greeting: 'Buenos días, Alejandro.', perfPre: 'Aquí está el rendimiento de VESPER',
    kpiLabels: ['Ventas', 'Pedidos', 'Sesiones', 'Conversión', 'Ticket medio'],
    salesTotal: 'Ventas totales', thisPeriod: 'Este periodo', prev: 'Anterior',
    funnelTitle: 'Embudo de conversión',
    funnel: [
      { label: 'Sesiones', rate: '100%' },
      { label: 'Producto visto', rate: '56,3% de sesiones' },
      { label: 'Añadido al carrito', rate: '27,7% de vistas' },
      { label: 'Compra', rate: '31,2% de checkouts' },
    ],
    channelTitle: 'Ventas por canal', channels: ['Tienda online', 'Redes sociales', 'Marketplace', 'Referidos'],
    donutLabel: 'PEDIDOS', bestSellers: 'Más vendidos', viewAll: 'Ver todo', recentOrdersTitle: 'Pedidos recientes',
    searchByTitle: 'Buscar por título o SKU…', filterAll: 'Todos', addProduct: 'Agregar producto',
    thProducto: 'Producto', thEstado: 'Estado', thInventario: 'Inventario', thCategoria: 'Categoría', thPrecio: 'Precio',
    edit: 'Editar', outOfStock: 'Agotado', inStock: 'en stock', noResultsDot: 'Sin resultados.',
    formTitleEdit: 'Editar producto', formTitleNew: 'Agregar producto',
    typeOfProduct: 'Tipo de producto', typeHint: 'Elige qué es. Cada tipo ajusta el SKU, las variantes y sus especificaciones.',
    fTitle: 'Título', fTitlePh: 'Camiseta de manga corta', fDesc: 'Descripción', fDescPh: 'Materiales, corte, cuidado, procedencia…',
    media: 'Contenido multimedia', mediaHint: 'Arrastra imágenes a cada espacio para reemplazarlas.', mainPhoto: 'Foto principal', addSlot: '+ Añadir',
    pricing: 'Precios', fPrice: 'Precio', comparePrice: 'Precio comparado', costPerItem: 'Costo por artículo', marginLbl: 'Margen: ', profitLbl: 'Beneficio: ',
    specs: 'Especificaciones', specsHint: 'Atributos propios de este tipo. Aparecen en la ficha de la tienda.',
    invWord: 'Inventario', skuCode: 'SKU (código)', qtyAvailable: 'Cantidad disponible',
    variantHint: 'Cada opción genera una variante con su propio stock.', thVariante: 'Variante', thStock: 'Stock',
    statusWord: 'Estado', organization: 'Organización', storeCategory: 'Categoría en tienda', autoByType: 'auto según tipo', vendorWord: 'Proveedor', vendorPh: 'VESPER Atelier',
    saveEdit: 'Guardar', saveNew: 'Crear producto', discard: 'Descartar',
    invStats: ['Unidades en stock', 'Valor a costo', 'Valor a venta', 'Margen potencial', 'Stock bajo / agotados'],
    thSku: 'SKU', thCommitted: 'Comprometido', thAvailable: 'Disponible', thAdjust: 'Ajustar',
    lowStock: 'Stock bajo', available: 'Disponible',
    orderFilters: ['Todos', 'Sin pagar', 'Sin cumplir', 'Reembolsados'],
    thPedido: 'Pedido', thCliente: 'Cliente', thArticulos: 'Artículos', thTotal: 'Total', thPago: 'Pago', thEnvio: 'Envío', thHora: 'Hora',
    orderWord: 'Pedido', todayAt: 'Hoy · ', shipTracking: 'Seguimiento del envío', itemsHdr: 'Artículos',
    subtotal: 'Subtotal', shippingWord: 'Envío', vat: 'Impuestos incluidos', totalWord: 'Total', free: 'Gratis',
    shipAddress: 'Dirección de envío', markShipped: 'Marcar como enviado', refundWord: 'Reembolsar',
    clientStats: ['Clientes totales', 'Nuevos (30d)', 'Tasa de retorno', 'LTV medio'],
    searchClient: 'Buscar cliente…',
    thCorreo: 'Correo', thSegmento: 'Segmento', thGastado: 'Gastado', thUltCompra: 'Últ. compra',
    payStats: [
      { label: 'Cobrado hoy', note: 'transacciones' },
      { label: 'Pendiente', note: 'en proceso' },
      { label: 'Reembolsado', note: 'devoluciones' },
      { label: 'Neto (tras comisión)', note: 'menos devoluciones y 2,7% de tarjeta' },
    ],
    thTransaccion: 'Transacción', thMonto: 'Monto', thFecha: 'Fecha',
    thCodigo: 'Código', thTipo: 'Tipo', thValor: 'Valor', thUsos: 'Usos', thVence: 'Vence',
    discounts: [
      { type: 'Porcentaje en toda la tienda', value: '−10%', uses: '342 usos', exp: '%+20' },
      { type: 'Envío gratis', value: 'Envío $0', uses: '1.204 usos', exp: 'Sin límite' },
      { type: 'Primer pedido', value: '−15%', uses: '89 usos', exp: '%+45' },
      { type: 'Calzado seleccionado', value: '−40%', uses: '56 usos', exp: 'Empieza %+7' },
      { type: 'Porcentaje', value: '−25%', uses: '610 usos', exp: 'Venció %-12' },
    ],
    shiftOpen: 'Turno abierto · Caja 01', cashierLine: 'Cajero: A. Vega · Apertura 07:00 · Corte pendiente', exportCut: 'Exportar corte', closeReg: 'Cerrar caja',
    cashCards: ['Fondo de apertura', 'Ingresos efectivo', 'Ventas tarjeta', 'Retiros / gastos', 'Esperado en caja'],
    cashCount: 'Conteo de efectivo', cashCountHint: 'Introduce las unidades contadas de cada denominación.', totalCounted: 'Total contado',
    reconcile: 'Arqueo', expectedDrawer: 'Esperado en caja', difference: 'Diferencia', balanced: 'Caja cuadrada ✓', over: 'Sobrante', short: 'Faltante',
    shiftMovements: 'Movimientos del turno', conceptPh: 'Concepto (opcional)', recordTitle: 'Registrar',
    netEarnings: 'Ganancias netas del turno', plToday: 'Estado de resultados · hoy', plHint: 'Del ingreso bruto se descuentan costo de mercancía, comisiones, reembolsos y gastos.',
    pnlRows: ['Ingresos brutos', 'Costo de productos (CMV)', 'Comisiones de tarjeta', 'Reembolsos', 'Gastos operativos'],
    netProfit: 'Ganancia neta', netMargin: 'Margen neto',
    movInit: [
      { type: 'Ingreso', label: 'Venta efectivo #VS-4821', time: '09:02', amount: 1290 },
      { type: 'Retiro', label: 'Retiro a bóveda', time: '08:30', amount: -1200 },
      { type: 'Ingreso', label: 'Venta efectivo #VS-4816', time: '07:44', amount: 304 },
      { type: 'Gasto', label: 'Gasto: mensajería', time: '07:10', amount: -360 },
      { type: 'Apertura', label: 'Fondo de apertura', time: '07:00', amount: 3000 },
    ],
    movAdd: { Ingreso: 'Ingreso de efectivo', Retiro: 'Retiro de caja', Gasto: 'Gasto' },
    storePrefs: 'Preferencias de la tienda', storeControls: 'Controles operativos de VESPER.',
    setDefs: [
      { label: 'Control de inventario', desc: 'Descontar stock automáticamente en cada venta.' },
      { label: 'Alertas de stock bajo', desc: 'Avísame cuando un producto baje de 5 unidades.' },
      { label: 'Precios con impuesto incluido', desc: 'Mostrar los impuestos dentro del precio en la tienda.' },
      { label: 'Compra como invitado', desc: 'Permitir pagar sin crear una cuenta.' },
    ],
    toastTitle: 'Ponle un título al producto', toastUpdated: 'Producto actualizado', toastCreated: 'Producto creado', toastAmount: 'Indica un importe mayor que cero', toastAmountMax: 'El máximo por movimiento es $1.000.000', toastAmountFmt: 'Usa solo números, con hasta 2 decimales', amountLabel: 'Importe', toastMov: 'Movimiento registrado', toastExport: 'Corte de caja exportado (CSV)', toastCashClosed: 'Corte de caja registrado', toastShipped: 'Pedido marcado como enviado', toastRefunded: 'Reembolso emitido',
    csv: { title: 'VESPER — Corte de caja', date: 'Fecha', register: 'Caja', denom: 'Denominación', units: 'Unidades', subtotal: 'Subtotal', openFloat: 'Fondo de apertura', cashIn: 'Ingresos efectivo', withdrawals: 'Retiros/gastos', expected: 'Esperado en caja', counted: 'Total contado', difference: 'Diferencia', movements: 'Movimientos', type: 'Tipo', concept: 'Concepto', time: 'Hora', amount: 'Importe' },
  },
  en: {
    locale: 'en-US',
    months: ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
    cat: { Abrigos: 'Coats', Calzado: 'Footwear', Prendas: 'Apparel', Accesorios: 'Accessories' },
    st: { Activo: 'Active', Borrador: 'Draft', Programado: 'Scheduled', Expirado: 'Expired', Pagado: 'Paid', Pendiente: 'Pending', Reembolsado: 'Refunded', Completado: 'Completed', Preparando: 'Preparing', Enviado: 'Shipped', Entregado: 'Delivered', 'Sin cumplir': 'Unfulfilled', Devuelto: 'Returned', Confirmado: 'Confirmed' },
    seg: { VIP: 'VIP', Recurrente: 'Returning', Nuevo: 'New' },
    rel: { Hoy: 'Today', Ayer: 'Yesterday', 'Hace 2 d': '2 d ago', 'Hace 3 d': '3 d ago', 'Hace 4 d': '4 d ago', 'Hace 5 d': '5 d ago', 'Hace 1 sem': '1 wk ago', 'Hace 2 sem': '2 wk ago', 'Hace 3 sem': '3 wk ago' },
    mov: { Ingreso: 'Cash in', Retiro: 'Withdrawal', Gasto: 'Expense', Apertura: 'Opening' },
    navLabels: { inicio: 'Home', pedidos: 'Orders', productos: 'Products', inventario: 'Inventory', clientes: 'Customers', pagos: 'Payments', descuentos: 'Discounts', caja: 'Register', analiticas: 'Analytics', ajustes: 'Settings' },
    crumbs: { inicio: 'Home', pedidos: 'Orders', productos: 'Products', formEdit: 'Products › Edit', formNew: 'Products › New', inventario: 'Inventory', clientes: 'Customers', pagos: 'Payments', descuentos: 'Discounts', caja: 'Register · Reconciliation', ajustes: 'Settings' },
    types: {
      Calzado: { label: 'Sneakers / Footwear', attrs: { material: { label: 'Material', opts: { Piel: 'Leather', Ante: 'Suede', Malla: 'Mesh', Knit: 'Knit', 'Sintético': 'Synthetic' } }, sole: { label: 'Sole', opts: { Goma: 'Gum', Caucho: 'Rubber', EVA: 'EVA', Cuero: 'Leather' } }, gender: { label: 'Gender', opts: { Hombre: 'Men', Mujer: 'Women', Unisex: 'Unisex' } }, drop: { label: 'Drop' } } },
      Cartera: { label: 'Wallet / Bag', attrs: { material: { label: 'Material', opts: { Piel: 'Leather', 'Piel grano': 'Grain leather', Ante: 'Suede', Lona: 'Canvas', 'Sintético': 'Synthetic' } }, closure: { label: 'Closure', opts: { Cremallera: 'Zip', Solapa: 'Flap', Broche: 'Clasp', 'Imán': 'Magnetic' } }, slots: { label: 'Card slots' }, strap: { label: 'Strap', opts: { 'Sin correa': 'No strap', Fija: 'Fixed', Desmontable: 'Detachable' } } } },
      Reloj: { label: 'Watch', attrs: { movement: { label: 'Movement', opts: { 'Automático': 'Automatic', Cuarzo: 'Quartz', Solar: 'Solar', Cuerda: 'Manual' } }, case: { label: 'Case material', opts: { Acero: 'Steel', Titanio: 'Titanium', Oro: 'Gold', 'Cerámica': 'Ceramic' } }, diameter: { label: 'Diameter' }, wr: { label: 'Water resistance' } } },
      Ropa: { label: 'Clothing', attrs: { material: { label: 'Material', opts: { 'Algodón': 'Cotton', Lana: 'Wool', Lino: 'Linen', Merino: 'Merino', Cachemir: 'Cashmere', Denim: 'Denim' } }, fit: { label: 'Fit', opts: { Slim: 'Slim', Regular: 'Regular', Oversize: 'Oversize', Recto: 'Straight' } }, gender: { label: 'Gender', opts: { Hombre: 'Men', Mujer: 'Women', Unisex: 'Unisex' } }, season: { label: 'Season', opts: { 'Primavera/Verano': 'Spring/Summer', 'Otoño/Invierno': 'Fall/Winter', 'Todo el año': 'Year-round' } } } },
      Abrigo: { label: 'Coat', attrs: { material: { label: 'Material', opts: { Lana: 'Wool', Cachemir: 'Cashmere', 'Plumón': 'Down', Gabardina: 'Gabardine', Piel: 'Leather' } }, lining: { label: 'Lining', opts: { 'Sí': 'Yes', No: 'No', Desmontable: 'Detachable' } }, gender: { label: 'Gender', opts: { Hombre: 'Men', Mujer: 'Women', Unisex: 'Unisex' } }, season: { label: 'Season', opts: { 'Otoño/Invierno': 'Fall/Winter', Entretiempo: 'Mid-season' } } } },
      Gafas: { label: 'Eyewear', attrs: { frame: { label: 'Frame', opts: { Acetato: 'Acetate', Metal: 'Metal', TR90: 'TR90' } }, lens: { label: 'Lens', opts: { Solar: 'Sun', Graduable: 'Prescription', 'Filtro azul': 'Blue light', Espejo: 'Mirrored' } }, uv: { label: 'Protection', opts: { Polarizada: 'Polarized' } } } },
      Cinturón: { label: 'Belt', attrs: { material: { label: 'Material', opts: { Piel: 'Leather', 'Piel grano': 'Grain leather', Trenzado: 'Braided', Lona: 'Canvas' } }, buckle: { label: 'Buckle', opts: { Metal: 'Metal', 'Automática': 'Automatic', 'Doble anilla': 'Double ring' } }, width: { label: 'Width' } } },
      Joyería: { label: 'Jewelry', attrs: { metal: { label: 'Metal', opts: { 'Oro 18k': '18k gold', 'Plata 925': '925 silver', Acero: 'Steel', 'Oro rosa': 'Rose gold' } }, stone: { label: 'Stone', opts: { Ninguna: 'None', Diamante: 'Diamond', Zafiro: 'Sapphire', Perla: 'Pearl', Circonita: 'Zirconia' } }, weight: { label: 'Weight' } } },
      Accesorio: { label: 'Other accessory', attrs: { material: { label: 'Material', opts: { 'Algodón': 'Cotton', Lana: 'Wool', Piel: 'Leather', 'Sintético': 'Synthetic' } } } },
    },
    axisVals: { Negro: 'Black', 'Marrón': 'Brown', Cognac: 'Cognac', Marfil: 'Ivory', Azul: 'Blue', 'Verde oliva': 'Olive', 'Única': 'One size' },
    axisLabel: { shoe: 'Available sizes', apparel: 'Available sizes', color: 'Available colors', unica: 'Variant' },
    variantsWord: 'Variants',
    selectPh: 'Select…',
    searchPh: 'Search products, orders…', noResults: 'No results',
    groupProducts: 'Products', groupOrders: 'Orders', groupClients: 'Customers',
    viewStore: 'View store', owner: 'Owner',
    ranges: { d7: '7 days', d30: '30 days', m3: '3 months', m12: '12 months' },
    recentPrefix: 'Last ', recentSuffix: '',
    themeLight: 'Light', themeDark: 'Dark',
    notifTitle: 'Notifications', markAllRead: 'Mark all read', viewAllActivity: 'View all activity',
    notifs: [
      { title: 'New order', text: '#VS-4821 · Marina Ovalle · $1,290', time: '3 min ago' },
      { title: 'Low stock', text: 'Sneaker Aero Knit · 3 units', time: '22 min ago' },
      { title: 'Refund', text: 'Nadia Ferrand · $780', time: '1 h ago' },
      { title: 'New customer', text: 'Camille Dumas signed up', time: '2 h ago' },
      { title: 'Coupon', text: 'FLASH40 starts in 7 days', time: 'Yesterday' },
    ],
    greeting: 'Good morning, Alejandro.', perfPre: "Here's how VESPER is performing",
    kpiLabels: ['Sales', 'Orders', 'Sessions', 'Conversion', 'Avg. order value'],
    salesTotal: 'Total sales', thisPeriod: 'This period', prev: 'Previous',
    funnelTitle: 'Conversion funnel',
    funnel: [
      { label: 'Sessions', rate: '100%' },
      { label: 'Product viewed', rate: '56.3% of sessions' },
      { label: 'Added to cart', rate: '27.7% of views' },
      { label: 'Purchase', rate: '31.2% of checkouts' },
    ],
    channelTitle: 'Sales by channel', channels: ['Online store', 'Social media', 'Marketplace', 'Referrals'],
    donutLabel: 'ORDERS', bestSellers: 'Best sellers', viewAll: 'View all', recentOrdersTitle: 'Recent orders',
    searchByTitle: 'Search by title or SKU…', filterAll: 'All', addProduct: 'Add product',
    thProducto: 'Product', thEstado: 'Status', thInventario: 'Inventory', thCategoria: 'Category', thPrecio: 'Price',
    edit: 'Edit', outOfStock: 'Out of stock', inStock: 'in stock', noResultsDot: 'No results.',
    formTitleEdit: 'Edit product', formTitleNew: 'Add product',
    typeOfProduct: 'Product type', typeHint: 'Choose what it is. Each type adjusts the SKU, variants and its specs.',
    fTitle: 'Title', fTitlePh: 'Short-sleeve tee', fDesc: 'Description', fDescPh: 'Materials, fit, care, origin…',
    media: 'Media', mediaHint: 'Drag images onto each slot to replace them.', mainPhoto: 'Main photo', addSlot: '+ Add',
    pricing: 'Pricing', fPrice: 'Price', comparePrice: 'Compare-at price', costPerItem: 'Cost per item', marginLbl: 'Margin: ', profitLbl: 'Profit: ',
    specs: 'Specs', specsHint: 'Attributes specific to this type. They appear on the store page.',
    invWord: 'Inventory', skuCode: 'SKU (code)', qtyAvailable: 'Quantity available',
    variantHint: 'Each option creates a variant with its own stock.', thVariante: 'Variant', thStock: 'Stock',
    statusWord: 'Status', organization: 'Organization', storeCategory: 'Store category', autoByType: 'auto by type', vendorWord: 'Vendor', vendorPh: 'VESPER Atelier',
    saveEdit: 'Save', saveNew: 'Create product', discard: 'Discard',
    invStats: ['Units in stock', 'Value at cost', 'Retail value', 'Potential margin', 'Low stock / out'],
    thSku: 'SKU', thCommitted: 'Committed', thAvailable: 'Available', thAdjust: 'Adjust',
    lowStock: 'Low stock', available: 'Available',
    orderFilters: ['All', 'Unpaid', 'Unfulfilled', 'Refunded'],
    thPedido: 'Order', thCliente: 'Customer', thArticulos: 'Items', thTotal: 'Total', thPago: 'Payment', thEnvio: 'Shipping', thHora: 'Time',
    orderWord: 'Order', todayAt: 'Today · ', shipTracking: 'Shipment tracking', itemsHdr: 'Items',
    subtotal: 'Subtotal', shippingWord: 'Shipping', vat: 'Tax included', totalWord: 'Total', free: 'Free',
    shipAddress: 'Shipping address', markShipped: 'Mark as shipped', refundWord: 'Refund',
    clientStats: ['Total customers', 'New (30d)', 'Return rate', 'Avg. LTV'],
    searchClient: 'Search customer…',
    thCorreo: 'Email', thSegmento: 'Segment', thGastado: 'Spent', thUltCompra: 'Last order',
    payStats: [
      { label: 'Collected today', note: 'transactions' },
      { label: 'Pending', note: 'in process' },
      { label: 'Refunded', note: 'refunds' },
      { label: 'Net (after fees)', note: 'less refunds and 2.7% card fee' },
    ],
    thTransaccion: 'Transaction', thMonto: 'Amount', thFecha: 'Date',
    thCodigo: 'Code', thTipo: 'Type', thValor: 'Value', thUsos: 'Uses', thVence: 'Expires',
    discounts: [
      { type: 'Store-wide percentage', value: '−10%', uses: '342 uses', exp: '%+20' },
      { type: 'Free shipping', value: '$0 shipping', uses: '1,204 uses', exp: 'No limit' },
      { type: 'First order', value: '−15%', uses: '89 uses', exp: '%+45' },
      { type: 'Selected footwear', value: '−40%', uses: '56 uses', exp: 'Starts %+7' },
      { type: 'Percentage', value: '−25%', uses: '610 uses', exp: 'Expired %-12' },
    ],
    shiftOpen: 'Shift open · Register 01', cashierLine: 'Cashier: A. Vega · Opened 07:00 · Close pending', exportCut: 'Export report', closeReg: 'Close register',
    cashCards: ['Opening float', 'Cash in', 'Card sales', 'Withdrawals / expenses', 'Expected in drawer'],
    cashCount: 'Cash count', cashCountHint: 'Enter the counted units of each denomination.', totalCounted: 'Total counted',
    reconcile: 'Reconciliation', expectedDrawer: 'Expected in drawer', difference: 'Difference', balanced: 'Drawer balanced ✓', over: 'Over', short: 'Short',
    shiftMovements: 'Shift movements', conceptPh: 'Concept (optional)', recordTitle: 'Record',
    netEarnings: 'Net earnings for the shift', plToday: 'Income statement · today', plHint: 'Cost of goods, fees, refunds and expenses are deducted from gross revenue.',
    pnlRows: ['Gross revenue', 'Cost of goods (COGS)', 'Card fees', 'Refunds', 'Operating expenses'],
    netProfit: 'Net profit', netMargin: 'Net margin',
    movInit: [
      { type: 'Ingreso', label: 'Cash sale #VS-4821', time: '09:02', amount: 1290 },
      { type: 'Retiro', label: 'Withdrawal to safe', time: '08:30', amount: -1200 },
      { type: 'Ingreso', label: 'Cash sale #VS-4816', time: '07:44', amount: 304 },
      { type: 'Gasto', label: 'Expense: courier', time: '07:10', amount: -360 },
      { type: 'Apertura', label: 'Opening float', time: '07:00', amount: 3000 },
    ],
    movAdd: { Ingreso: 'Cash deposit', Retiro: 'Cash withdrawal', Gasto: 'Expense' },
    storePrefs: 'Store preferences', storeControls: "VESPER's operational controls.",
    setDefs: [
      { label: 'Inventory tracking', desc: 'Automatically deduct stock on every sale.' },
      { label: 'Low-stock alerts', desc: 'Notify me when a product drops below 5 units.' },
      { label: 'Tax-inclusive prices', desc: 'Show taxes within the price in the store.' },
      { label: 'Guest checkout', desc: 'Allow checkout without creating an account.' },
    ],
    toastTitle: 'Give the product a title', toastUpdated: 'Product updated', toastCreated: 'Product created', toastAmount: 'Enter an amount greater than zero', toastAmountMax: 'The maximum per movement is $1,000,000', toastAmountFmt: 'Use numbers only, with up to 2 decimals', amountLabel: 'Amount', toastMov: 'Movement recorded', toastExport: 'Cash report exported (CSV)', toastCashClosed: 'Cash report recorded', toastShipped: 'Order marked as shipped', toastRefunded: 'Refund issued',
    csv: { title: 'VESPER — Cash report', date: 'Date', register: 'Register', denom: 'Denomination', units: 'Units', subtotal: 'Subtotal', openFloat: 'Opening float', cashIn: 'Cash in', withdrawals: 'Withdrawals/expenses', expected: 'Expected in drawer', counted: 'Total counted', difference: 'Difference', movements: 'Movements', type: 'Type', concept: 'Concept', time: 'Time', amount: 'Amount' },
  },
}

const GREET: Record<DemoLang, string[]> = { es: ['Buenos días', 'Buenas tardes', 'Buenas noches'], en: ['Good morning', 'Good afternoon', 'Good evening'] }
const EN_NAMES: Record<string, string> = { 'Abrigo Sculpted Wool': 'Sculpted Wool Coat', 'Chaqueta Tech Shell': 'Tech Shell Jacket', 'Sneaker Aero Knit': 'Aero Knit Sneaker', 'Sneaker Runner Carbon': 'Runner Carbon Sneaker', 'Camisa Merino Zero': 'Merino Zero Shirt', 'Punto Cashmere Fold': 'Cashmere Fold Knit', 'Pantalón Tailored Flow': 'Tailored Flow Trousers', 'Bolso Structured Handle': 'Structured Handle Bag', 'Reloj Classic Steel': 'Classic Steel Watch' }
const EN_CODES: Record<string, string> = { ENVIOGRATIS: 'FREESHIP', BIENVENIDA15: 'WELCOME15', VERANO25: 'SUMMER25' }
const enText = (s: string) => Object.keys(EN_NAMES).reduce((a, k) => a.split(k).join(EN_NAMES[k]), s)

export default function VesperDashboardClient({ lang }: { lang: DemoLang }) {
  return <LoopProvider><Dash lang={lang} /></LoopProvider>
}

function Dash({ lang }: { lang: DemoLang }) {
  const tr = CONTENT[lang]
  const tn = (s: string) => (lang === 'en' ? enText(s) : s)
  // Separadores antes de cualquier fmt() del render (si no, SSR y cliente podían formatear distinto: error de hidratación).
  SEP = lang === 'es' ? '.' : ','
  DEC = lang === 'es' ? ',' : '.'
  const [dayPart, setDayPart] = useState(0)
  useEffect(() => { const h = new Date().getHours(); setDayPart(h < 12 ? 0 : h < 19 ? 1 : 2) }, [])
  const [theme, setTheme] = useState<'light' | 'dark'>('light')
  const [nav, setNavRaw] = useState('Inicio')
  const [range, setRange] = useState('30d')
  const [toast, setToast] = useState<string | null>(null)
  const [hoverIdx, setHoverIdx] = useState(-1)
  const [gQuery, setGQuery] = useState('')
  const [pQuery, setPQuery] = useState('')
  const [pCat, setPCat] = useState('all')
  const [cQuery, setCQuery] = useState('')
  const [orderFilter, setOrderFilter] = useState('all')
  const [pgProducts, setPgProducts] = useState(1)
  const [pgClients, setPgClients] = useState(1)
  const [pgOrders, setPgOrders] = useState(1)
  const [pgPayments, setPgPayments] = useState(1)
  const [pgInventory, setPgInventory] = useState(1)
  const [notifOpen, setNotifOpen] = useState(false)
  const [notifRead, setNotifRead] = useState<Record<number, number>>({})
  const [openOrder, setOpenOrder] = useState<OrderRow | null>(null)
  const [orderEdits, setOrderEdits] = useState<Record<string, Pick<OrderRow, 'pay' | 'ship'>>>({})
  const [closed, setClosed] = useState(false)
  const [titleErr, setTitleErr] = useState(false)
  const [draft, setDraft] = useState<Draft | null>(null)
  const [settings, setSettings] = useState({ inventory: true, notify: true, tax: false, guest: true })
  const [counts, setCounts] = useState<Record<number, string>>({})
  const [movForm, setMovForm] = useState({ type: 'Ingreso', concept: '', amount: '' })
  const [movList, setMovList] = useState<MovItem[]>(() => tr.movInit.map((m) => ({ ...m })))
  const [products, setProducts] = useState<Product[]>(() => INITIAL_PRODUCTS)
  const [openClient, setOpenClient] = useState<ClientRow | null>(null)
  const [extraCoupons, setExtraCoupons] = useState<CouponRow[]>([])
  const [cupForm, setCupForm] = useState({ code: '', pct: '15' })
  const [cupErr, setCupErr] = useState('')
  const [saved, setSaved] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!notifOpen) return
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') setNotifOpen(false) }
    document.addEventListener('keydown', k)
    return () => document.removeEventListener('keydown', k)
  }, [notifOpen])
  useDgLive(rootRef)
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  useEffect(() => () => { if (saveTimer.current) clearTimeout(saveTimer.current) }, [])

  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  useEffect(() => () => { if (toastTimer.current) clearTimeout(toastTimer.current) }, [])
  const flash = (msg: string) => {
    setToast(msg)
    if (toastTimer.current) clearTimeout(toastTimer.current)
    toastTimer.current = setTimeout(() => setToast(null), 2000)
  }

  /* Estados del panel: carga (esqueleto), error y sin conexión. Banderas de prueba: ?state=loading|error|offline. */
  const [phase, setPhase] = useState<'loading' | 'ready' | 'error'>('loading')
  const [online, setOnline] = useState(true)
  const [syncAt, setSyncAt] = useState('')
  useEffect(() => {
    const hm = (d: Date) => String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0')
    setSyncAt(hm(new Date()))
    const st = new URLSearchParams(location.search).get('state')
    const on = () => setOnline(true), off = () => setOnline(false)
    setOnline(navigator.onLine && st !== 'offline')
    addEventListener('online', on); addEventListener('offline', off)
    let id: ReturnType<typeof setTimeout> | undefined
    if (st === 'error') setPhase('error')
    else if (st !== 'loading') id = setTimeout(() => setPhase('ready'), 600)
    return () => { removeEventListener('online', on); removeEventListener('offline', off); if (id) clearTimeout(id) }
  }, [])
  const retryLoad = () => { setPhase('loading'); setTimeout(() => setPhase('ready'), 600) }

  const first = useFirstLoad('vesper-dashboard')
  const [left, setLeft] = useState(false)
  const enter = first && !left // entrada en vivo: una vez por carga
  const setNavState = (n: string) => { setLeft(true); setNavRaw(n) } // cualquier cambio de vista apaga la entrada (también la búsqueda global y el formulario)
  const setNav = (n: string) => { setNavState(n); setPQuery(''); setHoverIdx(-1); setNotifOpen(false) }
  const toggleNotif = () => setNotifOpen((v) => !v)
  const closeNotif = () => setNotifOpen(false)
  const markAllRead = () => setNotifRead({ 0: 1, 1: 1, 2: 1, 3: 1, 4: 1 })
  const readNotif = (i: number) => setNotifRead((s) => ({ ...s, [i]: 1 }))

  const nextSku = (prefix: string) => {
    const n = products.filter((p) => (p.sku || '').includes('-' + prefix + '-')).length + 1
    return 'VS-' + prefix + '-' + String(n).padStart(2, '0')
  }
  const openNew = () => {
    const t = typeOf('Ropa')
    setNavState('Form'); setTitleErr(false); setPQuery(''); setHoverIdx(-1); setNotifOpen(false)
    setDraft({ id: null, type: 'Ropa', name: '', cat: t.cat, price: '', compare: '', cost: '', stock: '', sku: nextSku(t.sku), status: 'Activo', sizes: [], desc: '', img: '', vendor: 'VESPER Atelier', variants: {}, attrs: {} })
  }
  const openEdit = (p: Product) => {
    const type = p.type || CAT_TO_TYPE[p.cat] || 'Ropa'
    const t = typeOf(type)
    setNavState('Form'); setTitleErr(false); setPQuery(''); setHoverIdx(-1); setNotifOpen(false)
    setDraft({ id: p.id, type, name: p.name, cat: t.cat, price: String(p.price), compare: p.compare ? String(p.compare) : '', cost: p.cost ? String(p.cost) : '', stock: String(p.stock), sku: p.sku, status: p.status, sizes: [...(p.sizes || [])], desc: p.desc || '', img: img(p.img), vendor: p.vendor || 'VESPER Atelier', variants: {}, attrs: { ...(p.attrs || {}) } })
  }
  const setTypeDraft = (key: string) => {
    const t = typeOf(key)
    setDraft((d) => {
      if (!d) return d
      const skuAuto = !d.sku || d.sku.startsWith('VS-')
      return { ...d, type: key, cat: t.cat, sizes: [], attrs: {}, sku: skuAuto ? nextSku(t.sku) : d.sku }
    })
  }
  const patchAttr = (k: string, v: string) => setDraft((d) => (d ? { ...d, attrs: { ...d.attrs, [k]: v } } : d))
  const backToProducts = () => setNavState('Productos')
  const patchDraft = (k: keyof Draft, v: string | string[]) => setDraft((d) => (d ? { ...d, [k]: v } : d))
  const numInput = (k: keyof Draft) => (e: React.ChangeEvent<HTMLInputElement>) => patchDraft(k, e.target.value.replace(/[^0-9]/g, ''))
  const toggleSize = (sz: string) => setDraft((d) => {
    if (!d) return d
    const has = d.sizes.includes(sz)
    return { ...d, sizes: has ? d.sizes.filter((x) => x !== sz) : [...d.sizes, sz] }
  })
  const setVariantStock = (sz: string, e: React.ChangeEvent<HTMLInputElement>) => {
    const q = e.target.value.replace(/[^0-9]/g, '')
    setDraft((d) => (d ? { ...d, variants: { ...d.variants, [sz]: q } } : d))
  }
  const saveDraft = () => {
    const d = draft
    if (!d) return
    if (!d.name.trim()) { flash(tr.toastTitle); return }
    const t = typeOf(d.type), cat = t.cat
    const price = parseInt(d.price || '0', 10), stock = parseInt(d.stock || '0', 10), compare = parseInt(d.compare || '0', 10), cost = parseInt(d.cost || '0', 10)
    setProducts((prev) => {
      if (d.id) return prev.map((p) => (p.id === d.id ? { ...p, name: d.name, type: d.type, cat, price, compare, cost, stock, sku: d.sku || p.sku, status: d.status, sizes: d.sizes, vendor: d.vendor, attrs: d.attrs } : p))
      const np: Product = { id: 'p' + Date.now(), name: d.name, type: d.type, sku: d.sku || nextSku(t.sku), cat, price, compare, cost, stock, status: d.status, img: PHOTO_BY_CAT[cat] ?? 'pack-camisa', sizes: d.sizes, committed: 0, vendor: d.vendor, attrs: d.attrs }
      return [np, ...prev]
    })
    setNavState('Productos')
    flash(d.id ? tr.toastUpdated : tr.toastCreated)
  }
  const adjustStock = (id: string, delta: number) => setProducts((prev) => prev.map((p) => (p.id === id ? { ...p, stock: Math.max(0, p.stock + delta) } : p)))
  const onCount = (v: number, e: React.ChangeEvent<HTMLInputElement>) => {
    const q = e.target.value.replace(/[^0-9]/g, '')
    setCounts((s) => ({ ...s, [v]: q }))
  }
  const onAmount = (e: React.ChangeEvent<HTMLInputElement>) => {
    const v = e.target.value
    if (v === '' || /^\d{0,7}([.,]\d{0,2})?$/.test(v)) patchMov('amount', v)
    else flash(tr.toastAmountFmt)
  }
  const patchMov = (k: 'type' | 'concept' | 'amount', v: string) => setMovForm((s) => ({ ...s, [k]: v }))
  const addMov = () => {
    const m = movForm, amt = Math.round(parseFloat((m.amount || '0').replace(',', '.')) * 100) / 100
    if (!amt || amt <= 0) { flash(tr.toastAmount); return }
    if (amt > 1000000) { flash(tr.toastAmountMax); return }
    const signed = m.type === 'Ingreso' ? amt : -Math.abs(amt)
    const now = new Date(), time = String(now.getHours()).padStart(2, '0') + ':' + String(now.getMinutes()).padStart(2, '0')
    const label = (m.concept || '').trim() || tr.movAdd[m.type] || tr.movAdd.Gasto
    setMovList((s) => [{ type: m.type, label, time, amount: signed }, ...s])
    setMovForm({ type: 'Ingreso', concept: '', amount: '' })
    flash(tr.toastMov)
  }
  const toggleSetting = (k: keyof typeof settings) => setSettings((s) => ({ ...s, [k]: !s[k] }))
  const exportCaja = () => {
    const counted = DENOM_DEFS.reduce((s, dn) => s + dn.v * (parseInt(counts[dn.v] || '0', 10)), 0)
    const cashIn = movList.filter((m) => m.type === 'Ingreso').reduce((s, m) => s + m.amount, 0)
    const cashOut = movList.filter((m) => m.type === 'Retiro' || m.type === 'Gasto').reduce((s, m) => s + Math.abs(m.amount), 0)
    const expected = OPEN_FLOAT + cashIn - cashOut, diff = counted - expected
    const cv = tr.csv
    const rows: (string | number)[][] = [[cv.title], [cv.date, new Date().toLocaleString(tr.locale)], [cv.register, '01 · A. Vega'], [], [cv.denom, cv.units, cv.subtotal]]
    DENOM_DEFS.forEach((dn) => { const n = parseInt(counts[dn.v] || '0', 10); rows.push(['$' + dn.v, n, dn.v * n]) })
    rows.push([], [cv.openFloat, OPEN_FLOAT], [cv.cashIn, cashIn], [cv.withdrawals, -cashOut], [cv.expected, expected], [cv.counted, counted], [cv.difference, diff], [], [cv.movements], [cv.type, cv.concept, cv.time, cv.amount])
    movList.forEach((m) => rows.push([tr.mov[m.type] || m.type, m.label, m.time, m.amount]))
    const csv = rows.map((r) => r.map((c) => { const s = String(c == null ? '' : c); return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s }).join(',')).join('\n')
    try {
      const blob = new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8' })
      const url = URL.createObjectURL(blob), a = document.createElement('a')
      a.href = url; a.download = 'corte-caja-vesper.csv'; document.body.appendChild(a); a.click(); a.remove()
      setTimeout(() => URL.revokeObjectURL(url), 1000)
    } catch { /* noop */ }
    flash(tr.toastExport)
  }
  const openOrderDetail = (o: OrderRow) => { setOpenOrder(o); setNotifOpen(false) }
  const closeOrderDetail = () => setOpenOrder(null)
  /* el cambio se guarda por pedido: la lista, Pagos y Caja lo ven igual que el detalle */
  const editOrder = (e: Pick<OrderRow, 'pay' | 'ship'>) => { if (!openOrder) return; setOrderEdits((m) => ({ ...m, [openOrder.id]: e })); setOpenOrder({ ...openOrder, ...e }) }
  const fulfillOrder = () => { editOrder({ ship: 'Enviado', pay: openOrder?.pay === 'Pendiente' ? 'Pagado' : openOrder?.pay ?? 'Pagado' }); flash(tr.toastShipped) }
  const refundOrderD = () => { editOrder({ pay: 'Reembolsado', ship: 'Devuelto' }); flash(tr.toastRefunded) }

  const es = lang === 'es'
  const T = (a: string, b: string) => (es ? a : b)
  const onSave = () => {
    if (!draft || saved) return
    if (!draft.name.trim()) { setTitleErr(true); const el = document.getElementById('vd-title'); el?.focus({ preventScroll: true }); el?.scrollIntoView({ block: 'center', behavior: 'instant' }); return }
    setSaved(true)
    saveTimer.current = setTimeout(() => { setSaved(false); saveDraft() }, 650)
  }
  const addCoupon = () => {
    const code = cupForm.code.trim().toUpperCase().replace(/[^A-Z0-9]/g, '')
    const pct = parseInt(cupForm.pct, 10)
    if (code.length < 4) { setCupErr(T('El código necesita al menos 4 letras o números.', 'The code needs at least 4 letters or numbers.')); return }
    if (!(pct >= 1 && pct <= 90)) { setCupErr(T('El descuento va de 1 % a 90 %.', 'The discount runs from 1% to 90%.')); return }
    if (extraCoupons.some((c) => c.code === code) || ['VESPER10', 'ENVIOGRATIS', 'BIENVENIDA15', 'FLASH40', 'VERANO25'].includes(code)) { setCupErr(T('Ese código ya existe.', 'That code already exists.')); return }
    setCupErr('')
    setExtraCoupons((c) => [{ code, type: T('Porcentaje en toda la tienda', 'Percentage storewide'), value: '−' + pct + '%', uses: T('0 usos', '0 uses'), status: 'Activo', expires: T('Sin límite', 'No limit'), fresh: true }, ...c])
    setCupForm({ code: '', pct: '15' })
    flash(T('Cupón creado', 'Coupon created'))
  }

  /* ============ valores derivados ============ */
  const oAll = BASE_ORDERS.map((o) => ({ ...o, ...orderEdits[o.id] }))
  const unfulfilled = oAll.filter((o) => o.ship === 'Sin cumplir').length
  const lowStockN = products.filter((p) => p.stock > 0 && p.stock <= 5).length
  const activeKey = nav === 'Form' ? 'Productos' : nav
  const navItems = [
    { id: 'Inicio', label: tr.navLabels.inicio }, { id: 'Pedidos', label: tr.navLabels.pedidos, badge: String(unfulfilled) }, { id: 'Productos', label: tr.navLabels.productos },
    { id: 'Inventario', label: tr.navLabels.inventario, badge: String(lowStockN), warn: true }, { id: 'Clientes', label: tr.navLabels.clientes }, { id: 'Pagos', label: tr.navLabels.pagos },
    { id: 'Descuentos', label: tr.navLabels.descuentos }, { id: 'Caja', label: tr.navLabels.caja }, { id: 'Ajustes', label: tr.navLabels.ajustes },
  ]

  const notifDefs = [
    { icon: 'bag', tone: 'ok', go: 'Pedidos', u: true }, { icon: 'layers', tone: 'warn', go: 'Inventario', u: true }, { icon: 'card', tone: 'bad', go: 'Pagos', u: true },
    { icon: 'users', tone: 'info', go: 'Clientes', u: false }, { icon: 'gift', tone: 'brass', go: 'Descuentos', u: false },
  ]
  const notifs = notifDefs.map((nt, i) => {
    const nc = tr.notifs[i]
    return { ...nc, tone: nt.tone, icon: ic(nt.icon, 16), unread: nt.u && !notifRead[i], onClick: () => { readNotif(i); setNav(nt.go) } }
  })
  const unreadN = notifs.filter((n) => n.unread).length

  const rangeDefs = [{ label: tr.ranges.d7, v: '7d' }, { label: tr.ranges.d30, v: '30d' }, { label: tr.ranges.m3, v: '3m' }, { label: tr.ranges.m12, v: '12m' }]
  const rangeLabel = tr.recentPrefix + (rangeDefs.find((r) => r.v === range) || { label: '' }).label + tr.recentSuffix
  const rangeEl = (
    <div className="vd-seg" role="group" aria-label={T('Periodo', 'Period')} style={{ ['--k' as string]: rangeDefs.length }}>
      <span aria-hidden className="vd-seg-i" style={{ width: `${100 / rangeDefs.length}%`, transform: `translateX(${rangeDefs.findIndex((r) => r.v === range) * 100}%)` }} />
      {rangeDefs.map((r) => <button type="button" key={r.v} aria-pressed={range === r.v} onClick={() => { setRange(r.v); setHoverIdx(-1) }}>{r.label}</button>)}
    </div>
  )

  /* INICIO */
  SEP = lang === 'es' ? '.' : ','
  DEC = lang === 'es' ? ',' : '.'
  const rk = range as RangeKey
  const { cur: CUR, prev: PREV } = RANGE_DATA[rk]
  const sumOf = (a: number[]) => a.reduce((x, y) => x + y, 0)
  const salesNow = sumOf(CUR), salesPrev = sumOf(PREV)
  const ordNow = Math.round(salesNow / AOV), ordPrev = Math.round(salesPrev / (AOV / AOV_GROWTH))
  const visNow = Math.round(ordNow / CONV), visPrev = Math.round(ordPrev / CONV_PREV)
  const pct = (a: number, b: number) => (a / b - 1) * 100
  const dTxt = (v: number) => Math.abs(v).toFixed(1).replace('.', DEC) + '%'
  const num = (n: number) => n.toLocaleString('en-US').replace(/,/g, SEP)
  const kpis = [
    { label: tr.kpiLabels[0], v: fmt(salesNow), delta: dTxt(pct(salesNow, salesPrev)), up: salesNow >= salesPrev },
    { label: tr.kpiLabels[1], v: num(ordNow), delta: dTxt(pct(ordNow, ordPrev)), up: ordNow >= ordPrev },
    { label: tr.kpiLabels[2], v: num(visNow), delta: dTxt(pct(visNow, visPrev)), up: visNow >= visPrev },
    { label: tr.kpiLabels[3], v: '4' + DEC + '86%', delta: '0' + DEC + '3 pts', up: false },
    { label: tr.kpiLabels[4], v: fmt(AOV), delta: dTxt((AOV_GROWTH - 1) * 100), up: true },
  ]
  const sc = scaleOf(CUR, PREV)
  const areaPath = buildPath(CUR, true, sc), linePath = buildPath(CUR, false, sc), prevPath = buildPath(PREV, false, sc)
  const yLabels = [0, 1, 2, 3, 4].map((i) => { const frac = i / 4, val = sc.mx - (sc.mx - sc.mn) * frac; return { top: frac * 100 + '%', label: fmtK(Math.round(val)) } })
  const WK = es ? ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'] : ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
  const ptLabel = (i: number) => rk === '7d' ? WK[i] : rk === '30d' ? T('Día ', 'Day ') + (i + 1) : rk === '3m' ? T('Sem ', 'Wk ') + (i + 1) : lastMonths(tr.months)[i]
  const shown = rk === '7d' ? CUR.map((_, i) => i) : rk === '30d' ? [0, 6, 12, 18, 24, 29] : rk === '3m' ? [0, 3, 6, 9, 12] : CUR.map((_, i) => i)
  const xLabels = shown.map((i) => ({ i, text: rk === '30d' ? String(i + 1) : rk === '3m' ? T('S', 'W') + (i + 1) : ptLabel(i), left: (i / (CUR.length - 1)) * 100 }))
  const hOn = hoverIdx >= 0
  const hpt = hOn ? pointAt(CUR, hoverIdx, sc) : { x: 0, y: 0 }

  const funnel = [
    { ...tr.funnel[0], value: num(visNow), w: 100, c: ['#4b3a22', '#7d5f33'] }, { ...tr.funnel[1], value: num(Math.round(visNow * 0.563)), w: 56, c: ['#6e5128', '#a07d42'] },
    { ...tr.funnel[2], value: num(Math.round(visNow * 0.563 * 0.277)), w: 28, c: ['#9a7838', '#c9a45c'] }, { ...tr.funnel[3], value: num(ordNow), w: 11, c: ['#c9a45c', '#e6cd96'] },
  ]
  const SWATCH = ['#4b3a22', 'repeating-linear-gradient(45deg,#8f6a31 0 4px,#a77c3d 4px 8px)', 'repeating-linear-gradient(90deg,#cfab68 0 3px,#dcbc82 3px 6px)', 'radial-gradient(circle,#8f6a31 1.2px,transparent 1.6px) 0 0/6px 6px,#e6d3a8']
  const channels = [58, 22, 13, 7].map((v, i) => ({ label: tr.channels[i], v, bg: SWATCH[i] }))
  const tp = [
    { name: 'Sneaker Aero Knit', rev: 89040, img: 'pack-sneaker-aero' }, { name: 'Sneaker Runner Carbon', rev: 49280, img: 'pack-sneaker-runner' }, { name: 'Camisa Merino Zero', rev: 33600, img: 'pack-camisa' },
    { name: 'Pantalón Tailored Flow', rev: 30720, img: 'pack-pantalon' },
  ]
  const maxRev = Math.max(...tp.map((x) => x.rev))

  /* PRODUCTOS */
  const catFilters = ['all', 'Abrigos', 'Calzado', 'Prendas', 'Accesorios'].map((c) => ({ label: c === 'all' ? tr.filterAll : (tr.cat[c] ?? c), on: pCat === c, onClick: () => { setPCat(c); setPgProducts(1) } }))
  const q = pQuery.toLowerCase()
  const filtered = products.filter((x) => (pCat === 'all' || x.cat === pCat) && (x.name.toLowerCase().includes(q) || x.sku.toLowerCase().includes(q)))
  const prodPager = pager(filtered.length, pgProducts, setPgProducts)

  /* FORM */
  const d = draft || ({} as Partial<Draft>)
  const curType = typeOf(d.type || 'Ropa')
  const ctAttrs = tr.types[curType.key]?.attrs || {}
  const typeCards = PRODUCT_TYPES.map((t) => ({ label: tr.types[t.key]?.label ?? t.label, iconEl: ic(t.icon, 20), on: d.type === t.key, onClick: () => setTypeDraft(t.key) }))
  const typeLabel = tr.types[curType.key]?.label ?? curType.label
  const typeAttrs = curType.attrs.map((f) => ({ label: ctAttrs[f.k]?.label ?? f.label, isSelect: !f.num, isNum: !!f.num, unit: f.unit || '', value: (d.attrs && d.attrs[f.k]) || '', options: (f.opts || []).map((o) => ({ label: ctAttrs[f.k]?.opts?.[o] ?? o, value: o })), onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => patchAttr(f.k, f.num ? e.target.value.replace(/[^0-9]/g, '') : e.target.value) }))
  const axisSizes = AXIS_PRESETS[curType.axis] || ['Única']
  const variantAxisLabel = tr.axisLabel[curType.axis] || tr.variantsWord
  const draftSizes = axisSizes.map((sz) => ({ label: tr.axisVals[sz] ?? sz, on: (d.sizes || []).includes(sz), onClick: () => toggleSize(sz) }))
  const draftStatuses = ['Activo', 'Borrador'].map((st) => ({ label: tr.st[st] ?? st, on: d.status === st, onClick: () => patchDraft('status', st) }))
  const priceN = parseInt(d.price || '0', 10), costN = parseInt(d.cost || '0', 10), compareN = parseInt(d.compare || '0', 10)
  const marginPct = priceN > 0 ? Math.round((priceN - costN) / priceN * 100) + '%' : '—'
  const profitFmt = priceN > 0 ? fmt(priceN - costN) : '—'
  const variantRows = (d.sizes || []).map((sz) => ({ size: tr.axisVals[sz] ?? sz, price: d.price ? '$' + d.price : '—', stock: d.variants && d.variants[sz] != null ? d.variants[sz] : '', onInput: (e: React.ChangeEvent<HTMLInputElement>) => setVariantStock(sz, e) }))
  const formTitle = d.id ? d.name || tr.formTitleEdit : tr.formTitleNew
  const draftCat = d.cat || curType.cat
  const draftCatLabel = tr.cat[draftCat] ?? draftCat
  const previewImg = d.img || img('pack-camisa')

  /* INVENTARIO */
  const totalUnits = products.reduce((s, x) => s + x.stock, 0)
  const invValue = products.reduce((s, x) => s + x.stock * x.cost, 0)
  const retailValue = products.reduce((s, x) => s + x.stock * x.price, 0)
  const invMargin = retailValue > 0 ? Math.round((retailValue - invValue) / retailValue * 100) : 0
  const outN = products.filter((x) => x.stock === 0).length
  const invStats = [
    { label: tr.invStats[0], value: String(totalUnits) }, { label: tr.invStats[1], value: fmt(invValue) }, { label: tr.invStats[2], value: fmt(retailValue) },
    { label: tr.invStats[3], value: invMargin + '%' }, { label: tr.invStats[4], value: lowStockN + ' / ' + outN },
  ]
  const invPager = pager(products.length, pgInventory, setPgInventory)
  const SHELF_MAX = 40

  /* PEDIDOS */
  const SHIP_STEP: Record<string, number> = { 'Sin cumplir': 0, Preparando: 1, Enviado: 2, Entregado: 3, Devuelto: 2 }
  const ofDefs = [{ label: tr.orderFilters[0], v: 'all' }, { label: tr.orderFilters[1], v: 'Pendiente' }, { label: tr.orderFilters[2], v: 'Sin cumplir' }, { label: tr.orderFilters[3], v: 'Reembolsado' }]
  const oFiltered = oAll.filter((o) => orderFilter === 'all' || o.pay === orderFilter || o.ship === orderFilter)
  const ordersPager = pager(oFiltered.length, pgOrders, setPgOrders)
  const ro = oAll.slice(0, 5)

  /* ORDER DETAIL */
  let orderDetail: null | {
    id: string; name: string; email: string; phone: string; address: string; pay: string; ship: string; payRaw: string; shipRaw: string; time: string
    items: { name: string; qty: string; lineFmt: string; img: string }[]
    step: number; subtotalFmt: string; shipFmt: string; taxFmt: string; totalFmt: string; canFulfill: boolean; canRefund: boolean
  } = null
  if (openOrder) {
    const o = openOrder
    const items = o.items.split(',').map((s) => {
      const m = s.trim().match(/^(.*?)\s*×\s*(\d+)$/)
      const name = m ? m[1] : s.trim(), qty = m ? parseInt(m[2], 10) : 1
      const prod = products.find((p) => p.name === name)
      const price = prod ? prod.price : Math.round(o.total / qty)
      return { name, qty: '×' + qty, line: price * qty, lineFmt: fmt(price * qty), img: prod ? img(prod.img) : img('pack-camisa') }
    })
    // el precio ya incluye el impuesto y todo pedido pasa del mínimo de envío gratis: el total es el de la lista y el de Pagos
    const tax = Math.round(o.total - o.total / 1.16)
    const addrNo = 100 + (parseInt(o.id.replace(/\D/g, '').slice(-3), 10) * 1 || 42)
    orderDetail = {
      id: o.id, name: o.name, payRaw: o.pay, shipRaw: o.ship,
      email: _cleanEmail(o.name) + '@mail.example', phone: '+1 555 ' + String(1000 + (addrNo % 9000)).slice(0, 4) + ' ' + String(2000 + (addrNo % 7000)).slice(0, 4),
      address: (es ? 'Av. Central ' : '') + addrNo + (es ? ', piso 8' : ' Market Street, Suite 8'),
      pay: tr.st[o.pay] ?? o.pay, ship: tr.st[o.ship] ?? o.ship, time: o.time,
      items, step: SHIP_STEP[o.ship] ?? 1, subtotalFmt: fmt(o.total), shipFmt: tr.free, taxFmt: fmt(tax), totalFmt: fmt(o.total),
      canFulfill: o.ship !== 'Entregado' && o.ship !== 'Enviado' && o.pay !== 'Reembolsado', canRefund: o.pay !== 'Reembolsado',
    }
  }
  const stepLabels = ['Confirmado', 'Preparando', 'Enviado', 'Entregado'].map((s) => tr.st[s] ?? s)

  /* CLIENTES */
  const cd: ClientRow[] = [
    { name: 'Marina Ovalle', email: 'marina.ovalle@mail.example', seg: 'VIP', orders: 14, spent: 8940, last: 'Hoy' }, { name: 'Théo Laurent', email: 'theo.laurent@mail.example', seg: 'Recurrente', orders: 7, spent: 3120, last: 'Hoy' }, { name: 'Sofía Klein', email: 'sofia.klein@mail.example', seg: 'Recurrente', orders: 5, spent: 2240, last: 'Ayer' }, { name: 'Rafael Ibáñez', email: 'rafa.ibanez@mail.example', seg: 'VIP', orders: 11, spent: 6780, last: 'Ayer' }, { name: 'Nadia Ferrand', email: 'nadia.f@mail.example', seg: 'Nuevo', orders: 1, spent: 780, last: 'Hace 2 d' }, { name: 'Liam Whitmore', email: 'liam.w@mail.example', seg: 'Recurrente', orders: 6, spent: 2960, last: 'Hace 3 d' }, { name: 'Camille Dumas', email: 'camille.dumas@mail.example', seg: 'Nuevo', orders: 2, spent: 1120, last: 'Hace 4 d' }, { name: 'Alex Rivera', email: 'alex@mail.example', seg: 'Recurrente', orders: 4, spent: 1980, last: 'Hace 5 d' },
  ]
  const SEGK: Record<string, 'info' | 'ok' | 'mute'> = { VIP: 'info', Recurrente: 'ok', Nuevo: 'mute' }
  const cAll = cd.concat(MORE_CLIENTS)
  const cq = cQuery.toLowerCase()
  const cFiltered = cAll.filter((c) => c.name.toLowerCase().includes(cq) || c.email.toLowerCase().includes(cq))
  const clientsPager = pager(cFiltered.length, pgClients, setPgClients)
  const clientStats = [{ label: tr.clientStats[0], value: num(1248) }, { label: tr.clientStats[1], value: '184' }, { label: tr.clientStats[2], value: '38%' }, { label: tr.clientStats[3], value: fmt(cd.reduce((s, c) => s + c.spent, 0) / cd.length) }]

  /* PAGOS · libro mayor con suma corrida (del más antiguo al más reciente) */
  /* cada pago sale de su pedido: mismo cliente, importe, hora y estado en las dos vistas */
  const PAY_ST: Record<string, string> = { Pagado: 'Completado' }
  const pAll: PaymentRow[] = oAll.map((o, i) => ({ tx: 'txn_' + (9000 - i * 37).toString(36).toUpperCase() + String.fromCharCode(97 + (i % 26)), name: o.name, amt: o.total, st: PAY_ST[o.pay] ?? o.pay, date: o.time }))
  const sumSt = (st: string) => { const l = pAll.filter((p) => p.st === st); return { n: l.length, amt: l.reduce((a, p) => a + p.amt, 0) } }
  const pend = sumSt('Pendiente'), refd = sumSt('Reembolsado')
  const paid = sumSt('Completado')
  /* lo cobrado en efectivo entra por Caja: tarjeta = cobrado − efectivo, y los dos suman lo mismo que Pagos */
  const cashIds = tr.movInit.map((m) => m.label.match(/#VS-\d+/)?.[0])
  const cardSales = oAll.filter((o) => o.pay === 'Pagado' && !cashIds.includes(o.id)).reduce((a, o) => a + o.total, 0)
  const fees = Math.round(cardSales * 0.027)
  const payStats = [
    { label: tr.payStats[0].label, value: fmt(paid.amt), note: `${paid.n} ${tr.payStats[0].note}` }, { label: tr.payStats[1].label, value: fmt(pend.amt), note: `${pend.n} ${tr.payStats[1].note}` },
    { label: tr.payStats[2].label, value: fmt(refd.amt), note: `${refd.n} ${tr.payStats[2].note}` }, { label: tr.payStats[3].label, value: fmt(paid.amt - refd.amt - fees), note: tr.payStats[3].note },
  ]
  const signed = (p: PaymentRow) => (p.st === 'Completado' ? p.amt : p.st === 'Reembolsado' ? -p.amt : 0)
  const runTotals: number[] = []
  { let acc = 0; for (let i = pAll.length - 1; i >= 0; i--) { acc += signed(pAll[i]); runTotals[i] = acc } }
  const paymentsPager = pager(pAll.length, pgPayments, setPgPayments)
  const payOffset = (Math.min(pgPayments, paymentsPager.pages) - 1) * PER

  /* DESCUENTOS */
  const dd = [
    { code: 'VESPER10', st: 'Activo' }, { code: 'ENVIOGRATIS', st: 'Activo' }, { code: 'BIENVENIDA15', st: 'Activo' }, { code: 'FLASH40', st: 'Programado' }, { code: 'VERANO25', st: 'Expirado' },
  ]
  const coupons: CouponRow[] = extraCoupons.concat(dd.map((x, i) => ({ code: es ? x.code : (EN_CODES[x.code] ?? x.code), type: tr.discounts[i].type, value: tr.discounts[i].value, uses: tr.discounts[i].uses, status: x.st, expires: relDate(tr.discounts[i].exp, es) })))

  /* CAJA */
  const denoms = DENOM_DEFS.map((dn) => { const qty = counts[dn.v] || '', n = parseInt(qty || '0', 10); return { v: dn.v, label: fmtMx(dn.v), qty, onInput: (e: React.ChangeEvent<HTMLInputElement>) => onCount(dn.v, e), sub: fmtMx(dn.v * n) } })
  const counted = DENOM_DEFS.reduce((s, dn) => s + dn.v * (parseInt(counts[dn.v] || '0', 10)), 0)
  const cashIn = movList.filter((m) => m.type === 'Ingreso').reduce((s, m) => s + m.amount, 0)
  const cashOut = movList.filter((m) => m.type === 'Retiro' || m.type === 'Gasto').reduce((s, m) => s + Math.abs(m.amount), 0)
  const expectedCash = OPEN_FLOAT + cashIn - cashOut
  const diff = counted - expectedCash
  const uncounted = Object.values(counts).every((v) => !v)
  const closeRegister = () => {
    if (closed) { setClosed(false); return }
    if (uncounted) { flash(T('Cuenta el efectivo antes de cerrar', 'Count the cash before closing')); document.getElementById('vd-count')?.focus(); return }
    setClosed(true); flash(tr.toastCashClosed)
  }
  const diffTone = uncounted ? 'mut' : diff === 0 ? 'ok' : diff > 0 ? 'info' : 'bad'
  const cashCards = [{ label: tr.cashCards[0], value: fmtMx(OPEN_FLOAT) }, { label: tr.cashCards[1], value: fmtMx(cashIn) }, { label: tr.cashCards[2], value: fmtMx(cardSales) }, { label: tr.cashCards[3], value: '−' + fmtMx(cashOut) }, { label: tr.cashCards[4], value: fmtMx(expectedCash) }]
  const movements = movList.map((m) => { const out = m.type === 'Retiro' || m.type === 'Gasto'; return { icon: out ? '↓' : '↑', out, label: m.label, time: m.time, amount: (m.amount >= 0 ? '+' : '−') + fmtMx(Math.abs(m.amount)) } })
  const movTypes = ['Ingreso', 'Retiro', 'Gasto'].map((t) => ({ label: tr.mov[t] ?? t, on: movForm.type === t, onClick: () => patchMov('type', t) }))
  const grossSales = cashIn + cardSales
  const cogs = Math.round(grossSales * 0.37)
  const refunds = refd.amt
  const expenses = movList.filter((m) => m.type === 'Gasto').reduce((s, m) => s + Math.abs(m.amount), 0)
  const netProfit = grossSales - cogs - fees - refunds - expenses
  const netMargin = grossSales > 0 ? Math.round(netProfit / grossSales * 100) : 0
  const pnlRows = [{ label: tr.pnlRows[0], value: '+' + fmtMx(grossSales), strong: true }, { label: tr.pnlRows[1], value: '−' + fmtMx(cogs) }, { label: tr.pnlRows[2], value: '−' + fmtMx(fees) }, { label: tr.pnlRows[3], value: '−' + fmtMx(refunds) }, { label: tr.pnlRows[4], value: '−' + fmtMx(expenses) }]

  /* AJUSTES */
  const setGroups = [
    { title: T('Inventario', 'Inventory'), keys: [0, 1] }, { title: T('Tienda', 'Storefront'), keys: [2, 3] },
  ]
  const setKeys: (keyof typeof settings)[] = ['inventory', 'notify', 'tax', 'guest']

  /* BÚSQUEDA GLOBAL */
  const gq = (gQuery || '').toLowerCase().trim()
  const globalOpen = gq.length > 0
  const globalGroups: { label: string; items: { icon: ReactNode; title: string; sub: string; onClick: () => void }[] }[] = []
  if (globalOpen) {
    const prodHits = products.filter((p) => p.name.toLowerCase().includes(gq) || (p.sku || '').toLowerCase().includes(gq)).slice(0, 4).map((p) => ({ icon: ic('tag', 15), title: tn(p.name), sub: p.sku + ' · ' + fmt(p.price), onClick: () => { setGQuery(''); openEdit(p) } }))
    const ordHits = oAll.filter((o) => o.id.toLowerCase().includes(gq) || o.name.toLowerCase().includes(gq)).slice(0, 4).map((o) => ({ icon: ic('bag', 15), title: o.id + ' · ' + o.name, sub: tn(o.items), onClick: () => { setGQuery(''); setNavState('Pedidos'); openOrderDetail(o) } }))
    const cliHits = cAll.filter((c) => c.name.toLowerCase().includes(gq) || c.email.toLowerCase().includes(gq)).slice(0, 4).map((c) => ({ icon: ic('users', 15), title: c.name, sub: c.email, onClick: () => { setGQuery(''); setNavState('Clientes'); setCQuery(c.name); setPgClients(1) } }))
    if (prodHits.length) globalGroups.push({ label: tr.groupProducts, items: prodHits })
    if (ordHits.length) globalGroups.push({ label: tr.groupOrders, items: ordHits })
    if (cliHits.length) globalGroups.push({ label: tr.groupClients, items: cliHits })
  }
  const globalEmpty = globalOpen && globalGroups.length === 0

  /* CABECERA EDITORIAL */
  const titles: Record<string, string> = { Inicio: '', Pedidos: tr.crumbs.pedidos, Productos: tr.crumbs.productos, Form: tn(formTitle), Inventario: tr.crumbs.inventario, Clientes: tr.crumbs.clientes, Pagos: tr.crumbs.pagos, Descuentos: tr.crumbs.descuentos, Caja: tr.crumbs.caja, Ajustes: tr.crumbs.ajustes }
  const subs: Record<string, string> = {
    Inicio: `${tr.perfPre} · ${rangeLabel}.`,
    Pedidos: T(`${oFiltered.length} ${oFiltered.length === 1 ? 'pedido' : 'pedidos'} · ${unfulfilled} sin cumplir`, `${oFiltered.length} ${oFiltered.length === 1 ? 'order' : 'orders'} · ${unfulfilled} unfulfilled`),
    Productos: T(`${filtered.length} piezas en el catálogo`, `${filtered.length} pieces in the catalogue`),
    Form: (d.status === 'Activo' ? '● ' : '○ ') + (tr.st[d.status || 'Borrador'] ?? d.status ?? ''),
    Inventario: T(`${totalUnits} unidades · ${lowStockN} con stock bajo`, `${totalUnits} units · ${lowStockN} low on stock`),
    Clientes: T(`${cFiltered.length} con compras recientes`, `${cFiltered.length} with recent orders`),
    Pagos: T('Libro mayor del día: cada línea suma al saldo corrido.', 'The day’s ledger: every line adds to the running balance.'),
    Descuentos: T(`${coupons.length} cupones`, `${coupons.length} coupons`),
    Caja: T('Cuenta el efectivo y cuadra el turno.', 'Count the cash and balance the shift.'),
    Ajustes: tr.storeControls,
  }
  const DEPTS = es ? ['Abrigos', 'Calzado', 'Camisería', 'Sastrería', 'Punto', 'Accesorios'] : ['Coats', 'Footwear', 'Shirting', 'Tailoring', 'Knitwear', 'Accessories']
  const bgUrl = VD_READY.fondo ? VD.fondo : VD.fondoProvisional

  const Search = ({ value, onChange, ph, cls = '' }: { value: string; onChange: (v: string) => void; ph: string; cls?: string }) => (
    <div className={`vd-search ${cls}`}>{ic('search', 16)}<input className="vd-in" type="search" value={value} onChange={(e) => onChange(e.target.value)} placeholder={ph} aria-label={ph} /></div>
  )

  return (
    <div ref={rootRef} data-theme={theme} className={`vd-root dg-t-vesper-dash${enter ? ' lv-on' : ''}`} style={{ ['--vd-img' as string]: `url(${bgUrl})`, ['--vd-img-m' as string]: `url(${VD_READY.fondo ? VD.fondoM : bgUrl})` }}>
            <div className={`vd-bg${VD_READY.fondo ? ' is-ready' : ''}`} aria-hidden />
      <div className="vd-wrap">
        {/* ============ CABECERA: marca, búsqueda, acciones y pestañas ============ */}
        <header className="vd-top dg">
          <div className="vd-top-r">
            <div className="vd-brand"><b>VESPER</b><span>ADMIN</span></div>
            <div className="vd-search">
              {ic('search', 16)}
              <input className="vd-in" type="search" value={gQuery} onChange={(e) => setGQuery(e.target.value)} placeholder={tr.searchPh} aria-label={tr.searchPh} />
              {globalOpen && (
                <div className="vd-sres dg">
                  {globalGroups.map((g, gi) => (
                    <div key={gi}>
                      <h4>{g.label}</h4>
                      {g.items.map((r, ri) => <button type="button" key={ri} onClick={r.onClick}><span className="vd-mut">{r.icon}</span><span><b>{r.title}</b><small>{r.sub}</small></span></button>)}
                    </div>
                  ))}
                  {globalEmpty && <div className="vd-empty">{tr.noResults}</div>}
                </div>
              )}
            </div>
            <div className="vd-acts">
              <Link href="/demos/vesper-store" className="vd-btn" aria-label={tr.viewStore}>{ic('store', 16)}<span className="vd-hide-s">{tr.viewStore}</span></Link>
              <div className="vd-theme" role="group" aria-label={T('Tema', 'Theme')}>
                <button type="button" onClick={() => setTheme('light')} aria-pressed={theme === 'light'} aria-label={tr.themeLight}>{ic('sun', 16)}</button>
                <button type="button" onClick={() => setTheme('dark')} aria-pressed={theme === 'dark'} aria-label={tr.themeDark}>{ic('moon', 16)}</button>
              </div>
              <div style={{ position: 'relative' }}>
                <button type="button" className="vd-btn vd-sq vd-bell" onClick={toggleNotif} aria-label={tr.notifTitle} aria-expanded={notifOpen}>{ic('bell', 17)}{!!unreadN && <b>{unreadN}</b>}</button>
                {notifOpen && (
                  <>
                    <div onClick={closeNotif} style={{ position: 'fixed', inset: 0, zIndex: 40 }} aria-hidden />
                    <div className="vd-pop dg" role="dialog" aria-label={tr.notifTitle}>
                      <div className="vd-pop-h"><b>{tr.notifTitle}</b><button type="button" className="vd-link" onClick={markAllRead}>{tr.markAllRead}</button></div>
                      <div className="vd-pop-l">
                        {notifs.map((nt, i) => (
                          <button type="button" key={i} className="vd-nt" onClick={nt.onClick}>
                            <i style={{ color: `var(--vd-${nt.tone})`, background: `color-mix(in srgb, var(--vd-${nt.tone}) 14%, transparent)` }}>{nt.icon}</i>
                            <div><b style={{ fontWeight: 600 }}>{nt.title}</b> · {nt.text}<small>{nt.time}</small></div>
                            {nt.unread && <u aria-label={T('Sin leer', 'Unread')} />}
                          </button>
                        ))}
                      </div>
                      <button type="button" className="vd-link" style={{ width: '100%', justifyContent: 'center', borderTop: '1px solid var(--vd-line2)' }} onClick={() => setNav('Pedidos')}>{tr.viewAllActivity}</button>
                    </div>
                  </>
                )}
              </div>
              <Mono text="AV" size={44} />
            </div>
          </div>
          <nav className="vd-tabs" aria-label={T('Secciones del panel', 'Dashboard sections')}>
            {navItems.map((n) => (
              <button type="button" key={n.id} className={`vd-tab${activeKey === n.id ? ' is-on' : ''}`} aria-current={activeKey === n.id ? 'page' : undefined} onClick={() => setNav(n.id)}>
                {n.label}{n.badge && <em className={n.warn ? 'is-warn' : ''}>{n.badge}</em>}
              </button>
            ))}
          </nav>
        </header>

        <main key={nav} className="vd-view">
          {/* ============ CABECERA EDITORIAL ============ */}
          <div className="vd-hd">
            <div style={{ display: 'flex', alignItems: 'center', gap: 14, minWidth: 0 }}>
              {nav === 'Form' && <button type="button" className="vd-btn vd-sq vd-back" onClick={backToProducts} aria-label={tr.crumbs.productos}>←</button>}
              <div style={{ minWidth: 0 }}>
                {nav === 'Inicio'
                  ? <h1 className="lv-in">{GREET[lang][dayPart]}, <em className="vd-it">Alejandro</em>.</h1>
                  : <h1>{titles[nav] ?? ''}</h1>}
                <p>{subs[nav]}</p>
              </div>
            </div>
            {nav === 'Inicio' && phase === 'ready' && rangeEl}
          </div>

          {!online && <div className="vd-off" role="status"><i aria-hidden />{T(`Sin conexión: mostrando los datos de las ${syncAt || '--:--'}. Los cambios se guardarán al volver.`, `Offline: showing the data from ${syncAt || '--:--'}. Changes will save when you reconnect.`)}</div>}
          {phase === 'loading' && (
            <div role="status" aria-busy="true" aria-label={T('Cargando el panel', 'Loading the dashboard')}>
              <div className="vd-sk vd-slab" style={{ height: 150 }} />
              <div className="vd-sk-g"><div className="vd-sk" style={{ height: 360 }} /><div className="vd-sk" style={{ height: 360 }} /></div>
            </div>
          )}
          {phase === 'error' && (
            <section className="vd-lite dg-lite vd-state" role="alert">
              <b>{T('No pudimos cargar el panel', 'We couldn’t load the dashboard')}</b>
              <p>{T('Tus datos están a salvo. Revisa la conexión e inténtalo de nuevo.', 'Your data is safe. Check your connection and try again.')}</p>
              <button type="button" className="vd-btn is-solid" onClick={retryLoad}>{T('Reintentar', 'Retry')}</button>
            </section>
          )}
          {phase === 'ready' && (<>

          {/* ==================== INICIO ==================== */}
          {nav === 'Inicio' && (
            <>
              <section className="vd-slab dg lv-in vd-mb" style={stag(1, 90)} aria-label={T('Indicadores', 'Key figures')}>
                <div className="vd-figs">
                  {kpis.map((k, i) => (
                    <div className="vd-fig" key={i}>
                      <div className="vd-fig-k">{k.label}</div>
                      <span className="vd-fig-v"><CountText text={k.v} play={enter} delay={i * 90 + 250} /></span>
                      <span className={`vd-fig-d${k.up ? '' : ' is-down'}`}><span aria-hidden>{k.up ? '▲' : '▼'}</span> {k.delta}</span>
                      <span className="vd-fig-n">{T('vs periodo anterior', 'vs previous period')}</span>
                    </div>
                  ))}
                </div>
              </section>

              <Sculpture es={es} months={lastMonths(tr.months)} depts={DEPTS} data={SCULPT} play={enter} fmt={fmt}
                title={T('Escultura de ventas', 'Sales sculpture')} sub={T('12 meses por 6 departamentos. La altura de cada barra es la venta.', '12 months by 6 departments. Each bar’s height is its sales.')}
                rangeLabel={T('Total de todos los departamentos', 'All departments combined')} allLabel={T('Todos los departamentos', 'All departments')} totalLabel={T('Total del mes', 'Month total')} />

              <div className="vd-g vd-g-3 vd-mb">
                <section className="vd-lite dg-lite vd-chartcard lv-in" style={stag(3, 90)} aria-label={tr.salesTotal}>
                  <div className="vd-card-t"><h3>{tr.salesTotal}</h3><div className="vd-lg"><span><i />{tr.thisPeriod}</span><span><i className="is-prev" />{tr.prev}</span></div></div>
                  <div className="vd-num" style={{ fontSize: 40, lineHeight: 1 }}><CountText text={fmt(salesNow)} play={enter} dur={1100} delay={300} /></div>
                  <div className="vd-line-wrap" onPointerLeave={() => setHoverIdx(-1)} role="img" aria-label={`${tr.salesTotal}: ${fmt(salesNow)}, ${rangeLabel}`}>
                    <div style={{ position: 'absolute', left: 0, right: 0, top: 6, bottom: 24 }}>{yLabels.map((y, i) => <div key={i} className="vd-yl" style={{ top: y.top }}><span>{y.label}</span></div>)}</div>
                    <div className="vd-plot">
                      <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="lv-clip" style={stag(4, 80)} aria-hidden>
                        <defs><linearGradient id="vdArea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#b08a45" stopOpacity="0.35" /><stop offset="1" stopColor="#b08a45" stopOpacity="0" /></linearGradient></defs>
                        <path d={prevPath} fill="none" stroke="var(--vd-line2)" strokeWidth={1.4} strokeDasharray="3 3" vectorEffect="non-scaling-stroke" />
                        <path d={areaPath} fill="url(#vdArea)" />
                        <path d={linePath} fill="none" stroke="var(--vd-ink)" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
                        {hOn && <line x1={hpt.x} y1={0} x2={hpt.x} y2={100} stroke="var(--vd-mut)" strokeWidth={1} strokeDasharray="3 3" vectorEffect="non-scaling-stroke" />}
                      </svg>
                      <div className="vd-plot-h">{CUR.map((_, i) => <div key={i} onPointerEnter={() => setHoverIdx(i)} />)}</div>
                      {hOn && <span className="vd-hp" style={{ left: hpt.x + '%', top: hpt.y + '%' }} aria-hidden />}
                      {hOn && <div className={`vd-tip dg${hpt.x > 72 ? ' is-r' : hpt.x < 28 ? ' is-l' : ''}`} style={{ left: hpt.x + '%', top: hpt.y + '%' }}><span>{ptLabel(hoverIdx)}</span><b className="vd-num">{fmt(CUR[hoverIdx])}</b></div>}
                    </div>
                    <div className="vd-xl" aria-hidden>{xLabels.map((x) => <span key={x.i} style={{ left: x.left + '%', transform: `translateX(${x.left === 0 ? '0' : x.left === 100 ? '-100%' : '-50%'})` }}>{x.text}</span>)}</div>
                  </div>
                </section>

                <section className="vd-lite dg-lite lv-in" style={stag(4, 90)} aria-label={tr.funnelTitle}>
                  <div className="vd-card-t"><h3>{tr.funnelTitle}</h3></div>
                  <div className="vd-fun">
                    {funnel.map((f, i) => (
                      <div className="vd-fun-r" key={i}>
                        <div className="vd-fun-h"><span>{f.label}</span><b><CountText text={f.value} play={enter} delay={i * 120 + 500} /></b></div>
                        <div className="vd-fun-b lv-w" style={{ ...stag(i + 5, 110), width: f.w + '%', ['--c1' as string]: f.c[0], ['--c2' as string]: f.c[1] }} />
                        <div className="vd-fun-n">{f.rate}</div>
                      </div>
                    ))}
                  </div>
                </section>

                <section className="vd-lite dg-lite lv-in" style={stag(5, 90)} aria-label={tr.channelTitle}>
                  <div className="vd-card-t"><h3>{tr.channelTitle}</h3></div>
                  <div className="vd-sw" aria-hidden>{channels.map((c, i) => <i key={i} style={{ flex: c.v, background: c.bg }} />)}</div>
                  <div className="vd-sw-l">
                    {channels.map((c, i) => <div key={i}><i style={{ background: c.bg }} aria-hidden /><span>{c.label}</span><b>{c.v}%</b></div>)}
                  </div>
                  <p className="vd-fig-n" style={{ marginTop: 14 }}>{num(ordNow)} {tr.donutLabel.toLowerCase()}</p>
                </section>
              </div>

              <div className="vd-g vd-g-2">
                <section className="vd-lite dg-lite lv-in" style={stag(6, 90)} aria-label={tr.bestSellers}>
                  <div className="vd-card-t"><h3>{tr.bestSellers}</h3><button type="button" className="vd-link" onClick={() => setNav('Productos')}>{tr.viewAll}</button></div>
                  <div className="vd-rank">
                    {tp.map((p, i) => (
                      <div className="vd-rank-r" key={i}>
                        <span className="vd-rank-n" aria-hidden>{String(i + 1).padStart(2, '0')}</span>
                        <img className="vd-thumb" src={img(p.img)} alt="" width={44} height={52} loading="lazy" />
                        <div className="vd-rank-t"><span>{tn(p.name)}</span><i><b className="lv-w" style={{ ...stag(i + 7, 90), width: ((p.rev / maxRev) * 100).toFixed(0) + '%' }} /></i></div>
                        <span className="vd-rank-v">{fmt(p.rev)}</span>
                      </div>
                    ))}
                  </div>
                </section>
                <section className="vd-lite dg-lite lv-in" style={stag(7, 90)} aria-label={tr.recentOrdersTitle}>
                  <div className="vd-card-t"><h3>{tr.recentOrdersTitle}</h3><button type="button" className="vd-link" onClick={() => setNav('Pedidos')}>{tr.viewAll}</button></div>
                  <div>
                    {ro.map((o, i) => (
                      <div className="vd-ord" key={i}>
                        <Mono text={initialsOf(o.name)} size={44} />
                        <div className="vd-ord-n"><span>{o.name}</span><small>{o.id}</small></div>
                        <div className="vd-ord-v">{fmt(o.total)}<Track step={SHIP_STEP[o.ship]} bad={o.ship === 'Devuelto'} label={`${tr.st[o.ship] ?? o.ship}`} /></div>
                      </div>
                    ))}
                  </div>
                </section>
              </div>
            </>
          )}

          {/* ==================== PEDIDOS ==================== */}
          {nav === 'Pedidos' && (
            <>
              <div className="vd-bar-f"><div className="vd-seg is-chips" role="group" aria-label={T('Filtrar pedidos', 'Filter orders')}>{ofDefs.map((f) => <button type="button" key={f.v} aria-pressed={orderFilter === f.v} onClick={() => { setOrderFilter(f.v); setPgOrders(1) }}>{f.label}</button>)}</div></div>
              <section className="vd-lite dg-lite" style={{ padding: '22px 0 20px' }}>
                <div className="vd-rh vd-o-grid"><span>{tr.thPedido}</span><span>{tr.thCliente}</span><span>{tr.thArticulos}</span><span>{tr.thTotal}</span><span>{tr.thPago}</span><span>{tr.thEnvio}</span><span>{tr.thHora}</span></div>
                <div className="vd-rows">
                  {sliceList(oFiltered, pgOrders).map((o, i) => (
                    <div key={o.id} className="vd-r is-btn in-row vd-o-grid" style={{ ['--d' as string]: i * 30 + 'ms' }} role="button" tabIndex={0} aria-label={`${tr.orderWord} ${o.id}`} onClick={() => openOrderDetail(o)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openOrderDetail(o) } }}>
                      <span className="a-id vd-cell-id">{o.id}</span>
                      <span className="a-who vd-who"><Mono text={initialsOf(o.name)} size={36} /><span className="vd-ell">{o.name}</span></span>
                      <span className="a-items vd-ell vd-mut">{tn(o.items)}</span>
                      <span className="a-total vd-total">{fmt(o.total)}</span>
                      <span className="a-pay"><Chip kind={KIND[o.pay] ?? 'mute'}>{tr.st[o.pay] ?? o.pay}</Chip></span>
                      <span className="a-track"><Track step={SHIP_STEP[o.ship]} bad={o.ship === 'Devuelto'} label={`${tr.st[o.ship] ?? o.ship}`} /><small className="vd-mut" style={{ display: 'block', marginTop: 5, fontSize: 12 }}>{tr.st[o.ship] ?? o.ship}</small></span>
                      <span className="a-time vd-mut">{o.time}</span>
                    </div>
                  ))}
                  {oFiltered.length === 0 && (
                    <div className="vd-empty">
                      <b>{T('Nada por aquí', 'Nothing here')}</b>
                      {T(`Ningún pedido ${(ofDefs.find((f) => f.v === orderFilter)?.label ?? '').toLowerCase()} en ${(rangeDefs.find((r) => r.v === range)?.label ?? '')}. Prueba con otro filtro.`, `No ${(ofDefs.find((f) => f.v === orderFilter)?.label ?? '').toLowerCase()} orders in ${(rangeDefs.find((r) => r.v === range)?.label ?? '')}. Try another filter.`)}
                      <div><button type="button" className="vd-btn" style={{ marginTop: 14 }} onClick={() => { setOrderFilter('all'); setPgOrders(1) }}>{T('Quitar filtro', 'Clear filter')}</button></div>
                    </div>
                  )}
                </div>
                <Pager p={ordersPager} es={es} />
              </section>
            </>
          )}

          {/* ==================== PRODUCTOS ==================== */}
          {nav === 'Productos' && (
            <>
              <div className="vd-bar-f">
                <Search value={pQuery} onChange={(v) => { setPQuery(v); setPgProducts(1) }} ph={tr.searchByTitle} />
                <div className="vd-seg is-chips" role="group" aria-label={T('Categoría', 'Category')}>{catFilters.map((c, i) => <button type="button" key={i} aria-pressed={c.on} onClick={c.onClick}>{c.label}</button>)}</div>
                <button type="button" className="vd-btn is-solid" onClick={openNew}>{ic('plus', 15)}{tr.addProduct}</button>
              </div>
              <div className="vd-pgrid">
                {sliceList(filtered, pgProducts).map((x) => {
                  const st = x.stock === 0 ? 'bad' : x.stock <= 5 ? 'warn' : 'mut'
                  return (
                    <article key={x.id} className="vd-tile dg-lite" data-dg-live>
                      <div className="vd-tile-i"><img src={img(x.img)} alt="" width={420} height={420} loading="lazy" /><Chip kind={KIND[x.status] ?? 'mute'}>{tr.st[x.status] ?? x.status}</Chip></div>
                      <div className="vd-tile-n">{tn(x.name)}</div>
                      <div className="vd-tile-s">{x.sku} · {tr.cat[x.cat] ?? x.cat}</div>
                      <div className="vd-stk" style={{ color: `var(--vd-${st})` }}>{x.stock === 0 ? tr.outOfStock : x.stock + ' ' + tr.inStock}</div>
                      <div className="vd-tile-f"><span className="vd-total">{fmt(x.price)}</span><button type="button" className="vd-btn" onClick={() => openEdit(x)}>{tr.edit}</button></div>
                    </article>
                  )
                })}
              </div>
              {filtered.length === 0 && <div className="vd-lite dg-lite vd-empty"><b>{tr.noResultsDot}</b><button type="button" className="vd-btn" style={{ marginTop: 14 }} onClick={() => { setPQuery(''); setPCat('all'); setPgProducts(1) }}>{T('Ver todos los productos', 'Show all products')}</button></div>}
              <div className="vd-lite dg-lite" style={{ marginTop: 22, padding: '8px 0 20px' }}><Pager p={prodPager} es={es} /></div>
            </>
          )}

          {/* ==================== FORMULARIO DE PRODUCTO ==================== */}
          {nav === 'Form' && (
            <div className="vd-g vd-g-form">
              <div className="vd-form">
                <section className="vd-lite dg-lite">
                  <h3 className="vd-sect">{tr.typeOfProduct}</h3><p className="vd-hint">{tr.typeHint}</p>
                  <div className="vd-tcards">{typeCards.map((t, i) => <button type="button" key={i} className="vd-tcard" aria-pressed={t.on} onClick={t.onClick}>{t.iconEl}<span>{t.label}</span></button>)}</div>
                </section>
                <section className="vd-lite dg-lite" style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
                  <label className="vd-fl"><span>{tr.fTitle}</span><input id="vd-title" className="vd-in" value={d.name || ''} onChange={(e) => { patchDraft('name', e.target.value); setTitleErr(false) }} placeholder={tr.fTitlePh} aria-invalid={titleErr} aria-describedby={titleErr ? 'vd-title-e' : undefined} />{titleErr && <small id="vd-title-e" className="vd-err" role="alert">{tr.toastTitle}</small>}</label>
                  <label className="vd-fl"><span>{tr.fDesc}</span><textarea className="vd-in" value={d.desc || ''} onChange={(e) => patchDraft('desc', e.target.value)} rows={4} placeholder={tr.fDescPh} /></label>
                </section>
                <section className="vd-lite dg-lite">
                  <h3 className="vd-sect">{tr.media}</h3><p className="vd-hint">{tr.mediaHint}</p>
                  <div className="vd-f3">
                    <div className="vd-tile-i" style={{ margin: 0 }}>{d.img ? <img src={d.img} alt="" width={300} height={300} /> : <span className="vd-empty" style={{ display: 'block', padding: '40% 8px' }}>{ic('image', 18)}<br />{tr.mainPhoto}</span>}</div>
                    <div className="vd-tile-i vd-empty" style={{ margin: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px dashed var(--vd-line2)', padding: 8, gap: 8 }}>{ic('upload', 16)}{tr.addSlot}</div>
                    <div className="vd-tile-i vd-empty" style={{ margin: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px dashed var(--vd-line2)', padding: 8, gap: 8 }}>{ic('upload', 16)}{tr.addSlot}</div>
                  </div>
                </section>
                <section className="vd-lite dg-lite">
                  <h3 className="vd-sect" style={{ marginBottom: 16 }}>{tr.pricing}</h3>
                  <div className="vd-f3">
                    {([['price', tr.fPrice], ['compare', tr.comparePrice], ['cost', tr.costPerItem]] as [keyof Draft, string][]).map(([k, lb]) => (
                      <label className="vd-fl" key={k}><span style={{ fontWeight: 400, color: 'var(--vd-mut)' }}>{lb}</span><div className="vd-pill-in"><span>$</span><input value={(d[k] as string) || ''} onChange={numInput(k)} inputMode="numeric" placeholder="0.00" /></div></label>
                    ))}
                  </div>
                  <div style={{ display: 'flex', gap: 28, marginTop: 16, paddingTop: 14, borderTop: '1px solid var(--vd-line)', flexWrap: 'wrap' }}>
                    <span><span className="vd-mut">{tr.marginLbl}</span> <b>{marginPct}</b></span><span><span className="vd-mut">{tr.profitLbl}</span> <b>{profitFmt}</b></span>
                  </div>
                </section>
                <section className="vd-lite dg-lite">
                  <h3 className="vd-sect" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>{tr.specs}<Chip kind="info">{typeLabel}</Chip></h3><p className="vd-hint">{tr.specsHint}</p>
                  <div className="vd-f2">
                    {typeAttrs.map((f, i) => (
                      <label className="vd-fl" key={i}><span style={{ fontWeight: 400, color: 'var(--vd-mut)' }}>{f.label}</span>
                        {f.isSelect && <select className="vd-in" value={f.value} onChange={f.onChange}><option value="">{tr.selectPh}</option>{f.options.map((o, oi) => <option key={oi} value={o.value}>{o.label}</option>)}</select>}
                        {f.isNum && <div className="vd-pill-in"><input value={f.value} onChange={f.onChange} inputMode="numeric" placeholder="0" /><span>{f.unit}</span></div>}
                      </label>
                    ))}
                  </div>
                </section>
                <section className="vd-lite dg-lite">
                  <h3 className="vd-sect" style={{ marginBottom: 16 }}>{tr.invWord}</h3>
                  <div className="vd-f2">
                    <label className="vd-fl"><span style={{ fontWeight: 400, color: 'var(--vd-mut)' }}>{tr.skuCode}</span><input className="vd-in" value={d.sku || ''} onChange={(e) => patchDraft('sku', e.target.value)} placeholder="VS-000" /></label>
                    <label className="vd-fl"><span style={{ fontWeight: 400, color: 'var(--vd-mut)' }}>{tr.qtyAvailable}</span><input className="vd-in" value={d.stock || ''} onChange={numInput('stock')} inputMode="numeric" placeholder="0" /></label>
                  </div>
                </section>
                <section className="vd-lite dg-lite">
                  <h3 className="vd-sect">{variantAxisLabel}</h3><p className="vd-hint">{tr.variantHint}</p>
                  <div className="vd-seg is-chips" role="group" aria-label={variantAxisLabel}>{draftSizes.map((s, i) => <button type="button" key={i} aria-pressed={s.on} onClick={s.onClick} style={{ minWidth: 48 }}>{s.label}</button>)}</div>
                  {variantRows.length > 0 && (
                    <div style={{ marginTop: 18 }}>
                      <div className="vd-vt vd-kick" style={{ paddingTop: 0 }}><span>{tr.thVariante}</span><span>{tr.fPrice}</span><span>{tr.thStock}</span></div>
                      {variantRows.map((v, i) => (
                        <div className="vd-vt" key={i}><b>{v.size}</b><span className="vd-mut">{v.price}</span><input className="vd-in" aria-label={`${tr.thStock} ${v.size}`} value={v.stock} onChange={v.onInput} inputMode="numeric" /></div>
                      ))}
                    </div>
                  )}
                </section>
              </div>

              <aside className="vd-pre">
                <div className="vd-prev dg dg-r-slab is-on" aria-label={T('Vista previa en la tienda', 'Store preview')}>
                  <div className="vd-kick" style={{ padding: '0 4px 12px' }}>{ic('eye', 14)} {T('Vista previa en la tienda', 'Store preview')}</div>
                  <div className="vd-prev-i"><img src={previewImg} alt="" width={300} height={375} /></div>
                  <div className="vd-prev-b">
                    <span className="vd-kick">{draftCatLabel}</span>
                    <strong>{d.name ? tn(d.name) : <span className="vd-mut">{tr.fTitlePh}</span>}</strong>
                    <div><span className="vd-total">{priceN > 0 ? fmt(priceN) : '—'}</span>{compareN > priceN && <s>{fmt(compareN)}</s>}</div>
                  </div>
                </div>
                <section className="vd-lite dg-lite">
                  <h3 className="vd-sect" style={{ marginBottom: 12 }}>{tr.statusWord}</h3>
                  <div className="vd-seg" style={{ display: 'grid', width: '100%' }} role="group" aria-label={tr.statusWord}>{draftStatuses.map((st, i) => <button type="button" key={i} aria-pressed={st.on} onClick={st.onClick} style={st.on ? { background: 'var(--vd-on)', color: 'var(--vd-onink)' } : undefined}>{st.label}</button>)}</div>
                  <div style={{ marginTop: 18 }} className="vd-kick">{tr.storeCategory}</div>
                  <div className="vd-pill-in" style={{ margin: '8px 0 16px' }}><span style={{ color: 'var(--vd-brass)' }}>●</span><b style={{ fontWeight: 500 }}>{draftCatLabel}</b><span style={{ marginLeft: 'auto', fontSize: 12 }}>{tr.autoByType}</span></div>
                  <label className="vd-fl"><span style={{ fontWeight: 400, color: 'var(--vd-mut)' }}>{tr.vendorWord}</span><input className="vd-in" value={d.vendor || ''} onChange={(e) => patchDraft('vendor', e.target.value)} placeholder={tr.vendorPh} /></label>
                </section>
                <button type="button" className="vd-btn is-solid" onClick={onSave} aria-live="polite">{saved ? <span className="vd-ok-tick">✓ {T('Guardado', 'Saved')}</span> : (d.id ? tr.saveEdit : tr.saveNew)}</button>
                <button type="button" className="vd-btn" onClick={backToProducts}>{tr.discard}</button>
              </aside>
            </div>
          )}

          {/* ==================== INVENTARIO · ESTANTES ==================== */}
          {nav === 'Inventario' && (
            <>
              <section className="vd-slab dg vd-mb" aria-label={T('Resumen del inventario', 'Inventory summary')}>
                <div className="vd-figs">{invStats.map((s, i) => <div className="vd-fig" key={i}><div className="vd-fig-k">{s.label}</div><span className="vd-fig-v is-s">{s.value}</span></div>)}</div>
              </section>
              <div className="vd-shelf">
                {sliceList(products, pgInventory).map((x) => {
                  const low = x.stock > 0 && x.stock <= 5, out = x.stock === 0
                  return (
                    <article className="vd-sh dg-lite" key={x.id} data-dg-live>
                      <div className="vd-sh-t">
                        <img className="vd-thumb" src={img(x.img)} alt="" width={44} height={52} loading="lazy" />
                        <div><strong className="vd-ell">{tn(x.name)}</strong><small>{x.sku}</small></div>
                      </div>
                      <div className="vd-sh-l">
                        <div className={`vd-sh-bar${low ? ' is-low' : ''}${out ? ' is-out' : ''}`} role="img" aria-label={`${x.stock} / ${SHELF_MAX}`}><b style={{ ['--w' as string]: Math.min(100, (x.stock / SHELF_MAX) * 100) + '%' }} /></div>
                        <div className="vd-sh-q">{x.stock}<small> {T('uds', 'u')}</small></div>
                      </div>
                      <div className="vd-sh-a">
                        <span>{(low || out) && <i className={`vd-dot${out ? ' is-out' : ''}`} aria-hidden />}{out ? tr.outOfStock : low ? tr.lowStock : tr.available} · {tr.thCommitted.toLowerCase()} {x.committed}</span>
                        <span className="vd-step"><button type="button" onClick={() => adjustStock(x.id, -1)} aria-label={`${tr.thAdjust} −1 ${tn(x.name)}`}>−</button><button type="button" onClick={() => adjustStock(x.id, 1)} aria-label={`${tr.thAdjust} +1 ${tn(x.name)}`}>＋</button></span>
                      </div>
                    </article>
                  )
                })}
              </div>
              <div className="vd-lite dg-lite" style={{ marginTop: 22, padding: '8px 0 20px' }}><Pager p={invPager} es={es} /></div>
            </>
          )}

          {/* ==================== CLIENTES ==================== */}
          {nav === 'Clientes' && (
            <>
              <section className="vd-slab dg vd-mb" aria-label={T('Resumen de clientes', 'Customer summary')}>
                <div className="vd-figs is-4">{clientStats.map((s, i) => <div className="vd-fig" key={i}><div className="vd-fig-k">{s.label}</div><span className="vd-fig-v is-s">{s.value}</span></div>)}</div>
              </section>
              <div className="vd-bar-f"><Search value={cQuery} onChange={(v) => { setCQuery(v); setPgClients(1) }} ph={tr.searchClient} /></div>
              <section className="vd-lite dg-lite" style={{ padding: '22px 0 20px' }}>
                <div className="vd-rh vd-c-grid"><span>{tr.thCliente}</span><span>{tr.thCorreo}</span><span>{tr.thSegmento}</span><span>{tr.navLabels.pedidos}</span><span>{tr.thGastado}</span><span>{tr.thUltCompra}</span></div>
                <div className="vd-rows">
                  {sliceList(cFiltered, pgClients).map((c, i) => (
                    <div key={c.email} className="vd-r is-btn in-row vd-c-grid" style={{ ['--d' as string]: i * 30 + 'ms' }} role="button" tabIndex={0} aria-label={`${T('Ficha de', 'Profile of')} ${c.name}`} onClick={() => setOpenClient(c)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setOpenClient(c) } }}>
                      <span className="a-who vd-who"><Mono text={initialsOf(c.name)} size={40} /><span className="vd-ell">{c.name}</span></span>
                      <span className="a-mail vd-ell vd-mut">{c.email}</span>
                      <span className="a-seg"><Chip kind={SEGK[c.seg] ?? 'mute'}>{tr.seg[c.seg] ?? c.seg}</Chip></span>
                      <span className="a-ord">{c.orders} <span className="vd-mut">{(c.orders === 1 ? tr.navLabels.pedidos.slice(0, -1) : tr.navLabels.pedidos).toLowerCase()}</span></span>
                      <span className="a-spent vd-total">{fmt(c.spent)}</span>
                      <span className="a-last vd-mut">{tr.rel[c.last] ?? c.last}</span>
                    </div>
                  ))}
                  {cFiltered.length === 0 && <div className="vd-empty"><b>{T('Sin coincidencias', 'No matches')}</b>{tr.noResults}</div>}
                </div>
                <Pager p={clientsPager} es={es} />
              </section>
            </>
          )}

          {/* ==================== PAGOS · LIBRO MAYOR ==================== */}
          {nav === 'Pagos' && (
            <>
              <section className="vd-slab dg vd-mb" aria-label={T('Resumen de pagos', 'Payments summary')}>
                <div className="vd-figs is-4">{payStats.map((s, i) => <div className="vd-fig" key={i}><div className="vd-fig-k">{s.label}</div><span className="vd-fig-v is-s">{s.value}</span><span className="vd-fig-n">{s.note}</span></div>)}</div>
              </section>
              <section className="vd-lite dg-lite" style={{ padding: '22px 0 20px' }}>
                <div className="vd-rh vd-l-grid"><span>{tr.thTransaccion}</span><span>{tr.thCliente}</span><span>{tr.thMonto}</span><span>{tr.thEstado}</span><span>{tr.thFecha}</span><span style={{ textAlign: 'right' }}>{T('Suma corrida', 'Running total')}</span></div>
                <div className="vd-rows">
                  {sliceList(pAll, pgPayments).map((p, i) => {
                    const s = signed(p), run = runTotals[payOffset + i]
                    return (
                      <div key={p.tx} className="vd-r in-row vd-l-grid" style={{ ['--d' as string]: i * 30 + 'ms' }}>
                        <span className="a-tx vd-mut">{p.tx}</span>
                        <span className="a-who vd-ell">{tn(p.name)}</span>
                        <span className="a-amt vd-total" style={{ color: s < 0 ? 'var(--vd-bad)' : s === 0 ? 'var(--vd-mut)' : undefined }}>{s < 0 ? '−' : ''}{fmt(p.amt)}</span>
                        <span className="a-st"><Chip kind={KIND[p.st] ?? 'mute'}>{tr.st[p.st] ?? p.st}</Chip></span>
                        <span className="a-time vd-mut">{p.date}</span>
                        <span className="a-run vd-run">{fmt(run)}{s === 0 && <small>{T('aún no cuenta', 'not counted yet')}</small>}</span>
                      </div>
                    )
                  })}
                </div>
                <Pager p={paymentsPager} es={es} />
              </section>
            </>
          )}

          {/* ==================== DESCUENTOS · CUPONES PERFORADOS ==================== */}
          {nav === 'Descuentos' && (
            <>
              <section className="vd-lite dg-lite vd-mb" aria-label={T('Nuevo cupón', 'New coupon')}>
                <h3 className="vd-sect" style={{ marginBottom: 14 }}>{ic('gift', 16)} {T('Nuevo cupón', 'New coupon')}</h3>
                <form className="vd-newc" onSubmit={(e) => { e.preventDefault(); addCoupon() }} noValidate>
                  <label className="vd-fl"><span>{T('Código', 'Code')}</span><input className="vd-in" value={cupForm.code} onChange={(e) => { setCupForm((f) => ({ ...f, code: e.target.value.toUpperCase() })); setCupErr('') }} placeholder="ATELIER20" maxLength={16} aria-invalid={!!cupErr} /></label>
                  <label className="vd-fl"><span>{T('Descuento (%)', 'Discount (%)')}</span><input className="vd-in" value={cupForm.pct} onChange={(e) => { setCupForm((f) => ({ ...f, pct: e.target.value.replace(/[^0-9]/g, '').slice(0, 2) })); setCupErr('') }} inputMode="numeric" /></label>
                  <button type="submit" className="vd-btn is-solid">{T('Crear cupón', 'Create coupon')}</button>
                </form>
                {cupErr && <p className="vd-err" role="alert">{cupErr}</p>}
              </section>
              <div className="vd-cgrid">
                {coupons.map((c) => (
                  <div key={c.code} className={`vd-cup-w${c.status === 'Expirado' ? ' is-off' : ''}${c.fresh ? ' is-new' : ''}`}>
                  <article className="vd-cup dg-lite" data-dg-live>
                    <div className="vd-cup-l">
                      <Chip kind={KIND[c.status] ?? 'mute'}>{tr.st[c.status] ?? c.status}</Chip>
                      <div className="vd-cup-c">{c.code}</div>
                      <div className="vd-cup-t">{c.type}</div>
                      <div className="vd-cup-t">{c.uses} · {ic('calendar', 14)} {c.expires}</div>
                    </div>
                    <div className="vd-cup-r"><span className={`vd-cup-v${c.value.length > 6 ? ' is-long' : ''}`}>{c.value}</span></div>
                  </article>
                  <span className="vd-cup-o" aria-hidden />
                  </div>
                ))}
              </div>
            </>
          )}

          {/* ==================== CAJA ==================== */}
          {nav === 'Caja' && (
            <>
              <section className="vd-slab dg vd-mb">
                <div className="vd-shift">
                  <span className="vd-shift-d" style={closed ? { background: 'var(--vd-mut)', animation: 'none' } : undefined} aria-hidden />
                  <div className="vd-shift-t"><b>{closed ? T('Turno cerrado · Caja 01', 'Shift closed · Register 01') : tr.shiftOpen}</b><span className="vd-mut">{ic('clock', 14)} {closed ? T(`Cajero: A. Vega · Contado ${fmtMx(counted)} · ${diff === 0 ? 'Sin diferencia' : `Diferencia ${diff > 0 ? '+' : '−'}${fmtMx(Math.abs(diff))}`}`, `Cashier: A. Vega · Counted ${fmtMx(counted)} · ${diff === 0 ? 'No difference' : `Difference ${diff > 0 ? '+' : '−'}${fmtMx(Math.abs(diff))}`}`) : tr.cashierLine}</span></div>
                  <button type="button" className="vd-btn" onClick={exportCaja}>{ic('download', 16)}{tr.exportCut}</button>
                  <button type="button" className="vd-btn is-solid" onClick={closeRegister}>{closed ? T('Reabrir caja', 'Reopen register') : tr.closeReg}</button>
                </div>
                <div className="vd-figs">{cashCards.map((c, i) => <div className="vd-fig" key={i}><div className="vd-fig-k">{c.label}</div><span className="vd-fig-v is-s">{c.value}</span></div>)}</div>
              </section>
              <div className="vd-g vd-g-caja vd-mb">
                <section className="vd-lite dg-lite">
                  <h3 className="vd-sect">{tr.cashCount}</h3><p className="vd-hint">{tr.cashCountHint}</p>
                  <div className="vd-denom">
                    {denoms.map((dn) => (
                      <div className="vd-den" key={dn.v}><b>{dn.label}</b><span className="vd-mut" aria-hidden>×</span><input className="vd-in" id={dn.v === 1000 ? 'vd-count' : undefined} disabled={closed} value={dn.qty} onChange={dn.onInput} inputMode="numeric" aria-label={`${dn.label} ×`} /><span>{dn.sub}</span></div>
                    ))}
                  </div>
                  <div className="vd-sum is-key"><span>{tr.totalCounted}</span><span className="vd-num">{fmtMx(counted)}</span></div>
                </section>
                  <section className="vd-lite dg-lite" aria-label={tr.reconcile}>
                    <h3 className="vd-sect" style={{ marginBottom: 12 }}>{tr.reconcile}</h3>
                    <div className="vd-sum"><span>{T('Fondo inicial', 'Opening float')}</span><span>{fmtMx(OPEN_FLOAT)}</span></div>
                    <div className="vd-sum"><span>{T('+ Ingresos en efectivo', '+ Cash in')}</span><span style={{ color: 'var(--vd-ok)' }}>+{fmtMx(cashIn)}</span></div>
                    <div className="vd-sum"><span>{T('− Retiros y gastos', '− Withdrawals and expenses')}</span><span style={{ color: 'var(--vd-bad)' }}>−{fmtMx(cashOut)}</span></div>
                    <div className="vd-sum"><span>{tr.expectedDrawer}</span><b>{fmtMx(expectedCash)}</b></div>
                    <div className="vd-sum"><span>{tr.totalCounted}</span><b>{fmtMx(counted)}</b></div>
                    <div className="vd-sum is-key"><span>{tr.difference}<small style={{ color: `var(--vd-${diffTone})` }}>{uncounted ? T('Por contar', 'Not counted yet') : diff === 0 ? tr.balanced : diff > 0 ? tr.over : tr.short}</small></span><span className="vd-num" style={{ color: `var(--vd-${diffTone})` }}>{uncounted ? '—' : (diff >= 0 ? '+' : '−') + fmtMx(Math.abs(diff))}</span></div>
                    <p className="vd-expl" role="status">
                      {counted === 0
                        ? T(`Cuenta los billetes y monedas para ver el cuadre. Se esperan ${fmtMx(expectedCash)}: ${fmtMx(OPEN_FLOAT)} de fondo, más ${fmtMx(cashIn)} de ingresos, menos ${fmtMx(cashOut)} de retiros y gastos.`, `Count the cash to see the reconciliation. ${fmtMx(expectedCash)} is expected: ${fmtMx(OPEN_FLOAT)} float, plus ${fmtMx(cashIn)} in, minus ${fmtMx(cashOut)} out.`)
                        : diff === 0
                          ? T('La caja cuadra: lo contado es exactamente lo esperado.', 'The drawer balances: the count matches what was expected.')
                          : diff > 0
                            ? T(`Sobran ${fmtMx(diff)}: hay más efectivo del esperado. Revisa si falta registrar un ingreso.`, `${fmtMx(diff)} over: there is more cash than expected. Check for an unrecorded cash-in.`)
                            : T(`Faltan ${fmtMx(-diff)}: hay menos efectivo del esperado. Revisa si falta registrar un retiro o gasto, o recuenta los billetes.`, `${fmtMx(-diff)} short: there is less cash than expected. Check for an unrecorded withdrawal or expense, or recount.`)}
                    </p>
                  </section>
              </div>
              <section className="vd-lite dg-lite vd-mb">
                <h3 className="vd-sect" style={{ marginBottom: 14 }}>{tr.shiftMovements}</h3>
                <div className="vd-g vd-g-mov">
                  <div>
                    <div className="vd-seg is-chips" role="group" aria-label={tr.shiftMovements} style={{ marginBottom: 12 }}>{movTypes.map((t, i) => <button type="button" key={i} aria-pressed={t.on} onClick={t.onClick}>{t.label}</button>)}</div>
                    <div className="vd-mv-f">
                      <input className="vd-in" value={movForm.concept} onChange={(e) => patchMov('concept', e.target.value)} placeholder={tr.conceptPh} aria-label={tr.conceptPh} />
                      <div className="vd-pill-in" style={{ width: 120 }}><span>$</span><input value={movForm.amount} onChange={onAmount} inputMode="decimal" aria-label={tr.amountLabel} placeholder="0" /></div>
                      <button type="button" className="vd-btn is-solid vd-sq" onClick={addMov} disabled={closed} aria-label={tr.recordTitle}>{ic('plus', 16)}</button>
                    </div>
                  </div>
                  <div>
                    {movements.map((m, i) => (
                      <div className="vd-mv" key={i}><i style={{ color: m.out ? 'var(--vd-bad)' : 'var(--vd-ok)', background: `color-mix(in srgb, ${m.out ? 'var(--vd-bad)' : 'var(--vd-ok)'} 14%, transparent)` }}>{m.icon}</i><div>{m.label}<small>{m.time}</small></div><b style={{ color: m.out ? 'var(--vd-bad)' : 'var(--vd-ok)' }}>{m.amount}</b></div>
                    ))}
                  </div>
                </div>
              </section>
              <section className="vd-lite dg-lite">
                <div className="vd-card-t"><h3>{tr.netEarnings}</h3><span className="vd-mut" style={{ fontSize: 12 }}>{tr.plToday}</span></div>
                <p className="vd-hint">{tr.plHint}</p>
                <div className="vd-pnl">
                  <div>{pnlRows.map((r, i) => <div className="vd-sum" key={i}><span className={r.strong ? '' : 'vd-mut'}>{r.label}</span><b style={{ color: r.strong ? undefined : 'var(--vd-bad)' }}>{r.value}</b></div>)}</div>
                  <div style={{ textAlign: 'center', padding: '10px 0' }}>
                    <div className="vd-kick" style={{ marginBottom: 10 }}>{tr.netProfit}</div>
                    <div className="vd-num" style={{ fontSize: 'clamp(40px,5vw,60px)', lineHeight: 1, color: 'var(--vd-ok)' }}>{fmtMx(netProfit)}</div>
                    <div style={{ marginTop: 12 }}><Chip kind="ok">{tr.netMargin} {netMargin}%</Chip></div>
                  </div>
                </div>
              </section>
            </>
          )}

          {/* ==================== AJUSTES ==================== */}
          {nav === 'Ajustes' && (
            <div className="vd-set">
              {setGroups.map((g, gi) => (
                <section className="vd-lite dg-lite" key={gi} aria-label={g.title}>
                  <h3 className="vd-sect" style={{ marginBottom: 4 }}>{g.title}</h3>
                  {g.keys.map((ki) => {
                    const sdef = tr.setDefs[ki], k = setKeys[ki]
                    return (
                      <div className="vd-set-r" key={ki}>
                        <div id={`vd-set-${ki}`}>{sdef.label}<small>{sdef.desc}</small></div>
                        <button type="button" role="switch" aria-checked={settings[k]} aria-labelledby={`vd-set-${ki}`} className="vd-sw-t" onClick={() => toggleSetting(k)} />
                      </div>
                    )
                  })}
                </section>
              ))}
            </div>
          )}
          </>)}
        </main>
      </div>

      {/* ============ HOJA DEL PEDIDO ============ */}
      {orderDetail && (
        <Sheet title={`${tr.orderWord} ${orderDetail.id}`} sub={`${tr.todayAt}${orderDetail.time}`} onClose={closeOrderDetail} closeLabel={T('Cerrar', 'Close')}>
          <div className="vd-who" style={{ gap: 14 }}>
            <Mono text={initialsOf(orderDetail.name)} size={52} />
            <div style={{ minWidth: 0 }}><div className="vd-total" style={{ fontSize: 22 }}>{orderDetail.name}</div><div className="vd-mut vd-ell" style={{ fontSize: 12.5 }}>{orderDetail.email} · {orderDetail.phone}</div></div>
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}><Chip kind={KIND[orderDetail.payRaw] ?? 'mute'}>{orderDetail.pay}</Chip><Chip kind={KIND[orderDetail.shipRaw] ?? 'mute'}>{orderDetail.ship}</Chip></div>
          <div>
            <h3>{tr.shipTracking}</h3>
            <Track big step={orderDetail.step} bad={orderDetail.shipRaw === 'Devuelto'} labels={stepLabels} label={`${tr.shipTracking}: ${orderDetail.ship}`} />
          </div>
          <div>
            <h3>{tr.itemsHdr}</h3>
            {orderDetail.items.map((it, i) => (
              <div className="vd-it-r" key={i}><img className="vd-thumb" src={it.img} alt="" width={52} height={52} loading="lazy" /><div><span>{tn(it.name)}</span><small>{it.qty}</small></div><b className="vd-total" style={{ fontSize: 17 }}>{it.lineFmt}</b></div>
            ))}
          </div>
          <div>
            <div className="vd-sum"><span className="vd-mut">{tr.subtotal}</span><span>{orderDetail.subtotalFmt}</span></div>
            <div className="vd-sum"><span className="vd-mut">{tr.shippingWord}</span><span>{orderDetail.shipFmt}</span></div>
            <div className="vd-sum"><span className="vd-mut">{tr.vat}</span><span>{orderDetail.taxFmt}</span></div>
            <div className="vd-sum is-key"><span>{tr.totalWord}</span><span className="vd-num">{orderDetail.totalFmt}</span></div>
          </div>
          <div><h3>{ic('pin', 15)} {tr.shipAddress}</h3><div>{orderDetail.address}</div></div>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            {orderDetail.canFulfill && <button type="button" className="vd-btn is-solid" style={{ flex: 1 }} onClick={fulfillOrder}>{tr.markShipped}</button>}
            {orderDetail.canRefund && <button type="button" className="vd-btn is-bad" style={{ flex: 1 }} onClick={refundOrderD}>{tr.refundWord}</button>}
          </div>
        </Sheet>
      )}

      {/* ============ FICHA DE CLIENTE ============ */}
      {openClient && (
        <Sheet title={openClient.name} sub={openClient.email} onClose={() => setOpenClient(null)} closeLabel={T('Cerrar', 'Close')}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
            <Mono text={initialsOf(openClient.name)} size={92} />
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, alignItems: 'flex-start' }}><Chip kind={SEGK[openClient.seg] ?? 'mute'}>{tr.seg[openClient.seg] ?? openClient.seg}</Chip><span className="vd-mut">{T('Última compra', 'Last purchase')}: {tr.rel[openClient.last] ?? openClient.last}</span></div>
          </div>
          <div className="vd-figs is-4" style={{ gridTemplateColumns: '1fr 1fr', rowGap: 22 }}>
            <div className="vd-fig"><div className="vd-fig-k">{tr.navLabels.pedidos}</div><span className="vd-fig-v is-s">{openClient.orders}</span></div>
            <div className="vd-fig"><div className="vd-fig-k">{tr.thGastado}</div><span className="vd-fig-v is-s">{fmt(openClient.spent)}</span></div>
            <div className="vd-fig" style={{ borderLeft: 0, paddingLeft: 2 }}><div className="vd-fig-k">{T('Ticket medio', 'Average order')}</div><span className="vd-fig-v is-s">{fmt(openClient.spent / Math.max(1, openClient.orders))}</span></div>
          </div>
          <button type="button" className="vd-btn" onClick={() => { const n = openClient.name; setOpenClient(null); setOrderFilter('all'); setNav('Pedidos'); setGQuery(''); flash(T('Pedidos de ', 'Orders by ') + n) }}>{ic('eye', 16)}{T('Ver pedidos', 'View orders')}</button>
        </Sheet>
      )}

      {toast && <div className="vd-toast" role="status">{toast}</div>}
    </div>
  )
}
