import type { DemoLang } from '../types'

// Todo el contenido de ESCUADRA en un solo archivo: temas, textos EN/ES, huecos de los flotantes y
// anclas/rótulos del despiece. Los dx/dy/ancla de las piezas NO van aquí: se leen en runtime de
// /demos/escuadra/e-despiece-offsets.json (formato B2 de la solicitud 036) para que los recursos
// reales sustituyan a los marcadores sin tocar código.

export const ASSETS = '/demos/escuadra/'
export const OFFSETS_URL = ASSETS + 'e-despiece-offsets.json'

/* Recursos de Blender aún no entregados: false = estado elegante sin petición (0 × 404). Se pasa a true al llegar el archivo. */
export const HAS = { caja: true }
export const CAJA_FRAMES = 24 // ASSETS + '3d/e-caja-00..23.webp'

export const money = (n: number, lang: DemoLang) => new Intl.NumberFormat(lang, { style: 'currency', currency: 'USD', minimumFractionDigits: Number.isInteger(n) ? 0 : 2 }).format(n)

type L = Record<DemoLang, string>

/* ───────────── Departamentos (tablero) ───────────── */
export type Float = { file: string; x: number; y: number; s: number; depth: number; bob: number }
export type Dept = {
  key: string
  bg: string
  ink: string
  verb: L
  dept: L
  short: L
  line: L
  from: number
  cta: L
  floats: Float[]
}

