'use client'

import { Link, useRouter } from '@/i18n/navigation'
import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import type { DemoLang } from '../types'
import { useVisibleInterval } from '../useVisibleInterval'
import PulseMark from '../pulse-landing/PulseMark'
import './login.css'

/* ============================================================
   PULSE — Login «Entrada al club» (nota 2026-12-16 §1.5).
   Formulario sólido sobre la foto del club (torniquetes).
   Estados: vacío, error de campo, credenciales, sin conexión, cargando, éxito; acceso y registro.
   Demo: cualquier email válido + contraseña de 8+ caracteres entra; un email que empieza por «error@» muestra el aviso de credenciales.
   ============================================================ */

export type LoginAssets = { photo?: string; photoM?: string }

type Content = {
  loginTitle: string; registerTitle: string
  loginSubtitleSocio: string; loginSubtitleStaff: string; registerSubtitle: string
  gymNameLabel: string; roleLabel: string; roleSocio: string; roleStaff: string
  emailLabel: string; passwordLabel: string
  submitLogin: string; submitRegister: string; sendingLogin: string; sendingRegister: string; done: string; offline: string
  switchTextLogin: string; switchTextRegister: string; switchLinkLogin: string; switchLinkRegister: string
  backHome: string; errEmail: string; errPw: string; errCreds: string; forgot: string; forgotSent: string
  demoHint: string; showPw: string; hidePw: string
  feed: ReactNode[]
}

const feedItem = (who: string, what: string, time: string) => <><b>{who}</b> · {what} <b>{time}</b></>

