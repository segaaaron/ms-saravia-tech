'use client'

import { DemoLang } from '../types'


export type Content = {
  numLocale: string
  guest: string
  orderWord: string
  tableWord: string
  personWord: string
  roleMeta: Record<string, string>
  roleCard: Record<string, string>
  statusLabels: Record<string, string>
  modeLabels: Record<string, string>
  pay: Record<string, string>
  expCatLabels: Record<string, string>
  menuCatLabels: Record<string, string>
  zoneLabels: Record<string, string>
  resDate: Record<string, string>
  loginErr: string
  recallDefault: string
  login: {
    kicker: string; headline: string; sub: string; statRoles: string; statSync: string; brandTag: string
    title: string; intro: string; emailLabel: string; passLabel: string; emailPh: string
    enterBtn: string; quickAccess: string; passDemo: string
  }
  live: string; refresh: string; logoutTitle: string; panelWord: string
  nav: Record<string, string>
  titles: Record<string, [string, string]>
  titleKanban: [string, string]
  titleMesero: [string, string]
  menuTitles: Record<string, [string, string]>
  kpi: {
    ventas: string; pedidos: string; activos: string; enPrep: string; ticket: string; porPedido: string
    reservas: string; proximas: string; ocupacion: string; mesasPct: string; clientes: string; registrados: string
    canceladas: string; hoy: string
  }
  resumen: { recientes: string; ultimos: string; noOrders: string; topDishes: string; noTop: string; ventasCanal: string; cocinaBarra: string; platos: string }
  station: { cocina: string; barra: string; salon: string }
  mon: {
    enCola: string; preparando: string; listo: string; masAntigua: string; flujo: string; soloLectura: string
    sinComandas: string; atencion: string; bajoControl: string; sinExceso: string
    tranquila: string; retrasada: string; cargada: string; alDia: string; unassigned: string
    stageEnCola: string; stagePrep: string; stageListo: string
    kActivas: string; kCocina: string; kBarra: string; kListo: string; kAlertas: string
    stBarra: string; stMix: string; stCocina: string
    lleva: string; minEn: string; listoSinServir: string; feedCocinaBarra: string
  }
  kds: {
    recibido: string; enPrep: string; listoServir: string; cancelado: string
    capCola: string; capPrep: string; capListo: string
    readyIn: string; waiting: string; aceptar: string; marcarListo: string
    regresarRecibido: string; regresarPrep: string
    cancelHint: string; motivoIntro: string; motivoPh: string; regresar: string; cancel: string
    cancelConfirm: string; siCancelar: string; no: string; cancelLink: string
    canceladoBadge: string; canceladoPor: string; empty1: string; empty2: string
  }
  mesero: {
    noOfrecer: string; sinServicios: string; sinServicios2: string
    decisionIntro: string; preguntaComensal: string; servirListo: string; under: string; esperarTodo: string
    holdMsg: string; servirYa: string
    servirListos: string; entregarRepartidor: string; entregarCliente: string
    cobrarMesa: string; cobrarPedido: string; cuentaMesa: string; totalPedido: string
    each: (x: string) => string; attend: string; attendSub: string; attendNone: string; prep: string; prepSub: string; seat: (n: number) => string
    servida: string; entregada: string; cobrar: string; comoPaga: string; cancel: string
    kindTakeaway: string; serve: string; serveAria: (d: string) => string
    said: { served: (d: string, t: string) => string; servedAll: (t: string) => string; hold: (t: string) => string; now: (t: string) => string; paid: (t: string, x: string, m: string) => string }
    st: Record<'served' | 'ready' | 'prep' | 'queue', string>; stN: Record<'served' | 'ready' | 'prep' | 'queue', (n: number) => string>
    countBar: (n: number) => string
  }
  reservas: { cliente: string; fechaHora: string; personas: string; mesa: string; codigo: string; empty: string }
  mesas: { platos: string; bebidas: string; sinBebidas: string; cuentaMesa: string; libres: string; ocupadas: string; porEntregar: string; todoEntregado: string; pend: string; servida: string; reservada: string; libre: string; entregado: string; listoServir: string; enBarra: string; enCocina: string }
  menu: { categoria: string; precio: string; disponibilidad: string; limitar: string; marcarAgotado: string; agotar: string; disponible: string; reponer: string; agotado: string; quedan: string; plato: string; trago: string; barraTag: string; cocinaTag: string }
  equipo: { tocaIntro1: string; tocaIntro2: string; desempenoHoy: string; sinActividad: string }
  histc: { intro1: string; recuperarWord: string; intro2: string; comandasDesp: string; platosDesp: string; esperaMedia: string; coccionMedia: string; empty1: string; empty2: string; espero: string; coccion: string; platos: string; recuperar: string }
  histb: { intro1: string; recuperarWord: string; intro2: string; rondasServ: string; bebidasServ: string; prepMedia: string; empty1: string; empty2: string; bebidas: string; recuperar: string }
  histm: { mesasCobradas: string; cobrado: string; empty: string; platos: string; bebidas: string; comensales: string }
  caja: {
    ventasCobradas: string; tickets: string; ticketProm: string; propina: string
    ventasMetodo: string; arqueoEfectivo: string; fondoInicial: string; efectivoContado: string
    fondoRow: string; ventasEfvt: string; efvtEsperado: string
    cuadrada: string; sobrante: string; faltante: string
    corteConfirm: string; siCerrar: string; cancel: string; cerrarCaja: string
    cortesHist: string; sinCortes: string; cerradoPor: string; ticketsWord: string
  }
  member: {
    cobradoHoy: string; mesasCobradas: string; ticketProm: string; comensales: string; platosEntregados: string; cobrosTurno: string; items: string
    comandasDesp: string; platosPrep: string; coccionProm: string; esperaProm: string; comandaLenta: string; platosDespHead: string; espera: string
    rondasServ: string; bebidasPrep: string; prepProm: string; rondaLenta: string; rondasHead: string; bebidas: string
  }
  fin: {
    ingresos: string; ticketsCobrados: string; gastos: string; registros: string; ganancia: string; margen: string
    registrarGasto: string; registrarSub: string; conceptoPh: string; agregarGasto: string; gastosHoy: string; sinGastos: string; eliminar: string
    gastosCategoria: string; sinDesglosar: string; inversion: string; inversionSub: string; inversionInicial: string; recuperado: string
  }
  rend: {
    empty1: string; empty2: string; despachados: string; comandas: string; prepProm: string
    meseros: string; meserosSub: string; sinMesas: string; actividad: string; acciones: string
    mesa: string; mesas: string; comensales: string
  }
  minWord: string
}