// x/y = centro del flotante en % del escenario; s = ancho en cqw; depth = px de parallax.
export const DEPTS: Dept[] = [
  {
    key: 'electrica', bg: '#FF5A1F', ink: '#16171A',
    verb: { en: 'DRILL', es: 'PERFORA' },
    dept: { en: 'Power tools', es: 'Herramienta eléctrica' },
    short: { en: 'Power', es: 'Eléctrica' },
    line: { en: 'Holes in concrete, not in your budget.', es: 'Agujeros en concreto, no en tu presupuesto.' },
    from: 49, cta: { en: 'Shop power tools', es: 'Ver herramienta eléctrica' },
    floats: [
      { file: 'e-f-brocas', x: 12, y: 74, s: 9, depth: 18, bob: 3.8 },
      { file: 'e-f-tacos', x: 88, y: 72, s: 7, depth: 12, bob: 4.4 },
      { file: 'e-f-tornillos', x: 27, y: 80, s: 6, depth: 8, bob: 5.0 },
    ],
  },
  {
    key: 'manual', bg: '#FFC928', ink: '#16171A',
    verb: { en: 'HAMMER', es: 'CLAVA' },
    dept: { en: 'Hand tools', es: 'Herramienta manual' },
    short: { en: 'Hand', es: 'Manual' },
    line: { en: 'Forged steel that outlasts the job.', es: 'Acero forjado que dura más que la obra.' },
    from: 9, cta: { en: 'Shop hand tools', es: 'Ver herramienta manual' },
    floats: [
      { file: 'e-f-clavos', x: 12, y: 74, s: 8, depth: 16, bob: 3.8 },
      { file: 'e-f-tuercas', x: 88, y: 72, s: 7, depth: 12, bob: 4.4 },
      { file: 'e-f-llave-allen', x: 27, y: 80, s: 6, depth: 8, bob: 5.0 },
    ],
  },
  {
    key: 'pintura', bg: '#C0303F', ink: '#F4F1EA',
    verb: { en: 'PAINT', es: 'PINTA' },
    dept: { en: 'Paint', es: 'Pintura' },
    short: { en: 'Paint', es: 'Pintura' },
    line: { en: 'One coat, clean edges. Mixed in 4 minutes at any store.', es: 'Una mano y bordes limpios. Mezclada en 4 minutos en cualquier sucursal.' },
    from: 6, cta: { en: 'Shop paint', es: 'Ver pintura' },
    floats: [
      { file: 'e-f-brocha', x: 12, y: 74, s: 9, depth: 18, bob: 3.8 },
      { file: 'e-f-cinta', x: 88, y: 72, s: 8, depth: 12, bob: 4.4 },
      { file: 'e-f-salpicadura', x: 27, y: 80, s: 6, depth: 8, bob: 5.0 },
    ],
  },
  {
    key: 'plomeria', bg: '#1E3FD8', ink: '#F4F1EA',
    verb: { en: 'SEAL', es: 'SELLA' },
    dept: { en: 'Plumbing', es: 'Plomería' },
    short: { en: 'Plumbing', es: 'Plomería' },
    line: { en: 'Leaks fixed before your coffee gets cold.', es: 'Fugas resueltas antes de que se enfríe el café.' },
    from: 3, cta: { en: 'Shop plumbing', es: 'Ver plomería' },
    floats: [
      { file: 'e-f-teflon', x: 12, y: 74, s: 8, depth: 16, bob: 3.8 },
      { file: 'e-f-codo', x: 88, y: 72, s: 8, depth: 12, bob: 4.4 },
      { file: 'e-f-abrazadera', x: 27, y: 80, s: 6, depth: 8, bob: 5.0 },
    ],
  },
  {
    key: 'electricidad', bg: '#16171A', ink: '#FFC928',
    verb: { en: 'WIRE', es: 'CONECTA' },
    dept: { en: 'Electrical', es: 'Electricidad' },
    short: { en: 'Electrical', es: 'Electricidad' },
    line: { en: 'Wire it, test it, switch it on.', es: 'Cablea, prueba y enciende.' },
    from: 2, cta: { en: 'Shop electrical', es: 'Ver electricidad' },
    floats: [
      { file: 'e-f-foco', x: 12, y: 74, s: 9, depth: 18, bob: 3.8 },
      { file: 'e-f-cinta-aislante', x: 88, y: 72, s: 8, depth: 12, bob: 4.4 },
      { file: 'e-f-capuchon', x: 27, y: 80, s: 6, depth: 8, bob: 5.0 },
    ],
  },
  {
    key: 'jardin', bg: '#256B42', ink: '#F4F1EA',
    verb: { en: 'PRUNE', es: 'PODA' },
    dept: { en: 'Garden', es: 'Jardín' },
    short: { en: 'Garden', es: 'Jardín' },
    line: { en: 'Clean cuts for a greener yard.', es: 'Cortes limpios para un patio más verde.' },
    from: 8, cta: { en: 'Shop garden', es: 'Ver jardín' },
    floats: [
      { file: 'e-f-guantes', x: 12, y: 74, s: 9, depth: 18, bob: 3.8 },
      { file: 'e-f-hojas', x: 88, y: 72, s: 9, depth: 12, bob: 4.4 },
      { file: 'e-f-acople', x: 27, y: 80, s: 6, depth: 8, bob: 5.0 },
    ],
  },
]

