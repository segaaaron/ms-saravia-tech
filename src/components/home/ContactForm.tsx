'use client'
import { useEffect, useRef, useState } from 'react'
import { useLocale, useTranslations } from 'next-intl'
import { SOCIALS } from '@/content/socials'
import { track } from '@/lib/analytics'
import { EMAIL_RE } from '@/lib/contact-email'
import { onEstimate } from './estimate-bridge'

// Mismos enums que BUDGET_VALUES / PROJECT_TYPE_VALUES de /api/contact (zod).
const BUDGETS = ['lt5k', '5k_15k', '15k_50k', '50k_plus', 'not_sure'] as const
const PROJECT_TYPES = ['saas', 'mobile', 'ai_agent', 'nearshore', 'other'] as const
const FIELDS = ['name', 'email', 'projectType', 'budget', 'message'] as const
type Field = (typeof FIELDS)[number]
type Values = Record<Field | 'company', string>
type Status = 'idle' | 'sending' | 'sent' | 'error' | 'limited' | 'offline' | 'prefilled'

const EMPTY: Values = { name: '', email: '', company: '', projectType: '', budget: '', message: '' }
const MAX_MESSAGE = 2000
const MAIL = SOCIALS.find((s) => s.key === 'email')?.href

// Misma regla que el esquema zod del servidor (con trim: «  » no cuenta como texto).
const invalid = (f: Field, v: Values): boolean => {
  const s = v[f].trim()
  switch (f) {
    case 'name': return s.length < 2 || s.length > 100
    case 'email': return !EMAIL_RE.test(s)
    case 'projectType': return !(PROJECT_TYPES as readonly string[]).includes(s)
    case 'budget': return !(BUDGETS as readonly string[]).includes(s)
    case 'message': return s.length < 10 || s.length > MAX_MESSAGE
  }
}