export const CONTENT: Record<DemoLang, Content> = {
  es: {
    numLocale: 'es-US', guest: 'Cliente', orderWord: 'Pedido', tableWord: 'Mesa', personWord: 'personas',
    roleMeta: { admin: 'Administrador', chef: 'Chef de cocina', bartender: 'Bartender', mesero: 'Mesero' },
    roleCard: { admin: 'Admin', chef: 'Chef', bartender: 'Bartender', mesero: 'Mesero' },
    statusLabels: { nuevo: 'Recibido', preparando: 'En preparación', listo: 'Listo', entregado: 'Entregado' },
    modeLabels: { 'En mesa': 'En mesa', 'Para llevar': 'Para llevar', 'Delivery': 'Delivery' },
    pay: { Efectivo: 'Efectivo', Tarjeta: 'Tarjeta', QR: 'QR' },
    expCatLabels: { Insumos: 'Insumos', Sueldos: 'Sueldos', Servicios: 'Servicios', Proveedores: 'Proveedores', Otros: 'Otros' },
    menuCatLabels: { 'Principales': 'Principales', 'Parrilla': 'Parrilla', 'Entrantes': 'Entrantes', 'Postres': 'Postres', 'Cócteles': 'Cócteles', 'Cervezas': 'Cervezas', 'Vinos': 'Vinos', 'Sin alcohol': 'Sin alcohol', 'Bar': 'Bar' },
    zoneLabels: { 'Salón principal': 'Salón principal', 'Terraza': 'Terraza', 'Barra': 'Barra', 'Reservado': 'Reservado' },
    resDate: { 'Hoy': 'Hoy', 'Mañana': 'Mañana' },
    loginErr: 'Correo o contraseña incorrectos',
    recallDefault: 'Devuelto para corregir',
    login: {
      kicker: 'Panel de operaciones', headline: 'El pulso del restaurante, en un solo lugar.',
      sub: 'Cocina, barra, salón y administración — pedidos y reservas en tiempo real desde que el cliente los envía.',
      statRoles: 'roles operativos', statSync: 'sincronización', brandTag: 'Panel',
      title: 'Iniciar sesión', intro: 'Ingresa con tu cuenta de personal.',
      emailLabel: 'Correo', passLabel: 'Contraseña', emailPh: 'tucorreo@brasa.example',
      enterBtn: 'Entrar al panel', quickAccess: 'Acceso rápido de demostración', passDemo: 'Contraseña demo:',
    },
    live: 'En vivo', refresh: '↻ Actualizar', logoutTitle: 'Salir', panelWord: 'Panel',
    nav: { resumen: 'Resumen', operaciones: 'Operaciones', caja: 'Caja', finanzas: 'Finanzas', rendimiento: 'Rendimiento', reservas: 'Reservas', menu: 'Menú', equipo: 'Equipo', cocina: 'Cocina', historial: 'Historial', barra: 'Barra', pedidos: 'Pedidos', mesas: 'Mesas', disponibilidad: 'Disponibilidad' },
    titles: {
      resumen: ['Resumen', 'Vista general del servicio de hoy'],
      cocina: ['Línea de cocina', 'Pedido → En fuego → Listo · avanza cada comanda de un toque'],
      barra: ['Barra', 'Pedido → En preparación → Listo · avanza cada ronda de un toque'],
      histc: ['Historial de cocina', 'Comandas despachadas hoy · toca Recuperar para devolver una a la línea'],
      histb: ['Historial de barra', 'Rondas servidas hoy · toca Recuperar para devolver una a la barra'],
      histm: ['Mi historial', 'Cuentas cobradas del turno'],
      caja: ['Arqueo de caja', 'Cuadre de efectivo y corte del día'],
      rendimiento: ['Rendimiento', 'Control de cocina, barra y salón'],
      reservas: ['Reservas', 'Reservas de los clientes'],
      finanzas: ['Finanzas', 'Ingresos, costos y utilidad del periodo'],
      mesas: ['Mesas', 'Estado del salón'],
      menu: ['Menú', 'Disponibilidad de platos'],
      equipo: ['Equipo', 'Personal del restaurante'],
    },
    titleKanban: ['Monitor de operaciones', 'Todo el servicio en vivo: cocina y barra'],
    titleMesero: ['Mis mesas', 'Entrega y cobro por servicio'],
    menuTitles: {
      bartender: ['Carta de barra', 'Disponibilidad de tragos y bebidas'],
      chef: ['Carta de cocina', 'Disponibilidad de platos'],
      mesero: ['Disponibilidad', 'Qué no ofrecer: agotados y por acabarse'],
      admin: ['Menú', 'Disponibilidad de la carta'],
    },
    kpi: {
      ventas: 'Ventas de hoy', pedidos: 'pedidos', activos: 'Pedidos activos', enPrep: 'en preparación',
      ticket: 'Ticket promedio', porPedido: 'por pedido', reservas: 'Reservas', proximas: 'próximas',
      ocupacion: 'Ocupación', mesasPct: '% mesas', clientes: 'Clientes', registrados: 'registrados',
      canceladas: 'Canceladas', hoy: 'hoy',
    },
    resumen: { recientes: 'Pedidos recientes', ultimos: 'Últimos', noOrders: 'Aún no hay pedidos. Cuando un cliente pida, aparecerá aquí en vivo.', topDishes: 'Platos más pedidos', noTop: 'Sin datos todavía.', ventasCanal: 'Ventas por canal', cocinaBarra: 'Cocina vs Barra', platos: 'platos' },
    station: { cocina: 'Cocina', barra: 'Barra', salon: 'Salón' },
    mon: {
      enCola: 'en cola', preparando: 'preparando', listo: 'listo', masAntigua: 'más antigua', flujo: 'Flujo en vivo', soloLectura: 'solo lectura',
      sinComandas: 'Sin comandas activas ahora mismo.', atencion: 'Requiere tu atención', bajoControl: 'Todo bajo control', sinExceso: 'Ninguna comanda excede sus tiempos.',
      tranquila: 'Tranquila', retrasada: 'Retrasada', cargada: 'Cargada', alDia: 'Al día', unassigned: 'Sin asignar',
      stageEnCola: 'En cola', stagePrep: 'En preparación', stageListo: 'Listo · sin servir',
      kActivas: 'Comandas activas', kCocina: 'En cocina', kBarra: 'En barra', kListo: 'Listo sin servir', kAlertas: 'Alertas',
      stBarra: 'Barra', stMix: 'Cocina + Barra', stCocina: 'Cocina',
      lleva: 'lleva', minEn: 'min en', listoSinServir: 'listo sin servir hace', feedCocinaBarra: 'cocina y barra',
    },
    kds: {
      recibido: 'Recibido', enPrep: 'En preparación', listoServir: 'Listo · para servir', cancelado: 'Cancelado',
      capCola: 'en cola', capPrep: 'en preparación', capListo: 'listo',
      readyIn: 'listo ·', waiting: 'min esperando', aceptar: 'Aceptar →', marcarListo: 'Marcar listo ✓',
      regresarRecibido: '↩ Regresar a Pedido', regresarPrep: '↩ Regresar a En fuego',
      cancelHint: 'Cancelar comanda', motivoIntro: '— anota el motivo para el equipo:', motivoPh: 'Ej: falta término de cocción, corregir guarnición…', regresar: 'Regresar comanda', cancel: 'Cancelar',
      cancelConfirm: '¿Cancelar esta comanda? No se preparará.', siCancelar: 'Sí, cancelar', no: 'No', cancelLink: 'Cancelar comanda',
      canceladoBadge: 'CANCELADO', canceladoPor: 'Cancelado por', empty1: 'Cocina al día', empty2: 'No hay comandas pendientes. Las nuevas entran en el riel Pedido.',
    },
    mesero: {
      noOfrecer: 'Avisos de carta', sinServicios: 'Sin servicios activos', sinServicios2: 'Aquí verás cada mesa: cuándo recogerla y cuándo cobrarla.',
      decisionIntro: 'Hay platos listos y otros en cocina.', preguntaComensal: 'Pregunta al comensal:', servirListo: 'Servir lo listo ya', under: 'a nombre de', esperarTodo: 'Esperar a todo',
      holdMsg: 'Esperando a cocina: sale todo junto', servirYa: 'Servir ya',
      servirListos: 'Servir listos', entregarRepartidor: 'Entregar al repartidor', entregarCliente: 'Entregar al cliente',
      cobrarMesa: 'Cobrar mesa', cobrarPedido: 'Cobrar pedido', cuentaMesa: 'Cuenta de la mesa', totalPedido: 'Total del pedido',
      each: (x) => x + ' por persona', attend: 'Para atender', attendSub: 'Servir o cobrar ahora', attendNone: 'Nada por servir ni cobrar en este momento.', prep: 'En preparación', prepSub: 'De la que más espera a la más reciente', seat: (n) => 'Asiento ' + n,
      servida: 'Servida', entregada: 'Entregado', cobrar: 'Cobrar', comoPaga: '¿cómo paga?', cancel: 'Cancelar',
      kindTakeaway: 'Para llevar, recoge en mostrador', serve: 'Servir', serveAria: (d) => 'Servir ' + d,
      said: { served: (d, t) => `${t}: ${d}, servido`, servedAll: (t) => `${t}: servido lo que estaba listo`, hold: (t) => `${t}: sale todo junto`, now: (t) => `${t}: puedes servir lo listo`, paid: (t, x, m) => `${t}: ${x} cobrado, ${m}` },
      st: { served: 'Servido', ready: 'Listo', prep: 'Preparando', queue: 'En cola' },
      stN: { served: (n) => n + (n === 1 ? ' servido' : ' servidos'), ready: (n) => n + (n === 1 ? ' listo' : ' listos'), prep: (n) => n + ' preparando', queue: (n) => n + ' en cola' },
      countBar: (n) => n + (n === 1 ? ' bebida' : ' bebidas'),
    },
    reservas: { cliente: 'Cliente', fechaHora: 'Fecha · hora', personas: 'Personas', mesa: 'Mesa', codigo: 'Código', empty: 'No hay reservas registradas todavía.' },
    mesas: { platos: 'Platos', bebidas: 'Bebidas', sinBebidas: 'Sin bebidas', cuentaMesa: 'Cuenta de la mesa', libres: 'libres', ocupadas: 'ocupadas', porEntregar: 'por entregar', todoEntregado: 'Todo entregado', pend: 'pend.', servida: 'Servida', reservada: 'Reservada', libre: 'Libre', entregado: 'Entregado ✓', listoServir: 'Listo · servir', enBarra: 'En barra', enCocina: 'En cocina' },
    menu: { categoria: 'Categoría', precio: 'Precio', disponibilidad: 'Disponibilidad', limitar: 'Limitar #', marcarAgotado: 'Marcar agotado', agotar: 'Agotar', disponible: 'Disponible', reponer: 'Reponer', agotado: 'Agotado', quedan: 'Quedan', plato: 'Plato', trago: 'Trago / bebida', barraTag: 'Barra', cocinaTag: 'Cocina' },
    equipo: { tocaIntro1: 'Toca a un integrante', tocaIntro2: 'para ver su desempeño del turno — cuánto cobró cada mesero, los tiempos de cocina del chef y las rondas de la barra.', desempenoHoy: 'desempeño de hoy', sinActividad: 'Sin actividad registrada hoy.' },
    histc: { intro1: 'Comandas que ya despachaste hoy.', recuperarWord: 'Recuperar', intro2: 'si marcaste una lista por error — vuelve a la línea de cocina en “En preparación”.', comandasDesp: 'Comandas despachadas', platosDesp: 'Platos despachados', esperaMedia: 'Espera media', coccionMedia: 'Cocción media', empty1: 'Aún no despachas platos hoy', empty2: 'Cada comanda que marques lista aparecerá aquí.', espero: 'esperó', coccion: 'cocción', platos: 'platos', recuperar: 'Recuperar' },
    histb: { intro1: 'Rondas que ya serviste hoy.', recuperarWord: 'Recuperar', intro2: 'si marcaste una lista por error — vuelve a la barra en “En preparación”.', rondasServ: 'Rondas servidas', bebidasServ: 'Bebidas servidas', prepMedia: 'Preparación media', empty1: 'Aún no sirves bebidas hoy', empty2: 'Cada ronda que marques lista aparecerá aquí.', bebidas: 'bebidas', recuperar: 'Recuperar' },
    histm: { mesasCobradas: 'Cuentas cobradas', cobrado: 'Cobrado', empty: 'Sin movimientos en tu turno', platos: 'Platos', bebidas: 'Bebidas', comensales: 'comensales' },
    caja: {
      ventasCobradas: 'Ventas cobradas', tickets: 'Tickets', ticketProm: 'Ticket promedio', propina: 'Propina 10% est.',
      ventasMetodo: 'Ventas por método de pago', arqueoEfectivo: 'Arqueo de efectivo', fondoInicial: 'Fondo inicial (USD)', efectivoContado: 'Efectivo contado (USD)',
      fondoRow: 'Fondo inicial', ventasEfvt: '+ Ventas en efectivo', efvtEsperado: 'Efectivo esperado en caja',
      cuadrada: 'Caja cuadrada', sobrante: 'Sobrante', faltante: 'Faltante',
      corteConfirm: 'Se archivará el día, se reiniciará el historial de eventos y la caja quedará lista para el siguiente turno. ¿Confirmas el corte?', siCerrar: 'Sí, cerrar caja', cancel: 'Cancelar', cerrarCaja: 'Cerrar caja · Corte Z',
      cortesHist: 'Cortes del historial', sinCortes: 'Aún no has hecho ningún corte de caja.', cerradoPor: 'Cerrado por', ticketsWord: 'tickets',
    },
    member: {
      cobradoHoy: 'Cobrado hoy', mesasCobradas: 'Cuentas cobradas', ticketProm: 'Ticket promedio', comensales: 'Comensales', platosEntregados: 'Platos entregados', cobrosTurno: 'Cobros del turno', items: 'ítems',
      comandasDesp: 'Comandas despachadas', platosPrep: 'Platos preparados', coccionProm: 'Cocción promedio', esperaProm: 'Espera promedio', comandaLenta: 'Comanda más lenta', platosDespHead: 'Platos despachados · tiempo de cocción', espera: 'espera',
      rondasServ: 'Rondas servidas', bebidasPrep: 'Bebidas preparadas', prepProm: 'Preparación promedio', rondaLenta: 'Ronda más lenta', rondasHead: 'Rondas servidas · tiempo de preparación', bebidas: 'bebidas',
    },
    fin: {
      ingresos: 'Ingresos del día', ticketsCobrados: 'tickets cobrados', gastos: 'Gastos del día', registros: 'registros', ganancia: 'Ganancia neta', margen: 'margen',
      registrarGasto: 'Registrar gasto', registrarSub: 'Insumos, sueldos, servicios, proveedores — todo lo que sale de caja.', conceptoPh: 'Concepto — ej: Carne res 10kg, Sueldo mesero…', agregarGasto: 'Agregar gasto', gastosHoy: 'Gastos de hoy', sinGastos: 'Sin gastos registrados. Agrega el primero arriba.', eliminar: 'Eliminar',
      gastosCategoria: 'Gastos por categoría', sinDesglosar: 'Aún sin gastos para desglosar.', inversion: 'Inversión y recuperación', inversionSub: 'Registra tu inversión inicial para seguir cuánto has recuperado con la ganancia de hoy.', inversionInicial: 'Inversión inicial (USD)', recuperado: 'Recuperado con la ganancia de hoy',
    },
    rend: {
      empty1: 'Aún sin actividad registrada', empty2: 'A medida que cocina, barra y meseros trabajan, verás su rendimiento aquí.', despachados: 'despachados', comandas: 'comandas', prepProm: 'prep. prom.',
      meseros: 'Meseros y mesas atendidas', meserosSub: 'Qué mesas cerró cada mesero hoy y cuánto facturó.', sinMesas: 'Aún sin mesas cobradas hoy.', actividad: 'Actividad por empleado', acciones: 'acciones',
      mesa: 'mesa', mesas: 'mesas', comensales: 'comensales',
    },
    minWord: 'min',
  },
  en: {
    numLocale: 'en-US', guest: 'Guest', orderWord: 'Order', tableWord: 'Table', personWord: 'guests',
    roleMeta: { admin: 'Administrator', chef: 'Head chef', bartender: 'Bartender', mesero: 'Server' },
    roleCard: { admin: 'Admin', chef: 'Chef', bartender: 'Bartender', mesero: 'Server' },
    statusLabels: { nuevo: 'Received', preparando: 'In progress', listo: 'Ready', entregado: 'Delivered' },
    modeLabels: { 'En mesa': 'Dine-in', 'Para llevar': 'Takeout', 'Delivery': 'Delivery' },
    pay: { Efectivo: 'Cash', Tarjeta: 'Card', QR: 'QR' },
    expCatLabels: { Insumos: 'Supplies', Sueldos: 'Payroll', Servicios: 'Utilities', Proveedores: 'Vendors', Otros: 'Other' },
    menuCatLabels: { 'Principales': 'Mains', 'Parrilla': 'Grill', 'Entrantes': 'Starters', 'Postres': 'Desserts', 'Cócteles': 'Cocktails', 'Cervezas': 'Beers', 'Vinos': 'Wines', 'Sin alcohol': 'Non-alcoholic', 'Bar': 'Bar' },
    zoneLabels: { 'Salón principal': 'Main hall', 'Terraza': 'Terrace', 'Barra': 'Bar', 'Reservado': 'Private room' },
    resDate: { 'Hoy': 'Today', 'Mañana': 'Tomorrow' },
    loginErr: 'Incorrect email or password',
    recallDefault: 'Sent back to fix',
    login: {
      kicker: 'Operations panel', headline: 'The pulse of the restaurant, in one place.',
      sub: 'Kitchen, bar, floor and management — orders and reservations in real time from the moment the guest sends them.',
      statRoles: 'operational roles', statSync: 'sync', brandTag: 'Panel',
      title: 'Sign in', intro: 'Sign in with your staff account.',
      emailLabel: 'Email', passLabel: 'Password', emailPh: 'youremail@brasa.example',
      enterBtn: 'Enter the panel', quickAccess: 'Quick demo access', passDemo: 'Demo password:',
    },
    live: 'Live', refresh: '↻ Refresh', logoutTitle: 'Sign out', panelWord: 'Panel',
    nav: { resumen: 'Overview', operaciones: 'Operations', caja: 'Cash', finanzas: 'Finances', rendimiento: 'Performance', reservas: 'Reservations', menu: 'Menu', equipo: 'Team', cocina: 'Kitchen', historial: 'History', barra: 'Bar', pedidos: 'Orders', mesas: 'Tables', disponibilidad: 'Availability' },
    titles: {
      resumen: ['Overview', "Today's service at a glance"],
      cocina: ['Kitchen line', 'Ordered → On the fire → Ready · advance each ticket with one tap'],
      barra: ['Bar', 'Ordered → In progress → Ready · advance each round with one tap'],
      histc: ['Kitchen history', 'Tickets fired today · tap Recover to send one back to the line'],
      histb: ['Bar history', 'Rounds served today · tap Recover to send one back to the bar'],
      histm: ['My history', 'Checks charged this shift'],
      caja: ['Cash count', 'Cash reconciliation and end-of-day close'],
      rendimiento: ['Performance', 'Kitchen, bar and floor control'],
      reservas: ['Reservations', 'Guest reservations'],
      finanzas: ['Finances', 'Revenue, costs and profit for the period'],
      mesas: ['Tables', 'Floor status'],
      menu: ['Menu', 'Dish availability'],
      equipo: ['Team', 'Restaurant staff'],
    },
    titleKanban: ['Operations monitor', 'The whole service live: kitchen and bar'],
    titleMesero: ['My tables', 'Serving and charging by check'],
    menuTitles: {
      bartender: ['Bar list', 'Availability of drinks and cocktails'],
      chef: ['Kitchen list', 'Dish availability'],
      mesero: ['Availability', 'What not to offer: sold out and running low'],
      admin: ['Menu', 'Menu availability'],
    },
    kpi: {
      ventas: "Today's sales", pedidos: 'orders', activos: 'Active orders', enPrep: 'in progress',
      ticket: 'Average ticket', porPedido: 'per order', reservas: 'Reservations', proximas: 'upcoming',
      ocupacion: 'Occupancy', mesasPct: '% tables', clientes: 'Customers', registrados: 'registered',
      canceladas: 'Cancelled', hoy: 'today',
    },
    resumen: { recientes: 'Recent orders', ultimos: 'Last', noOrders: 'No orders yet. When a guest orders, it will appear here live.', topDishes: 'Top dishes', noTop: 'No data yet.', ventasCanal: 'Sales by channel', cocinaBarra: 'Kitchen vs Bar', platos: 'dishes' },
    station: { cocina: 'Kitchen', barra: 'Bar', salon: 'Floor' },
    mon: {
      enCola: 'queued', preparando: 'in progress', listo: 'ready', masAntigua: 'oldest', flujo: 'Live flow', soloLectura: 'read only',
      sinComandas: 'No active tickets right now.', atencion: 'Needs your attention', bajoControl: 'All under control', sinExceso: 'No ticket is over its target time.',
      tranquila: 'Quiet', retrasada: 'Behind', cargada: 'Loaded', alDia: 'On track', unassigned: 'Unassigned',
      stageEnCola: 'Queued', stagePrep: 'In progress', stageListo: 'Ready · unserved',
      kActivas: 'Active tickets', kCocina: 'In kitchen', kBarra: 'At the bar', kListo: 'Ready unserved', kAlertas: 'Alerts',
      stBarra: 'Bar', stMix: 'Kitchen + Bar', stCocina: 'Kitchen',
      lleva: 'has been', minEn: 'min in', listoSinServir: 'ready and unserved for', feedCocinaBarra: 'kitchen and bar',
    },
    kds: {
      recibido: 'Received', enPrep: 'In progress', listoServir: 'Ready · to serve', cancelado: 'Cancelled',
      capCola: 'queued', capPrep: 'in progress', capListo: 'ready',
      readyIn: 'ready ·', waiting: 'min waiting', aceptar: 'Accept →', marcarListo: 'Mark ready ✓',
      regresarRecibido: '↩ Back to Ordered', regresarPrep: '↩ Back to On the fire',
      cancelHint: 'Cancel ticket', motivoIntro: '— note the reason for the team:', motivoPh: 'E.g. wrong doneness, fix the side…', regresar: 'Send ticket back', cancel: 'Cancel',
      cancelConfirm: 'Cancel this ticket? It won’t be prepared.', siCancelar: 'Yes, cancel', no: 'No', cancelLink: 'Cancel ticket',
      canceladoBadge: 'CANCELLED', canceladoPor: 'Cancelled by', empty1: 'Kitchen all caught up', empty2: 'No pending tickets. New ones land in the Ordered lane.',
    },
    mesero: {
      noOfrecer: 'Menu alerts', sinServicios: 'No active checks', sinServicios2: 'Here you’ll see each table: when to pick it up and when to charge it.',
      decisionIntro: 'Some dishes are ready and others are still in the kitchen.', preguntaComensal: 'Ask the guest:', servirListo: 'Serve ready now', under: 'under', esperarTodo: 'Wait for everything',
      holdMsg: 'Waiting for the kitchen: it all goes out together', servirYa: 'Serve now',
      servirListos: 'Serve ready', entregarRepartidor: 'Hand to courier', entregarCliente: 'Hand to guest',
      cobrarMesa: 'Charge table', cobrarPedido: 'Charge order', cuentaMesa: 'Table check', totalPedido: 'Order total',
      each: (x) => x + ' per person', attend: 'Needs you now', attendSub: 'Serve or charge', attendNone: 'Nothing to serve or charge right now.', prep: 'In progress', prepSub: 'Longest wait first', seat: (n) => 'Seat ' + n,
      servida: 'Served', entregada: 'Delivered', cobrar: 'Charge', comoPaga: 'how do they pay?', cancel: 'Cancel',
      kindTakeaway: 'Takeout, counter pickup', serve: 'Serve', serveAria: (d) => 'Serve ' + d,
      said: { served: (d, t) => `${t}: ${d} served`, servedAll: (t) => `${t}: ready dishes served`, hold: (t) => `${t}: everything goes out together`, now: (t) => `${t}: you can serve what’s ready`, paid: (t, x, m) => `${t}: ${x} charged, ${m}` },
      st: { served: 'Served', ready: 'Ready', prep: 'Preparing', queue: 'Queued' },
      stN: { served: (n) => n + ' served', ready: (n) => n + ' ready', prep: (n) => n + ' preparing', queue: (n) => n + ' queued' },
      countBar: (n) => n + (n === 1 ? ' drink' : ' drinks'),
    },
    reservas: { cliente: 'Guest', fechaHora: 'Date · time', personas: 'Guests', mesa: 'Table', codigo: 'Code', empty: 'No reservations on file yet.' },
    mesas: { platos: 'Dishes', bebidas: 'Drinks', sinBebidas: 'No drinks', cuentaMesa: 'Table check', libres: 'free', ocupadas: 'taken', porEntregar: 'to serve', todoEntregado: 'All served', pend: 'pend.', servida: 'Served', reservada: 'Reserved', libre: 'Free', entregado: 'Served ✓', listoServir: 'Ready · serve', enBarra: 'At the bar', enCocina: 'In kitchen' },
    menu: { categoria: 'Category', precio: 'Price', disponibilidad: 'Availability', limitar: 'Limit #', marcarAgotado: 'Mark sold out', agotar: 'Sold out', disponible: 'Available', reponer: 'Restock', agotado: 'Sold out', quedan: 'Left:', plato: 'Dish', trago: 'Drink / beverage', barraTag: 'Bar', cocinaTag: 'Kitchen' },
    equipo: { tocaIntro1: 'Tap a team member', tocaIntro2: 'to see their shift performance — how much each server charged, the chef’s kitchen times and the bar rounds.', desempenoHoy: 'today’s performance', sinActividad: 'No activity logged today.' },
    histc: { intro1: 'Tickets you already fired today.', recuperarWord: 'Recover', intro2: 'if you marked one ready by mistake — it goes back to the kitchen line as “In progress”.', comandasDesp: 'Tickets fired', platosDesp: 'Dishes fired', esperaMedia: 'Avg wait', coccionMedia: 'Avg cook time', empty1: 'You haven’t fired any dishes today', empty2: 'Every ticket you mark ready will show up here.', espero: 'waited', coccion: 'cook', platos: 'dishes', recuperar: 'Recover' },
    histb: { intro1: 'Rounds you already served today.', recuperarWord: 'Recover', intro2: 'if you marked one ready by mistake — it goes back to the bar as “In progress”.', rondasServ: 'Rounds served', bebidasServ: 'Drinks served', prepMedia: 'Avg prep', empty1: 'You haven’t served any drinks today', empty2: 'Every round you mark ready will show up here.', bebidas: 'drinks', recuperar: 'Recover' },
    histm: { mesasCobradas: 'Bills charged', cobrado: 'Charged', empty: 'No activity this shift', platos: 'Dishes', bebidas: 'Drinks', comensales: 'guests' },
    caja: {
      ventasCobradas: 'Sales charged', tickets: 'Tickets', ticketProm: 'Average ticket', propina: 'Est. 10% tip',
      ventasMetodo: 'Sales by payment method', arqueoEfectivo: 'Cash reconciliation', fondoInicial: 'Starting float (USD)', efectivoContado: 'Cash counted (USD)',
      fondoRow: 'Starting float', ventasEfvt: '+ Cash sales', efvtEsperado: 'Cash expected in drawer',
      cuadrada: 'Drawer balances', sobrante: 'Over', faltante: 'Short',
      corteConfirm: 'The day will be archived, the event history will reset and the drawer will be ready for the next shift. Confirm the close?', siCerrar: 'Yes, close the drawer', cancel: 'Cancel', cerrarCaja: 'Close drawer · Z-report',
      cortesHist: 'Close history', sinCortes: 'You haven’t done any cash close yet.', cerradoPor: 'Closed by', ticketsWord: 'tickets',
    },
    member: {
      cobradoHoy: 'Charged today', mesasCobradas: 'Bills charged', ticketProm: 'Average ticket', comensales: 'Guests', platosEntregados: 'Dishes served', cobrosTurno: 'Shift charges', items: 'items',
      comandasDesp: 'Tickets fired', platosPrep: 'Dishes prepared', coccionProm: 'Avg cook time', esperaProm: 'Avg wait', comandaLenta: 'Slowest ticket', platosDespHead: 'Dishes fired · cook time', espera: 'waited',
      rondasServ: 'Rounds served', bebidasPrep: 'Drinks prepared', prepProm: 'Avg prep', rondaLenta: 'Slowest round', rondasHead: 'Rounds served · prep time', bebidas: 'drinks',
    },
    fin: {
      ingresos: "Today's revenue", ticketsCobrados: 'tickets charged', gastos: "Today's expenses", registros: 'entries', ganancia: 'Net profit', margen: 'margin',
      registrarGasto: 'Log expense', registrarSub: 'Supplies, payroll, utilities, vendors — everything that leaves the drawer.', conceptoPh: 'Item — e.g. Beef 10kg, Server payroll…', agregarGasto: 'Add expense', gastosHoy: "Today's expenses", sinGastos: 'No expenses logged. Add the first one above.', eliminar: 'Delete',
      gastosCategoria: 'Expenses by category', sinDesglosar: 'No expenses to break down yet.', inversion: 'Investment and payback', inversionSub: 'Log your initial investment to track how much you’ve recovered with today’s profit.', inversionInicial: 'Initial investment (USD)', recuperado: 'Recovered with today’s profit',
    },
    rend: {
      empty1: 'No activity logged yet', empty2: 'As kitchen, bar and servers work, you’ll see their performance here.', despachados: 'fired', comandas: 'tickets', prepProm: 'avg prep',
      meseros: 'Servers and tables handled', meserosSub: 'Which tables each server closed today and how much they billed.', sinMesas: 'No tables charged today yet.', actividad: 'Activity by employee', acciones: 'actions',
      mesa: 'table', mesas: 'tables', comensales: 'guests',
    },
    minWord: 'min',
  },
}

