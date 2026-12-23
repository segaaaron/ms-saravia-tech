// QEPI · fuente única de datos: temas por producto, textos EN/ES, huecos de flotantes y posiciones
// de la prueba de carga. Todo lo que cambia al reemplazar los marcadores por los WebP reales
// (proporciones, bisagra, huecos) vive aquí; el código no se toca.
import type { DemoLang } from '../types'

export type L2 = Record<DemoLang, string>
export const IMG = (name: string) => `/demos/qepi/${name}.webp`
// Cinta del héroe: 48 fotogramas de 1600 px; en teléfono, los de 760 px (cinta-m): la mitad de descarga y un cuarto de la memoria.
export const CINTA_M = '(max-width: 700px)' // la del <source>; en JS, cintaPhone()
export const cintaPhone = () => innerWidth <= 700
export const cintaUrl = (i: number, phone: boolean) => IMG(`cinta${phone ? '-m' : ''}/q-cinta-${String(i).padStart(2, '0')}`)

/* Recursos de Blender (lado y espalda ya integrados, 2026-12-17): con `false` se usa el estado elegante de reserva y no se
   pide ningún archivo (0 respuestas 404). Al llegar el archivo a public/demos/qepi/, se pone en `true` y nada más cambia.
   lado: q-{id}-lado.webp (6, de lado, con alfa) · espalda: q-pack-espalda.webp · hilo: q-hilo.svg
   barras: q-barras.svg (código de barras sin datos reales) · hebilla: GLB en despiece (GlbStage) */
export const HAVE = { lado: true, espalda: true, hilo: true, barras: true, hebilla: true }

/* Alto real (cm) de cada pieza «de lado» en «La línea»: los PNG vienen recortados al objeto, así que el CSS fija el alto
   con una escala común (cm → px) y las apoya en la misma base; el ancho máximo evita que el duffel y los cubos se salgan. */
export const LADO_CM: Record<string, number> = { commuter: 50, carryon: 55, sling: 36, duffel: 25, daypack: 42, cubes: 24 }

/* ---------- Productos ---------- */
export type Product = {
  id: string
  img: string
  word: string
  bg: string
  fg: string
  ac: string
  price: number
  /** litros: ordena y escala «La línea» */
  l: number
  cats: ('packs' | 'travel' | 'small')[]
  /** caja del producto en la cinta, relativa a la altura de la bolsa de delante (ancho, alto) */
  box: [number, number]
  name: L2
  lead: L2
  body: L2
  chips: Record<DemoLang, string[]>
}