export default function ContactForm() {
  const t = useTranslations('home.contact')
  const tc = useTranslations('contact')
  const te = useTranslations('home.estimator')
  const locale = useLocale()
  const formRef = useRef<HTMLFormElement>(null)
  const doneRef = useRef<HTMLHeadingElement>(null)
  const busy = useRef(false) // doble envío: el estado llega un render tarde, la ref no
  const fromEstimator = useRef(false)
  const lastSummary = useRef('')
  const [values, setValues] = useState<Values>(EMPTY)
  const [errors, setErrors] = useState<Partial<Record<Field, true>>>({})
  const [status, setStatus] = useState<Status>('idle')
  const [keepH, setKeepH] = useState<number>() // alto del formulario al enviar: el aviso no lo encoge

  const set = (name: keyof Values, value: string) => {
    setValues((v) => ({ ...v, [name]: value }))
    if (name in errors) setErrors((e) => { const n = { ...e }; delete n[name as Field]; return n })
  }
  const focusField = (name: string) => (formRef.current?.elements.namedItem(name) as HTMLElement | null)?.focus()

  // Cotizador → formulario: rellena tipo, presupuesto y mensaje (sin pisar el texto propio), lleva
  // a #contact y enfoca el primer campo obligatorio vacío.
  useEffect(() => onEstimate((d) => {
    fromEstimator.current = true
    setValues((v) => {
      const own = v.message.trim()
      const base = lastSummary.current && own.endsWith(lastSummary.current) ? own.slice(0, -lastSummary.current.length).trim() : own
      lastSummary.current = d.message
      return { ...v, projectType: d.projectType, budget: d.budget, message: (base ? `${base}\n\n${d.message}` : d.message).slice(0, MAX_MESSAGE) }
    })
    setErrors({}); setStatus('prefilled')
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
    document.getElementById('contact')?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' })
    window.setTimeout(() => {
      const f = formRef.current
      const first = f && (['name', 'email', 'projectType', 'budget', 'message'] as const).map((n) => f.elements.namedItem(n) as HTMLInputElement).find((el) => !el.value.trim())
      ;(first ?? (f?.elements.namedItem('name') as HTMLElement | null))?.focus({ preventScroll: true })
    }, reduce ? 0 : 600)
  }), [])

  // Al enviar, el botón (con el foco) se oculta: el foco pasa al título del aviso.
  useEffect(() => { if (status === 'sent') doneRef.current?.focus() }, [status])

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (busy.current) return
    const bad = FIELDS.filter((f) => invalid(f, values))
    setErrors(Object.fromEntries(bad.map((f) => [f, true])))
    if (bad.length) { focusField(bad[0]); return }
    if (!navigator.onLine) { setStatus('offline'); return }

    busy.current = true
    setStatus('sending')
    // Sin PII: solo señales categóricas.
    const hasCompany = values.company.trim().length > 0
    track('contact-submit', { locale, has_company: hasCompany })
    // Origen: «estimator» si vino del cotizador; si no, ?source= de la URL (landings /solutions, demos).
    const source = fromEstimator.current ? 'estimator' : new URLSearchParams(location.search).get('source')?.slice(0, 60) || undefined
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: values.name.trim(), email: values.email.trim(), company: values.company.trim() || undefined,
          budget: values.budget, projectType: values.projectType, message: values.message.trim(), locale, source,
        }),
      })
      if (res.status === 400) {
        // El servidor rechazó campos concretos: se marcan igual que la validación local.
        const issues = ((await res.json().catch(() => null)) as { details?: { path?: unknown[] }[] } | null)?.details
        const bad = FIELDS.filter((f) => issues?.some((i) => i.path?.[0] === f))
        if (bad.length) { setErrors(Object.fromEntries(bad.map((f) => [f, true]))); setStatus('idle'); focusField(bad[0]); return }
      }
      if (res.status === 429) { setStatus('limited'); return }
      if (!res.ok) throw new Error(String(res.status))
      track('lead', { locale, has_company: hasCompany, source: source ?? 'direct', budget: values.budget, project_type: values.projectType })
      setKeepH(formRef.current?.offsetHeight)
      setStatus('sent')
    } catch {
      track('contact-error', { locale })
      setStatus('error')
    } finally {
      busy.current = false
    }
  }

  const again = () => {
    setValues(EMPTY); setErrors({}); setStatus('idle'); setKeepH(undefined); fromEstimator.current = false; lastSummary.current = ''
    window.setTimeout(() => focusField('name'), 0)
  }

  const sending = status === 'sending'
  const sent = status === 'sent'
  const err = (f: Field) => errors[f] && <p className="field-err" id={`err-${f}`}>{t(`errors.${f}`)}</p>
  const a11y = (f: Field) => (errors[f] ? { 'aria-invalid': true as const, 'aria-describedby': `err-${f}` } : {})
  const bind = (f: keyof Values) => ({ name: f, value: values[f], readOnly: sending, onChange: (e: React.ChangeEvent<HTMLInputElement & HTMLTextAreaElement & HTMLSelectElement>) => set(f, e.target.value) })

  return (
    <form ref={formRef} className={`closing-form reveal${sent ? ' is-sent' : ''}`} style={{ '--d': 1, minHeight: sent ? keepH : undefined } as React.CSSProperties}
      aria-label={t('form.aria')} aria-busy={sending} noValidate onSubmit={submit}>
      <div className="form-body">
        <div className="form-row">
          <label>{t('form.name')}<input {...bind('name')} {...a11y('name')} placeholder={t('form.namePh')} maxLength={100} autoComplete="name" required />{err('name')}</label>
          <label>{t('form.email')}<input {...bind('email')} {...a11y('email')} type="email" placeholder={t('form.emailPh')} autoComplete="email" required />{err('email')}</label>
        </div>
        <label><span className="lt">{t('form.company')} <span>{t('form.companyOpt')}</span></span>
          <input {...bind('company')} placeholder={t('form.companyPh')} maxLength={100} autoComplete="organization" /></label>
        <div className="form-row">
          <label>{t('form.projectType')}
            <select {...bind('projectType')} {...a11y('projectType')} required>
              <option value="">{tc('projectType_placeholder')}</option>
              {PROJECT_TYPES.map((k) => <option key={k} value={k}>{tc(`projectType_options.${k}`)}</option>)}
            </select>{err('projectType')}
          </label>
          <label>{t('form.budget')}
            <select {...bind('budget')} {...a11y('budget')} required>
              <option value="">{tc('budget_placeholder')}</option>
              {BUDGETS.map((k) => <option key={k} value={k}>{tc(`budget_options.${k}`)}</option>)}
            </select>{err('budget')}
          </label>
        </div>
        <label>{t('form.message')}
          <textarea {...bind('message')} {...a11y('message')} rows={4} placeholder={t('form.messagePh')} maxLength={MAX_MESSAGE} required />{err('message')}
        </label>
        <button className="button closing-submit" type="submit" aria-disabled={sending || undefined}>{sending ? t('form.sending') : t('form.submit')}</button>
        <p className="form-note">{t('form.note')}</p>
        <p id="form-status" role="status" aria-live="polite" className={status === 'error' || status === 'limited' ? 'is-err' : undefined}>
          {status === 'sending' && t('status.sending')}
          {status === 'offline' && t('status.offline')}
          {status === 'prefilled' && te('prefilled')}
          {status === 'error' && <>{t('status.error')} {MAIL && <a href={MAIL}>{t('status.mailto')}</a>}</>}
          {status === 'limited' && <>{t('status.limited')} {MAIL && <a href={MAIL}>{t('status.mailto')}</a>}</>}
        </p>
      </div>
      {sent && (
        <div className="form-done">
          <i className="done-via" aria-hidden="true" />
          <h3 ref={doneRef} tabIndex={-1}>{t('done.title')}</h3>
          <p>{t.rich('done.body', { email: values.email.trim(), b: (c) => <b>{c}</b> })}</p>
          <button type="button" className="button button-ghost" onClick={again}>{t('done.again')}</button>
        </div>
      )}
    </form>
  )
}