export interface Item { name: string; qty: number; cat?: string; price?: number; note?: string }

export interface OrderNote { text: string; by: string; time: string; from: string }

export interface Order {
  code: string; customer?: string; guest?: string; mode?: string; table?: string
  party?: number; total?: number; status?: string; items?: Item[]; time?: string; ts?: number
  note?: OrderNote | null; readyAt?: number | null; deliveredAt?: number
  acceptedAt?: number | null; acceptedBy?: string; cookId?: string
  canceledAt?: number; canceledBy?: string; closed?: boolean; repeat?: boolean; address?: string; window?: string
  off?: number // demo: minutos "de antigüedad" con que se sembró; se re-ancla en cada carga
}

export interface Reservation { code: string; customer?: string; date?: string; iso?: string; time?: string; party?: number; table?: string; zone?: string; status?: string }

export interface EventItem { qty: number; name: string; cat?: string; price?: number; guest?: string }

export interface EventRec {
  type: string; code?: string; staff?: string; role?: string; ts?: number; time?: string
  items?: EventItem[]; count?: number; wait?: number; prep?: number; total?: number
  customer?: string; mode?: string; method?: string; guests?: number; party?: number; table?: string
  from?: string; to?: string; note?: string; cookId?: string; placedAt?: number; acceptedAt?: number; readyAt?: number
}