/* ───────────── Herramientas (una por departamento, mismo orden) ───────────── */
// nat = píxeles del archivo, bb = caja opaca (x0,y0,x1,y1) y mm = ancho × alto reales: con ellos las cotas del héroe miden el objeto, no el archivo.
export type Tool = { file: string; sku: string; price: number; name: L; stock: number[]; nat: [number, number]; bb: [number, number, number, number]; mm: [number, number] } // stock en el orden de STORES
export const TOOLS: Tool[] = [
  { file: 'e-taladro-ensamblado', sku: 'EP-D20-129', price: 129, name: { en: 'ESCUADRA Pro 20 V drill', es: 'Taladro ESCUADRA Pro 20 V' }, stock: [3, 7, 4, 0], nat: [1116, 748], bb: [41, 41, 1075, 707], mm: [248, 160] },
  { file: 'e-martillo', sku: 'EP-H16-018', price: 18, name: { en: '16 oz claw hammer', es: 'Martillo de uña 16 oz' }, stock: [12, 9, 6, 14], nat: [467, 1400], bb: [10, 40, 462, 1365], mm: [113, 330] },
  { file: 'e-rodillo', sku: 'EP-R23-009', price: 9, name: { en: '23 cm paint roller', es: 'Rodillo de pintura 23 cm' }, stock: [20, 0, 11, 8], nat: [431, 1200], bb: [10, 23, 421, 1177], mm: [107, 300] },
  { file: 'e-llave-stillson', sku: 'EP-W14-024', price: 24, name: { en: '14" pipe wrench', es: 'Llave Stillson 14"' }, stock: [5, 3, 0, 7], nat: [347, 1200], bb: [21, 23, 326, 1177], mm: [94, 355] },
  { file: 'e-pelacables', sku: 'EP-S08-012', price: 12, name: { en: 'Wire stripper', es: 'Pelacables' }, stock: [8, 10, 4, 6], nat: [367, 1200], bb: [23, 23, 345, 1177], mm: [56, 200] },
  { file: 'e-tijera-podar', sku: 'EP-P08-016', price: 16, name: { en: 'Bypass pruning shears', es: 'Tijera de podar' }, stock: [6, 2, 9, 5], nat: [357, 1200], bb: [23, 23, 335, 1177], mm: [57, 210] },
]

/* ───────────── Despiece: rótulos y rutas (las posiciones salen del JSON) ───────────── */
// Coordenadas en píxeles del lienzo de la maestra (lienzo_maestra del JSON). `lx,ly` = extremo del
// codo donde nace el rótulo; `side` = encima o debajo del eje; `align` = el rótulo crece hacia la
// derecha (start) o hacia la izquierda (end); `mOff` = ajuste vertical en móvil (px de pantalla).
export type Part = { id: string; name: L; note: L; lx: number; ly: number; side: 'up' | 'down'; align: 'start' | 'end'; mOff: number }
export const PARTS: Part[] = [
  { id: '01', name: { en: 'Bit', es: 'Broca' }, note: { en: 'HSS 8 mm bit, included', es: 'Broca HSS de 8 mm incluida' }, lx: 257, ly: 120, side: 'up', align: 'start', mOff: 0 },
  { id: '02', name: { en: 'Chuck', es: 'Portabrocas' }, note: { en: '13 mm metal keyless chuck: change bits with one hand', es: 'Portabrocas metálico de 13 mm: cambia la broca con una mano' }, lx: 593, ly: 440, side: 'down', align: 'start', mOff: 0 },
  { id: '03', name: { en: 'Clutch', es: 'Embrague' }, note: { en: '22 torque settings so screws stop flush', es: '22 posiciones de torque para que el tornillo quede al ras' }, lx: 881, ly: 120, side: 'up', align: 'start', mOff: 0 },
  { id: '04', name: { en: 'Gearbox', es: 'Caja de engranes' }, note: { en: '2 speeds: 0–500 and 0–2,000 rpm', es: '2 velocidades: 0–500 y 0–2000 rpm' }, lx: 1135, ly: 440, side: 'down', align: 'start', mOff: 0 },
  { id: '05', name: { en: 'Motor', es: 'Motor' }, note: { en: 'Brushless motor, 65 Nm', es: 'Motor sin escobillas de 65 Nm' }, lx: 1446, ly: 120, side: 'up', align: 'start', mOff: 0 },
  { id: '06', name: { en: 'Housing', es: 'Carcasa' }, note: { en: '1.4 kg with battery, LED at the trigger', es: '1,4 kg con batería y luz LED en el gatillo' }, lx: 1850, ly: 120, side: 'up', align: 'start', mOff: -34 },
  { id: '07', name: { en: 'Battery', es: 'Batería' }, note: { en: '20 V 4 Ah, fits every ESCUADRA Pro tool', es: '20 V y 4 Ah, sirve para todas las herramientas ESCUADRA Pro' }, lx: 1640, ly: 890, side: 'down', align: 'end', mOff: 34 },
]
// Franja vertical del lienzo que contiene el taladro (sin zonas de rótulos): es lo que se gira en móvil.
export const CORE_Y: [number, number] = [150, 860]

