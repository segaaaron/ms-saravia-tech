'use client'

import { useState, useRef, useEffect, MouseEvent as ReactMouseEvent, CSSProperties } from 'react'
import { isStill } from '@/components/home/fx/caps'
import { useVisibleInterval } from '../useVisibleInterval'
import { DemoLang } from '../types'
import type { BrasaAssets } from './page'
import { dayFmt } from './dayFmt'
import { CONTENT, CartItem, Icon, MyOrder, MyRes, P, ResTable, TODAY, TabItem, TabRound, User, WEEK_MAIN, almuerzoData, barCatDefs, barData, barPhoto, billData, carData, ensureDemoSession, menuCatDefs, menuData, moneyFmt, nowTime, photoOf, platoSrc, pushGlobal, readMyTable, readUsers, saveCartLS, saveTabLS, semSrc, setSession, takenTimes, toUsd, turnos, useDialog, weekOrder, writeUsers, zonesData } from './brasaShared'

export function useBrasa({ lang, assets }: { lang: DemoLang; assets: BrasaAssets }) {
  const c = CONTENT[lang]
  const money = (n: number) => moneyFmt(n)
  const curSym = '$'
  const pricesNote =
    lang === 'es'
      ? 'Precios en USD, impuestos incluidos · consulta a tu mesero sobre alérgenos'
      : 'Prices in USD, taxes included · ask your server about allergens'
  const dow = c.dow
  const mon = c.mon
  // Fecha base: fija en servidor/primer pintado y real tras montar. Todo lo que depende del día
  // (chips, resumen, reserva guardada, almuerzo de hoy) sale de aquí para que no se contradiga.
  const [base, setBase] = useState<Date>(TODAY)
  const mkDate = (i: number) => { const d = new Date(base); d.setDate(d.getDate() + i); return d }
  const almToday = almuerzoData[base.getDay()]
  const isoOf = (d: Date) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0') // día canónico que lee el panel
  const es = lang === 'es'
  // Antes de montar (SSR y primer pintado) no hay fecha real: solo «Hoy/Mañana» y un guion para el resto, sin saltar de ancho.
  const live = base !== TODAY
  const dateStr = (i: number) => dayFmt(mkDate(i), i, es)
  const dateOptions = Array.from({ length: 10 }, (_, i) => ({ value: String(i), label: live ? dateStr(i) : (i === 0 ? c.res.today : i === 1 ? c.res.tomorrow : '—') }))
  // Fechas y modo se guardan canónicos (iso + clave); lo heredado en texto se interpreta al pintar. Todo sale en el idioma actual.
  const dayOf = (iso?: string, text?: string): Date | null => {
    if (iso) { const [y, m, d] = iso.split('-').map(Number); return new Date(y, m - 1, d, 12) }
    const t = (text || '').match(/(\d{1,2})\s+([^\s\d,]+)\s*$/) || (text || '').match(/([^\s\d,]+)\s+(\d{1,2})\s*$/); if (!t) return null
    const m = /^\d/.test(t[1]) ? t : [t[0], t[2], t[1]]
    const key = m[2].toLowerCase().replace('.', '')
    const mi = [CONTENT.es.mon, CONTENT.en.mon].map((a) => a.findIndex((x) => x.toLowerCase() === key)).find((i) => i >= 0)
    return mi === undefined ? null : new Date(base.getFullYear(), mi, +m[1], 12)
  }
  const dayLabel = (iso?: string, text?: string) => {
    const d = dayOf(iso, text); if (!d) return text || ''
    const diff = Math.round((d.getTime() - mkDate(0).getTime()) / 864e5)
    return dayFmt(d, diff, es)
  }
  const modeLabel = (o: { mode: string; modeKey?: string }) => {
    const k = (o.modeKey || (['mesa', 'llevar', 'delivery'] as const).find((x) => CONTENT.es.mode[x] === o.mode || CONTENT.en.mode[x] === o.mode)) as 'mesa' | 'llevar' | 'delivery' | undefined
    return k ? c.mode[k] : o.mode
  }
  const partyOptions = [1, 2, 3, 4, 5, 6, 7, 8].map((n) => ({ value: String(n), label: n + (n === 8 ? c.res.personPlus : n === 1 ? c.res.personSing : c.res.personPlur) }))
  const allTimeOptions = [{ value: '', label: c.res.anyTime }].concat(turnos.comida.concat(turnos.cena).map((t) => ({ value: t, label: t })))
  const rootRef = useRef<HTMLDivElement>(null)
  const toastTimer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const carHover = useRef(false)

  const [theme, setTheme] = useState<'light' | 'dark'>('dark')
  const [view, setView] = useState('inicio')
  const [toast, setToast] = useState<string | null>(null)

  const [qDateI, setQDateI] = useState(0)
  const [qPartyRaw, setQPartyRaw] = useState(2)
  const qParty = qPartyRaw
  const [tick, setTick] = useState(0)
  const [qTurno, setQTurno] = useState<'comida' | 'cena'>('cena')
  const [qTime, setQTime] = useState('')
  const [noSlot, setNoSlot] = useState('')
  const [resErr, setResErr] = useState<Record<string, string>>({})
  const [payState, setPayState] = useState<'wait' | 'error' | 'ok'>('wait')

  const [resStep, setResStep] = useState<number | 'done'>(1)
  const [resTable, setResTable] = useState<ResTable | null>(null)
  // Al subir los comensales, una mesa ya elegida que no cabe se descarta.
  const setQParty = (n: number) => { setQPartyRaw(n); setResTable((t) => (t && t.seats < n ? null : t)) }
  // «Hoy»: una franja ya pasada (o a menos de 30 min) no se puede reservar. Solo con la fecha real (tras montar).
  const isPast = (t: string) => {
    if (!live || qDateI !== 0) return false
    const [h, m] = t.split(':').map(Number); const n = new Date()
    return h * 60 + m < n.getHours() * 60 + n.getMinutes() + 30
  }
  // Ya de noche: si hoy no queda ninguna franja reservable, abrir en «Mañana» en vez de mostrar todo tachado.
  useEffect(() => {
    if (!live) return
    const n = new Date(); const now = n.getHours() * 60 + n.getMinutes() + 30
    const last = Math.max(...turnos.comida.concat(turnos.cena).map((t) => { const [h, m] = t.split(':').map(Number); return h * 60 + m }))
    if (last < now) setQDateI((i) => (i === 0 ? 1 : i))
  }, [live])
  useEffect(() => { const id = setInterval(() => setTick((x) => x + 1), 60000); return () => clearInterval(id) }, [])
  useEffect(() => {
    if (qTime && isPast(qTime)) setQTime('')
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [qDateI, base, tick])
  const [resName, setResName] = useState('')
  const [resPhone, setResPhone] = useState('')
  const [resEmail, setResEmail] = useState('')
  const [resNote, setResNote] = useState('')
  const [resCode, setResCode] = useState('')

  const [menuCat, setMenuCat] = useState('parrilla')
  const [barCat, setBarCat] = useState('cocteles')
  const [carIdx, setCarIdx] = useState(0)
  // Rotación del carrusel: pausable (WCAG 2.2.2). Arranca pausada con movimiento reducido.
  const [carPaused, setCarPaused] = useState(false)

  const [tip, setTip] = useState(10)
  const [splitN, setSplitN] = useState(1)
  const [qrOpen, setQrOpen] = useState(false)

  const [user, setUser] = useState<User | null>(null)
  const [authOpen, setAuthOpen] = useState(false)
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login')
  const [auName, setAuName] = useState('')
  const [auEmail, setAuEmail] = useState('')
  const [auPhone, setAuPhone] = useState('')
  const [auPass, setAuPass] = useState('')
  const [authErr, setAuthErr] = useState('')
  const [acctOpen, setAcctOpen] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [myResRaw, setMyRes] = useState<MyRes[]>([])
  const [resTimes, setResTimes] = useState<Record<string, string>>({}) // hora vigente por código: el panel puede moverla (brasa_reservations)
  const myRes = myResRaw.map((r) => (resTimes[r.code] ? { ...r, time: resTimes[r.code] } : r))

  const [cart, setCart] = useState<CartItem[]>([])
  const [cartOpen, setCartOpen] = useState(false)
  const [orderMode, setOrderMode] = useState<'mesa' | 'llevar' | 'delivery'>('mesa')
  const [mesaNum, setMesaNum] = useState('')
  const [delAddr, setDelAddr] = useState('')
  const [delWin, setDelWin] = useState('asap')
  const [delErr, setDelErr] = useState('')
  const [mesaErr, setMesaErr] = useState('')
  const [orderDone, setOrderDone] = useState(false)
  const [orderCode, setOrderCode] = useState('')
  const [myOrders, setMyOrders] = useState<MyOrder[]>([])
  // Estado real de cada pedido: lo escribe el panel en brasa_orders; se relee al montar, al pedir y cuando otra pestaña (el panel) escribe.
  type LiveOrder = { status?: string; closed?: boolean; canceledBy?: string; note?: { text?: string } | null }
  const [ordLive, setOrdLive] = useState<Record<string, LiveOrder>>({})
  const readLive = () => { try { const rs = JSON.parse(localStorage.getItem('brasa_reservations') || '[]') as { code: string; time?: string }[]; const tm: Record<string, string> = {}; rs.forEach((r) => { if (r.time) tm[r.code] = r.time }); setResTimes(tm) } catch { /* noop */ } try { const arr = JSON.parse(localStorage.getItem('brasa_orders') || '[]') as (LiveOrder & { code: string })[]; const m: Record<string, LiveOrder> = {}; arr.forEach((o) => { m[o.code] = o }); setOrdLive(m) } catch { /* noop */ } }
  useEffect(() => { readLive(); const h = (e: StorageEvent) => { if (!e.key || e.key === 'brasa_orders' || e.key === 'brasa_reservations') readLive() }; window.addEventListener('storage', h); return () => window.removeEventListener('storage', h) }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const [tab, setTab] = useState<TabRound[]>([])
  const [billOpen, setBillOpen] = useState(false)
  const [myTable, setMyTable] = useState('')

  const resHRef = useRef<HTMLHeadingElement>(null)
  const resFirst = useRef(true)
  useEffect(() => { if (resFirst.current) { resFirst.current = false; return } resHRef.current?.focus() }, [resStep])
  const viewRef = useRef(view)
  viewRef.current = view

  /* mount: cargar sesión, carrito, cuenta + autoplay carrusel */
  useEffect(() => {
    const t = new Date(); t.setHours(12, 0, 0, 0); setBase(t)
    if (isStill()) setCarPaused(true)
    try {
      const em = ensureDemoSession() || localStorage.getItem('brasa_session')
      if (em) { const u = readUsers()[em]; if (u) { setUser({ name: u.name, email: u.email, phone: u.phone || '' }); setMyRes(u.res || []); setMyOrders(u.orders || []) } }
    } catch { /* noop */ }
    try { const c = JSON.parse(localStorage.getItem('brasa_cart') || '[]'); if (Array.isArray(c)) setCart(c) } catch { /* noop */ }
    try { const t = JSON.parse(localStorage.getItem('brasa_tab') || '[]'); const m = Array.isArray(t) ? (t as TabRound[]).filter((r) => !r.modeKey || r.modeKey === 'mesa') : []; if (m.length) { setTab(m); setOrderDone(true); setOrderCode(m[m.length - 1].code) } } catch { /* noop */ }

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => { setMyTable(readMyTable(user)) }, [user])

  /* Carrusel del inicio. SIN `runOnResume`: dispararlo al volver de segundo plano se vería como
     un salto de slide. Reanuda y espera el intervalo completo, que es lo que espera el ojo. */
  useVisibleInterval(() => {
    if (!carHover.current && !carPaused && viewRef.current === 'inicio') setCarIdx((c) => (c + 1) % carData.length)
  }, 6000)

  const flash = (m: string) => { setToast(m); clearTimeout(toastTimer.current); toastTimer.current = setTimeout(() => setToast(null), 2200) }

  /* -------- navegación / tema -------- */
  const go = (v: string) => { setView(v); setQrOpen(false); try { window.scrollTo(0, 0) } catch { /* noop */ } }
  const goInicio = () => go('inicio')
  const goReservar = () => go('reservar')
  const goCarta = () => go('carta')
  const goBar = () => go('bar')
  const goCuenta = () => go('cuenta')
  const goPerfil = () => { setAcctOpen(false); go('perfil') }
  const toggleTheme = () => setTheme((t) => (t === 'light' ? 'dark' : 'light'))

  /* -------- auth -------- */
  const openAuth = (mode: 'login' | 'register') => { setAuthOpen(true); setAuthMode(mode || 'login'); setAuthErr('') }
  const openLogin = () => openAuth('login')
  const closeAuth = () => { setAuthOpen(false); setAuthErr('') }
  const applyAuthMode = (m: 'login' | 'register') => { setAuthMode(m); setAuthErr('') }
  const stopProp = (e: ReactMouseEvent) => { e.stopPropagation() }

  const doRegister = () => {
    const em = (auEmail || '').trim().toLowerCase()
    if (!auName.trim()) { setAuthErr(c.msg.needName); return }
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)) { setAuthErr(c.msg.invalidEmail); return }
    if ((auPass || '').length < 4) { setAuthErr(c.msg.shortPass); return }
    const users = readUsers()
    if (users[em]) { setAuthErr(c.msg.emailExists); return }
    users[em] = { name: auName.trim(), email: em, phone: auPhone.trim(), pass: auPass, res: [] }
    writeUsers(users); setSession(em)
    setUser({ name: users[em].name, email: em, phone: users[em].phone }); setMyRes([])
    setAuthOpen(false); setAuName(''); setAuEmail(''); setAuPhone(''); setAuPass(''); setAuthErr('')
  }
  const doLogin = () => {
    const em = (auEmail || '').trim().toLowerCase()
    const users = readUsers(); const u = users[em]
    if (!u || u.pass !== auPass) { setAuthErr(c.msg.badCreds); return }
    setSession(em)
    setUser({ name: u.name, email: em, phone: u.phone || '' }); setMyRes(u.res || [])
    setAuthOpen(false); setAuEmail(''); setAuPass(''); setAuthErr('')
  }
  const authSubmit = () => { if (authMode === 'register') doRegister(); else doLogin() }
  const logout = () => { try { localStorage.removeItem('brasa_session'); sessionStorage.setItem('brasa_demo_logout', '1') } catch { /* noop */ } setUser(null); setMyRes([]); setMyOrders([]); setAcctOpen(false) }
  const toggleAcct = () => { setMenuOpen(false); setAcctOpen((s) => !s) } // nunca dos desplegables a la vez
  const closeAcct = () => setAcctOpen(false)
  const toggleMenu = () => { setAcctOpen(false); setMenuOpen((s) => !s) }
  const saveRes = (res: MyRes) => {
    if (!user) return
    const users = readUsers(); const rec = users[user.email]; if (!rec) return
    rec.res = rec.res || []; rec.res.unshift(res); writeUsers(users); setMyRes(rec.res)
  }

  /* -------- carrito / pedidos -------- */
  // `quiet`: la carta tiene su propia comanda a la vista; no abre el cajón (se abre desde «Enviar a la parrilla»).
  const addToCart = (item: Omit<CartItem, 'qty'>, quiet = false) => {
    const next = cart.slice(); const ix = next.findIndex((x) => x.id === item.id)
    if (ix >= 0) next[ix] = { ...next[ix], qty: next[ix].qty + 1 }
    else next.push({ ...item, qty: 1 })
    saveCartLS(next); setCart(next); if (!quiet) setCartOpen(true); setOrderDone(false)
  }
  // «Repetir pedido»: vuelve a poner en el carrito las líneas de un pedido pasado (mismo id por línea, suma si ya estaban).
  const repeatOrder = (o: MyOrder) => {
    const next = cart.slice()
    o.items.forEach((it, i) => {
      const id = 'rep-' + o.code + '-' + i; const ix = next.findIndex((x) => x.id === id)
      if (ix >= 0) next[ix] = { ...next[ix], qty: next[ix].qty + it.qty }
      else next.push({ id, name: it.name, price: it.price, qty: it.qty, cat: it.cat, img: '', note: it.note })
    })
    saveCartLS(next); setCart(next); setCartOpen(true); setOrderDone(false)
  }
  const incItem = (id: string) => { const next = cart.map((x) => x.id === id ? { ...x, qty: x.qty + 1 } : x); saveCartLS(next); setCart(next) }
  const decItem = (id: string) => { const next = cart.map((x) => x.id === id ? { ...x, qty: x.qty - 1 } : x).filter((x) => x.qty > 0); saveCartLS(next); setCart(next) }
  const setItemNote = (id: string, e: { target: { value: string } }) => { const note = e.target.value; const next = cart.map((x) => x.id === id ? { ...x, note } : x); saveCartLS(next); setCart(next) }
  const openCart = () => setCartOpen(true)
  const closeCart = () => setCartOpen(false)
  const sending = useRef(false)
  const checkout = () => {
    if (!cart.length || sending.current) return
    if (!user) { setAuthOpen(true); setAuthMode('register'); setAuthErr(c.msg.needAccountOrder); return }
    if (orderMode === 'delivery' && delAddr.trim().length < 6) { setDelErr(lang === 'es' ? 'Escribe la dirección de entrega' : 'Enter the delivery address'); requestAnimationFrame(() => document.getElementById('brasa-del-addr')?.focus()); return }
    const mesaIds = zonesData.flatMap((z) => z.tables.map((t) => t.id))
    const typed = (mesaNum || '').replace(/\s+/g, '').toUpperCase()
    if (orderMode === 'mesa' && typed && !mesaIds.includes(typed)) { setMesaErr(lang === 'es' ? 'Esa mesa no existe. Elige una de la lista (ej. M3, T2).' : 'That table doesn’t exist. Pick one from the list (e.g. M3, T2).'); requestAnimationFrame(() => document.getElementById('brasa-mesa-num')?.focus()); return }
    setDelErr(''); setMesaErr('')
    sending.current = true; setTimeout(() => { sending.current = false }, 800) // doble clic: un solo pedido
    const total = cart.reduce((s, i) => s + i.price * i.qty, 0)
    const code = 'PD-' + Math.floor(1000 + Math.random() * 9000)
    const modeText = c.mode[orderMode] || c.mode.mesa
    const items: TabItem[] = cart.map((i) => ({ name: i.name, qty: i.qty, cat: i.cat || 'cocina', price: i.price, note: (i.note || '').trim() }))
    const mesaNumVal = (orderMode === 'mesa') ? (typed || readMyTable(user)) : ''
    const round: TabRound = { code, mode: modeText, modeKey: orderMode, total, items, time: nowTime(), table: mesaNumVal }
    // La cuenta abierta solo acumula pedidos En mesa; Para llevar y Delivery se pagan en su checkout y salen en «Mis pedidos».
    const inMesa = orderMode === 'mesa'
    const nextTab = inMesa ? (tab || []).concat([round]) : tab; if (inMesa) saveTabLS(nextTab)
    const order: MyOrder = { code, mode: modeText, modeKey: orderMode, total, items, when: dateStr(0), iso: isoOf(mkDate(0)) }
    const users = readUsers(); const rec = users[user.email]
    if (rec) { rec.orders = rec.orders || []; rec.orders.unshift(order); writeUsers(users) }
    const push: Record<string, unknown> = { code, customer: user.name, guest: user.name, mode: ({ mesa: 'En mesa', llevar: 'Para llevar', delivery: 'Delivery' })[orderMode], total, items, time: nowTime(), ts: Date.now(), status: 'nuevo' }
    if (mesaNumVal) push.table = mesaNumVal
    if (orderMode === 'delivery') { push.address = delAddr.trim(); push.window = delWin }
    pushGlobal('brasa_orders', push); readLive()
    saveCartLS([])
    setCart([]); setMyOrders((rec && rec.orders) || [])
    if (inMesa) { setTab(nextTab); setOrderDone(true); setOrderCode(code); setBillOpen(false); flash(c.msg.orderAdded(code)) } else { setCartOpen(false); flash(c.msg.orderSent(code)) }
  }
  const addMore = () => { setOrderDone(false); setCartOpen(false); setView('carta') }
  const orderDrink = () => { setOrderDone(false); setCartOpen(false); setView('bar') }
  const requestBill = () => {
    pushGlobal('brasa_bill_requests', { customer: user ? user.name : c.msg.clientFallback, total: liveTab.reduce((s, r) => s + r.total, 0), time: nowTime(), ts: Date.now() })
    setBillOpen(true)
  }
  const hideBill = () => setBillOpen(false)
  const closeTab = () => { saveTabLS([]); setTab([]); setBillOpen(false); setOrderDone(false); setOrderCode(''); setCartOpen(false); setView('inicio'); flash(c.msg.tabClosed) }

  /* -------- reservar -------- */
  const onQTime = (v: string) => { const turno = turnos.comida.includes(v) ? 'comida' : 'cena'; setQTime(v); setQTurno(turno) }
  const quickReserve = () => {
    setView('reservar'); setResErr({})
    // Hora sin mesas: se queda en el paso 1 con el aviso y las dos horas libres más cercanas.
    if (qTime && isPast(qTime)) { setQTime(''); setNoSlot(''); setResErr({ time: c.res.errPast }); setResStep(1) } else if (qTime && takenTimes[qTime]) { setNoSlot(qTime); setResStep(1) } else { setNoSlot(''); setResStep(qTime ? 2 : 1) }
    try { window.scrollTo(0, 0) } catch { /* noop */ }
  }
  const pickTurno = (t: 'comida' | 'cena') => { setQTurno(t); setQTime(''); setNoSlot(''); setResErr({}) }
  const pickTime = (t: string) => {
    setResErr({})
    if (takenTimes[t]) { setQTime(''); setNoSlot(t); return }
    setNoSlot(''); setQTime(t)
  }
  const takeSlot = (t: string) => { setNoSlot(''); setQTime(t); setQTurno(turnos.comida.includes(t) ? 'comida' : 'cena') }
  const toStep1 = () => { setResErr({}); setResStep(1) }
  const toStep2 = () => {
    if (qTime && isPast(qTime)) { setQTime(''); setResErr({ time: c.res.errPast }); return }
    if (!qTime) { setResErr({ time: c.res.errTime }); return }
    setResErr({}); setResStep(2); try { window.scrollTo(0, 0) } catch { /* noop */ }
  }
  const toStep3 = () => {
    if (!resTable) { setResErr({ table: c.res.errTable }); return }
    setResErr({})
    if (user) { if (!resName) setResName(user.name); if (!resEmail) setResEmail(user.email); if (!resPhone) setResPhone(user.phone) }
    setResStep(3); try { window.scrollTo(0, 0) } catch { /* noop */ }
  }
  const pickTable = (zName: string, t: { id: string; seats: number; taken?: boolean }) => { if (t.taken || t.seats < qParty) return; setResErr({}); setResTable({ zone: zName, id: t.id, seats: t.seats }) }
  const confirmRes = () => {
    // Validación propia (el formulario va con noValidate): marca cada campo y lleva el foco al primero.
    const errs: Record<string, string> = {}
    if (resName.trim().length < 2) errs.name = c.res.errName
    if (resPhone.replace(/\D/g, '').length < 7) errs.phone = c.res.errPhone
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(resEmail.trim())) errs.email = c.res.errEmail
    setResErr(errs)
    const first = (['name', 'phone', 'email'] as const).find((k) => errs[k])
    if (first) { requestAnimationFrame(() => document.getElementById('brasa-res-' + first)?.focus()); return }
    if (!user) { setAuthOpen(true); setAuthMode('register'); setAuthErr(c.msg.needAccountRes); return }
    const code = 'BR-' + Math.floor(1000 + Math.random() * 9000)
    const rr: MyRes = { code, date: dateStr(qDateI), iso: isoOf(mkDate(qDateI)), time: qTime, party: qParty, table: resTable ? resTable.id : '', zone: resTable ? resTable.zone : '' }
    saveRes(rr)
    pushGlobal('brasa_reservations', { ...rr, customer: user.name, ts: Date.now(), status: 'confirmada' })
    setResStep('done'); setResCode(code); try { window.scrollTo(0, 0) } catch { /* noop */ }
  }
  const resetRes = () => { setResStep(1); setResTable(null); setResName(''); setResPhone(''); setResEmail(''); setResNote(''); setQTime(''); setNoSlot(''); setResErr({}) }

  /* -------- carrusel / menú / cuenta -------- */
  const carGo = (i: number) => { const n = carData.length; setCarIdx(((i % n) + n) % n) }
  const splitBill = () => flash(c.msg.billSplit)
  const payQR = () => { setPayState('wait'); setQrOpen(true) }
  const closeQR = () => { setQrOpen(false); setPayState('wait') }
  const confirmPaid = () => setPayState('ok')
  const payCashier = () => { closeQR(); flash(c.pay.cashierNote) }

  /* diálogos: foco, Tab atrapado y Escape */
  const authRef = useDialog(authOpen, closeAuth)
  const cartRef = useDialog(cartOpen, closeCart)
  const qrRef = useDialog(qrOpen, closeQR)

  /* ============================================================
     VALORES DERIVADOS (renderVals)
     ============================================================ */
  const active = (on: boolean) => ({ bg: on ? 'var(--ink)' : 'transparent', color: on ? 'var(--bg)' : 'var(--muted)', border: on ? 'var(--ink)' : 'var(--line2)' })

  const navDefs: [string, string, () => void][] = [['inicio', c.nav.inicio, goInicio], ['reservar', c.nav.reservar, goReservar], ['carta', c.nav.carta, goCarta], ['bar', c.nav.bar, goBar], ['cuenta', c.nav.cuenta, goCuenta]]
  const navLinks = navDefs.map(([k, label, fn]) => ({ label, onClick: fn, weight: view === k ? '700' : '500', color: view === k ? 'var(--ink)' : 'var(--muted)' }))

  const cur = resStep === 'done' ? 4 : resStep
  const resSteps = ([[1, c.res.steps[0]], [2, c.res.steps[1]], [3, c.res.steps[2]]] as [number, string][]).map(([n, label], i) => {
    const on = cur >= n
    return { n: String(n), label, hasBar: i < 2, bg: on ? 'var(--ember)' : 'var(--surface2)', color: on ? '#fff' : 'var(--muted2)', textColor: cur === n ? 'var(--ink)' : 'var(--muted)' }
  })
  const dateChips = Array.from({ length: 7 }, (_, i) => {
    const d = mkDate(i); const on = qDateI === i
    return { dow: !live ? '—' : i === 0 ? c.res.today : dow[d.getDay()], day: live ? String(d.getDate()) : '', mon: live ? mon[d.getMonth()] : '', onClick: () => setQDateI(i), bg: on ? 'var(--ember)' : 'var(--surface2)', color: on ? '#fff' : 'var(--ink)', border: on ? 'var(--ember)' : 'var(--line)' }
  })
  const partyChips = [1, 2, 3, 4, 5, 6, 7, 8].map((n) => { const on = qParty === n; return { label: n === 8 ? '8+' : String(n), onClick: () => setQParty(n), bg: on ? 'var(--ember)' : 'var(--surface2)', color: on ? '#fff' : 'var(--ink)', border: on ? 'var(--ember)' : 'var(--line)' } })
  const turnoTabs = ([['comida', c.res.turnoComida], ['cena', c.res.turnoCena]] as ['comida' | 'cena', string][]).map(([k, l]) => { const on = qTurno === k; return { label: l, onClick: () => pickTurno(k), bg: on ? 'var(--ink)' : 'transparent', color: on ? 'var(--bg)' : 'var(--muted)' } })
  const timeSlots = turnos[qTurno].map((t) => { const past = isPast(t); const taken = !!takenTimes[t] || past; const sel = qTime === t && !past; return { label: t, taken, past, sel, onClick: () => { if (!past) pickTime(t) }, bg: sel ? 'var(--ember)' : 'var(--surface2)', color: taken ? 'var(--muted2)' : (sel ? '#fff' : 'var(--ink)'), border: sel ? 'var(--ember)' : (noSlot === t ? 'var(--ember-t)' : 'var(--line)'), cursor: past ? 'not-allowed' : 'pointer', deco: taken ? 'line-through' : 'none' } })
  const step1Bg = 'var(--ember)'; const step1Color = '#fff'; const step1Cursor = 'pointer'

  const zones = zonesData.map((z, zi) => ({
    name: c.zones[zi].name, note: c.zones[zi].note, icon: <Icon name={z.icon} size={18} />,
    tables: z.tables.map((t) => {
      const small = t.seats < qParty; const sel = !!resTable && resTable.id === t.id; const wide = t.seats >= 6
      return { id: t.id, seatsLabel: c.res.seats(t.seats), small, w: wide || small ? '104px' : '92px', radius: z.key === 'barra' ? '50px' : '13px', onClick: () => pickTable(c.zones[zi].name, t), taken: !!t.taken,
        bg: (t.taken || small) ? 'var(--surface3)' : (sel ? 'var(--ember)' : 'var(--surface2)'), color: t.taken ? 'var(--muted2)' : (small ? 'var(--muted)' : (sel ? '#fff' : 'var(--ink)')), border: sel ? 'var(--ember)' : ((t.taken || small) ? 'var(--line)' : 'var(--line2)'), cursor: (t.taken || small) ? 'not-allowed' : 'pointer', opacity: t.taken ? '.5' : '1' }
    }),
  }))
  const step2Bg = 'var(--ember)'; const step2Color = '#fff'; const step2Cursor = 'pointer'
  const resSummaryTop = resTable ? (c.res.tablePre + resTable.id + ' · ' + resTable.zone) : c.res.pickTablePrompt
  const selDate = mkDate(qDateI)
  const resSummary = [
    { k: c.res.sumFecha, v: live ? dayFmt(selDate, qDateI, es) : '—' },
    { k: c.res.sumHora, v: qTime || '—' },
    { k: c.res.sumComensales, v: qParty + (qParty === 8 ? '+' : '') },
    { k: c.res.sumMesa, v: resTable ? (resTable.id + ' · ' + resTable.zone) : '—' },
  ]

  const weekMenu = weekOrder.map((k) => {
    const ai = almuerzoData.findIndex((x) => x.d === k); const a = almuerzoData[ai]; const ca = c.alm[ai]
    const on = live && k === almToday.d; const fin = !!a.fin; const wknd = (k === 'sábado' || k === 'domingo')
    return {
      day: c.dayCap[k], precioNum: String(toUsd(a.precio)), on, fin,
      mainImg: platoSrc(WEEK_MAIN[k]), soupImg: semSrc('sopa', k), dessertImg: semSrc('postre', k), mainAlt: ca.pri,
      onAddAlmuerzo: () => addToCart({ id: 'alm-' + k, name: c.carta.lunchItemPre + c.dayCap[k], price: a.precio, cat: 'cocina', img: platoSrc(WEEK_MAIN[k]) }),
      courses: [
        { label: c.carta.soupOfDay, name: ca.ent, detail: ca.sDet, img: semSrc('sopa', k), main: false },
        { label: c.carta.sideSegundo, name: ca.pri, detail: ca.priDet, img: '', main: true },
        { label: c.carta.sidePostre, name: ca.pos, detail: ca.posDet, img: semSrc('postre', k), main: false },
        { label: c.carta.sideRefresco, name: ca.beb, detail: c.carta.refrescoDetail, img: '', main: false },
      ],
      tag: on ? c.carta.tagToday : (wknd ? c.carta.tagWeekend : ''),
      tagBg: on ? 'var(--ember)' : 'transparent',
      tagColor: on ? '#fff' : '#e8b98a',
      tagBorder: on ? '1px solid transparent' : '1px solid rgba(224,160,110,.5)',
      cardBg: on ? 'linear-gradient(165deg,rgba(200,80,46,.26),rgba(255,255,255,.02))' : (fin ? 'linear-gradient(165deg,rgba(200,80,46,.12),rgba(255,255,255,.015))' : 'linear-gradient(165deg,rgba(255,255,255,.045),rgba(255,255,255,.012))'),
      cardBorder: on ? 'rgba(230,120,70,.6)' : (fin ? 'rgba(220,130,80,.34)' : 'rgba(255,255,255,.09)'),
      glow: on ? '0 26px 52px -28px rgba(200,80,46,.6)' : (fin ? '0 22px 46px -30px rgba(180,90,50,.5)' : '0 18px 42px -30px rgba(0,0,0,.62)'),
      orderAuthed: (!!user && on), disabledDay: (!!user && !on), disabledLabel: c.carta.availOnPre + c.dayCap[k],
    }
  })

  const menuCatIdx = menuCatDefs.findIndex(([k]) => k === menuCat)
  const menuCatLabel = menuCatIdx >= 0 ? c.menuCats[menuCatIdx] : c.carta.alaCarta
  const carSlides = carData.map((d, i) => ({ name: c.car[i].name, price: money(d.price), meta: c.car[i].meta, story: c.car[i].story, fire: c.car[i].fire, photo: photoOf(d.name), num: String(i + 1).padStart(2, '0'), ing: c.car[i].ing, op: i === carIdx ? '1' : '0', pe: i === carIdx ? 'auto' : 'none', z: i === carIdx ? 2 : 1 }))
  const menuCats = menuCatDefs.map(([k], i) => { const on = menuCat === k; return { label: c.menuCats[i], onClick: () => setMenuCat(k), ...active(on) } })
  const menuItems = (menuData[menuCat] || []).map((m, i) => {
    const mc = c.menu[menuCat][i]
    return {
      name: mc.name, photo: photoOf(m.name), price: money(m.price), desc: mc.desc, num: String(i + 1).padStart(2, '0'), delay: (i * 0.05) + 's',
      onAdd: () => addToCart({ id: 'm-' + menuCat + '-' + i, name: mc.name, price: m.price, cat: 'cocina', img: photoOf(m.name) }),
      onAddQuiet: () => addToCart({ id: 'm-' + menuCat + '-' + i, name: mc.name, price: m.price, cat: 'cocina', img: photoOf(m.name) }, true),
      id: 'm-' + menuCat + '-' + i,
      tags: mc.tags.map(([label, kind]) => ({ label, color: kind === 'ember' ? '#fff' : 'var(--ok)', bg: kind === 'ember' ? 'var(--ember)' : 'var(--ok-bg)' })),
    }
  })

  const photoItems = menuItems.filter((m) => m.photo)
  const listItems = menuItems.filter((m) => !m.photo)
  const featured = photoItems.length < 3
  const barCats = barCatDefs.map(([k], i) => { const on = barCat === k; return { label: c.barCats[i], onClick: () => setBarCat(k), ...active(on) } })
  const barItems = (barData[barCat] || []).map((b, i) => { const bc = c.bar[barCat][i]; const photo = barPhoto(barCat, i); return { name: bc.name, price: money(b.price), desc: bc.desc, prep: bc.prep || '', photo, num: String(i + 1).padStart(2, '0'), delay: (i * 0.05) + 's', onAdd: () => addToCart({ id: 'b-' + barCat + '-' + i, name: bc.name, price: b.price, cat: 'bar', img: photo }) } })

  // El recibo crece: a las líneas ya consumidas se suman las de cada ronda enviada a cocina (las más nuevas se imprimen al entrar).
  // Cuenta pendiente: solo En mesa, sin cancelar y sin cobrar (el mesero cobra en el panel → `closed`). Nunca se cobra dos veces.
  const liveTab = tab.filter((r) => { const o = ordLive[r.code]; return (!r.modeKey || r.modeKey === 'mesa') && (!o || (o.status !== 'cancelado' && !o.closed)) })
  const tabLines = liveTab.flatMap((r) => r.items.map((it) => ({ name: it.name, qty: it.qty, note: it.note, price: it.price, code: r.code })))
  const billEmpty = tab.length > 0 && liveTab.length === 0 // había pedidos pero todos cobrados o cancelados
  const demoBill = tab.length === 0 // sin pedidos reales se muestra la cuenta demo; con pedidos, solo lo pedido
  const billItems = (demoBill ? billData : []).map((b, i) => ({ name: c.bill[i].name, qty: '×' + b.qty, note: c.bill[i].note || '—', lineFmt: money(b.price * b.qty), fresh: false }))
    .concat(tabLines.map((l) => ({ name: l.name, qty: '×' + l.qty, note: l.note || l.code, lineFmt: money(l.price * l.qty), fresh: true })))
  const usd = (n: number) => '$' + n.toLocaleString('en-US')
  const subUsd = (demoBill ? billData : []).reduce((s, b) => s + toUsd(b.price * b.qty), 0) + tabLines.reduce((s, l) => s + toUsd(l.price * l.qty), 0)
  const tipUsd = Math.round(subUsd * tip / 100)
  const totalUsd = subUsd + tipUsd
  const perPersonUsd = Math.ceil(totalUsd / splitN)
  const tipOptions = [0, 10, 15, 20].map((t) => { const on = tip === t; return { label: t === 0 ? c.acc.noTip : t + '%', on, onClick: () => setTip(t), bg: on ? '#a53d1e' : 'var(--surface2)', color: on ? '#fff' : 'var(--ink)', border: on ? '#a53d1e' : 'var(--line)' } })

  const cartCount = cart.reduce((s, i) => s + i.qty, 0)
  const cartItems = cart.map((i) => ({ id: i.id, name: i.name, img: i.img, qty: String(i.qty), lineFmt: money(i.price * i.qty), note: i.note || '', setNote: (e: { target: { value: string } }) => setItemNote(i.id, e), inc: () => incItem(i.id), dec: () => decItem(i.id) }))
  const tabRounds = liveTab.map((r, i) => ({ label: c.cart.roundPre + (i + 1), code: r.code, time: r.time, mode: modeLabel(r), itemsLine: r.items.map((it) => it.qty + '× ' + it.name).join(', '), subtotal: money(r.total) }))
  const tabTotalFmt = money(liveTab.reduce((s, r) => s + r.total, 0))
  const orderModes = ([['mesa', c.mode.mesa], ['llevar', c.mode.llevar], ['delivery', c.mode.delivery]] as ['mesa' | 'llevar' | 'delivery', string][]).map(([k, l]) => ({ label: l, onClick: () => setOrderMode(k), bg: orderMode === k ? 'var(--ember)' : 'var(--surface2)', color: orderMode === k ? '#fff' : 'var(--ink)', border: orderMode === k ? 'var(--ember)' : 'var(--line)' }))
  const myResLines = myRes.map((r) => ({ code: r.code, line: dayLabel(r.iso, r.date) + ' · ' + (r.time || '') + ' · ' + r.party + c.acct.partySuf + (r.table ? ' · ' + r.table : '') }))
  // Estado real del pedido: clave (para el color), rótulo y detalle (quién canceló / nota del panel).
  const orderStatus = (code: string) => {
    const o = ordLive[code]; if (!o) return null
    const k = o.status === 'cancelado' ? 'cancelado' : o.closed ? 'cobrado' : (o.status || 'nuevo')
    const extra = k === 'cancelado' ? (o.canceledBy ? c.acct.by + ' ' + o.canceledBy : '') : k !== 'cobrado' && o.note && o.note.text ? o.note.text : ''
    return { k, label: c.acct.ostat[k] || '', extra }
  }
  const myOrderLines = myOrders.map((o) => ({ code: o.code, line: [dayLabel(o.iso, o.when), modeLabel(o), money(o.total)].join(' · '), st: orderStatus(o.code) }))

  const isAuthed = !!user; const isGuest = !user
  const userFirst = user ? user.name.split(' ')[0] : ''
  const userInitial = user ? (user.name.trim().charAt(0) || '').toUpperCase() : ''
  const showTab = orderDone && !billOpen
  const showBill = orderDone && billOpen
  const showEmptyCart = !orderDone && cart.length === 0
  const showActiveCart = !orderDone && cart.length > 0
  const mesaPlaceholder = myTable || c.cart.mesaPh
  // Imagen del LCP. Local, NO unsplash: es la misma foto (auto-hospedada), pero optimizar una
  // remota con el cache frio cuesta ~350 ms de servidor contra ~35 ms de una local — o sea que el
  // primer visitante tras cada deploy se comia +315 ms y brasa se pasaba de 2500 ms. Medirlo con
  // el cache caliente lo ocultaba.
  // 828 y no mas: es un fondo oscuro detras de texto, y a 828 cubre una pantalla de 390px a 2x.
  const heroSet = '/demos/brasa/br-hero-d-1024.webp 1024w, /demos/brasa/br-hero-d-1600.webp 1600w, /demos/brasa/br-hero-d-2048.webp 2048w'
  const heroImg = '/demos/brasa/br-hero-d-1600.webp'
  const almuerzoWeekPrice = money(P(7))
  const payAmount = usd(totalUsd)
  const payTable = (liveTab.find((r) => r.table) || { table: '' }).table
  const payRef = demoBill ? c.pay.tablePre + 'M3' : payTable ? c.pay.tablePre + payTable : liveTab[0] ? modeLabel(liveTab[0]) + ' · ' + liveTab[0].code : ''
  // Cuenta: título y contador salen de lo realmente pedido; la cuenta demo solo cuando no hay pedidos.
  const billWhere = demoBill ? '' : payTable ? c.pay.tablePre + payTable : liveTab[0] ? modeLabel(liveTab[0]) : ''
  const billCount = (demoBill ? billData.reduce((s, b) => s + b.qty, 0) : 0) + tabLines.reduce((s, l) => s + l.qty, 0)
  const payBreak = c.acc.subtotal + ' ' + usd(subUsd) + (tip ? ' + ' + (lang === 'es' ? 'propina' : 'tip') + ' ' + tip + '% ' + usd(tipUsd) : '')

  /* estilos reutilizados */
  const selectStyle: CSSProperties = { background: 'var(--surface2)', border: '1px solid var(--line)', borderRadius: 11, padding: '12px 13px', fontSize: 14, cursor: 'pointer', color: 'var(--ink)' }
  const authInput: CSSProperties = { background: 'var(--surface2)', border: '1px solid var(--line)', borderRadius: 11, padding: '12px 13px', fontSize: 14, color: 'var(--ink)', width: '100%', boxSizing: 'border-box' }
  const resInput: CSSProperties = { background: 'var(--surface2)', border: '1px solid var(--line)', borderRadius: 11, padding: '12px 14px', fontSize: 14, color: 'var(--ink)' }

  return { closeAcct, toggleMenu, billEmpty, orderStatus, dayLabel, modeLabel, billWhere, billCount, payBreak, assets, delAddr, setDelAddr, delWin, setDelWin, delErr, mesaErr, setMesaErr, mesaIds: zonesData.flatMap((z) => z.tables.map((t) => t.id)), goPerfil, repeatOrder, splitN, setSplitN, perPersonUsd, menuItems, myOrders, myRes, addToCart, acctOpen, addMore, allTimeOptions, almuerzoWeekPrice, applyAuthMode, auEmail, auName, auPass, auPhone, authErr, authInput, authMode, authOpen, authRef, authSubmit, barCat, barCats, barItems, billItems, c, carGo, carHover, carIdx, carPaused, carSlides, cart, cartCount, cartItems, cartOpen, cartRef, checkout, closeAuth, closeCart, closeQR, closeTab, confirmPaid, confirmRes, cur, curSym, dateChips, dateOptions, featured, goCarta, goInicio, goReservar, heroImg, heroSet, hideBill, isAuthed, isGuest, isPast, lang, listItems, logout, menuCat, menuCatLabel, menuCats, menuOpen, mesaNum, mesaPlaceholder, money, myOrderLines, myResLines, navDefs, navLinks, noSlot, onQTime, openCart, openLogin, orderCode, orderDone, orderDrink, orderMode, orderModes, partyChips, partyOptions, payAmount, payRef, payCashier, payQR, payState, photoItems, pricesNote, qDateI, qParty, qTime, qTurno, qrOpen, qrRef, quickReserve, requestBill, resCode, resEmail, resErr, resHRef, resInput, resName, resNote, resPhone, resStep, resSteps, resSummary, resSummaryTop, resTable, resetRes, rootRef, selectStyle, setAuEmail, setAuName, setAuPass, setAuPhone, setCarPaused, setMenuOpen, setMesaNum, setPayState, setQDateI, setQParty, setResEmail, setResName, setResNote, setResPhone, showActiveCart, showBill, showEmptyCart, showTab, splitBill, step1Bg, step1Color, step1Cursor, step2Bg, step2Color, step2Cursor, stopProp, subUsd, tabRounds, tabTotalFmt, takeSlot, theme, timeSlots, tip, tipOptions, tipUsd, toStep1, toStep2, toStep3, toast, toggleAcct, toggleTheme, totalUsd, turnoTabs, usd, user, userFirst, userInitial, view, weekMenu, zones }
}

export type BrasaCtx = ReturnType<typeof useBrasa>