export const PRODUCTS: Product[] = [
  {
    id: 'commuter', img: 'q-commuter-28', word: 'COMMUTER', bg: '#1E6A46', fg: '#F3EDE1', ac: '#F2B33D', price: 189, l: 28,
    cats: ['packs'], box: [0.585, 1],
    name: { en: 'Commuter 28', es: 'Commuter 28' },
    lead: { en: 'The commuter that goes anywhere.', es: 'La mochila diaria que va a todas partes.' },
    body: {
      en: '28 liters, a 16-inch laptop sleeve and a clamshell that opens flat. Weatherproof recycled 840D.',
      es: '28 litros, funda para portátil de 16 pulgadas y apertura total tipo maleta. Nylon reciclado 840D resistente al agua.',
    },
    chips: { en: ['$189', '28 L', '1.2 kg', '16" laptop'], es: ['$189', '28 L', '1,2 kg', 'portátil 16"'] },
  },
  {
    id: 'carryon', img: 'q-carryon-40', word: 'CARRY-ON', bg: '#2340B0', fg: '#F3EDE1', ac: '#F2B33D', price: 249, l: 40,
    cats: ['packs', 'travel'], box: [0.689, 1],
    name: { en: 'Carry-On 40', es: 'Carry-On 40' },
    lead: { en: 'Cabin size. Calm packing.', es: 'Tamaño cabina. Empaca con calma.' },
    body: {
      en: '55 × 35 × 20 cm, a stowable harness and a lockable main zip.',
      es: '55 × 35 × 20 cm, arnés guardable y cierre principal con candado.',
    },
    chips: { en: ['$249', '40 L', '1.6 kg'], es: ['$249', '40 L', '1,6 kg'] },
  },
  {
    id: 'sling', img: 'q-sling', word: 'SLING', bg: '#A93A22', fg: '#F3EDE1', ac: '#F2B33D', price: 79, l: 6,
    cats: ['small'], box: [0.452, 0.75],
    name: { en: 'Sling 6', es: 'Sling 6' },
    lead: { en: 'Six liters. Everything within reach.', es: 'Seis litros. Todo a mano.' },
    body: {
      en: 'Phone, keys, wallet and sunglasses in a sling you swing to the front without taking it off.',
      es: 'Teléfono, llaves, billetera y lentes en un bolso que giras hacia adelante sin quitártelo.',
    },
    chips: { en: ['$79', '6 L', '0.4 kg'], es: ['$79', '6 L', '0,4 kg'] },
  },
  {
    id: 'duffel', img: 'q-duffel-45', word: 'DUFFEL', bg: '#2E9C97', fg: '#17140F', ac: '#A93A22', price: 159, l: 45,
    cats: ['travel'], box: [1.248, 0.86],
    name: { en: 'Duffel 45', es: 'Duffel 45' },
    lead: { en: 'A weekend in one zip.', es: 'Un fin de semana en un solo cierre.' },
    body: {
      en: '45 liters, a shoe tunnel and backpack straps that hide in a pocket.',
      es: '45 litros, compartimento para zapatos y tirantes que se esconden en un bolsillo.',
    },
    chips: { en: ['$159', '45 L', '1.1 kg'], es: ['$159', '45 L', '1,1 kg'] },
  },
  {
    id: 'daypack', img: 'q-daypack-18', word: 'DAYPACK', bg: '#F2B33D', fg: '#17140F', ac: '#A93A22', price: 119, l: 18,
    cats: ['packs', 'small'], box: [0.558, 0.9],
    name: { en: 'Daypack 18', es: 'Daypack 18' },
    lead: { en: 'Light enough to forget.', es: 'Tan liviana que la olvidas.' },
    body: {
      en: '18 liters and 640 g for day hikes and city days.',
      es: '18 litros y 640 g para caminatas de un día y días de ciudad.',
    },
    chips: { en: ['$119', '18 L', '0.64 kg'], es: ['$119', '18 L', '0,64 kg'] },
  },
  {
    id: 'cubes', img: 'q-cubos', word: 'CUBES', bg: '#B8235A', fg: '#F3EDE1', ac: '#F2B33D', price: 49, l: 15,
    cats: ['travel', 'small'], box: [0.542, 0.82],
    name: { en: 'Packing Cubes', es: 'Cubos de viaje' },
    lead: { en: 'Pack by color.', es: 'Empaca por colores.' },
    body: {
      en: 'Three compression cubes. Find your socks by color.',
      es: 'Tres cubos de compresión. Encuentra tus medias por color.',
    },
    chips: { en: ['$49', '3 cubes'], es: ['$49', '3 cubos'] },
  },
]

/* ---------- Personalizador ---------- */
export const SWATCHES = [
  { id: 'musgo', img: 'q-commuter-28', hex: '#22372B', bg: '#1E6A46', fg: '#F3EDE1', name: { en: 'Moss', es: 'Musgo' } },
  { id: 'cobalto', img: 'q-commuter-28-cobalto', hex: '#24357A', bg: '#2340B0', fg: '#F3EDE1', name: { en: 'Cobalt', es: 'Cobalto' } },
  { id: 'arcilla', img: 'q-commuter-28-arcilla', hex: '#9C3F26', bg: '#A93A22', fg: '#F3EDE1', name: { en: 'Clay', es: 'Arcilla' } },
  { id: 'sal', img: 'q-commuter-28-sal', hex: '#E6DFD0', bg: '#EEE7D8', fg: '#17140F', name: { en: 'Salt', es: 'Sal' } },
]
export const SIZES = [{ l: 22, price: 169 }, { l: 28, price: 189 }]
export const EXTRAS = [
  { id: 'rain', price: 19, name: { en: 'Rain cover', es: 'Cubre lluvia' } },
  { id: 'belt', price: 25, name: { en: 'Hip belt', es: 'Cinturón de cadera' } },
  { id: 'strap', price: 15, name: { en: 'Webbing strap', es: 'Correa de cincha' } },
]