/* ───────────── Sucursales y kits ───────────── */
export const STORES: { name: L; street: string }[] = [
  { name: { en: 'North', es: 'Norte' }, street: 'Northline Rd' },
  { name: { en: 'East', es: 'Este' }, street: 'Eastgate Blvd' },
  { name: { en: 'West', es: 'Oeste' }, street: 'Westfield Dr' },
  { name: { en: 'South', es: 'Sur' }, street: 'Southpoint Hwy' },
]

// Posición de cada sucursal en el plano (% del lienzo), mismo orden que STORES.
export const PINS: [number, number][] = [[50, 16], [80, 40], [24, 42], [40, 76]]

// Cotizador: precio por metro (demo). La longitud de la cinta es la entrada.
export const MATS: { key: string; name: L; unit: L; price: number }[] = [
  { key: 'tuberia', name: { en: 'Copper pipe', es: 'Tubería de cobre' }, unit: { en: 'per metre', es: 'por metro' }, price: 4.2 },
  { key: 'cable', name: { en: 'Electrical cable', es: 'Cable eléctrico' }, unit: { en: 'per metre', es: 'por metro' }, price: 1.35 },
  { key: 'zocalo', name: { en: 'Baseboard', es: 'Zócalo' }, unit: { en: 'per metre', es: 'por metro' }, price: 3.1 },
  { key: 'tablon', name: { en: 'Shelf board', es: 'Tablón de repisa' }, unit: { en: 'per metre', es: 'por metro' }, price: 6.5 },
]
export const CONTACT = { tel: '+1 (555) 010-0148', mail: 'orders@escuadra.example' } // ficticios
export const WASTE = 0.1 // sobrante recomendado

export const KITS: { key: string; title: L; items: (L & { img: string })[]; was: number; now: number; save?: L }[] = [
  { key: 'repisa', title: { en: 'Hang a shelf', es: 'Colgar una repisa' }, was: 158, now: 142, save: { en: 'save 10 %', es: 'ahorras 10 %' },
    items: [{ img: 'e-taladro-ensamblado', en: '20 V drill', es: 'Taladro 20 V' }, { img: 'e-k-nivel', en: '60 cm level', es: 'Nivel de 60 cm' }, { img: 'e-f-tacos', en: '8 mm wall plugs ×10', es: 'Tacos de 8 mm ×10' }, { img: 'e-f-tornillos', en: '8×50 screws ×10', es: 'Tornillos 8×50 ×10' }, { img: 'e-k-mensulas', en: 'Shelf brackets ×2', es: 'Ménsulas ×2' }, { img: 'e-k-lapiz', en: "Carpenter's pencil", es: 'Lápiz de carpintero' }] },
  { key: 'pintura', title: { en: 'Paint a room', es: 'Pintar un cuarto' }, was: 64, now: 57,
    items: [{ img: 'e-f-lata', en: '4 L paint', es: 'Pintura de 4 L' }, { img: 'e-rodillo', en: '23 cm roller', es: 'Rodillo de 23 cm' }, { img: 'e-f-brocha', en: '2" brush', es: 'Brocha de 2"' }, { img: 'e-f-cinta', en: "24 mm painter's tape", es: 'Cinta de pintor de 24 mm' }, { img: 'e-k-bandeja', en: 'Tray', es: 'Bandeja' }] },
  { key: 'grifo', title: { en: 'Replace a faucet', es: 'Cambiar un grifo' }, was: 96, now: 86,
    items: [{ img: 'e-k-grifo', en: 'Faucet', es: 'Grifo' }, { img: 'e-llave-stillson', en: '14" pipe wrench', es: 'Llave Stillson de 14"' }, { img: 'e-f-teflon', en: 'PTFE tape', es: 'Cinta de teflón' }, { img: 'e-k-llave-ajustable', en: 'Adjustable wrench', es: 'Llave ajustable' }] },
  { key: 'lampara', title: { en: 'Install a light', es: 'Instalar una lámpara' }, was: 41, now: 37,
    items: [{ img: 'e-pelacables', en: 'Wire stripper', es: 'Pelacables' }, { img: 'e-f-foco', en: 'LED bulb', es: 'Foco LED' }, { img: 'e-f-cinta-aislante', en: 'Electrical tape', es: 'Cinta aislante' }, { img: 'e-f-capuchon', en: 'Wire nuts ×10', es: 'Capuchones ×10' }, { img: 'e-k-destornillador', en: 'Screwdriver', es: 'Destornillador' }] },
]

