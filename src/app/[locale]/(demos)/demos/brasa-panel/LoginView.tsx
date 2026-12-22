'use client'

import { useEffect, useRef, useState } from 'react'
import { isStill } from '@/components/home/fx/caps'
import { BpEmo as Emo } from './BpEmo'
import Odo from './Odo'
import { BPL } from './bpCopy'
import { ix } from './bpUtil'
import type { PanelCtx } from './useBrasaPanel'

const ROLE_LINE = {
  es: ['Sala, caja y números', 'Pantalla de cocina', 'Pantalla de barra', 'Mesas y cobro'],
  en: ['Floor, cash and numbers', 'Kitchen screen', 'Bar screen', 'Tables and payment'],
}
let PLAYED = false /* las comandas bajan del riel una sola vez por carga de página */

/* Acceso: la foto de la pasada a sangre, el riel de acero arriba y los 4 roles como 4 comandas colgadas de él.
   Elegir una la baja 14 px, las otras se atenúan y entonces entra; el formulario cae bajo las comandas. */
export default function LoginView({ ctx }: { ctx: PanelCtx }) {
  const { c, es, v } = ctx
  const L = BPL[es ? 'es' : 'en']
  const [manual, setManual] = useState(false)
  const [picked, setPicked] = useState('')
  const [play] = useState(() => !PLAYED)
  const lines = ROLE_LINE[es ? 'es' : 'en']
  const formRef = useRef<HTMLFormElement>(null)
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  useEffect(() => { PLAYED = true; return () => clearTimeout(timer.current) }, [])
  useEffect(() => { if (manual) formRef.current?.scrollIntoView({ block: 'nearest', behavior: isStill() ? 'auto' : 'smooth' }) }, [manual])
  const choose = (email: string, enter: () => void) => {
    if (picked) return
    setPicked(email)
    timer.current = setTimeout(enter, isStill() ? 0 : 340) // primero baja la comanda, después entra
  }
  return (
    <main className="bp-login" data-play={play ? '' : undefined} data-picked={picked ? '' : undefined}>
      <div className="bp-lg-bg" aria-hidden />
      <div className="bp-login-top">
        <span className="bp-logo"><Emo e="🔥" /></span>
        <span className="serif bp-brand">BRASA</span>
        <span className="bp-eyebrow">{L.pass}</span>
      </div>
      <h1 className="serif bp-login-h">{L.accessHeadline}</h1>
      <div className="bp-lg-rail" aria-hidden />
      <ul className="bp-roles" aria-label={c.login.quickAccess}>
        {v.roleCards.map((r, i) => (
          <li key={r.email} className={picked ? (picked === r.email ? 'is-sel' : 'is-dim') : undefined} style={ix(i)}>
            <button type="button" className="bp-role dg-lite" onClick={() => choose(r.email, r.onClick)}>
              <span className="bp-mono bp-role-n">{L.ticketNo} 0{i + 1}</span>
              <span className="bp-role-i"><Emo e={r.emoji} /></span>
              <b className="serif">{r.label}</b>
              <small>{lines[i]}</small>
              <span className="bp-mono bp-role-e" title={r.email}>{r.email}</span>
            </button>
          </li>
        ))}
      </ul>
      {manual && (
        <form ref={formRef} className="bp-form dg" onSubmit={e => { e.preventDefault(); v.doLogin() }} aria-label={c.login.title}>
          <div className="bp-form-h"><h2 className="serif">{c.login.title}</h2><p>{c.login.intro}</p></div>
          <label><span>{c.login.emailLabel}</span><input className="bp-chip" value={v.liEmail} onChange={v.onLiEmail} placeholder={c.login.emailPh} autoComplete="username" /></label>
          <label><span>{c.login.passLabel}</span><input className="bp-chip" value={v.liPass} onChange={v.onLiPass} type="password" placeholder="••••" autoComplete="current-password" /></label>
          {v.loginErr && <div role="alert" className="bp-err"><Emo e="⚠️" />{v.loginErr}</div>}
          <button type="submit" className="bp-go d-press">{c.login.enterBtn}</button>
          <p className="bp-demo">{c.login.passDemo} <b className="bp-mono">1234</b></p>
        </form>
      )}
      {!manual && <p className="bp-login-hint">{L.accessHint} <button type="button" className="bp-link" onClick={() => { v.pickRole(''); setManual(true) }}>{L.useMail}</button></p>}
      <dl className="bp-live" aria-label={L.live}>
        <div><dt>{L.covers}</dt><dd className="bp-mono"><Odo value={v.covers} /></dd></div>
        <div><dt>{L.tickets}</dt><dd className="bp-mono"><Odo value={Number(v.kpis[1].value) || 0} pad={2} /></dd></div>
        <div><dt>{v.kitchenMon.label}</dt><dd className="serif bp-live-k" data-tone={v.kitchenMon.tone}>{v.kitchenMon.stLabel}</dd></div>
      </dl>
    </main>
  )
}
