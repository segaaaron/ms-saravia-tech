/* Textos propios de «El pase» que no vivían en CONTENT (carriles, estados, «Más», desglose de caja). es / en. */
export const BPL = {
  es: {
    lane: { pedido: 'Pedido', fuego: 'En fuego', listo: 'Listo para servir' },
    laneShort: { pedido: 'Pedido', fuego: 'En fuego', listo: 'Listo' },
    lanes: 'Carriles de comandas', opsAria: 'Operaciones',
    voided: 'Anuladas', voidedBy: 'Anulada por', void: 'Anulado',
    noAlerts: 'Sin alertas', alerts: 'Alertas', alertsGo: 'Ir a la primera comanda urgente',
    stations: 'Estación', channel: 'Canal',
    inQueue: 'en cola', oldest: 'más antigua', moreLines: (n: number) => `+${n} más`, fewer: 'Menos',
    late: (n: string) => `pasa de ${n}`, lateT: (n: string) => `Más de ${n} minutos esperando`,
    ticketAria: (code: string, lane: string, m: number) => `Pedido ${code}, ${lane}, ${m} ${m === 1 ? 'minuto' : 'minutos'}`,
    dlvAsap: 'Lo antes posible',
    dragHint: 'Arrastra una comanda al riel siguiente, o usa los botones.',
    tktHint: 'Arrastra o usa el botón para moverlo', moveTo: { fuego: 'Pasar a En fuego →', listo: 'Pasar a Listo →' },
    clean: 'Pase limpio.', noTickets: 'Sin comandas.',
    more: 'Más', moreViews: 'Más vistas', close: 'Cerrar', views: 'Vistas',
    rail: 'Riel de comandas',
    loading: 'Preparando el pase…',
    loadErr: 'No se pudieron leer las comandas de este equipo. Reintenta.', retry: 'Reintentar',
    offline: 'Sin conexión. Se muestran los últimos datos guardados.', online: 'De nuevo en línea.',
    refreshOff: 'Sin conexión: actualizar no está disponible',
    room3d: 'Mesas por estado',
    receipts: 'Historial de comandas', openR: 'Abrir recibo', cook: 'Cocinero/a', bartender: 'Bartender', served: 'Servido', paidWith: 'Pagó con',
    returnLine: { cocina: 'Devolver a la línea', barra: 'Devolver a la barra' },
    emptyFilter: 'Nada con este filtro.', prepW: 'preparación',
    bills: 'Billetes', coins: 'Monedas', counted: 'Total contado', clear: 'Limpiar conteo', add: 'Añadir uno', sub: 'Quitar uno',
    billsOf: (d: string) => `Billetes de ${d}`, coinsOf: (d: string) => `Monedas de ${d}`,
    short: (n: number) => `Faltan $${n}. Revisa propinas y vales.`, over: (n: number) => `Sobran $${n}.`,
    countHint: 'Cuenta billetes y monedas; el total sustituye al campo manual.',
    accessHeadline: 'Elige tu comanda', accessHint: 'Toca una comanda para entrar con ese rol.', useMail: 'Usar correo y contraseña',
    live: 'El pase en vivo', covers: 'Cubiertos', tickets: 'Comandas en curso', kitchen: 'Cocina', ticketNo: 'N.º',
    service: 'Servicio', pass: 'El pase', serviceCovers: 'Cubiertos',
    room: 'La sala', revenueHour: 'Ingresos · última hora',
    stationOpt: { all: 'Todas', cocina: 'Cocina', bar: 'Barra' },
  },
  en: {
    lane: { pedido: 'Ordered', fuego: 'On the fire', listo: 'Ready to serve' },
    laneShort: { pedido: 'Ordered', fuego: 'On fire', listo: 'Ready' },
    lanes: 'Ticket lanes', opsAria: 'Operations',
    voided: 'Voided', voidedBy: 'Voided by', void: 'Voided',
    noAlerts: 'No alerts', alerts: 'Alerts', alertsGo: 'Go to the first urgent ticket',
    stations: 'Station', channel: 'Channel',
    inQueue: 'queued', oldest: 'oldest', moreLines: (n: number) => `+${n} more`, fewer: 'Fewer',
    late: (n: string) => `over ${n}`, lateT: (n: string) => `Over ${n} minutes waiting`,
    ticketAria: (code: string, lane: string, m: number) => `Order ${code}, ${lane}, ${m} ${m === 1 ? 'minute' : 'minutes'}`,
    dlvAsap: 'ASAP',
    dragHint: 'Drag a ticket to the next rail, or use the buttons.',
    tktHint: 'Drag it or use the button to move it', moveTo: { fuego: 'Move to On fire →', listo: 'Move to Ready →' },
    clean: 'Clean pass.', noTickets: 'No tickets.',
    more: 'More', moreViews: 'More views', close: 'Close', views: 'Views',
    rail: 'Ticket rail',
    loading: 'Setting up the pass…',
    loadErr: "Couldn't read this device's tickets. Try again.", retry: 'Try again',
    offline: "You're offline. Showing the last saved data.", online: 'Back online.',
    refreshOff: 'Offline: refresh is not available',
    room3d: 'Tables by status',
    receipts: 'Ticket history', openR: 'Open receipt', cook: 'Cook', bartender: 'Bartender', served: 'Served', paidWith: 'Paid with',
    returnLine: { cocina: 'Send back to the line', barra: 'Send back to the bar' },
    emptyFilter: 'Nothing with this filter.', prepW: 'prep',
    bills: 'Bills', coins: 'Coins', counted: 'Total counted', clear: 'Clear count', add: 'Add one', sub: 'Remove one',
    billsOf: (d: string) => `${d} bills`, coinsOf: (d: string) => `${d} coins`,
    short: (n: number) => `Short $${n}. Check tips and vouchers.`, over: (n: number) => `Over $${n}.`,
    countHint: 'Count bills and coins; the total replaces the manual field.',
    accessHeadline: 'Pick your ticket', accessHint: 'Tap a ticket to sign in with that role.', useMail: 'Use email and password',
    live: 'The pass, live', covers: 'Covers', tickets: 'Tickets in progress', kitchen: 'Kitchen', ticketNo: 'No.',
    service: 'Service', pass: 'The pass', serviceCovers: 'Covers',
    room: 'The floor', revenueHour: 'Revenue · last hour',
    stationOpt: { all: 'All', cocina: 'Kitchen', bar: 'Bar' },
  },
} as const

export const BILLS = ['100', '50', '20', '10', '5', '1'] as const
export const COINS = ['0.25', '0.10', '0.05', '0.01'] as const

/* En la barra no hay fuego: el carril central se llama «En preparación». */
export function laneCopy({ es, v }: { es: boolean; v: { isBarra: boolean } }) {
  const L = BPL[es ? 'es' : 'en']
  if (!v.isBarra) return L
  const w = es ? 'En preparación' : 'In progress'
  return { ...L, lane: { ...L.lane, fuego: w }, laneShort: { ...L.laneShort, fuego: w }, moveTo: { ...L.moveTo, fuego: es ? `Pasar a ${w} →` : `Move to ${w} →` } }
}