/* ───────────── Textos de interfaz ───────────── */
export type Copy = {
  topbar: string; nav: [string, string][]; search: string; menu: string; cart: string; hint: string; pickup: string; prev: string; next: string
  tabs: string; track: string; from: string; sku: string; add: string; close: string
  sheetStock: string; sheetOut: string; sheetPickup: string
  tallerKicker: string; tallerH2: string; skip: string; scrollHint: string; ficha: string; fichaSub: string; tallerCta: string; assembled: string; exploded: string; parts: string
  kitsKicker: string; kitsH2: string; kitAdd: string
  pickKicker: string; pickH2: string; pickStats: [string, string][]; pickSteps: string[]
  proKicker: string; proH2: string; proPerks: string[]; proTable: [string, string][]; proNote: string; proCta: string
  storesKicker: string; storesH2: string; hours: [string, string]
  foot: string; footNote: string; footNav: string; closeH: string; closeCta: string
  noRes: string; noResHint: string; clear: string; offline: string
  cartTitle: string; remove: string; less: string; more: string; cartEmpty: string; cartEmptyCta: string; cartTotal: string; cartCheckout: string; cartPickup: string; cartDemo: string; qtyMax: string
  okTitle: string; okCodeLabel: string; okCode: string; okBody: string; okBack: string
  bar: string
  quoteKicker: string; quoteH2: string; quoteLead: string; quoteHook: string; quoteLen: string; quoteMat: string; quoteTotal: string; quoteWaste: string; quoteBuy: string; quoteFrom: string; quoteNum: string; quoteMetres: string
  mapKicker: string; mapPick: string; mapRow: string; mapStock: string; mapMap: string; boardH: string; boardNote: string
  footContact: string; footHours: string; footStores: string
}

const nf = (lang: DemoLang, n: number) => new Intl.NumberFormat(lang).format(n)