/* ---------- Prueba de carga ---------- */
// Lienzo común de las capas q-pack-* (proporción 3:2). Todo en fracciones del lienzo: vale para
// cualquier resolución. `body`/`lid` = [x, y, w, h]; la bisagra es el canto derecho del cuerpo.
export const PACK = {
  ratio: 3 / 2,
  hinge: 0.4954,
  body: [0.1001, 0.1259, 0.3953, 0.8507] as [number, number, number, number],
  lid: [0.4954, 0.1259, 0.4028, 0.8507] as [number, number, number, number],
  capacity: 28,
  /** Tramo de p en que cae cada objeto: empieza en `start + i·step`, dura `win`. */
  start: 0.08, step: 0.07, win: 0.14,
  lidFrom: 0.72, lidTo: 0.86,
}
export type PackItem = {
  id: string; img: string; liters: number
  /** ancho real en cm y proporción ancho/alto de la imagen (escala común entre objetos) */
  cm: number; ar: number
  /** hueco interior: centro en fracciones del lienzo y giro final (±4° máx.) */
  x: number; y: number; rot: number
  label: L2
}
export const PACK_ITEMS: PackItem[] = [
  { id: 'portatil', img: 'q-item-portatil', liters: 2, cm: 31, ar: 700 / 387, x: 0.300, y: 0.612, rot: -2, label: { en: '14" laptop · 2 L', es: 'Portátil 14" · 2 L' } },
  { id: 'zapatillas', img: 'q-item-zapatillas', liters: 7, cm: 24, ar: 480 / 396, x: 0.230, y: 0.794, rot: 3, label: { en: 'Sneakers · 7 L', es: 'Zapatillas · 7 L' } },
  { id: 'cubo', img: 'q-item-cubo', liters: 6, cm: 30, ar: 420 / 414, x: 0.326, y: 0.369, rot: -3, label: { en: 'Packing cube · 6 L', es: 'Cubo de empaque · 6 L' } },
  { id: 'chaqueta', img: 'q-item-chaqueta', liters: 3, cm: 28, ar: 419 / 480, x: 0.395, y: 0.754, rot: 2, label: { en: 'Rain jacket · 3 L', es: 'Chaqueta impermeable · 3 L' } },
  { id: 'neceser', img: 'q-item-neceser', liters: 2.5, cm: 22, ar: 480 / 339, x: 0.213, y: 0.450, rot: -4, label: { en: 'Toiletry kit · 2.5 L', es: 'Neceser · 2,5 L' } },
  { id: 'botella', img: 'q-item-botella', liters: 0.8, cm: 26, ar: 700 / 189, x: 0.326, y: 0.896, rot: 1, label: { en: 'Bottle · 0.8 L', es: 'Botella · 0,8 L' } },
  { id: 'cuaderno', img: 'q-item-cuaderno', liters: 0.5, cm: 15, ar: 360 / 480, x: 0.413, y: 0.490, rot: 4, label: { en: 'Notebook · 0.5 L', es: 'Cuaderno · 0,5 L' } },
  { id: 'audifonos', img: 'q-item-audifonos', liters: 0.1, cm: 6, ar: 700 / 574, x: 0.274, y: 0.268, rot: -3, label: { en: 'Earbuds · 0.1 L', es: 'Audífonos · 0,1 L' } },
]