export interface Corte { id: string; fecha: string; hora: string; cerradoPor: string; cobrado: number; tickets: number; byM: Record<string, number>; fondo: number; contado: number | null; diff: number | null }

export interface Expense { id: string; concepto: string; monto: number; cat: string; ts: number; by: string }

export interface StaffMember { name: string; role: string; pass: string }

export type StaffMap = Record<string, StaffMember>

export interface Staff { email?: string; name: string; role: string; pass?: string }

export interface Zone { name: string; tables: string[] }

export interface MenuSeedItem { name: string; cat: string; price: number }

export interface State {
  staff: Staff | null; view: string; liEmail: string; liPass: string; loginErr: string
  orders: Order[]; reservations: Reservation[]; usersCount: number
  unavail: Record<string, boolean>; stock: Record<string, number>; tick: number; channel: string
  itemStage: Record<string, number>; events: EventRec[]; caja: { fondo: number; contado: string; counts: Record<string, number> }
  tenderFor: string | null; cortes: Corte[]; corteConfirm: boolean; cancelFor: string | null
  now: number; recallFor: string | null; recallNote: string; histOpen: string | null
  tableSel: string | null; memberSel: string | null; serveModes: Record<string, string>
  delivered: Record<string, number>; expenses: Expense[]; inversion: number
  expConcepto: string; expMonto: string; expCat: string
  loadError: boolean; fresh: Record<string, true>; stationFilter: string
}