export const COPY: Record<DemoLang, Copy> = {
  en: {
    topbar: 'Order by 6 pm, pick up in 1 hour · 4 stores',
    nav: [['#tablero', 'Departments'], ['#taller', 'The workshop'], ['#kits', 'Kits'], ['#cotizador', 'Quote'], ['#pro', 'Pro account'], ['#sucursales', 'Stores']],
    search: 'Search by name or SKU', menu: 'Menu', cart: 'Cart', hint: 'Drag the board', pickup: 'Pick up today', prev: 'Previous tool', next: 'Next tool',
    tabs: 'Departments', track: 'Tool board. Use the arrow keys to move between tools.', from: 'From', sku: 'SKU', add: 'Add to cart', close: 'Close',
    sheetStock: 'Stock by store', sheetOut: 'Out of stock', sheetPickup: 'Pick up today at',
    tallerKicker: 'The workshop', tallerH2: 'Inside the ESCUADRA Pro 20 V drill.', skip: 'Skip the animation', scrollHint: 'Scroll to take it apart',
    ficha: 'With 2 batteries and charger', fichaSub: 'In stock at 4 stores', tallerCta: 'Add to cart · Pick up today', assembled: 'Assembled', exploded: 'Exploded', parts: 'Parts of the drill',
    kitsKicker: 'Kits', kitsH2: 'Kits for the job, not just the tool.', kitAdd: 'Add the kit',
    pickKicker: 'Pickup', pickH2: 'Order now. Pick up in an hour.',
    pickStats: [[nf('en', 18400), 'products in stock'], ['1 hour', 'pickup'], ['4', 'stores'], ['7', 'days a week']],
    pickSteps: ['Choose', 'Pay online', 'Show your code at the counter'],
    proKicker: 'Pro', proH2: 'An ESCUADRA Pro account for contractors.',
    proPerks: ['Volume pricing from 10 units', '30-day credit', 'Delivery to the job site'],
    proTable: [['1–9 units', 'List price'], ['10–49 units', '8 % off'], ['50+ units', '15 % off']],
    proNote: 'Demo figures.', proCta: 'Open a Pro account',
    storesKicker: 'Stores', storesH2: 'Four counters across town.', hours: ['Mon–Sat 6:30 am–8 pm', 'Sun 8 am–5 pm'],
    noRes: 'No tools match', noResHint: 'Try a SKU or a department.', clear: 'Clear search', offline: 'Offline. Your cart is saved on this device.',
    closeH: 'Built to be used.', closeCta: 'Shop the board',
    foot: 'Hardware for people who build.', footNav: 'Footer', footNote: 'Fictional store. Demo by MS Tech Stack.',
    cartTitle: 'Your cart', remove: 'Remove', less: 'Decrease quantity of', more: 'Increase quantity of', cartEmpty: 'Your cart is empty.', cartEmptyCta: 'Back to the board', cartTotal: 'Total', cartCheckout: 'Checkout', cartPickup: 'Pickup or delivery?', cartDemo: 'Demo: no real payment is processed.', qtyMax: 'Maximum 99 per item.',
    okTitle: 'Ready for pickup', okCodeLabel: 'Code', okCode: 'E-4821', okBody: 'North counter · ready in 60 min', okBack: 'Keep shopping',
    bar: 'See tools',
    quoteKicker: 'Quote', quoteH2: 'Measure it. We price it.', quoteLead: 'Pull the tape to the length of your wall, pipe or run. The quote recalculates as you move.',
    quoteHook: 'Drag the hook', quoteLen: 'Length', quoteMat: 'What are you measuring?', quoteTotal: 'Estimated total', quoteWaste: 'incl. 10 % spare', quoteBuy: 'Add to cart', quoteFrom: 'Buy', quoteNum: 'Length in metres', quoteMetres: 'metres to buy',
    mapKicker: 'Stores', mapPick: 'Choose a store', mapRow: 'Pickup in 1 hour', mapStock: 'Open today', mapMap: 'Plan of the four stores', boardH: 'Pickup in 1 hour', boardNote: 'Order by 6 pm at any store.',
    footContact: 'Contact', footHours: 'Hours', footStores: 'Stores',
  },
  es: {
    topbar: 'Pide antes de las 6 p. m. y recoge en 1 hora · 4 sucursales',
    nav: [['#tablero', 'Departamentos'], ['#taller', 'El taller'], ['#kits', 'Kits'], ['#cotizador', 'Cotizador'], ['#pro', 'Cuenta Pro'], ['#sucursales', 'Sucursales']],
    search: 'Busca por nombre o SKU', menu: 'Menú', cart: 'Carrito', hint: 'Arrastra el tablero', pickup: 'Recoger hoy', prev: 'Herramienta anterior', next: 'Herramienta siguiente',
    tabs: 'Departamentos', track: 'Tablero de herramientas. Usa las flechas para moverte entre herramientas.', from: 'Desde', sku: 'SKU', add: 'Agregar', close: 'Cerrar',
    sheetStock: 'Stock por sucursal', sheetOut: 'Agotado', sheetPickup: 'Recoger hoy en',
    tallerKicker: 'El taller', tallerH2: 'Por dentro del taladro ESCUADRA Pro 20 V.', skip: 'Saltar la animación', scrollHint: 'Desliza para desarmarlo',
    ficha: 'Con 2 baterías y cargador', fichaSub: 'Disponible en 4 sucursales', tallerCta: 'Agregar al carrito · Recoger hoy', assembled: 'Ensamblado', exploded: 'Despiece', parts: 'Piezas del taladro',
    kitsKicker: 'Kits', kitsH2: 'Kits para el trabajo, no solo la herramienta.', kitAdd: 'Agregar el kit',
    pickKicker: 'Recogida', pickH2: 'Pide ahora. Recoge en una hora.',
    pickStats: [[nf('es', 18400), 'productos en stock'], ['1 hora', 'de recogida'], ['4', 'sucursales'], ['7', 'días a la semana']],
    pickSteps: ['Elige', 'Paga en línea', 'Muestra tu código en el mostrador'],
    proKicker: 'Pro', proH2: 'Cuenta Pro ESCUADRA para contratistas.',
    proPerks: ['Precio por volumen desde 10 unidades', 'Crédito a 30 días', 'Entrega en obra'],
    proTable: [['1–9 unidades', 'Precio de lista'], ['10–49 unidades', '8 % menos'], ['50+ unidades', '15 % menos']],
    proNote: 'Cifras de demostración.', proCta: 'Abrir cuenta Pro',
    storesKicker: 'Sucursales', storesH2: 'Cuatro mostradores en toda la ciudad.', hours: ['Lun–sáb 6:30–20:00', 'Dom 8:00–17:00'],
    noRes: 'Ninguna herramienta coincide con', noResHint: 'Prueba con un SKU o un departamento.', clear: 'Borrar búsqueda', offline: 'Sin conexión. Tu carrito queda guardado en este dispositivo.',
    closeH: 'Hecha para usarse.', closeCta: 'Ver el tablero',
    foot: 'Ferretería para los que construyen.', footNav: 'Pie de página', footNote: 'Tienda ficticia. Demo de MS Tech Stack.',
    cartTitle: 'Tu carrito', remove: 'Quitar', less: 'Disminuir cantidad de', more: 'Aumentar cantidad de', cartEmpty: 'Tu carrito está vacío.', cartEmptyCta: 'Volver al tablero', cartTotal: 'Total', cartCheckout: 'Pagar', cartPickup: '¿Envío o recoger?', cartDemo: 'Demo: no se procesa ningún pago real.', qtyMax: 'Máximo 99 por artículo.',
    okTitle: 'Listo para recoger', okCodeLabel: 'Código', okCode: 'E-4821', okBody: 'Mostrador Norte · listo en 60 min', okBack: 'Seguir comprando',
    bar: 'Ver herramientas',
    quoteKicker: 'Cotizador', quoteH2: 'Mídelo. Nosotros lo cotizamos.', quoteLead: 'Estira la cinta hasta el largo de tu pared, tubería o tendido. El presupuesto se recalcula mientras la mueves.',
    quoteHook: 'Arrastra el gancho', quoteLen: 'Largo', quoteMat: '¿Qué vas a medir?', quoteTotal: 'Total estimado', quoteWaste: 'con 10 % de sobrante', quoteBuy: 'Agregar', quoteFrom: 'Comprar', quoteNum: 'Largo en metros', quoteMetres: 'metros a comprar',
    mapKicker: 'Sucursales', mapPick: 'Elige una sucursal', mapRow: 'Recoge en 1 hora', mapStock: 'Abierto hoy', mapMap: 'Plano de las cuatro sucursales', boardH: 'Recoge en 1 hora', boardNote: 'Pide antes de las 6 p. m. en cualquier sucursal.',
    footContact: 'Contacto', footHours: 'Horario', footStores: 'Sucursales',
  },
}