/* ---------- Textos ---------- */
export const STR = {
  en: {
    topbar: 'Free shipping over $80 · Lifetime repairs',
    nav: { shop: 'Shop', test: 'Pack test', materials: 'Materials' },
    preloader: 'Packing your QEPI…', skip: 'Skip',
    cart: 'Cart', search: 'Search',
    belt: 'Bag carousel', slide: 'Slide {n} of {t}', prev: 'Previous bag', next: 'Next bag', pick: 'Choose bag',
    hint: 'Drag the belt', pause: 'Pause rotation', play: 'Play rotation',
    cta: 'Add to cart', cta2: 'See details',
    packKicker: 'Pack test', packH2: 'Everything you carry, in one scroll.', meter: '{n} of 28 L',
    packEnd: 'Still 6 liters free.', packCta: 'Add Commuter 28 — $189',
    toggle: ['Open', 'Closed'], toggleLabel: 'Bag state', packList: 'What fits',
    matKicker: 'Materials', matH2: 'Built to be fixed, not replaced.',
    mats: [
      { big: '840D', cota: '0.4 mm weave', t: '840D recycled nylon. Rain rolls off; scuffs don’t show.', img: 'q-macro-tejido' },
      { big: 'Coil', cota: 'No. 8 zip', t: 'Coil zippers any tailor can replace.', img: 'q-macro-cierre' },
      { big: 'Clamshell', cota: '180° opening', t: 'Opens flat like a suitcase, so everything stays in reach.', img: 'q-pack-tapa-interior' },
    ],
    lifetime: 'Lifetime repairs',
    closeH: 'Carry less. Go further.', closeCta: 'Shop the line',
    lineKicker: 'The line', filters: { all: 'All', packs: 'Backpacks', travel: 'Travel', small: 'Small' }, add: 'Add',
    pzH2: 'Make your Commuter', pzColor: 'Color', pzSize: 'Size', pzExtras: 'Extras', total: 'Total ${n}', pzAdd: 'Add — ${n}',
    pzOpen: 'Customize', pzClose: 'Done',
    noMatch: 'No bags match “{q}”.', clearSearch: 'Clear search',
    errs: { fEmail: 'Enter an email like name@example.com.', fName: 'Enter your full name.', fAddr: 'Enter your street address.', fCity: 'Enter your city.', fCard: 'Enter 13 to 19 digits. Demo only: any number works.' },
    cartTitle: 'Your bag', freeAway: 'You’re ${n} away from free shipping', freeOn: 'Free shipping unlocked',
    checkout: 'Checkout', steps: ['Contact', 'Shipping', 'Payment'], demoNote: 'Demo: no real payment is processed.',
    emptyH: 'Your bag is empty.', empty: 'The belt keeps turning.', shopLine: 'Shop the line', backBelt: 'Back to the belt', order: 'Order', close: 'Close', remove: 'Remove',
    next2: 'Continue', back: 'Back', place: 'Place order',
    fEmail: 'Email', fName: 'Full name', fAddr: 'Address', fCity: 'City', fCard: 'Card number (demo)',
    done: 'Tracking is on its way to your inbox.', doneH: 'Packed and on its way.',
    errAdd: 'We couldn’t add it. Try again.', offline: 'Offline. Your bag is saved on this device.',
    storyKicker: 'Our story',
    story: 'We started with one rule: carry less, carry better. Every QEPI is cut, sewn and checked by hand, then sent to the road.',
    storyName: 'Built for people who travel with one bag.',
    reviews: [
      { q: 'Opens like a suitcase, carries like a backpack. Nine days across Europe with just this.', a: 'Lucía M., Verified buyer' },
      { q: 'My 16-inch laptop fits with room to spare.', a: 'Daniel R., Verified buyer' },
      { q: 'The saffron strap gets comments at every airport.', a: 'Sofía G., Verified buyer' },
    ],
    reviewsNote: 'Demo content from a fictional brand.',
    newsletter: 'Routes, restocks and repairs. Once a month.', subscribe: 'Subscribe', emailPh: 'you@email.com', subscribed: 'Subscribed. See you on the road.',
    imgFail: 'Image unavailable', reduced: 'Reduced motion on',
    back2: 'Back to demos',
    storyStats: [{ n: '1', t: 'rule' }, { n: '100%', t: 'checked by hand' }, { n: '∞', t: 'repairs' }],
    lineSub: 'Sorted by volume, standing on the same line.', unitL: 'L',
    kitH: 'Your kit', kitEmpty: 'Tick an extra and it drops in.', kitIn: 'Added to your kit',
    bpKick: 'Boarding pass', bpFrom: 'From', bpTo: 'To', bpFromV: 'Your home', bpToV: 'Anywhere', bpGate: 'Gate', bpSeat: 'Seat', bpCode: 'Pass',
    bpHead: 'Next stop, your inbox.',
    cartItems: 'Items', cartShip: 'Shipping', cartFree: 'Free', cartTotal: 'Total', cartPass: 'Your pass',
  },
  es: {
    topbar: 'Envío gratis desde $80 · Reparaciones de por vida',
    nav: { shop: 'Tienda', test: 'Prueba de carga', materials: 'Materiales' },
    preloader: 'Empacando tu QEPI…', skip: 'Saltar',
    cart: 'Carrito', search: 'Buscar',
    belt: 'Carrusel de bolsas', slide: 'Diapositiva {n} de {t}', prev: 'Bolsa anterior', next: 'Bolsa siguiente', pick: 'Elegir bolsa',
    hint: 'Arrastra la cinta', pause: 'Pausar giro', play: 'Reanudar giro',
    cta: 'Agregar al carrito', cta2: 'Ver detalles',
    packKicker: 'Prueba de carga', packH2: 'Todo lo que llevas, en un scroll.', meter: '{n} de 28 L',
    packEnd: 'Y sobran 6 litros.', packCta: 'Agregar Commuter 28 — $189',
    toggle: ['Abierta', 'Cerrada'], toggleLabel: 'Estado de la mochila', packList: 'Lo que cabe',
    matKicker: 'Materiales', matH2: 'Hecha para repararse, no para reemplazarse.',
    mats: [
      { big: '840D', cota: 'trama de 0,4 mm', t: 'Nylon reciclado 840D. La lluvia resbala y los raspones no se notan.', img: 'q-macro-tejido' },
      { big: 'Coil', cota: 'cierre n.º 8', t: 'Cierres de espiral que cualquier sastre puede cambiar.', img: 'q-macro-cierre' },
      { big: 'Clamshell', cota: 'apertura de 180°', t: 'Se abre del todo como una maleta y todo queda a mano.', img: 'q-pack-tapa-interior' },
    ],
    lifetime: 'Reparaciones de por vida',
    closeH: 'Lleva menos. Llega más lejos.', closeCta: 'Ver la línea',
    lineKicker: 'La línea', filters: { all: 'Todo', packs: 'Mochilas', travel: 'Viaje', small: 'Pequeños' }, add: 'Agregar',
    pzH2: 'Arma tu Commuter', pzColor: 'Color', pzSize: 'Tamaño', pzExtras: 'Complementos', total: 'Total ${n}', pzAdd: 'Agregar — ${n}',
    pzOpen: 'Personalizar', pzClose: 'Listo',
    noMatch: 'Ninguna bolsa coincide con «{q}».', clearSearch: 'Borrar búsqueda',
    errs: { fEmail: 'Escribe un correo como nombre@ejemplo.com.', fName: 'Escribe tu nombre completo.', fAddr: 'Escribe tu dirección.', fCity: 'Escribe tu ciudad.', fCard: 'Escribe de 13 a 19 dígitos. Es una demo: sirve cualquier número.' },
    cartTitle: 'Tu carrito', freeAway: 'Te faltan ${n} para el envío gratis', freeOn: 'Envío gratis activado',
    checkout: 'Pagar', steps: ['Contacto', 'Envío', 'Pago'], demoNote: 'Demo: no se procesa ningún pago real.',
    emptyH: 'Tu carrito está vacío.', empty: 'La cinta sigue girando.', shopLine: 'Ver la línea', backBelt: 'Volver a la cinta', order: 'Pedido', close: 'Cerrar', remove: 'Quitar',
    next2: 'Continuar', back: 'Atrás', place: 'Confirmar pedido',
    fEmail: 'Correo', fName: 'Nombre completo', fAddr: 'Dirección', fCity: 'Ciudad', fCard: 'Número de tarjeta (demo)',
    done: 'Te enviaremos el seguimiento por correo.', doneH: 'Empacada y en camino.',
    errAdd: 'No pudimos agregarlo. Inténtalo de nuevo.', offline: 'Sin conexión. Tu carrito queda guardado en este dispositivo.',
    storyKicker: 'Nuestra historia',
    story: 'Empezamos con una sola regla: llevar menos, llevar mejor. Cada QEPI se corta, se cose y se revisa a mano, y después sale al camino.',
    storyName: 'Hecha para quien viaja con una sola mochila.',
    reviews: [
      { q: 'Se abre como maleta y se carga como mochila. Nueve días por Europa solo con esta.', a: 'Lucía M., Comprador verificado' },
      { q: 'Mi portátil de 16 pulgadas entra y sobra espacio.', a: 'Daniel R., Comprador verificado' },
      { q: 'La correa azafrán recibe comentarios en cada aeropuerto.', a: 'Sofía G., Comprador verificado' },
    ],
    reviewsNote: 'Contenido de demo de una marca ficticia.',
    newsletter: 'Rutas, reposiciones y reparaciones. Una vez al mes.', subscribe: 'Suscribirme', emailPh: 'tu@correo.com', subscribed: 'Suscrito. Nos vemos en el camino.',
    imgFail: 'Imagen no disponible', reduced: 'Movimiento reducido activado',
    back2: 'Volver a las demos',
    storyStats: [{ n: '1', t: 'regla' }, { n: '100 %', t: 'revisadas a mano' }, { n: '∞', t: 'reparaciones' }],
    lineSub: 'Ordenadas por volumen, sobre la misma línea.', unitL: 'L',
    kitH: 'Tu kit', kitEmpty: 'Marca un complemento y cae dentro.', kitIn: 'Añadido a tu kit',
    bpKick: 'Tarjeta de embarque', bpFrom: 'Origen', bpTo: 'Destino', bpFromV: 'Tu casa', bpToV: 'Cualquier sitio', bpGate: 'Puerta', bpSeat: 'Asiento', bpCode: 'Pase',
    bpHead: 'Próxima parada, tu bandeja de entrada.',
    cartItems: 'Artículos', cartShip: 'Envío', cartFree: 'Gratis', cartTotal: 'Total', cartPass: 'Tu pase',
  },
} satisfies Record<DemoLang, Record<string, unknown>>

export const FREE_SHIP = 80
export const fmt = (s: string, v: Record<string, string | number>) => s.replace(/\{(\w+)\}/g, (_, k) => String(v[k]))

/* ---------- Carrito ---------- */
export type Line = { key: string; name: string; sub?: string; price: number; img: string; qty: number }
export type AddFn = (line: Omit<Line, 'qty'>, from: HTMLElement | null) => void