export const staffSeed: StaffMap = {
  'admin@brasa.example': { name: 'Valeria Rojas', role: 'admin', pass: '1234' },
  'chef@brasa.example': { name: 'Marco Delgado', role: 'chef', pass: '1234' },
  'bar@brasa.example': { name: 'Lucía Ferrer', role: 'bartender', pass: '1234' },
  'mesero@brasa.example': { name: 'Diego Salas', role: 'mesero', pass: '1234' },
}

/* Tonos = los 7 tokens de `.bp` (panelStyles.ts). El modelo nunca lleva un color: lleva el tono y la clase decide. */
export type Tone = 'ink' | 'muted' | 'brass' | 'ember' | 'ok' | 'teja'

export const statusMeta: Record<string, { tone: Tone }> = {
  nuevo: { tone: 'muted' },
  preparando: { tone: 'ember' },
  listo: { tone: 'ok' },
  entregado: { tone: 'muted' },
}

export const ORDER: string[] = ['nuevo', 'preparando', 'listo', 'entregado']

export let EN = false

export const EN_NAMES: Record<string, string> = {"Sopa del día": "Soup of the day", "Ensalada de rúcula": "Arugula salad", "Pan rústico a la brasa": "Grilled rustic bread", "Alitas ahumadas": "Smoked wings", "Queso a la parrilla": "Grilled halloumi", "Hongos al ajillo": "Garlic mushrooms", "Entraña": "Skirt steak", "Costilla ahumada 12 h": "12-hour smoked rib", "Ojo de bife": "Ribeye", "Pollo deshuesado al carbón": "Boneless charcoal chicken", "Chorizo artesanal": "House-made chorizo", "Pesca del día": "Catch of the day", "Parrillada para compartir": "Grill platter to share", "Hamburguesa de la casa": "House burger", "Verduras al rescoldo": "Coal-roasted vegetables", "Flan de la casa": "House flan", "Helado artesanal": "Artisan ice cream", "Brownie tibio": "Warm brownie", "Old Fashioned": "Old Fashioned", "Brisa de playa": "Beach Breeze", "Cuba Libre": "Cuba Libre", "Piña Colada": "Piña Colada", "Tequila Sunrise": "Tequila Sunrise", "Daiquiri de fresa": "Strawberry Daiquiri", "Gin Tonic de la casa": "House Gin & Tonic", "Spritz de la casa": "House Spritz", "Cosmopolitan": "Cosmopolitan", "Mojito": "Mojito", "Margarita": "Margarita", "Highball de la casa": "House highball", "Cerveza rubia de la casa": "House lager", "Cerveza IPA de la casa": "House IPA", "Cerveza ámbar de la casa": "House amber ale", "Cerveza negra de la casa": "House dark beer", "Lager importada": "Imported lager", "Cerveza sin alcohol": "Alcohol-free beer", "Jugo de naranja natural": "Fresh orange juice", "Refresco de maracuyá": "Passion fruit cooler", "Jugo de piña y jengibre": "Pineapple & ginger juice", "Té helado de durazno": "Peach iced tea", "Agua de pepino y menta": "Cucumber & mint water", "Zumo verde": "Green juice", "Entrantes": "Starters", "Parrilla": "Grill", "Principales": "Mains", "Postres": "Desserts", "Cócteles": "Cocktails", "Cervezas": "Beers", "Sin alcohol": "Non-alcoholic", "Vinos": "Wines"}

