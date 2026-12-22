'use client'

import { useReducer, useState, useRef, useEffect } from 'react'
import { useVisibleInterval } from '../useVisibleInterval'
import { DemoLang } from '../types'
import { CONTENT, ChangeEv, Corte, setEN, EventItem, EventRec, Expense, Item, MenuSeedItem, Order, Tone, Reservation, State, barCats, clock, defaultView, deriveStage, ensureStages, fmtDur, hhmm, liveMeta, makeInitialState, menuSeed, readArr, readObj, reanchorSeed, saveStages, seedDemo, seedStaff, showEmail, staffOf, stages, statusMeta, syncStatus, tn, tnote, zonesSeed } from './panelShared'

let BOOTED = false /* una sola entrada por carga de página, aunque el panel se monte otra vez */

export function useBrasaPanel({ lang }: { lang: DemoLang }) {
  const c = CONTENT[lang]
  const es = lang === 'es'
  setEN(lang === 'en')
  // Precios siempre en USD (los números base del menú se convierten al formatear, factor fijo).
  const money = (n: number): string => '$' + Math.round(n / 6.9).toLocaleString('en-US')
  const md = (m?: string): string => (m && c.modeLabels[m]) || m || ''
  // Delivery: «20:00–21:00 · dirección» (la ventana primero para que la elipsis corte la calle, no la hora).
  const dlv = (o: Order): string => (o.mode === 'Delivery' && o.address) ? ((o.window && o.window !== 'asap') ? o.window.replace(/(\d+)-(\d+)/, '$1:00–$2:00') : (es ? 'Lo antes posible' : 'ASAP')) + ' · ' + o.address : ''
  const payLabel = (m?: string): string => (m && c.pay[m]) || m || ''
  const [, bump] = useReducer((x: number) => x + 1, 0)
  /* «Entrada del riel»: una sola vez por carga de página, justo tras el acceso. Termina a los 1500 ms o en el primer cambio de vista y no vuelve a empezar hasta recargar. */
  const [boot, setBoot] = useState(false)
  /* Cargando: la primera vez tras el acceso (mínimo 400 ms visible para no parpadear). */
  const [loading, setLoading] = useState(false)
  const [online, setOnline] = useState(true)
  const [back, setBack] = useState(false)
  const stateRef = useRef<State>(makeInitialState())
  const seenRef = useRef<Set<string> | null>(null)

  const setState = (patch: Partial<State> | ((s: State) => Partial<State>)) => {
    const p = typeof patch === 'function' ? patch(stateRef.current) : patch
    stateRef.current = { ...stateRef.current, ...p }
    bump()
  }

  /* ---------- carga / eventos ---------- */
  /* Lectura estricta: un JSON roto o de otra forma es un error visible (banda con «Reintentar»), no datos viejos. */
  const readStrict = <T,>(k: string): T[] => { const raw = localStorage.getItem(k); if (!raw) return []; const j = JSON.parse(raw); if (!Array.isArray(j)) throw new Error('shape:' + k); return j as T[] }
  const load = () => {
    try {
      const orders = readStrict<Order>('brasa_orders'); const reservations = readStrict<Reservation>('brasa_reservations'); const events = readStrict<EventRec>('brasa_events'); const cortes = readStrict<Corte>('brasa_cortes')
      // Comandas que no estaban en la lectura anterior: «se imprimen» (la primera lectura no cuenta, la cubre la entrada).
      const seen = seenRef.current; const codes = orders.map(o => o.code)
      const fresh: Record<string, true> = {}; if (seen) codes.forEach(k => { if (!seen.has(k)) fresh[k] = true }); seenRef.current = new Set(codes)
      setState({ orders, reservations, usersCount: Object.keys(readObj('brasa_users')).length, events, cortes, loadError: false, fresh, tick: stateRef.current.tick + 1 })
    } catch { setState({ orders: [], reservations: [], events: [], cortes: [], loadError: true, fresh: {}, tick: stateRef.current.tick + 1 }) }
  }
  const logEvent = (ev: Partial<EventRec>) => { try { const arr = readArr<EventRec>('brasa_events'); arr.unshift({ ...ev, ts: Date.now(), time: clock() } as EventRec); localStorage.setItem('brasa_events', JSON.stringify(arr)) } catch { /* noop */ } load() }
  const refresh = () => { load() }
  const loadFin = () => { try { const ex = JSON.parse(localStorage.getItem('brasa_expenses') || '[]'); const inv = parseInt(localStorage.getItem('brasa_inversion') || '0', 10) || 0; setState({ expenses: Array.isArray(ex) ? ex : [], inversion: inv }) } catch { /* noop */ } }

  /* ---------- sesión ---------- */
  const onLiEmail = (e: ChangeEv) => setState({ liEmail: e.target.value })
  const onLiPass = (e: ChangeEv) => setState({ liPass: e.target.value })
  const doLogin = () => { const em = (stateRef.current.liEmail || '').trim().toLowerCase().replace('waiter@', 'mesero@'); const st = staffOf()[em]; if (!st || st.pass !== stateRef.current.liPass) { setState({ loginErr: c.loginErr }); return } try { localStorage.setItem('brasa_staff_session', em) } catch { /* noop */ } setState({ staff: { email: em, ...st }, view: defaultView(st.role), loginErr: '', liPass: '' }); load(); startBoot() }
  const quick = (em: string) => { const st = staffOf()[em]; if (!st) return; try { localStorage.setItem('brasa_staff_session', em) } catch { /* noop */ } setState({ staff: { email: em, ...st }, view: defaultView(st.role), loginErr: '' }); load(); startBoot() }
  const pickRole = (em: string) => setState({ liEmail: em, liPass: '1234', loginErr: '' })
  const logout = () => { try { localStorage.removeItem('brasa_staff_session') } catch { /* noop */ } setState({ staff: null, view: '', liEmail: '', liPass: '', stationFilter: 'all' }) }
  const startBoot = () => { if (BOOTED) return; BOOTED = true; setBoot(true); setLoading(true); setTimeout(() => setLoading(false), 400); setTimeout(() => setBoot(false), 1500) }
  const go = (v: string) => { setBoot(false); setState({ view: v }) }

  /* ---------- órdenes / cocina / barra ---------- */
  const setStock = (name: string, val: number | null) => { const s = { ...stateRef.current.stock }; if (val == null) delete s[name]; else s[name] = Math.max(0, val | 0); setState({ stock: s }) }
  const markOut = (name: string) => { setStock(name, 0) }
  const limitStock = (name: string) => { setStock(name, 6) }
  const restock = (name: string) => { setStock(name, null) }
  const stepStock = (name: string, d: number) => { const cur = stateRef.current.stock[name]; const base = (typeof cur === 'number' ? cur : 0); setStock(name, base + d) }
  const setChannel = (c: string) => setState({ channel: c })
  const setStationFilter = (k: string) => setState({ stationFilter: k })
  const bumpTo = (code: string, to: string) => { const orders = readArr<Order>('brasa_orders'); const ix = orders.findIndex(o => o.code === code); if (ix < 0) return; const patch: Order = { ...orders[ix], status: to }; if (to === 'listo' && !patch.readyAt) patch.readyAt = Date.now(); if (to === 'entregado' && !patch.deliveredAt) patch.deliveredAt = Date.now(); orders[ix] = patch; try { localStorage.setItem('brasa_orders', JSON.stringify(orders)) } catch { /* noop */ } load() }
  const finishStation = (code: string, station: string) => { const orders = readArr<Order>('brasa_orders'); const ix = orders.findIndex(x => x.code === code); if (ix < 0) return; const o = orders[ix]; const m = stages(); ensureStages(m, o); (o.items || []).forEach((it, i) => { const isBar = (it.cat || 'cocina') === 'bar'; if ((station === 'bar') === isBar) m[code + '#' + i] = 2 }); saveStages(m); const ns = syncStatus(o, m); const patch: Order = { ...o, status: ns }; if (ns === 'listo' && !patch.readyAt) patch.readyAt = Date.now(); if (ns !== 'listo') patch.readyAt = null; orders[ix] = patch; try { localStorage.setItem('brasa_orders', JSON.stringify(orders)) } catch { /* noop */ } load() }
  const logStationDone = (o: Order, station: string) => {
    const nowT = Date.now(); const staff = stateRef.current.staff
    if (station === 'bar') { const items = (o.items || []).filter(i => (i.cat || 'cocina') === 'bar'); if (!items.length) return; const prep = Math.max(0, Math.round((nowT - (o.ts || nowT)) / 60000)); logEvent({ type: 'barra', code: o.code, staff: staff ? staff.name : '', role: 'bartender', items: items.map(i => ({ qty: i.qty, name: tn(i.name) })), count: items.reduce((s, i) => s + (i.qty || 1), 0), prep, customer: o.customer || c.guest, mode: o.mode || '' }) }
    else { const items = (o.items || []).filter(i => (i.cat || 'cocina') !== 'bar'); if (!items.length) return; const placed = o.ts || nowT; const accepted = o.acceptedAt || placed; const wait = Math.max(0, Math.round((accepted - placed) / 60000)); const prep = Math.max(0, Math.round((nowT - accepted) / 60000)); logEvent({ type: 'cocina', code: o.code, staff: staff ? staff.name : '', cookId: o.cookId || (staff && staff.email) || '', role: 'chef', items: items.map(i => ({ qty: i.qty, name: tn(i.name) })), count: items.reduce((s, i) => s + (i.qty || 1), 0), wait, prep, placedAt: placed, acceptedAt: accepted, readyAt: nowT, customer: o.customer || c.guest, mode: o.mode || '' }) }
  }
  const recallOrder = (code: string) => { const ev = readArr<EventRec>('brasa_events'); for (let i = ev.length - 1; i >= 0; i--) { if ((ev[i].type === 'cocina' || ev[i].type === 'barra') && ev[i].code === code) { ev.splice(i, 1); break } } try { localStorage.setItem('brasa_events', JSON.stringify(ev)) } catch { /* noop */ } const orders = readArr<Order>('brasa_orders'); const ix = orders.findIndex(o => o.code === code); if (ix >= 0) { const o = orders[ix]; const m = stages(); ensureStages(m, o); (o.items || []).forEach((it, i) => { m[code + '#' + i] = 1 }); saveStages(m); orders[ix] = { ...o, status: 'preparando', closed: false, readyAt: null }; try { localStorage.setItem('brasa_orders', JSON.stringify(orders)) } catch { /* noop */ } } load() }
  const closeService = (code: string) => { const orders = readArr<Order>('brasa_orders'); const ix = orders.findIndex(o => o.code === code); if (ix < 0) return; orders[ix] = { ...orders[ix], status: 'entregado', closed: true }; try { localStorage.setItem('brasa_orders', JSON.stringify(orders)) } catch { /* noop */ } load() }
  /* Estaciones de una comanda: el chef avanza su cocina, el bartender su barra y el admin las que tenga la comanda (o la elegida en el filtro). */
  const stationsOf = (o: Order, only?: string): string[] => { const staff = stateRef.current.staff; if (only && only !== 'all') return [only]; if (staff && staff.role === 'bartender') return ['bar']; if (staff && staff.role === 'chef') return ['cocina']; const its = o.items || []; const out: string[] = []; if (its.some(i => (i.cat || 'cocina') !== 'bar')) out.push('cocina'); if (its.some(i => (i.cat || 'cocina') === 'bar')) out.push('bar'); return out }
  const stationAccept = (o: Order, station?: string) => { const staff = stateRef.current.staff; const sts = stationsOf(o, station); const orders = readArr<Order>('brasa_orders'); const ix = orders.findIndex(x => x.code === o.code); if (ix < 0) return; const m = stages(); ensureStages(m, orders[ix]); (orders[ix].items || []).forEach((it, i) => { const st = (it.cat || 'cocina') === 'bar' ? 'bar' : 'cocina'; if (sts.indexOf(st) >= 0) { const k = o.code + '#' + i; if ((m[k] || 0) < 1) m[k] = 1 } }); saveStages(m); const extra: Partial<Order> = sts.indexOf('cocina') >= 0 ? { acceptedAt: Date.now(), acceptedBy: staff ? staff.name : '', cookId: (staff && staff.email) || '' } : {}; orders[ix] = { ...orders[ix], status: syncStatus(orders[ix], m), ...extra }; try { localStorage.setItem('brasa_orders', JSON.stringify(orders)) } catch { /* noop */ } load() }
  const askCancel = (code: string) => { setState({ cancelFor: code }) }
  const noCancel = () => setState({ cancelFor: null })
  const askRecall = (code: string) => { setState({ recallFor: code, recallNote: '' }) }
  const noRecall = () => setState({ recallFor: null, recallNote: '' })
  const setRecallNote = (e: ChangeEv<HTMLTextAreaElement>) => setState({ recallNote: e.target.value })
  /* Devolver: además de la nota, las etapas de esa estación vuelven (a pedido = 0, a en fuego = 1); sin esto la comanda se quedaba en su riel. */
  const doRecall = (o: Order, to: string, station?: string) => { const orders = readArr<Order>('brasa_orders'); const ix = orders.findIndex(x => x.code === o.code); if (ix < 0) return; const note = (stateRef.current.recallNote || '').trim(); const staff = stateRef.current.staff; const sts = stationsOf(o, station); const m = stages(); ensureStages(m, orders[ix]); (orders[ix].items || []).forEach((it, i) => { const st = (it.cat || 'cocina') === 'bar' ? 'bar' : 'cocina'; if (sts.indexOf(st) >= 0) m[o.code + '#' + i] = to === 'nuevo' ? 0 : 1 }); saveStages(m); const patch: Order = { ...orders[ix], status: syncStatus(orders[ix], m), readyAt: null }; if (to === 'nuevo' && sts.indexOf('cocina') >= 0) { patch.acceptedAt = null } patch.note = { text: note || c.recallDefault, by: staff ? staff.name : '', time: clock(), from: orders[ix].status || '' }; orders[ix] = patch; try { localStorage.setItem('brasa_orders', JSON.stringify(orders)) } catch { /* noop */ } logEvent({ type: 'recall', code: o.code, staff: staff ? staff.name : '', role: staff ? staff.role : 'chef', from: o.status, to, note, customer: o.customer || '', mode: o.mode || '' }); setState({ recallFor: null, recallNote: '' }) }
  const cancelOrder = (o: Order) => { const orders = readArr<Order>('brasa_orders'); const ix = orders.findIndex(x => x.code === o.code); if (ix < 0) return; const staff = stateRef.current.staff; orders[ix] = { ...orders[ix], status: 'cancelado', canceledAt: Date.now(), canceledBy: staff ? staff.name : '' }; try { localStorage.setItem('brasa_orders', JSON.stringify(orders)) } catch { /* noop */ } logEvent({ type: 'cancelado', code: o.code, staff: staff ? staff.name : '', role: staff ? staff.role : '', items: (o.items || []).map(i => ({ qty: i.qty, name: tn(i.name) })), total: o.total || 0, customer: o.customer || '', mode: o.mode || '' }); setState({ cancelFor: null }) }
  const chefReady = (o: Order) => { logStationDone(o, 'cocina'); finishStation(o.code, 'cocina') }
  const barServe = (o: Order) => { logStationDone(o, 'bar'); finishStation(o.code, 'bar') }
  const stationReady = (o: Order, station?: string) => { stationsOf(o, station).forEach(st => { if (st === 'bar') barServe(o); else chefReady(o) }) }
  const meseroDeliver = (o: Order) => { const staff = stateRef.current.staff; logEvent({ type: 'entrega', code: o.code, staff: staff ? staff.name : '', role: 'mesero', items: (o.items || []).map(i => ({ qty: i.qty, name: tn(i.name) })), count: (o.items || []).reduce((s, i) => s + (i.qty || 1), 0), customer: o.customer || c.guest, mode: o.mode || '' }); bumpTo(o.code, 'entregado') }
  const openTender = (code: string) => { setState({ tenderFor: code }) }
  const cancelTender = () => setState({ tenderFor: null })
  const toggleHist = (code: string) => setState(s => ({ histOpen: s.histOpen === code ? null : code }))
  const selectTable = (id: string) => setState(s => ({ tableSel: s.tableSel === id ? null : id }))
  const closeTableDetail = () => setState({ tableSel: null })
  const selectMember = (em: string) => setState(s => ({ memberSel: s.memberSel === em ? null : em }))
  const closeMember = () => setState({ memberSel: null })
  const deliverTable = (os: Order[]) => { (os || []).filter(o => o.status === 'listo').forEach(o => meseroDeliver(o)) }
  const deliverItem = (o: Order, idx: number) => { const key = o.code + '#' + idx; const m = { ...(stateRef.current.delivered || {}) }; m[key] = 1; const allDone = (o.items || []).every((_, i) => m[o.code + '#' + i]); if (allDone) { delete m[o.code + '#' + idx]; (o.items || []).forEach((_, i) => delete m[o.code + '#' + i]); setState({ delivered: m }); try { localStorage.setItem('brasa_delivered', JSON.stringify(m)) } catch { /* noop */ } meseroDeliver(o) } else { setState({ delivered: m }); try { localStorage.setItem('brasa_delivered', JSON.stringify(m)) } catch { /* noop */ } } }
  const setServeMode = (tid: string, mode: string) => { const m = { ...(stateRef.current.serveModes || {}) }; m[tid] = mode; setState({ serveModes: m }); try { localStorage.setItem('brasa_serve_modes', JSON.stringify(m)) } catch { /* noop */ } }
  const chargeTable = (os: Order[], method: string) => { const list = os || []; const total = list.reduce((s, o) => s + (o.total || 0), 0); const guests = [...new Set(list.map(o => o.guest || o.customer || c.guest))]; const first = list[0] || ({} as Order); const label = (first.mode === 'En mesa' && first.table) ? (c.tableWord + ' ' + first.table) : (first.customer || c.guest); const items = list.reduce<EventItem[]>((acc, o) => { (o.items || []).forEach(i => acc.push({ qty: i.qty, name: i.name, cat: i.cat || 'cocina', price: (i.price || 0) * (i.qty || 1), guest: o.guest || o.customer || c.guest })); return acc }, []); const staff = stateRef.current.staff; logEvent({ type: 'cobro', code: (first.table ? ('MESA-' + first.table) : first.code), staff: staff ? staff.name : '', role: 'mesero', method, total, customer: label, mode: first.mode || '', table: first.table || '', party: first.party || guests.length, guests: guests.length, items }); list.forEach(o => closeService(o.code)); setState({ tenderFor: null }) }
  const setFondo = (e: ChangeEv) => { const v = Math.round((parseInt(e.target.value || '0', 10) || 0) * 6.9); setState({ caja: { ...stateRef.current.caja, fondo: v } }) }
  const setContado = (e: ChangeEv) => { setState({ caja: { ...stateRef.current.caja, contado: e.target.value } }) }
  /* Desglose de billetes y monedas: el conteo manda y `contado` (USD) es siempre su suma con 2 decimales. */
  const setCount = (denom: string, n: number) => { const counts = { ...stateRef.current.caja.counts }; const q = Math.max(0, Math.min(9999, Math.round(n) || 0)); if (q) counts[denom] = q; else delete counts[denom]; const cents = Object.keys(counts).reduce((s, k) => s + Math.round(parseFloat(k) * 100) * counts[k], 0); setState({ caja: { ...stateRef.current.caja, counts, contado: cents ? (cents / 100).toFixed(2) : '' } }) }
  const clearCounts = () => setState({ caja: { ...stateRef.current.caja, counts: {}, contado: '' } })
  const setExpConcepto = (e: ChangeEv) => setState({ expConcepto: e.target.value })
  const setExpMonto = (e: ChangeEv) => setState({ expMonto: e.target.value })
  const setExpCat = (c: string) => setState({ expCat: c })
  const setInversion = (e: ChangeEv) => { const v = Math.round((parseInt(e.target.value || '0', 10) || 0) * 6.9); setState({ inversion: v }); try { localStorage.setItem('brasa_inversion', String(v)) } catch { /* noop */ } }
  const addExpense = () => { const c = (stateRef.current.expConcepto || '').trim(); const m = Math.round((parseFloat(stateRef.current.expMonto || '0') || 0) * 6.9); if (!c || m <= 0) return; const staff = stateRef.current.staff; const ex: Expense[] = [{ id: 'G' + Date.now(), concepto: c, monto: m, cat: stateRef.current.expCat || 'Insumos', ts: Date.now(), by: staff ? staff.name : '' }, ...(stateRef.current.expenses || [])]; setState({ expenses: ex, expConcepto: '', expMonto: '' }); try { localStorage.setItem('brasa_expenses', JSON.stringify(ex)) } catch { /* noop */ } }
  const removeExpense = (id: string) => { const ex = (stateRef.current.expenses || []).filter(x => x.id !== id); setState({ expenses: ex }); try { localStorage.setItem('brasa_expenses', JSON.stringify(ex)) } catch { /* noop */ } }
  const askCorte = () => setState({ corteConfirm: true })
  const cancelCorte = () => setState({ corteConfirm: false })
  const corteZ = () => { const ev = readArr<EventRec>('brasa_events'); const cobros = ev.filter(e => e.type === 'cobro'); const methods = ['Efectivo', 'Tarjeta', 'QR']; const byM: Record<string, number> = {}; methods.forEach(m => byM[m] = 0); cobros.forEach(e => { byM[e.method || 'Efectivo'] += (e.total || 0) }); const cobrado = methods.reduce((s, m) => s + byM[m], 0); const fondo = stateRef.current.caja.fondo || 0; const cont = parseFloat(stateRef.current.caja.contado); const hasC = !isNaN(cont); const esperado = fondo + byM['Efectivo']; const now = new Date(); const pad = (n: number) => ('0' + n).slice(-2); const corte: Corte = { id: 'Z-' + now.getTime().toString().slice(-6), fecha: pad(now.getDate()) + '/' + pad(now.getMonth() + 1) + '/' + now.getFullYear(), hora: pad(now.getHours()) + ':' + pad(now.getMinutes()), cerradoPor: stateRef.current.staff ? stateRef.current.staff!.name : '—', cobrado, tickets: cobros.length, byM, fondo, contado: hasC ? cont : null, diff: hasC ? (cont - esperado) : null }; const arr = readArr<Corte>('brasa_cortes'); arr.unshift(corte); try { localStorage.setItem('brasa_cortes', JSON.stringify(arr)); localStorage.setItem('brasa_events', '[]') } catch { /* noop */ } setState({ corteConfirm: false, caja: { fondo: stateRef.current.caja.fondo, contado: '', counts: {} } }); load() }

  interface MemberKpi { label: string; value: string; tone: Tone }
  interface MemberMethod { label: string; icon: string; tone: Tone; value: string }
  interface MemberRow { id: number | undefined; label: string; method: string; total: string; time: string; count: string }
  interface MemberDetail { email: string; name: string; initial: string; role: string; roleLabel: string; close: () => void; kind: string; kpis: MemberKpi[]; methods: MemberMethod[] | null; rows: MemberRow[]; rowsEmpty: boolean; rowsHas: boolean; rowHead: string }
  const buildMember = (email: string): MemberDetail | null => {
    const st = staffOf(); const p = st[email]; if (!p) return null
    const name = p.name, role = p.role; const initial = (name || '?').charAt(0)
    const roleLabel = c.roleMeta[role] || role || ''
    const mine = (stateRef.current.events || []).filter(e => e.staff === name)
    const base = { email, name, initial, role, roleLabel, close: closeMember }
    if (role === 'mesero') {
      const cobros = mine.filter(e => e.type === 'cobro'); const entregas = mine.filter(e => e.type === 'entrega')
      const ventas = cobros.reduce((s, e) => s + (e.total || 0), 0); const tickets = cobros.length; const prom = tickets ? ventas / tickets : 0
      const byM: Record<string, number> = { Efectivo: 0, Tarjeta: 0, QR: 0 }; cobros.forEach(e => { if (byM[e.method || ''] != null) byM[e.method || ''] += (e.total || 0) })
      const comensales = cobros.reduce((s, e) => s + (e.guests || e.party || 1), 0); const platos = entregas.reduce((s, e) => s + (e.count || 0), 0)
      const kpis: MemberKpi[] = [{ label: c.member.cobradoHoy, value: money(ventas), tone: 'ok' }, { label: c.member.mesasCobradas, value: String(tickets), tone: 'ink' }, { label: c.member.ticketProm, value: money(Math.round(prom)), tone: 'ink' }, { label: c.member.comensales, value: String(comensales), tone: 'ink' }, { label: c.member.platosEntregados, value: String(platos), tone: 'brass' }]
      const methods: MemberMethod[] = ([['Efectivo', '💵', 'ok'], ['Tarjeta', '💳', 'brass'], ['QR', '📲', 'muted']] as const).map(([k, ic, tn_]) => ({ label: payLabel(k), icon: ic, tone: tn_ as Tone, value: money(byM[k] || 0) }))
      const rows: MemberRow[] = cobros.map(e => ({ id: e.ts, label: e.customer || c.guest, method: payLabel(e.method) || '—', total: money(e.total || 0), time: e.time || hhmm(e.ts), count: String((e.items || []).reduce((s, i) => s + (i.qty || 1), 0)) + ' ' + c.member.items }))
      return { ...base, kind: 'mesero', kpis, methods, rows, rowsEmpty: rows.length === 0, rowsHas: rows.length > 0, rowHead: c.member.cobrosTurno }
    }
    if (role === 'chef') {
      const cs = mine.filter(e => e.type === 'cocina'); const desp = cs.length; const platos = cs.reduce((s, e) => s + (e.count || 0), 0)
      const prepProm = desp ? cs.reduce((s, e) => s + (e.prep || 0), 0) / desp : 0; const waitProm = desp ? cs.reduce((s, e) => s + (e.wait || 0), 0) / desp : 0
      let slow: EventRec | null = null; cs.forEach(e => { if (!slow || (e.prep || 0) > (slow.prep || 0)) slow = e })
      const slowPrep = slow ? (slow as EventRec).prep || 0 : 0
      const kpis: MemberKpi[] = [{ label: c.member.comandasDesp, value: String(desp), tone: 'ink' }, { label: c.member.platosPrep, value: String(platos), tone: 'brass' }, { label: c.member.coccionProm, value: fmtDur(prepProm), tone: 'ok' }, { label: c.member.esperaProm, value: fmtDur(waitProm), tone: 'ink' }, { label: c.member.comandaLenta, value: slow ? fmtDur(slowPrep) : '—', tone: 'ember' }]
      const rows: MemberRow[] = cs.map(e => ({ id: e.ts, label: (e.items || []).map(i => (i.qty > 1 ? i.qty + '× ' : '') + tn(i.name)).join(', '), method: e.customer || c.guest, total: fmtDur(e.prep || 0), time: e.time || hhmm(e.ts), count: c.member.espera + ' ' + fmtDur(e.wait || 0) }))
      return { ...base, kind: 'chef', kpis, methods: null, rows, rowsEmpty: rows.length === 0, rowsHas: rows.length > 0, rowHead: c.member.platosDespHead }
    }
    const bs = mine.filter(e => e.type === 'barra'); const rondas = bs.length; const bebidas = bs.reduce((s, e) => s + (e.count || 0), 0)
    const prepProm = rondas ? bs.reduce((s, e) => s + (e.prep || 0), 0) / rondas : 0
    let slow: EventRec | null = null; bs.forEach(e => { if (!slow || (e.prep || 0) > (slow.prep || 0)) slow = e })
    const slowPrep = slow ? (slow as EventRec).prep || 0 : 0
    const kpis: MemberKpi[] = [{ label: c.member.rondasServ, value: String(rondas), tone: 'ink' }, { label: c.member.bebidasPrep, value: String(bebidas), tone: 'brass' }, { label: c.member.prepProm, value: fmtDur(prepProm), tone: 'ok' }, { label: c.member.rondaLenta, value: slow ? fmtDur(slowPrep) : '—', tone: 'ember' }]
    const rows: MemberRow[] = bs.map(e => ({ id: e.ts, label: (e.items || []).map(i => (i.qty > 1 ? i.qty + '× ' : '') + tn(i.name)).join(', '), method: e.customer || c.guest, total: fmtDur(e.prep || 0), time: e.time || hhmm(e.ts), count: String(e.count || 0) + ' ' + c.member.bebidas }))
    return { ...base, kind: 'bartender', kpis, methods: null, rows, rowsEmpty: rows.length === 0, rowsHas: rows.length > 0, rowHead: c.member.rondasHead }
  }

  /* ---------- mount / unmount ---------- */
  useEffect(() => {
    seedStaff(); seedDemo(); reanchorSeed()
    try { const sm = localStorage.getItem('brasa_serve_modes'); if (sm) setState({ serveModes: JSON.parse(sm) || {} }) } catch { /* noop */ }
    try { const dv = localStorage.getItem('brasa_delivered'); if (dv) setState({ delivered: JSON.parse(dv) || {} }) } catch { /* noop */ }
    loadFin()
    try { const em = localStorage.getItem('brasa_staff_session'); if (em) { const st = staffOf()[em]; if (st) { setState({ staff: { email: em, ...st }, view: defaultView(st.role) }); startBoot() } } } catch { /* noop */ }
    load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  /* Antes estos dos vivían como `setInterval` crudos dentro del useEffect de montaje y no
     paraban nunca: seguían corriendo con la pestaña en segundo plano. `runOnResume` en ambos
     porque al volver el panel debe refrescarse YA — un poll pausado deja datos de hasta 4s de
     antigüedad y el cronómetro de las comandas mostraría la hora vieja hasta 1s. */
  useEffect(() => {
    setOnline(navigator.onLine)
    let t: ReturnType<typeof setTimeout> | undefined
    const off = () => { setBack(false); setOnline(false) }
    const on = () => { setOnline(true); setBack(true); clearTimeout(t); t = setTimeout(() => setBack(false), 3000) }
    window.addEventListener('offline', off); window.addEventListener('online', on)
    return () => { window.removeEventListener('offline', off); window.removeEventListener('online', on); clearTimeout(t) }
  }, [])
  useVisibleInterval(load, 4000, { runOnResume: true })
  // Otra pestaña (la web del cliente) escribió pedidos/reservas: releer al instante, sin esperar el sondeo.
  useEffect(() => { const h = (e: StorageEvent) => { if (!e.key || e.key.startsWith('brasa_')) load() }; window.addEventListener('storage', h); return () => window.removeEventListener('storage', h) // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  useVisibleInterval(() => { if (stateRef.current.staff) setState({ now: Date.now() }) }, 1000, { runOnResume: true })

  const v = renderVals()

  /* ============================================================
     renderVals — deriva TODO lo que la vista necesita del estado.
     Se recomputa en cada render, igual que el original.
     ============================================================ */
  function renderVals() {
    const S = stateRef.current; const staff = S.staff; const role = staff ? staff.role : ''
    const scope = role === 'chef' ? 'cocina' : role === 'bartender' ? 'bar' : 'all'
    const eff = scope === 'all' ? (role === 'admin' ? (S.stationFilter || 'all') : 'all') : scope
    const stOfItem = (it: Item) => ((it.cat || 'cocina') === 'bar' ? 'bar' : 'cocina')
    const roleCards = ([['admin@brasa.example', c.roleCard.admin, '👑'], ['chef@brasa.example', c.roleCard.chef, '👨‍🍳'], ['bar@brasa.example', c.roleCard.bartender, '🍸'], ['mesero@brasa.example', c.roleCard.mesero, '🍽️']] as const).map(([em, label, emoji]) => ({ email: showEmail(em), label, emoji, onClick: () => quick(em) }))

    const rawOrders: Order[] = (S.orders || []).map(o => ({ ...o, status: o.status || 'nuevo' }))
    const orders = rawOrders.filter(o => o.status !== 'cancelado')
    const filtItems = (items?: Item[]) => (items || []).filter(it => eff === 'all' ? true : stOfItem(it) === eff)
    const baseOrders = orders.filter(o => scope === 'all' ? true : (o.items || []).some(it => stOfItem(it) === scope))
    const visibleOrders = orders.filter(o => eff === 'all' ? true : filtItems(o.items).length > 0)

    const navDefs: Record<string, [string, string, string, boolean][]> = {
      admin: [['resumen', c.nav.resumen, '📊', true], ['board', c.nav.operaciones, '🛰️', true], ['caja', c.nav.caja, 'bp-ic-caja', true], ['finanzas', c.nav.finanzas, '💰', false], ['rendimiento', c.nav.rendimiento, '📈', false], ['reservas', c.nav.reservas, '📅', false], ['menu', c.nav.menu, '📖', false], ['equipo', c.nav.equipo, '👥', false]],
      chef: [['cocina', c.nav.cocina, '👨‍🍳', true], ['histc', c.nav.historial, '📜', true], ['menu', c.nav.menu, '📖', true]],
      bartender: [['barra', c.nav.barra, '🍸', true], ['histb', c.nav.historial, '📜', true], ['menu', c.nav.menu, '📖', true]],
      mesero: [['board', c.nav.pedidos, '🧾', true], ['mesas', c.nav.mesas, '🍽️', true], ['reservas', c.nav.reservas, '📅', true], ['histm', c.nav.historial, '📜', false], ['menu', c.nav.disponibilidad, '📖', false]],
    }
    const activeCount = baseOrders.filter(o => o.status !== 'entregado').length
    /* La insignia del mesero cuenta sus tarjetas (una por mesa), igual que el filtro «Todos»; las demás, comandas. */
    const navCount = role === 'mesero' ? new Set(baseOrders.filter(o => !o.closed).map(o => o.mode === 'En mesa' && o.table ? 'mesa-' + o.table : o.code)).size : activeCount
    /* 3 pestañas principales + «Más» cuando el rol tiene más de 4 (a 390 px); con 4 o menos se ven todas. */
    const hasMore = (navDefs[role] || []).length > 4
    const nav = (navDefs[role] || []).map(([vw, label, emoji, main], i) => { const on = S.view === vw; return { i, on, label, emoji, main: main || !hasMore, onClick: () => go(vw), badge: ((vw === 'board' || vw === 'cocina' || vw === 'barra') && navCount) ? String(navCount) : '' } })
    const moreItems = nav.filter(n => !n.main)
    const moreOn = moreItems.some(n => n.on)
    const isKanban = S.view === 'board' && role === 'admin'
    const isCocina = S.view === 'cocina'
    const isBarra = S.view === 'barra'
    const isMesero = S.view === 'board' && role === 'mesero'
    const isBoardLike = isKanban || isCocina || isBarra || isMesero
    const isHistC = S.view === 'histc', isHistB = S.view === 'histb', isHistM = S.view === 'histm', isCaja = S.view === 'caja', isRend = S.view === 'rendimiento'
    const titles: Record<string, [string, string]> = c.titles
    const vt: [string, string] = titles[S.view] ? [titles[S.view][0], titles[S.view][1]] : (isKanban ? [c.titleKanban[0], c.titleKanban[1]] : isMesero ? [c.titleMesero[0], c.titleMesero[1]] : ['', ''])
    if (S.view === 'menu') {
      const mt = c.menuTitles[role] || c.menuTitles.admin
      vt[0] = mt[0]
      vt[1] = mt[1]
    }

    // Día canónico (aaaa-mm-dd): la web guarda `iso`; las semillas 'Hoy'/'Mañana' y las reservas viejas («Today 17 Dec», «Hoy 17 dic», «Vie 19 dic») se normalizan aquí.
    const isoOf = (d: Date) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0')
    const dayAt = (n: number) => { const d = new Date(S.now || Date.now()); d.setDate(d.getDate() + n); return d }
    const todayIso = isoOf(dayAt(0)), tomorrowIso = isoOf(dayAt(1))
    const resDay = (r: Reservation) => {
      if (r.iso) return r.iso
      const t = r.date || ''
      if (/^(hoy|today)/i.test(t)) return todayIso
      if (/^(mañana|tomorrow)/i.test(t)) return tomorrowIso
      const n = parseInt((t.match(/\d{1,2}/) || [''])[0], 10)
      if (!n) return todayIso
      const d = dayAt(0); if (n < d.getDate()) d.setMonth(d.getMonth() + 1); d.setDate(n); return isoOf(d)
    }

    /* Ventas del día = comandas + cuentas cobradas antes, que ya no están en `orders`: así Resumen, Caja e Historial cuentan lo mismo. */
    const prior = (S.events || []).filter(e => e.type === 'cobro' && !orders.some(o => o.closed && (o.code === e.code || 'MESA-' + o.table === e.code)))
    const sales: Pick<Order, 'total' | 'mode' | 'ts' | 'items'>[] = [...orders, ...prior]
    const ventas = sales.reduce((s, o) => s + (o.total || 0), 0)
    const ticket = sales.length ? Math.round(ventas / sales.length) : 0
    const totalT = zonesSeed.reduce((s, z) => s + z.tables.length, 0)
    const occT: Record<string, boolean> = {}; orders.forEach(o => { if (o.table && !o.closed) occT[o.table] = true }); const occN = Object.keys(occT).length
    const kpis = [
      { label: c.kpi.ventas, value: money(ventas), sub: sales.length + ' ' + c.kpi.pedidos, emoji: '💰' },
      { label: c.kpi.activos, value: String(activeCount), sub: orders.filter(o => o.status === 'preparando').length + ' ' + c.kpi.enPrep, emoji: '🔥' },
      { label: c.kpi.ticket, value: money(ticket), sub: c.kpi.porPedido, emoji: '📈' },
      { label: c.kpi.reservas, value: String((S.reservations || []).filter(r => resDay(r) === todayIso).length), sub: c.kpi.proximas, emoji: '📅' },
      { label: c.kpi.ocupacion, value: occN + '/' + totalT, sub: Math.round(occN / Math.max(1, totalT) * 100) + c.kpi.mesasPct, emoji: '🪑' },
      { label: c.kpi.clientes, value: String(Math.max(S.usersCount, new Set([...orders.map(o => o.customer), ...(S.reservations || []).map(r => r.customer)].filter(Boolean)).size)), sub: c.kpi.registrados, emoji: '👥' },
    ]
    const recentOrders = orders.slice(0, 6).map(o => { const st = statusMeta[o.status || 'nuevo']; return { chip: o.mode === 'En mesa' && o.table ? o.table : md(o.mode), dlv: dlv(o), mins: Math.max(0, Math.floor((Date.now() - (o.ts || Date.now())) / 60000)), done: o.status === 'entregado', code: o.code, customer: o.customer || c.guest, summary: (o.items || []).map(i => i.qty + '× ' + tn(i.name)).join(', '), totalFmt: money(o.total || 0), stLabel: c.statusLabels[o.status || 'nuevo'], tone: st.tone, fresh: !!S.fresh[o.code] } })

    const agg: Record<string, number> = {}; sales.forEach(o => (o.items || []).forEach(i => { agg[i.name] = (agg[i.name] || 0) + (i.qty || 1) }))
    const topArr = Object.keys(agg).map(n => ({ name: n, qty: agg[n] })).sort((a, b) => b.qty - a.qty).slice(0, 6)
    const maxQty = topArr.length ? topArr[0].qty : 1
    const topDishes = topArr.map(t => ({ name: t.name, qty: t.qty + ' u.', pct: Math.round(t.qty / maxQty * 100) + '%' }))

    const chanDefs: [string, string][] = [['all', es ? 'Todos' : 'All'], ['En mesa', md('En mesa')], ['Para llevar', md('Para llevar')], ['Delivery', md('Delivery')]]
    const poolOf = (list: Order[]) => list.filter(o => o.status !== 'entregado') /* mismo criterio que la pestaña (activeCount) y que los carriles */
    // Una cuenta por mesa; para llevar y delivery, una por pedido. El mesero cuenta tarjetas (también lo servido por cobrar); los demás, comandas.
    const tKey = (o: Order) => (o.mode === 'En mesa' && o.table) ? ('mesa-' + o.table) : ('ord-' + o.code)
    const chanN = (list: Order[]) => isMesero ? new Set(list.filter(o => !o.closed).map(tKey)).size : poolOf(list).length
    const channelChips = chanDefs.map(([k, l]) => { return { label: l, count: String(chanN(k === 'all' ? visibleOrders : visibleOrders.filter(o => o.mode === k))), on: S.channel === k, onClick: () => setChannel(k) } })
    const stationDefs: [string, string, string][] = [['all', es ? 'Todas' : 'All', '🛰️'], ['cocina', c.station.cocina, '👨‍🍳'], ['bar', c.station.barra, '🍸']]
    const stationChips = role === 'admin' ? stationDefs.map(([k, l, ic]) => ({ label: l, icon: ic, count: String(poolOf(orders.filter(o => k === 'all' ? true : (o.items || []).some(it => stOfItem(it) === k))).length), on: eff === k, onClick: () => setStationFilter(k) })) : []
    const boardOrders = visibleOrders.filter(o => S.channel === 'all' || o.mode === S.channel)


    // ===== OPERACIONES / COCINA / BARRA: tres rieles Pedido · En fuego · Listo (un solo componente: Lanes) =====
    const monActive = boardOrders.filter(o => o.status === 'nuevo' || o.status === 'preparando' || o.status === 'listo')
    const minsSince = (ts?: number) => Math.max(0, Math.floor((Date.now() - (ts || Date.now())) / 60000))
    const stationOfItems = (o: Order) => { const its = filtItems(o.items); const hasBar = its.some(i => i.cat === 'bar'); const hasCoc = its.some(i => i.cat !== 'bar'); return hasBar && hasCoc ? 'mix' : (hasBar ? 'bar' : 'cocina') }
    const buildStation = (key: string, label: string) => {
      const mine = monActive.filter(o => { const s = stationOfItems(o); return s === key || s === 'mix' })
      const cola = mine.filter(o => o.status === 'nuevo').length; const prep = mine.filter(o => o.status === 'preparando').length; const ready = mine.filter(o => o.status === 'listo').length
      const working = mine.filter(o => o.status === 'nuevo' || o.status === 'preparando'); const oldest = working.reduce((m, o) => Math.max(m, minsSince(o.ts)), 0)
      let stLabel: string, tone: Tone
      if (working.length === 0) { stLabel = c.mon.tranquila; tone = 'muted' } else if (oldest > 12) { stLabel = c.mon.retrasada; tone = 'ember' } else if (oldest > 7 || working.length >= 4) { stLabel = c.mon.cargada; tone = 'brass' } else { stLabel = c.mon.alDia; tone = 'ok' }
      const crew = Object.keys(staffOf()).map(em => staffOf()[em]).filter(p => (key === 'cocina' ? p.role === 'chef' : p.role === 'bartender'))
      return { key, label, cola: String(cola), prep: String(prep), ready: String(ready), oldestLabel: cola ? (Math.max(...mine.filter(o => o.status === 'nuevo').map(o => minsSince(o.ts))) + ' ' + c.minWord) : '—', stLabel, tone, crewNames: crew.map(p => p.name).join(', ') || c.mon.unassigned }
    }
    const monStations = [buildStation('cocina', c.station.cocina), buildStation('bar', c.station.barra)]
    /* Una franja de una línea por estación (el scope del rol decide cuáles). */
    const tickerStations = scope === 'all' ? monStations : (scope === 'bar' ? [monStations[1]] : [monStations[0]])
    const capFirst = (t: string) => t.charAt(0).toUpperCase() + t.slice(1)
    interface MonAlert { sev: number; text: string }
    const alertByCode: Record<string, MonAlert> = {}
    monActive.forEach(o => {
      const st = stationOfItems(o); const stName = st === 'bar' ? c.station.barra.toLowerCase() : st === 'mix' ? c.mon.feedCocinaBarra : c.station.cocina.toLowerCase()
      if (o.status === 'nuevo' || o.status === 'preparando') { const m = minsSince(o.ts); if (m > 12) alertByCode[o.code] = { sev: 2, text: capFirst(c.mon.lleva) + ' ' + m + ' ' + c.mon.minEn + ' ' + stName } }
      if (o.status === 'listo') { const m = minsSince(o.readyAt || o.ts); if (m > 3) alertByCode[o.code] = { sev: m > 8 ? 2 : 1, text: capFirst(c.mon.listoSinServir) + ' ' + m + ' ' + c.minWord } }
    })
    const alertCodes = Object.keys(alertByCode).sort((a, b) => alertByCode[b].sev - alertByCode[a].sev)
    const alertCount = alertCodes.length

    // Ingresos de los últimos 60 min en 12 tramos de 5 min (la curva del resumen) y cubiertos: personas sentadas ahora, una vez por mesa aunque tenga varias comandas
    const nowMs = Date.now(); const hourly = Array.from({ length: 12 }, () => 0)
    sales.forEach(o => { const ago = (nowMs - (o.ts || nowMs)) / 60000; if (ago >= 0 && ago < 60) hourly[11 - Math.floor(ago / 5)] += (o.total || 0) / 6.9 })
    const seated: Record<string, number> = {}; orders.forEach(o => { if (o.mode === 'En mesa' && o.table && !o.closed) seated[o.table] = Math.max(seated[o.table] || 0, o.party || 1) })
    const covers = Object.values(seated).reduce((s, n) => s + n, 0)
    const kitchenMon = monStations[scope === 'bar' ? 1 : 0]

    const kStates: [string, string, string, string][] = [['nuevo', 'pedido', c.kds.capCola, 'muted'], ['preparando', 'fuego', c.kds.capPrep, 'ember'], ['listo', 'listo', c.kds.capListo, 'ok']]
    const kSrc = visibleOrders.filter(o => o.status === 'nuevo' || o.status === 'preparando' || o.status === 'listo').filter(o => S.channel === 'all' || o.mode === S.channel)
    const kSm = stages()
    const colKeyOf = (o: Order): string | null => { if (eff === 'all') return o.status || 'nuevo'; const its = (o.items || []).map((it, i) => ({ bar: stOfItem(it) === 'bar', s: (kSm[o.code + '#' + i] != null ? kSm[o.code + '#' + i] : deriveStage(o.status || 'nuevo')) })).filter(x => (eff === 'bar') === x.bar); if (!its.length) return null; if (its.every(x => x.s === 2)) return 'listo'; if (its.some(x => x.s >= 1)) return 'preparando'; return 'nuevo' }
    const stArg = eff === 'all' ? undefined : eff
    const cocinaColumns = kStates.map(([stk, lane, cap, laneTone]) => {
      const list = kSrc.filter(o => colKeyOf(o) === stk).sort((a, b) => (a.ts || 0) - (b.ts || 0)).map(o => {
        const placed = o.ts || Date.now(); const clockTs = stk === 'preparando' ? (o.acceptedAt || placed) : placed; let tm = liveMeta(clockTs, null, S.now)
        const mins = Math.max(0, Math.floor(((S.now || Date.now()) - clockTs) / 60000))
        if (stk === 'listo') { const waitMin = Math.max(0, Math.floor(((S.now || Date.now()) - (o.readyAt || placed)) / 60000)); tm = { label: c.kds.readyIn + ' ' + waitMin + ' ' + c.kds.waiting, tone: 'ok', flag: '', urgent: false } }
        const items = filtItems(o.items).map(it => ({ qty: String(it.qty), name: tn(it.name), bar: stOfItem(it) === 'bar', note: tnote((it.note || '').trim()), hasNote: !!(it.note && it.note.trim()) }))
        let aLabel = '', aFn: (() => void) | null = null
        if (stk === 'nuevo') { aLabel = c.kds.aceptar; aFn = () => stationAccept(o, stArg) } else if (stk === 'preparando') { aLabel = c.kds.marcarListo; aFn = () => stationReady(o, stArg) }
        const recallTo = stk === 'preparando' ? 'nuevo' : (stk === 'listo' ? 'preparando' : null)
        const recallLabel = stk === 'preparando' ? c.kds.regresarRecibido : (stk === 'listo' ? (isBarra ? (es ? '↩ Regresar a En preparación' : '↩ Back to In progress') : c.kds.regresarPrep) : '')
        const isTableOrder = o.mode === 'En mesa' && !!o.table
        const al = alertByCode[o.code]
        return { code: o.code, lane, kind: isTableOrder ? 'table' : (o.mode === 'Delivery' ? 'delivery' : 'takeaway'), chip: isTableOrder ? (c.tableWord + ' ' + o.table) : md(o.mode), dlv: dlv(o), customer: o.customer || c.guest, price: eff === 'all' ? money(o.total || 0) : '',
          items, note: o.note || null, hasNote: !!o.note, noteText: o.note ? o.note.text : '', noteBy: o.note ? o.note.by : '',
          timerLabel: tm.label, tone: tm.tone, flag: tm.flag, mins, alert: al ? { text: al.text, tone: (al.sev === 2 ? 'ember' : 'brass') as Tone } : null, fresh: !!S.fresh[o.code],
          hasAction: !!aFn, aLabel, aFn, canCancel: (stk !== 'listo'), isCanceling: S.cancelFor === o.code, showCancelLink: (stk !== 'listo' && S.cancelFor !== o.code && S.recallFor !== o.code), askCancel: () => askCancel(o.code), doCancel: () => cancelOrder(o), noCancel,
          canRecall: !!recallTo, showRecallLink: (!!recallTo && S.recallFor !== o.code && S.cancelFor !== o.code), recallLabel, isRecalling: S.recallFor === o.code, askRecall: () => askRecall(o.code), doRecall: () => doRecall(o, recallTo || '', stArg), noRecall, recallNote: S.recallNote, setRecallNote }
      })
      return { key: lane, stk, tone: laneTone as Tone, sub: cap, count: String(list.length), cards: list, empty: list.length === 0 }
    })
    const cancScope = rawOrders.filter(o => o.status === 'cancelado').filter(o => eff === 'all' || filtItems(o.items).length > 0).sort((a, b) => (b.canceledAt || 0) - (a.canceledAt || 0))
    const voidCards = cancScope.map(o => ({ code: o.code, chip: o.mode === 'En mesa' && o.table ? (c.tableWord + ' ' + o.table) : md(o.mode), customer: o.customer || c.guest, items: filtItems(o.items).map(it => ({ qty: String(it.qty), name: tn(it.name) })), canceledBy: o.canceledBy || '—', canceledTime: hhmm(o.canceledAt) }))
    const cocinaAllEmpty = cocinaColumns.every(c => c.empty) && voidCards.length === 0

    // ===== MESERO: cuenta por MESA (una mesa = una cuenta) =====
    const svcSrc = boardOrders.filter(o => !o.closed).sort((a, b) => (a.ts || 0) - (b.ts || 0))
        const grp: Record<string, Order[]> = {}; svcSrc.forEach(o => { const k = tKey(o); (grp[k] = grp[k] || []).push(o) })
    // Lo que se puede servir ya va primero; después lo que está por cobrar.
    const rank = (t: { canDeliver: boolean; showDecision: boolean; canCharge: boolean }) => (t.canDeliver ? 3 : t.showDecision ? 2 : t.canCharge ? 1 : 0)
    // Reparto sobre el total que se muestra: $77 entre 4 son $19.25, no $19.
    const split = (bs: number, n: number) => { const x = Math.round(bs / 6.9) / n; return '$' + (Number.isInteger(x) ? x.toLocaleString('en-US') : x.toFixed(2)) }
    const meseroTables = Object.keys(grp).map(k => {
      const os = grp[k]; const first = os[0]; const isTable = first.mode === 'En mesa' && !!first.table
      const oldest = Math.min(...os.map(o => o.ts || Date.now())); const fullyServed = os.length > 0 && os.every(o => o.status === 'entregado'); const endTs = fullyServed ? Math.max(...os.map(o => o.deliveredAt || o.ts || Date.now())) : null; const tm = liveMeta(oldest, endTs, S.now); if (fullyServed) { tm.tone = 'muted'; tm.flag = ''; tm.urgent = false }
      const total = os.reduce((s, o) => s + (o.total || 0), 0)
      const guestsArr: string[] = []; os.forEach(o => { const g = o.guest || o.customer || c.guest; if (guestsArr.indexOf(g) < 0) guestsArr.push(g) })
      const party = first.party || guestsArr.length
      const readyN = os.filter(o => o.status === 'listo').length; const kitchenN = os.filter(o => o.status === 'nuevo' || o.status === 'preparando').length
      const dmap = S.delivered || {}
      const ready1 = (o: Order, i: number) => o.status === 'listo' && !dmap[o.code + '#' + i]; const served1 = (o: Order, i: number) => o.status === 'entregado' || !!dmap[o.code + '#' + i]
      const guestLines = guestsArr.map((g, gi) => ({
        guest: g, seat: isTable ? gi + 1 : 0,
        items: os.filter(o => (o.guest || o.customer || c.guest) === g).flatMap(o => (o.items || []).map((it, i) => {
          const served = served1(o, i); const ready = ready1(o, i)
          const st: 'served' | 'ready' | 'prep' | 'queue' = served ? 'served' : ready ? 'ready' : o.status === 'preparando' ? 'prep' : 'queue'
          return { qty: it.qty, name: tn(it.name), note: it.note ? tnote(it.note) : '', bar: (it.cat || 'cocina') === 'bar', priceFmt: money((it.price || 0) * (it.qty || 1)), st, stLabel: c.mesero.st[st], tap: ready ? () => deliverItem(o, i) : null }
        })),
      }))
      // Avance de la mesa por unidades (2 cervezas cuentan 2), en el orden en que se recorre: servido, listo, preparando, en cola.
      const units = guestLines.flatMap(g => g.items); const progress = (['served', 'ready', 'prep', 'queue'] as const).map(st => ({ st, n: units.filter(i => i.st === st).reduce((x, i) => x + (i.qty || 1), 0) })).filter(x => x.n > 0).map(x => ({ ...x, label: c.mesero.stN[x.st](x.n) }))
      const mixed = readyN > 0 && kitchenN > 0; const smode = (S.serveModes || {})[k]; const decided = (smode === 'asready' || smode === 'together')
      const canDeliver = kitchenN === 0 ? readyN > 0 : (mixed && smode === 'asready'); const canCharge = kitchenN === 0 && os.length > 0; const isTender = S.tenderFor === k
      const kind = isTable ? 'table' : (first.mode === 'Delivery' ? 'delivery' : 'takeaway')
      return {
        key: k,
        title: isTable ? (c.tableWord + ' ' + first.table) : (first.customer || c.guest),
        sub: isTable ? (party + ' ' + c.personWord + (guestsArr.length === 1 ? ', ' + c.mesero.under + ' ' + guestsArr[0] : '')) : (kind === 'delivery' ? [md('Delivery'), dlv(first).replace(/^\p{Lu}(?=\p{Ll})/u, l => l.toLowerCase())].filter(Boolean).join(', ') : c.mesero.kindTakeaway),
        billLabel: isTable ? c.mesero.cuentaMesa : c.mesero.totalPedido,
        deliverLabel: kind === 'table' ? c.mesero.servirListos : (kind === 'delivery' ? c.mesero.entregarRepartidor : c.mesero.entregarCliente),
        chargeLabel: isTable ? c.mesero.cobrarMesa : c.mesero.cobrarPedido,
        timerLabel: fullyServed ? (isTable ? c.mesero.servida : c.mesero.entregada) : tm.label, tone: tm.tone, flag: tm.flag, progress, guestLines, totalFmt: money(total),
        splitFmt: isTable && party > 1 ? c.mesero.each(split(total, party)) : '',
        canDeliver, deliver: () => deliverTable(os), canCharge, showChargeBtn: canCharge && !isTender, openCharge: () => openTender(k),
        showDecision: mixed && !decided, showHold: mixed && smode === 'together', setAsReady: () => setServeMode(k, 'asready'), setTogether: () => setServeMode(k, 'together'),
        isTender, payEfectivo: () => chargeTable(os, 'Efectivo'), payTarjeta: () => chargeTable(os, 'Tarjeta'), payQR: () => chargeTable(os, 'QR'), cancelTender,
        attend: canDeliver || canCharge || (mixed && !decided),
      }
    }).sort((a, b) => (rank(b) - rank(a)))
    const meseroEmpty = meseroTables.length === 0

    // ===== HISTORIAL por rol (desde brasa_events) =====
    const events = S.events || []
    const fmtEvItems = (ev: EventRec) => (ev.items || []).map(i => i.qty + '× ' + tn(i.name)).join(', ')
    const fmtMin = (val?: number) => val == null ? '—' : (val + ' min')
    const evLines = (ev: EventRec) => (ev.items || []).map(i => ({ qty: i.qty, name: tn(i.name) }))
    const cocinaHist = events.filter(e => e.type === 'cocina').map(e => ({ code: e.code || '', time: e.time || '', itemsLine: fmtEvItems(e), lines: evLines(e), count: String(e.count || 0), wait: fmtMin(e.wait), prep: fmtMin(e.prep), cook: e.staff || '—', customer: e.customer || '', mode: md(e.mode), recall: rawOrders.some(o => o.code === e.code && !o.closed) ? () => recallOrder(e.code || '') : undefined }))
    const barraHist = events.filter(e => e.type === 'barra').map(e => ({ code: e.code || '', time: e.time || '', itemsLine: fmtEvItems(e), lines: evLines(e), count: String(e.count || 0), wait: '', prep: fmtMin(e.prep), cook: e.staff || '—', customer: e.customer || '', mode: md(e.mode), recall: rawOrders.some(o => o.code === e.code && !o.closed) ? () => recallOrder(e.code || '') : undefined }))
    const meseroHist = events.filter(e => e.type === 'cobro').map(e => { const items = e.items || []; const dishes = items.filter(i => (i.cat || 'cocina') !== 'bar'); const drinks = items.filter(i => (i.cat || 'cocina') === 'bar'); const open = S.histOpen === e.code; const mLabel = payLabel(e.method); return { code: e.code || '', time: e.time || '', title: e.customer || c.guest, total: money(e.total || 0), methodLabel: mLabel, sub: ((e.guests || 0) > 1 ? (e.guests + ' ' + c.histm.comensales + ' · ') : '') + md(e.mode), open, chev: open ? '▾' : '▸', toggle: () => toggleHist(e.code || ''), hasDishes: dishes.length > 0, dishCount: String(dishes.reduce((s, i) => s + (i.qty || 1), 0)), dishes: dishes.map(i => ({ line: (i.qty || 1) + '× ' + tn(i.name), guest: i.guest || '', priceFmt: money(i.price || 0) })), hasDrinks: drinks.length > 0, drinkCount: String(drinks.reduce((s, i) => s + (i.qty || 1), 0)), drinks: drinks.map(i => ({ line: (i.qty || 1) + '× ' + tn(i.name), guest: i.guest || '', priceFmt: money(i.price || 0) })) } })
    const cSum = (arr: EventRec[], k: 'total') => arr.reduce((s, e) => s + (e[k] || 0), 0)
    const cocinaPrepAvg = cocinaHist.length ? Math.round(events.filter(e => e.type === 'cocina').reduce((s, e) => s + (e.prep || 0), 0) / cocinaHist.length) : 0
    const cocinaWaitAvg = cocinaHist.length ? Math.round(events.filter(e => e.type === 'cocina').reduce((s, e) => s + (e.wait || 0), 0) / cocinaHist.length) : 0
    const barraPrepAvg = barraHist.length ? Math.round(events.filter(e => e.type === 'barra').reduce((s, e) => s + (e.prep || 0), 0) / barraHist.length) : 0
    const cocinaHistStats = [{ label: c.histc.comandasDesp, value: String(cocinaHist.length) }, { label: c.histc.platosDesp, value: String(events.filter(e => e.type === 'cocina').reduce((s, e) => s + (e.count || 0), 0)) }, { label: c.histc.esperaMedia, value: cocinaWaitAvg + ' ' + c.minWord }, { label: c.histc.coccionMedia, value: cocinaPrepAvg + ' ' + c.minWord }]
    const barraHistStats = [{ label: c.histb.rondasServ, value: String(barraHist.length) }, { label: c.histb.bebidasServ, value: String(events.filter(e => e.type === 'barra').reduce((s, e) => s + (e.count || 0), 0)) }, { label: c.histb.prepMedia, value: barraPrepAvg + ' ' + c.minWord }]
    const entregasN = events.filter(e => e.type === 'entrega').length; const cobrosArr = events.filter(e => e.type === 'cobro')
    const canceladasN = events.filter(e => e.type === 'cancelado').length
    kpis.push({ label: c.kpi.canceladas, value: String(canceladasN), sub: c.kpi.hoy, emoji: '🚫' })
    const meseroHistStats = [{ label: c.histm.mesasCobradas, value: String(cobrosArr.length) }, { label: c.histm.cobrado, value: money(cSum(cobrosArr, 'total')) }]

    // ===== ARQUEO DE CAJA =====
    const methods = ['Efectivo', 'Tarjeta', 'QR']
    const methodMeta: Record<string, { tone: Tone; emoji: string }> = { Efectivo: { tone: 'ok', emoji: '💵' }, Tarjeta: { tone: 'brass', emoji: '💳' }, QR: { tone: 'muted', emoji: '📱' } }
    const byMethodRaw: Record<string, number> = {}; methods.forEach(m => byMethodRaw[m] = 0)
    cobrosArr.forEach(e => { const m = e.method || 'Efectivo'; byMethodRaw[m] = (byMethodRaw[m] || 0) + (e.total || 0) })
    const cobradoTotal = methods.reduce((s, m) => s + byMethodRaw[m], 0)
    const cajaByMethod = methods.map(m => ({ label: payLabel(m), emoji: methodMeta[m].emoji, tone: methodMeta[m].tone, amount: money(byMethodRaw[m]), n: String(cobrosArr.filter(e => (e.method || 'Efectivo') === m).length), pct: cobradoTotal ? Math.round(byMethodRaw[m] / cobradoTotal * 100) + '%' : '0%' }))
    const fondo = S.caja.fondo || 0; const efvtVentas = byMethodRaw['Efectivo']; const esperado = fondo + efvtVentas
    const contadoNum = parseFloat(S.caja.contado) * 6.9; const hasContado = !isNaN(contadoNum); const diff = hasContado ? (contadoNum - esperado) : 0
    const cajaRows = [{ label: c.caja.fondoRow, value: money(fondo) }, { label: c.caja.ventasEfvt, value: money(efvtVentas) }, { label: c.caja.efvtEsperado, value: money(esperado) }]
    const overShort = !hasContado ? { show: false, label: '', value: '', tone: 'ok' as Tone, sign: '' } : { show: true, label: diff === 0 ? c.caja.cuadrada : (diff > 0 ? c.caja.sobrante : c.caja.faltante), value: (diff > 0 ? '+' : '') + money(diff), tone: (diff === 0 ? 'ok' : (diff > 0 ? 'brass' : 'ember')) as Tone, sign: diff === 0 ? 'ok' : (diff > 0 ? 'over' : 'short') }
    const cajaNum = { esperado: esperado / 6.9, contado: hasContado ? contadoNum / 6.9 : null, diff: diff / 6.9, efvt: efvtVentas / 6.9, fondo: fondo / 6.9 }
    const ticketsCobrados = cobrosArr.length; const ticketProm = ticketsCobrados ? Math.round(cobradoTotal / ticketsCobrados) : 0
    const cajaSummary = [{ label: c.caja.ventasCobradas, value: money(cobradoTotal), emoji: '💰' }, { label: c.caja.tickets, value: String(ticketsCobrados), emoji: '🧾' }, { label: c.caja.ticketProm, value: money(ticketProm), emoji: '📈' }, { label: c.caja.propina, value: money(Math.round(cobradoTotal * 0.1)), emoji: '🙌' }]

    // ===== FINANZAS =====
    const gastos = (S.expenses || []); const gastosTotal = gastos.reduce((s, g) => s + (g.monto || 0), 0)
    const ingresosDia = cobradoTotal; const gananciaDia = ingresosDia - gastosTotal
    const finKpis = [
      { label: c.fin.ingresos, value: money(ingresosDia), emoji: '💰', tone: 'ok' as Tone, sub: ticketsCobrados + ' ' + c.fin.ticketsCobrados },
      { label: c.fin.gastos, value: money(gastosTotal), emoji: '🧾', tone: 'ember' as Tone, sub: gastos.length + ' ' + c.fin.registros },
      { label: c.fin.ganancia, value: (gananciaDia < 0 ? '−' : '') + money(Math.abs(gananciaDia)), emoji: '📈', tone: (gananciaDia >= 0 ? 'brass' : 'ember') as Tone, sub: (ingresosDia ? Math.round(gananciaDia / ingresosDia * 100) : 0) + '% ' + c.fin.margen },
    ]
    const catMeta: Record<string, Tone> = { Insumos: 'ember', Sueldos: 'brass', Servicios: 'ink', Proveedores: 'muted', Otros: 'muted' }
    const catAgg: Record<string, number> = {}; gastos.forEach(g => { const key = g.cat || 'Otros'; catAgg[key] = (catAgg[key] || 0) + (g.monto || 0) })
    const gastosByCat = Object.keys(catAgg).map(cat => ({ label: c.expCatLabels[cat] || cat, tone: catMeta[cat] || 'muted', amount: money(catAgg[cat]), pct: gastosTotal ? Math.round(catAgg[cat] / gastosTotal * 100) + '%' : '0%' })).sort((a, b) => b.pct.localeCompare(a.pct))
    const gastosList = gastos.map(g => ({ id: g.id, concepto: g.concepto, cat: c.expCatLabels[g.cat || 'Otros'] || g.cat || 'Otros', tone: catMeta[g.cat] || 'muted', monto: money(g.monto || 0), hora: hhmm(g.ts), by: g.by || '—', remove: () => removeExpense(g.id) }))
    const finWf = { ing: ingresosDia / 6.9, net: gananciaDia / 6.9, cats: Object.keys(catAgg).map(cat => ({ label: c.expCatLabels[cat] || cat, tone: catMeta[cat] || 'muted', val: catAgg[cat] / 6.9 })).sort((a, b) => b.val - a.val) }
    const inversion = S.inversion || 0; const recupPct = inversion > 0 ? Math.max(0, Math.min(100, Math.round(gananciaDia / inversion * 100))) : 0
    const expCats = ['Insumos', 'Sueldos', 'Servicios', 'Proveedores', 'Otros'].map(cat => ({ label: c.expCatLabels[cat] || cat, tone: catMeta[cat], on: S.expCat === cat, onClick: () => setExpCat(cat) }))
    const canAddExp = (S.expConcepto || '').trim().length > 0 && parseFloat(S.expMonto || '0') > 0

    // ===== RENDIMIENTO =====
    const rendStations = [
      { label: c.station.cocina, emoji: '👨‍🍳', tone: 'ember' as Tone, done: events.filter(e => e.type === 'cocina').reduce((s, e) => s + (e.count || 0), 0), tickets: cocinaHist.length, avg: cocinaPrepAvg + '′' },
      { label: c.station.barra, emoji: '🍸', tone: 'brass' as Tone, done: events.filter(e => e.type === 'barra').reduce((s, e) => s + (e.count || 0), 0), tickets: barraHist.length, avg: barraPrepAvg + '′' },
      { label: c.station.salon, emoji: '🍽️', tone: 'ok' as Tone, done: entregasN, tickets: cobrosArr.length, avg: '—' },
    ].map(r => ({ label: r.label, emoji: r.emoji, tone: r.tone, doneLabel: String(r.done), ticketsLabel: String(r.tickets), avgLabel: r.avg }))
    interface StaffAgg { name: string; role?: string; actions: number; sales: number }
    const staffAgg: Record<string, StaffAgg> = {}
    events.forEach(e => { const n = e.staff || '—'; if (!staffAgg[n]) staffAgg[n] = { name: n, role: e.role, actions: 0, sales: 0 }; staffAgg[n].actions++; if (e.type === 'cobro') staffAgg[n].sales += (e.total || 0) })
    const rendStaff = Object.values(staffAgg).sort((a, b) => b.actions - a.actions).map(s => ({ name: s.name, initial: (s.name || '?').charAt(0), roleLabel: c.roleMeta[s.role || ''] || s.role || '', actions: String(s.actions) + ' ' + c.rend.acciones, sales: s.sales ? money(s.sales) : '—' }))
    interface WaiterAgg { name: string; tables: string[]; sales: number; guests: number }
    const waiterAgg: Record<string, WaiterAgg> = {}
    cobrosArr.forEach(e => { const n = e.staff || '—'; if (!waiterAgg[n]) waiterAgg[n] = { name: n, tables: [], sales: 0, guests: 0 }; const lbl = e.table ? (c.tableWord + ' ' + e.table) : (e.customer || e.code || c.orderWord); if (waiterAgg[n].tables.indexOf(lbl) < 0) waiterAgg[n].tables.push(lbl); waiterAgg[n].sales += (e.total || 0); waiterAgg[n].guests += (e.guests || e.party || 1) })
    const waiterTables = Object.values(waiterAgg).sort((a, b) => b.sales - a.sales).map(w => ({ name: w.name, initial: (w.name || '?').charAt(0), tablesCount: String(w.tables.length) + ' ' + (w.tables.length === 1 ? c.rend.mesa : c.rend.mesas), tablesLabel: w.tables.join(' · '), guestsLabel: String(w.guests) + ' ' + c.rend.comensales, sales: money(w.sales) }))
    const waiterEmpty = waiterTables.length === 0
    const rendEmpty = events.length === 0

    const modeList = ['En mesa', 'Para llevar', 'Delivery']
    const chTotals = modeList.map(m => ({ mode: m, total: sales.filter(o => o.mode === m).reduce((s, o) => s + (o.total || 0), 0), n: sales.filter(o => o.mode === m).length }))
    const chMax = Math.max(1, ...chTotals.map(ct => ct.total))
    const byChannel = chTotals.map(ct => ({ mode: md(ct.mode), amount: money(ct.total), n: ct.n + ' ' + (es ? 'ped.' : 'ord.'), pct: Math.round(ct.total / chMax * 100) + '%' }))
    let qCoc = 0, qBar = 0; sales.forEach(o => (o.items || []).forEach(i => { if ((i.cat || 'cocina') === 'bar') qBar += (i.qty || 1); else qCoc += (i.qty || 1) }))
    const qTot = Math.max(1, qCoc + qBar)
    const byStation = [{ label: c.station.cocina, qty: qCoc, pct: Math.round(qCoc / qTot * 100) + '%', tone: 'ember' as Tone }, { label: c.station.barra, qty: qBar, pct: Math.round(qBar / qTot * 100) + '%', tone: 'brass' as Tone }]

    // mesas — cuenta viva por mesa
    const activeT = (S.orders || []).filter(o => o.mode === 'En mesa' && o.table && !o.closed && o.status !== 'cancelado')
    const byTable: Record<string, Order[]> = {}; activeT.forEach(o => { (byTable[o.table!] = byTable[o.table!] || []).push(o) })
    const takenTables: Record<string, boolean> = {}; Object.keys(byTable).forEach(id => takenTables[id] = true); (S.reservations || []).forEach(r => { if (r.table) takenTables[r.table] = true })
    const zonesView = zonesSeed.map(z => { let taken = 0; const tables = z.tables.map(id => { const has = !!byTable[id]; const t = !!takenTables[id]; if (t) taken++; const sel = S.tableSel === id; const pend = has ? byTable[id].reduce((s, o) => s + ((o.status === 'entregado') ? 0 : (o.items || []).length), 0) : 0; return { sel, kind: has ? (pend ? 'busy' : 'bill') : (t ? 'held' : 'free'), id, state: has ? (pend ? pend + ' ' + c.mesas.pend : c.mesas.servida) : (t ? c.mesas.reservada : c.mesas.libre), clickable: has, onClick: () => selectTable(id) } }); return { name: c.zoneLabels[z.name] || z.name, free: z.tables.length - taken, taken, tables } })
    const itemStatusMeta = (st: string, isBar: boolean): { label: string; tone: Tone } => { if (st === 'entregado') return { label: c.mesas.entregado, tone: 'muted' }; if (st === 'listo') return { label: c.mesas.listoServir, tone: 'ok' }; return { label: isBar ? c.mesas.enBarra : c.mesas.enCocina, tone: 'ember' } }
    interface TableDetail { id: string; title: string; sub: string; total: string; close: () => void; hasDishes: boolean; dishes: { line: string; guest: string; priceFmt: string; stLabel: string; tone: Tone }[]; dishCount: string; hasDrinks: boolean; drinks: { line: string; guest: string; priceFmt: string; stLabel: string; tone: Tone }[]; drinkCount: string; allDone: boolean; pendLabel: string }
    let tableDetail: TableDetail | null = null
    if (S.tableSel && byTable[S.tableSel]) {
      const os = byTable[S.tableSel]; const first = os[0]
      const flat: { qty: string; name: string; cat: string; price: number; guest: string; st: string }[] = []; os.forEach(o => (o.items || []).forEach(it => flat.push({ qty: String(it.qty), name: tn(it.name), cat: it.cat || 'cocina', price: (it.price || 0) * (it.qty || 1), guest: o.guest || o.customer || c.guest, st: o.status || 'nuevo' })))
      const mkRows = (isBar: boolean) => flat.filter(i => (i.cat === 'bar') === isBar).map(i => { const m = itemStatusMeta(i.st, isBar); return { line: i.qty + '× ' + tn(i.name), guest: i.guest, priceFmt: money(i.price), stLabel: m.label, tone: m.tone } })
      const dishes = mkRows(false), drinks = mkRows(true)
      const total = os.reduce((s, o) => s + (o.total || 0), 0)
      const guestsArr: string[] = []; os.forEach(o => { const g = o.guest || o.customer || c.guest; if (guestsArr.indexOf(g) < 0) guestsArr.push(g) })
      const pendN = flat.filter(i => i.st !== 'entregado').length
      tableDetail = { id: S.tableSel, title: c.tableWord + ' ' + S.tableSel, sub: (first.party || guestsArr.length) + ' ' + c.personWord + ' · ' + guestsArr.join(', '), total: money(total), close: closeTableDetail, hasDishes: dishes.length > 0, dishes, dishCount: String(dishes.length), hasDrinks: drinks.length > 0, drinks, drinkCount: String(drinks.length), allDone: pendN === 0, pendLabel: pendN ? (pendN + ' ' + c.mesas.porEntregar) : c.mesas.todoEntregado }
    }

    // menu
    const stk = S.stock || {}
    const stationOf = (m: MenuSeedItem) => (barCats.indexOf(m.cat) >= 0) ? 'bar' : 'cocina'
    let menuSrc = menuSeed
    if (role === 'chef') menuSrc = menuSrc.filter(m => stationOf(m) === 'cocina')
    else if (role === 'bartender') menuSrc = menuSrc.filter(m => stationOf(m) === 'bar')
    const menuEditable = (role === 'chef' || role === 'bartender' || role === 'admin')
    const menuItemLabel = role === 'bartender' ? c.menu.trago : c.menu.plato
    const menuList = menuSrc.map(m => {
      const val = stk[m.name]; const out = (val === 0); const low = (typeof val === 'number' && val > 0)
      return { name: m.name, cat: c.menuCatLabels[m.cat] || m.cat, price: money(m.price), isOut: out, isLow: low, isAvail: !out && !low, qty: String(low ? val : 0), stLabel: out ? c.menu.agotado : low ? (c.menu.quedan + ' ' + val) : c.menu.disponible, tone: (out ? 'ember' : low ? 'brass' : 'ok') as Tone, markOut: () => markOut(m.name), limit: () => limitStock(m.name), restock: () => restock(m.name), inc: () => stepStock(m.name, 1), dec: () => stepStock(m.name, -1) }
    })
    const unavailAlerts = menuSeed.map(m => ({ m, v: stk[m.name] })).filter(x => x.v === 0 || (typeof x.v === 'number' && x.v > 0)).sort((a, b) => (a.v || 0) - (b.v || 0)).map(x => ({ name: tn(x.m.name), station: (barCats.includes(x.m.cat) ? c.menu.barraTag : c.menu.cocinaTag), label: x.v === 0 ? c.menu.agotado : (c.menu.quedan + ' ' + x.v), tone: (x.v === 0 ? 'ember' : 'brass') as Tone }))
    const hasUnavailAlerts = unavailAlerts.length > 0

    const st = staffOf(); const teamList = Object.keys(st).map(em => ({ name: st[em].name, email: showEmail(em), roleLabel: c.roleMeta[st[em].role] || st[em].role, initial: (st[em].name || '?').charAt(0), select: () => selectMember(em), isSel: S.memberSel === em }))
    const memberDetail = S.memberSel ? buildMember(S.memberSel) : null

    return {
      isLogged: !!staff, notLogged: !staff, pickRole, now: S.now || nowMs, hourly, covers, kitchenMon,
      liEmail: S.liEmail, onLiEmail, liPass: S.liPass, onLiPass, loginErr: S.loginErr, doLogin, roleCards,
      staffName: staff ? staff.name : '', staffInitial: staff ? (staff.name || '?').charAt(0) : '', roleLabel: staff ? (c.roleMeta[role] || role) : '', logout,
      nav, moreItems, moreOn, hasMore, refresh, viewTitle: vt[0], viewSubtitle: vt[1],
      isResumen: S.view === 'resumen', isKanban, isCocina, isBarra, isStation: (isCocina || isBarra), isMesero, isBoardLike, isReservas: S.view === 'reservas', isMesas: S.view === 'mesas', isMenu: S.view === 'menu', isEquipo: S.view === 'equipo',
      isHistC, isHistB, isHistM, isCaja, isRend, isFinanzas: S.view === 'finanzas',
      finKpis, gastosByCat, gastosList, gastosEmpty: gastosList.length === 0, gastosByCatEmpty: gastosByCat.length === 0,
      inversionVal: String(Math.round((S.inversion || 0) / 6.9)), setInversion, recupPct: recupPct + '%', recupNum: recupPct, hasInversion: (S.inversion || 0) > 0,
      expConcepto: S.expConcepto, setExpConcepto, expMonto: S.expMonto, setExpMonto, expCats, addExpense, canAddExp, addDisabled: !canAddExp,
      waiterTables, waiterEmpty,
      cocinaHist, cocinaHistStats, cocinaHistEmpty: cocinaHist.length === 0,
      barraHist, barraHistStats, barraHistEmpty: barraHist.length === 0,
      meseroHist, meseroHistStats, meseroHistEmpty: meseroHist.length === 0,
      cajaByMethod, cajaRows, cajaSummary, overShort, fondoVal: String(Math.round((S.caja.fondo || 0) / 6.9)), contadoVal: S.caja.contado, counts: S.caja.counts, setCount, clearCounts, setFondo, setContado, cobradoFmt: money(cobradoTotal),
      corteConfirm: S.corteConfirm, askCorte, cancelCorte, corteZ, corteHasVentas: cobradoTotal > 0, showCorteBtn: (cobradoTotal > 0 && !S.corteConfirm),
      cortesList: (S.cortes || []).map(c => ({ id: c.id, fecha: c.fecha, hora: c.hora, cerradoPor: c.cerradoPor, cobrado: money(c.cobrado || 0), tickets: String(c.tickets || 0), diffFmt: (c.diff == null ? '—' : ((c.diff > 0 ? '+' : '') + money(c.diff))), diffTone: (c.diff == null ? 'muted' : (c.diff === 0 ? 'ok' : (c.diff > 0 ? 'brass' : 'ember'))) as Tone })),
      cortesEmpty: (S.cortes || []).length === 0,
      rendStations, rendStaff, rendEmpty,
      kpis, recentOrders, noOrders: orders.length === 0,
      topDishes, noTop: topDishes.length === 0,
      channelChips, byChannel, byStation,
      cocinaColumns, voidCards, cocinaEmpty: cocinaAllEmpty, tickerStations, alertCount, firstAlertCode: alertCodes[0] || '', stationChips,
      meseroTables, meseroEmpty,
      reservasRaw: (S.reservations || []).map(r => ({ code: r.code, customer: r.customer || c.guest, date: r.date || '', day: resDay(r), time: r.time || '', party: r.party || 0, table: r.table || '' })), cajaNum, finWf, todayIso, tomorrowIso,
      zonesView, tableDetail, hasTableDetail: !!tableDetail, tableSelId: S.tableSel, menuList, menuEditable, menuItemLabel, unavailAlerts, hasUnavailAlerts, teamList, memberDetail, hasMemberDetail: !!memberDetail,
    }
  }

  return { c, es, v, boot, loading, online, back, loadError: stateRef.current.loadError }
}

export type PanelCtx = ReturnType<typeof useBrasaPanel>