const CONTENT: Record<DemoLang, Content> = {
  es: {
    loginTitle: 'Bienvenido de vuelta', registerTitle: 'Empieza gratis',
    loginSubtitleSocio: 'Entra a reservar clases y ver tu rutina', loginSubtitleStaff: 'Entra a administrar tu gimnasio', registerSubtitle: '14 días de prueba · sin tarjeta',
    gymNameLabel: 'Nombre del gimnasio', roleLabel: 'Ingresar como', roleSocio: 'Socio', roleStaff: 'Personal',
    emailLabel: 'Email', passwordLabel: 'Contraseña',
    submitLogin: 'Ingresar', submitRegister: 'Crear cuenta', sendingLogin: 'Ingresando…', sendingRegister: 'Creando cuenta…', done: 'Listo', offline: 'Sin conexión: reintenta al volver',
    switchTextLogin: '¿No tienes cuenta?', switchTextRegister: '¿Ya tienes cuenta?', switchLinkLogin: 'Crea una gratis', switchLinkRegister: 'Ingresa aquí',
    backHome: '← Volver al sitio · Demo', errEmail: 'Escribe un email válido, por ejemplo nombre@gimnasio.com', errPw: '8 caracteres como mínimo',
    errCreds: 'Email o contraseña incorrectos.', forgot: '¿Olvidaste tu contraseña?', forgotSent: 'Demo: aquí enviaríamos el enlace de restablecimiento a tu email.',
    demoHint: 'Demo: cualquier email válido y una contraseña de 8 caracteres o más.', showPw: 'Mostrar contraseña', hidePw: 'Ocultar contraseña',
    feed: [feedItem('Ana', 'check-in', '07:02'), feedItem('Luis', 'reservó Spinning', '19:30'), feedItem('Marta', 'pago recibido', '08:15'), feedItem('Diego', 'lista de espera Yoga', '18:00'), feedItem('Sofía', 'nuevo socio · Plan Pro', '09:40')],
  },
  en: {
    loginTitle: 'Welcome back', registerTitle: 'Start for free',
    loginSubtitleSocio: 'Sign in to book classes and see your workouts', loginSubtitleStaff: 'Sign in to manage your gym', registerSubtitle: '14-day trial · no card required',
    gymNameLabel: 'Gym name', roleLabel: 'Sign in as', roleSocio: 'Member', roleStaff: 'Staff',
    emailLabel: 'Email', passwordLabel: 'Password',
    submitLogin: 'Sign in', submitRegister: 'Create account', sendingLogin: 'Signing in…', sendingRegister: 'Creating account…', done: 'Done', offline: 'Offline: try again when back',
    switchTextLogin: "Don't have an account?", switchTextRegister: 'Already have an account?', switchLinkLogin: 'Create one for free', switchLinkRegister: 'Sign in here',
    backHome: '← Back to site · Demo', errEmail: 'Enter a valid email, for example name@gym.com', errPw: '8 characters minimum',
    errCreds: 'Incorrect email or password.', forgot: 'Forgot your password?', forgotSent: 'Demo: this is where we would send the reset link to your email.',
    demoHint: 'Demo: any valid email and a password of 8 or more characters.', showPw: 'Show password', hidePw: 'Hide password',
    feed: [feedItem('Ana', 'check-in', '07:02'), feedItem('Luis', 'booked Spinning', '19:30'), feedItem('Marta', 'payment received', '08:15'), feedItem('Diego', 'Yoga waitlist', '18:00'), feedItem('Sofia', 'new member · Pro plan', '09:40')],
  },
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

/* Iconos lucide inline (los mismos que ya tenía la pantalla) */
const ICONS = {
  user: <><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" /></>,
  shield: <path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" />,
  eye: <><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0" /><circle cx="12" cy="12" r="3" /></>,
  'eye-off': <><path d="M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49" /><path d="M14.084 14.158a3 3 0 0 1-4.242-4.242" /><path d="M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143" /><path d="m2 2 20 20" /></>,
  'arrow-right': <><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></>,
}
function Icon({ name, size = 18, className }: { name: keyof typeof ICONS; size?: number; className?: string }) {
  return <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" aria-hidden>{ICONS[name]}</svg>
}

type Phase = 'idle' | 'sending' | 'done'

export default function PulseLoginClient({ lang, assets }: { lang: DemoLang; assets: LoginAssets }) {
  const c = CONTENT[lang]
  const router = useRouter()
  const uid = useId()
  const [mode, setMode] = useState<'login' | 'register'>('login')
  const [role, setRole] = useState<'socio' | 'staff'>('socio')
  const [showPw, setShowPw] = useState(false)
  const [email, setEmail] = useState('')
  const [pw, setPw] = useState('')
  const [touched, setTouched] = useState({ email: false, pw: false })
  const [phase, setPhase] = useState<Phase>('idle')
  const [creds, setCreds] = useState(false)
  const [forgot, setForgot] = useState(false)
  const [online, setOnline] = useState(true)
  const [tick, setTick] = useState(0)
  useVisibleInterval(() => setTick((n) => n + 1), 3000)

  const emailRef = useRef<HTMLInputElement>(null)
  const pwRef = useRef<HTMLInputElement>(null)
  const timers = useRef<number[]>([])

  useEffect(() => {
    const t = timers.current
    setOnline(navigator.onLine)
    const on = () => setOnline(true), off = () => setOnline(false)
    window.addEventListener('online', on); window.addEventListener('offline', off)
    return () => { window.removeEventListener('online', on); window.removeEventListener('offline', off); t.forEach(clearTimeout) }
  }, [])

  const login = mode === 'login'
  const socio = role === 'socio'
  const subtitle = login ? (socio ? c.loginSubtitleSocio : c.loginSubtitleStaff) : c.registerSubtitle
  const emailBad = touched.email && !EMAIL_RE.test(email)
  const pwBad = touched.pw && pw.length < 8
  const busy = phase !== 'idle'

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    if (busy || !online) return
    setTouched({ email: true, pw: true })
    setCreds(false); setForgot(false)
    if (!EMAIL_RE.test(email)) return emailRef.current?.focus()
    if (pw.length < 8) return pwRef.current?.focus()
    setPhase('sending')
    const dest = role === 'staff' ? '/demos/pulse-dashboard' : '/demos/pulse-socio'
    timers.current.push(window.setTimeout(() => {
      if (login && /^error@/i.test(email)) { setPhase('idle'); setCreds(true); return }
      setPhase('done')
      timers.current.push(window.setTimeout(() => router.push(dest), 500))
    }, 900))
  }

  const roleKeys = (e: KeyboardEvent) => {
    if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) return
    e.preventDefault()
    const next = role === 'socio' ? 'staff' : 'socio'
    setRole(next)
    ;(e.currentTarget as HTMLElement).querySelector<HTMLElement>(`[data-r="${next}"]`)?.focus()
  }
  const roleBtn = (key: 'socio' | 'staff', label: string, icon: 'user' | 'shield') => (
    <button type="button" role="radio" aria-checked={role === key} data-r={key} tabIndex={role === key ? 0 : -1} onClick={() => setRole(key)}>
      <Icon name={icon} size={16} />{label}
    </button>
  )

  const label = busy ? (phase === 'done' ? c.done : login ? c.sendingLogin : c.sendingRegister) : !online ? c.offline : login ? c.submitLogin : c.submitRegister
  const feed = c.feed[tick % c.feed.length]

  return (
    <div className="plg-root">
      <div className="plg-bg" aria-hidden>
        {assets.photo && (
          <picture>
            {assets.photoM && <source media="(max-width:900px)" srcSet={assets.photoM} />}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={assets.photo} alt="" decoding="async" fetchPriority="high" />
          </picture>
        )}
      </div>
      <div className="plg-scrim" aria-hidden />

      <main className="plg-main">
        <div className="plg-col">
          <form onSubmit={submit} noValidate className="plg-card" aria-busy={phase === 'sending'}>
            <div className="plg-live" aria-live="off"><i aria-hidden /><span key={tick % c.feed.length}>{feed}</span></div>

            <div>
              <PulseMark height={26} />
              <h1 className="plg-h1" style={{ marginTop: 14 }}>{login ? c.loginTitle : c.registerTitle}</h1>
              <p className="plg-sub">{subtitle}</p>
            </div>

            <div>
              <span id={uid + 'r'} className="plg-lbl">{c.roleLabel}</span>
              <div className="plg-seg" role="radiogroup" aria-labelledby={uid + 'r'} data-i={socio ? 0 : 1} onKeyDown={roleKeys}>
                <span className="plg-thumb" aria-hidden />
                {roleBtn('socio', c.roleSocio, 'user')}
                {roleBtn('staff', c.roleStaff, 'shield')}
              </div>
            </div>

            <div className="plg-fields">
              {!login && (
                <div className="plg-field">
                  <input id={uid + 'g'} className="plg-in" autoComplete="organization" placeholder=" " />
                  <label htmlFor={uid + 'g'} className="plg-fl">{c.gymNameLabel}</label>
                </div>
              )}
              <div>
                <div className="plg-field">
                  <input ref={emailRef} id={uid + 'e'} className="plg-in" type="email" autoComplete="email" placeholder=" " value={email}
                    onChange={(e) => { setEmail(e.target.value); setCreds(false) }} onBlur={() => setTouched((t) => ({ ...t, email: true }))}
                    aria-invalid={emailBad} aria-describedby={emailBad ? uid + 'ee' : undefined} />
                  <label htmlFor={uid + 'e'} className="plg-fl">{c.emailLabel}</label>
                </div>
                {emailBad && <span id={uid + 'ee'} role="alert" className="plg-err">{c.errEmail}</span>}
              </div>
              <div>
                <div className="plg-field">
                  <input ref={pwRef} id={uid + 'p'} className="plg-in pw" type={showPw ? 'text' : 'password'} autoComplete={login ? 'current-password' : 'new-password'} placeholder=" " value={pw}
                    onChange={(e) => { setPw(e.target.value); setCreds(false) }} onBlur={() => setTouched((t) => ({ ...t, pw: true }))}
                    aria-invalid={pwBad} aria-describedby={pwBad ? uid + 'pe' : undefined} />
                  <label htmlFor={uid + 'p'} className="plg-fl">{c.passwordLabel}</label>
                  <button type="button" className="plg-eye" onClick={() => setShowPw((v) => !v)} aria-pressed={showPw} aria-label={showPw ? c.hidePw : c.showPw}>
                    <Icon name="eye" className="on" /><Icon name="eye-off" className="off" />
                  </button>
                </div>
                {pwBad && <span id={uid + 'pe'} role="alert" className="plg-err">{c.errPw}</span>}
              {creds && (
                <div role="alert" className="plg-alert">
                  <span>{c.errCreds}</span>
                  {forgot ? <span className="ok" role="status">{c.forgotSent}</span> : <button type="button" onClick={() => setForgot(true)}>{c.forgot}</button>}
                </div>
              )}
              </div>
            </div>

            <p className="plg-hint">{c.demoHint}</p>

            <button type="submit" className="plg-go" disabled={busy || !online} data-s={!online ? 'off' : phase}>
              {phase === 'sending' && <i className="plg-prog" aria-hidden />}
              <span>
                {phase === 'done' && <svg width="20" height="20" viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth={4.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden><path className="plg-chk" d="M 7 25 L 19 37 L 42 11" pathLength={1} /></svg>}
                {label}
                {phase === 'idle' && online && <Icon name="arrow-right" />}
              </span>
            </button>
            <span className="plg-sr" role="status">{busy ? label : ""}</span>

            <div className="plg-links">
              <div className="row">
                <span>{login ? c.switchTextLogin : c.switchTextRegister}</span>
                <button type="button" onClick={() => { setMode((m) => (m === 'login' ? 'register' : 'login')); setCreds(false) }}>{login ? c.switchLinkLogin : c.switchLinkRegister}</button>
              </div>
              <Link href="/demos/pulse-landing" className="muted">{c.backHome}</Link>
            </div>
          </form>
        </div>
      </main>
    </div>
  )
}