export const showEmail = (em: string) => (EN && em === 'mesero@brasa.example' ? 'waiter@brasa.example' : em)

export const tn = (s: string) => (EN ? EN_NAMES[s] ?? s : s)

/* Notas de los ítems de las comandas semilla (las escritas a mano por el usuario se muestran tal cual). */
const EN_NOTES: Record<string, string> = { 'porción pequeña': 'small portion', 'sin mantequilla': 'no butter' }
export const tnote = (s: string) => (EN ? EN_NOTES[s.toLowerCase()] ?? s : s)

export const U = (usd: number) => Math.round(usd * 6.9)

export const menuSeed: MenuSeedItem[] = [
  { name: 'Sopa del día', cat: 'Entrantes', price: U(5) }, { name: 'Ensalada de rúcula', cat: 'Entrantes', price: U(4) }, { name: 'Pan rústico a la brasa', cat: 'Entrantes', price: U(3) }, { name: 'Alitas ahumadas', cat: 'Entrantes', price: U(6) }, { name: 'Queso a la parrilla', cat: 'Entrantes', price: U(5) }, { name: 'Hongos al ajillo', cat: 'Entrantes', price: U(5) },
  { name: 'Entraña', cat: 'Parrilla', price: U(13) }, { name: 'Costilla ahumada 12 h', cat: 'Parrilla', price: U(16) }, { name: 'Ojo de bife', cat: 'Parrilla', price: U(20) }, { name: 'Pollo deshuesado al carbón', cat: 'Parrilla', price: U(11) }, { name: 'Chorizo artesanal', cat: 'Parrilla', price: U(6) }, { name: 'Pesca del día', cat: 'Parrilla', price: U(14) },
  { name: 'Parrillada para compartir', cat: 'Principales', price: U(28) }, { name: 'Hamburguesa de la casa', cat: 'Principales', price: U(10) }, { name: 'Verduras al rescoldo', cat: 'Principales', price: U(8) },
  { name: 'Flan de la casa', cat: 'Postres', price: U(3) }, { name: 'Helado artesanal', cat: 'Postres', price: U(3) }, { name: 'Brownie tibio', cat: 'Postres', price: U(3) },
  { name: 'Mojito', cat: 'Cócteles', price: U(6) }, { name: 'Old Fashioned', cat: 'Cócteles', price: U(7) }, { name: 'Brisa de playa', cat: 'Cócteles', price: U(7) }, { name: 'Highball de la casa', cat: 'Cócteles', price: U(6) }, { name: 'Cuba Libre', cat: 'Cócteles', price: U(6) }, { name: 'Piña Colada', cat: 'Cócteles', price: U(6) }, { name: 'Margarita', cat: 'Cócteles', price: U(6) }, { name: 'Tequila Sunrise', cat: 'Cócteles', price: U(6) }, { name: 'Daiquiri de fresa', cat: 'Cócteles', price: U(6) }, { name: 'Gin Tonic de la casa', cat: 'Cócteles', price: U(7) }, { name: 'Spritz de la casa', cat: 'Cócteles', price: U(7) }, { name: 'Cosmopolitan', cat: 'Cócteles', price: U(7) },
  { name: 'Cerveza rubia de la casa', cat: 'Cervezas', price: U(3) }, { name: 'Cerveza IPA de la casa', cat: 'Cervezas', price: U(4) }, { name: 'Cerveza ámbar de la casa', cat: 'Cervezas', price: U(3) }, { name: 'Cerveza negra de la casa', cat: 'Cervezas', price: U(4) }, { name: 'Lager importada', cat: 'Cervezas', price: U(5) }, { name: 'Cerveza sin alcohol', cat: 'Cervezas', price: U(3) },
  { name: 'Jugo de naranja natural', cat: 'Sin alcohol', price: U(3) }, { name: 'Refresco de maracuyá', cat: 'Sin alcohol', price: U(3) }, { name: 'Jugo de piña y jengibre', cat: 'Sin alcohol', price: U(3) }, { name: 'Té helado de durazno', cat: 'Sin alcohol', price: U(2) }, { name: 'Agua de pepino y menta', cat: 'Sin alcohol', price: U(2) }, { name: 'Zumo verde', cat: 'Sin alcohol', price: U(3) },
]

export const barCats: string[] = ['Bar', 'Cócteles', 'Cervezas', 'Vinos', 'Sin alcohol']

export const zonesSeed: Zone[] = [
  { name: 'Salón principal', tables: ['M1', 'M2', 'M3', 'M4', 'M5', 'M6', 'M7', 'M8'] },
  { name: 'Terraza', tables: ['T1', 'T2', 'T3', 'T4', 'T5', 'T6'] },
  { name: 'Barra', tables: ['B1', 'B2', 'B3', 'B4', 'B5', 'B6'] },
  { name: 'Reservado', tables: ['P1', 'P2'] },
]

export function readArr<T = unknown>(k: string): T[] { try { return JSON.parse(localStorage.getItem(k) || '[]') } catch { return [] } }

export function readObj<T = unknown>(k: string): Record<string, T> { try { return JSON.parse(localStorage.getItem(k) || '{}') } catch { return {} } }

/* La plantilla es fija en la demo: una copia guardada por una versión anterior (p. ej. @brasa.bo) dejaba las comandas de acceso sin efecto. */
export function staffOf(): StaffMap { return staffSeed }

export function clock(): string { const d = new Date(); return ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2) }

export function hhmm(ts?: number): string { if (!ts) return ''; const d = new Date(ts); return ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2) }

export function fmtDur(m: number): string { m = Math.max(0, Math.round(m || 0)); if (m < 60) return m + ' min'; const h = Math.floor(m / 60), r = m % 60; return h + 'h ' + ('0' + r).slice(-2) + 'm' }

export function deriveStage(status: string): number { return (status === 'listo' || status === 'entregado') ? 2 : (status === 'preparando' ? 1 : 0) }

export function stages(): Record<string, number> { try { return JSON.parse(localStorage.getItem('brasa_item_stage') || '{}') || {} } catch { return {} } }

export function saveStages(m: Record<string, number>): void { try { localStorage.setItem('brasa_item_stage', JSON.stringify(m)) } catch { /* noop */ } }

export function ensureStages(m: Record<string, number>, o: Order): void { (o.items || []).forEach((it, i) => { const k = o.code + '#' + i; if (m[k] == null) m[k] = deriveStage(o.status || 'nuevo') }) }

export function syncStatus(o: Order, m: Record<string, number>): string {
  const st = (o.items || []).map((it, i) => m[o.code + '#' + i] == null ? deriveStage(o.status || 'nuevo') : m[o.code + '#' + i])
  const allDone = st.length > 0 && st.every(s => s === 2); const anyStarted = st.some(s => s >= 1)
  return allDone ? 'listo' : (anyStarted ? 'preparando' : 'nuevo')
}

/* Envejecimiento del ticket: 0-7 min crema, 8-11 latón («8»), 12 o más ascua («12»). */
export interface TimerMeta { label: string; tone: Tone; flag: string; urgent: boolean }
const ageOf = (min: number): { tone: Tone; flag: string; urgent: boolean } => min >= 12 ? { tone: 'ember', flag: '12', urgent: true } : min >= 8 ? { tone: 'brass', flag: '8', urgent: false } : { tone: 'ink', flag: '', urgent: false }

export function elapsedMeta(ts?: number): TimerMeta {
  const min = Math.max(0, Math.floor((Date.now() - (ts || Date.now())) / 60000))
  return { label: min + '′', ...ageOf(min) }
}

export function liveMeta(ts: number | undefined, endTs: number | null | undefined, nowState: number): TimerMeta {
  const now = endTs || nowState || Date.now()
  const sec = Math.max(0, Math.floor((now - (ts || now)) / 1000)); const mm = Math.floor(sec / 60), ss = sec % 60
  const label = mm + ':' + ('0' + ss).slice(-2); const min = Math.floor(sec / 60)
  return { label, ...ageOf(min) }
}

export function defaultView(role: string): string { return role === 'chef' ? 'cocina' : role === 'bartender' ? 'barra' : role === 'mesero' ? 'board' : 'resumen' }

export function seedStaff(): void { try { localStorage.setItem('brasa_staff', JSON.stringify(staffSeed)) } catch { /* noop */ } }

export function seedDemo(): void {
  try {
    const SEEDV = 'v9'
    // Demo: re-siembra con timestamps frescos si los datos tienen > 8 h, para que
    // los timers de mesa no queden "colgados" mostrando cientos de horas.
    const seedTs = Number(localStorage.getItem('brasa_seed_ts') || 0)
    const stale = Date.now() - seedTs > 8 * 60 * 60 * 1000
    if (localStorage.getItem('brasa_seed_v') !== SEEDV || stale) {
      const mn = (m: number) => Date.now() - m * 60000
      const hm = (m: number) => { const d = new Date(Date.now() - m * 60000); return ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2) }
      const O = (m: number, rest: Partial<Order>): Order => ({ time: hm(m), ts: mn(m), off: m, ...rest } as Order)
      const seedOrders: Order[] = [
        O(7, { code: 'PD-3001', customer: 'Camila Vargas', guest: 'Camila', mode: 'En mesa', table: 'M3', party: 4, total: U(16), status: 'listo', readyAt: mn(2), items: [{ name: 'Hamburguesa de la casa', qty: 1, cat: 'cocina', price: U(10) }, { name: 'Mojito', qty: 1, cat: 'bar', price: U(6) }] }),
        O(7, { code: 'PD-3002', customer: 'Rodrigo Mena', guest: 'Rodrigo', mode: 'En mesa', table: 'M3', party: 4, total: U(31), status: 'preparando', items: [{ name: 'Parrillada para compartir', qty: 1, cat: 'cocina', price: U(28) }, { name: 'Cerveza rubia de la casa', qty: 1, cat: 'bar', price: U(3) }] }),
        O(6, { code: 'PD-3003', customer: 'Lucía Ortiz', guest: 'Lucía', mode: 'En mesa', table: 'M3', party: 4, total: U(17), status: 'preparando', items: [{ name: 'Pesca del día', qty: 1, cat: 'cocina', price: U(14), note: 'sin mantequilla' }, { name: 'Refresco de maracuyá', qty: 1, cat: 'bar', price: U(3) }] }),
        O(6, { code: 'PD-3004', customer: 'Tomás Vargas', guest: 'Tomás', mode: 'En mesa', table: 'M3', party: 4, total: U(13), status: 'nuevo', items: [{ name: 'Pollo deshuesado al carbón', qty: 1, cat: 'cocina', price: U(11), note: 'porción pequeña' }, { name: 'Té helado de durazno', qty: 1, cat: 'bar', price: U(2) }] }),
        O(3, { code: 'PD-3010', customer: 'Pedro Gutiérrez', guest: 'Pedro', mode: 'En mesa', table: 'T5', party: 2, total: U(50), status: 'nuevo', items: [{ name: 'Parrillada para compartir', qty: 1, cat: 'cocina', price: U(28) }, { name: 'Costilla ahumada 12 h', qty: 1, cat: 'cocina', price: U(16) }, { name: 'Cerveza rubia de la casa', qty: 2, cat: 'bar', price: U(3) }] }),
        O(9, { code: 'PD-3012', customer: 'Ana Suárez', guest: 'Ana', mode: 'En mesa', table: 'B2', party: 2, total: U(24), status: 'preparando', items: [{ name: 'Alitas ahumadas', qty: 1, cat: 'cocina', price: U(6) }, { name: 'Highball de la casa', qty: 2, cat: 'bar', price: U(6) }, { name: 'Mojito', qty: 1, cat: 'bar', price: U(6) }] }),
        O(2, { code: 'PD-3014', customer: 'Daniela Roca', guest: 'Daniela', mode: 'En mesa', table: 'M6', party: 2, total: U(29), status: 'nuevo', items: [{ name: 'Entraña', qty: 1, cat: 'cocina', price: U(13) }, { name: 'Queso a la parrilla', qty: 2, cat: 'cocina', price: U(5) }, { name: 'Refresco de maracuyá', qty: 2, cat: 'bar', price: U(3) }] }),
        O(4, { code: 'PD-3020', customer: 'Sofía Careaga', guest: 'Sofía', mode: 'Delivery', address: 'Calle Olmo 1520, 3-B', window: 'asap', total: U(15), status: 'preparando', items: [{ name: 'Chorizo artesanal', qty: 2, cat: 'cocina', price: U(6) }, { name: 'Jugo de piña y jengibre', qty: 1, cat: 'bar', price: U(3) }] }),
        O(5, { code: 'PD-3021', customer: 'Jorge Ríos', guest: 'Jorge', mode: 'Para llevar', total: U(26), status: 'nuevo', items: [{ name: 'Ojo de bife', qty: 1, cat: 'cocina', price: U(20) }, { name: 'Highball de la casa', qty: 1, cat: 'bar', price: U(6) }] }),
        O(16, { code: 'PD-3022', customer: 'Marcelo Vera', guest: 'Marcelo', mode: 'Para llevar', total: U(20), status: 'entregado', items: [{ name: 'Ojo de bife', qty: 1, cat: 'cocina', price: U(20) }] }),
      ]
      // Preserva pedidos "vivos" (los que un cliente agregó vía el sitio: sin `off` y con
      // código no-semilla) para no borrarlos al re-sembrar por cambio de versión.
      let liveKeep: Order[] = []
      try {
        const prev = JSON.parse(localStorage.getItem('brasa_orders') || '[]') as Order[]
        if (Array.isArray(prev)) { const seedCodes = new Set(seedOrders.map(o => o.code)); liveKeep = prev.filter(o => o && typeof o.off !== 'number' && !seedCodes.has(o.code)) }
      } catch { /* noop */ }
      localStorage.setItem('brasa_orders', JSON.stringify(liveKeep.concat(seedOrders)))
      try { localStorage.removeItem('brasa_item_stage'); localStorage.removeItem('brasa_serve_modes') } catch { /* noop */ }
      // Cobros del día ya cerrados (para que Caja, Finanzas y Rendimiento no arranquen en $0).
      const cobro = (m: number, code: string, method: string, table: string, customer: string, party: number, items: { qty: number; name: string; cat: string; usd: number }[]) => ({ type: 'cobro', code, staff: 'Diego Salas', role: 'mesero', method, total: U(items.reduce((a, i) => a + i.qty * i.usd, 0)), customer, mode: table ? 'En mesa' : 'Para llevar', table, party, items: items.map(i => ({ qty: i.qty, name: i.name, cat: i.cat, price: U(i.usd * i.qty), guest: customer })), ts: mn(m), time: hm(m) })
      // Comandas ya despachadas: historial y rendimiento de cocina y barra.
      const done = (m: number, type: 'cocina' | 'barra', code: string, customer: string, mode: string, wait: number, prep: number, items: [number, string][]) => ({ type, code, customer, mode, wait, prep, staff: type === 'cocina' ? 'Marco Delgado' : 'Lucía Ferrer', cookId: type === 'cocina' ? 'chef@brasa.example' : 'bar@brasa.example', role: type === 'cocina' ? 'chef' : 'bartender', items: items.map(([qty, name]) => ({ qty, name })), count: items.reduce((a, [q]) => a + q, 0), ts: mn(m), time: hm(m) })
      const entrega = (m: number, code: string, customer: string, count: number) => ({ type: 'entrega', code, staff: 'Diego Salas', role: 'mesero', customer, mode: code.startsWith('MESA') ? 'En mesa' : 'Para llevar', items: [], count, ts: mn(m), time: hm(m) })
      const gasto = (m: number, id: string, concepto: string, cat: string, usd: number) => ({ id, concepto, monto: U(usd), cat, ts: mn(m), by: 'Valeria Rojas' })
      if (!localStorage.getItem('brasa_expenses')) localStorage.setItem('brasa_expenses', JSON.stringify([gasto(70, 'G1', EN ? 'Fresh vegetables' : 'Verdura fresca', 'Insumos', 24), gasto(95, 'G2', EN ? 'Ice and charcoal' : 'Hielo y carbón', 'Proveedores', 14)]))
      try {
        localStorage.setItem('brasa_events', JSON.stringify([
          cobro(12, 'MESA-M1', 'Efectivo', 'M1', 'Castro', 3, [{ qty: 1, name: 'Parrillada para compartir', cat: 'cocina', usd: 28 }, { qty: 3, name: 'Cerveza rubia de la casa', cat: 'bar', usd: 3 }]),
          cobro(25, 'MESA-T2', 'Tarjeta', 'T2', 'Martín Aguirre', 2, [{ qty: 2, name: 'Ojo de bife', cat: 'cocina', usd: 20 }, { qty: 2, name: 'Mojito', cat: 'bar', usd: 6 }, { qty: 1, name: 'Flan de la casa', cat: 'cocina', usd: 3 }]),
          cobro(40, 'PD-3030', 'QR', '', 'Valeria Núñez', 1, [{ qty: 1, name: 'Hamburguesa de la casa', cat: 'cocina', usd: 10 }, { qty: 1, name: 'Refresco de maracuyá', cat: 'bar', usd: 3 }]),
          done(2, 'cocina', 'PD-3001', 'Camila Vargas', 'En mesa', 1, 4, [[1, 'Hamburguesa de la casa']]),
          done(9, 'cocina', 'PD-3022', 'Marcelo Vera', 'Para llevar', 1, 6, [[1, 'Ojo de bife']]),
          done(3, 'barra', 'PD-3001', 'Camila Vargas', 'En mesa', 0, 4, [[1, 'Mojito']]),
          done(31, 'cocina', 'MESA-M1', 'Castro', 'En mesa', 2, 11, [[1, 'Parrillada para compartir']]),
          done(36, 'barra', 'MESA-M1', 'Castro', 'En mesa', 0, 3, [[3, 'Cerveza rubia de la casa']]),
          done(47, 'cocina', 'PD-3030', 'Valeria Núñez', 'Para llevar', 1, 7, [[1, 'Hamburguesa de la casa']]),
          done(55, 'barra', 'MESA-T2', 'Martín Aguirre', 'En mesa', 0, 5, [[2, 'Mojito']]),
          done(48, 'cocina', 'MESA-T2', 'Martín Aguirre', 'En mesa', 1, 9, [[2, 'Ojo de bife'], [1, 'Flan de la casa']]),
          done(52, 'barra', 'PD-3030', 'Valeria Núñez', 'Para llevar', 0, 2, [[1, 'Refresco de maracuyá']]),
          entrega(29, 'MESA-M1', 'Castro', 4), entrega(46, 'MESA-T2', 'Martín Aguirre', 5), entrega(45, 'PD-3030', 'Valeria Núñez', 2),
        ]))
      } catch { /* noop */ }
      localStorage.setItem('brasa_seed_v', SEEDV)
      localStorage.setItem('brasa_seed_ts', String(Date.now()))
    }
    if (!localStorage.getItem('brasa_reservations')) {
      localStorage.setItem('brasa_reservations', JSON.stringify([
        { code: 'BR-4835', customer: 'Reyes', date: 'Mañana', time: '13:30', party: 8, table: 'P1', zone: 'Reservado', status: 'confirmada' },
        { code: 'BR-4830', customer: 'Jorge Mendoza', date: 'Hoy', time: '21:30', party: 2, table: 'T2', zone: 'Terraza', status: 'confirmada' },
        { code: 'BR-4821', customer: 'Camila Vargas', date: 'Hoy', time: '21:00', party: 4, table: 'M3', zone: 'Salón principal', status: 'confirmada' },
      ]))
    }
  } catch { /* noop */ }
}

export function reanchorSeed(): void {
  try {
    const raw = localStorage.getItem('brasa_orders'); if (!raw) return
    const arr = JSON.parse(raw) as Order[]; if (!Array.isArray(arr)) return
    const now = Date.now(); let changed = false
    for (const o of arr) {
      if (typeof o.off !== 'number') continue
      const ts = now - o.off * 60000
      if (o.ts === ts) continue
      const delta = ts - (o.ts || ts)
      if (typeof o.readyAt === 'number') o.readyAt += delta
      if (typeof o.acceptedAt === 'number') o.acceptedAt += delta
      o.ts = ts
      const d = new Date(ts); o.time = ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2)
      changed = true
    }
    if (changed) localStorage.setItem('brasa_orders', JSON.stringify(arr))
  } catch { /* noop */ }
}

export function makeInitialState(): State {
  return {
    staff: null, view: '', liEmail: '', liPass: '', loginErr: '', orders: [], reservations: [], usersCount: 0,
    unavail: {}, stock: { 'Highball de la casa': 3, 'Pesca del día': 0 }, tick: 0, channel: 'all', itemStage: {}, events: [],
    caja: { fondo: Math.round(100 * 6.9), contado: '', counts: {} }, tenderFor: null, cortes: [], corteConfirm: false, cancelFor: null, now: Date.now(),
    recallFor: null, recallNote: '', histOpen: null, tableSel: null, memberSel: null, serveModes: {}, delivered: {},
    expenses: [], inversion: 0, expConcepto: '', expMonto: '', expCat: 'Insumos', loadError: false, fresh: {}, stationFilter: 'all',
  }
}

export type ChangeEv<T = HTMLInputElement> = { target: { value: string } } & React.ChangeEvent<T>

export const setEN = (v: boolean) => { EN = v }
