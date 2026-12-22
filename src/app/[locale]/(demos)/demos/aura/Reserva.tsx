'use client'

import { useMemo, useState } from 'react'
import { accent } from './SkinSection'
import { X } from './copy'
import type { DemoLang } from '../types'

type Props = {
  lang: DemoLang
  c: {
    agendarEyebrow: string; agendarTitle: string; namePh: string; phonePh: string; confirmReady: string; confirmIncomplete: string
    agendarNote: string; altContact: string; dateHint: string; weekdays: string[]; confirmDone: string; dateLocale: string
  }
  services: string[]
  treat: number
  onTreat: (i: number) => void
  doctor: string
  phone: string
  bg: string
  bgM?: string
}

/* Calendario de vitrina (.dg claro) sobre travertino. Éxito: tarjeta de cita de vidrio esmerilado con la fecha grabada que se posa. */
export default function Reserva({ lang, c, services, treat, onTreat, doctor, phone, bg, bgM }: Props) {
  const x = X[lang]
  const mail = `${lang === 'es' ? 'hola' : 'hello'}@aura.example`
  const [monthOffset, setMonthOffset] = useState(0)
  const [selDate, setSelDate] = useState<string | null>(null)
  const [selTime, setSelTime] = useState<string | null>(null)
  const [name, setName] = useState('')
  const [tel, setTel] = useState('')
  const [done, setDone] = useState(false)

  const { monthLabel, cells } = useMemo(() => {
    const cur = new Date(new Date().getFullYear(), new Date().getMonth() + monthOffset, 1)
    const y = cur.getFullYear(), m = cur.getMonth()
    const firstDow = (cur.getDay() + 6) % 7
    const today = new Date(); today.setHours(0, 0, 0, 0)
    const cells: { key: string; d: number; iso: string; off: boolean }[] = []
    for (let d = 1; d <= new Date(y, m + 1, 0).getDate(); d++) {
      const date = new Date(y, m, d)
      cells.push({ key: `${y}-${m}-${d}`, d, iso: `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`, off: date < today || date.getDay() === 0 })
    }
    return { monthLabel: cur.toLocaleDateString(c.dateLocale, { month: 'long', year: 'numeric' }), cells: { lead: firstDow, list: cells } }
  }, [monthOffset, c.dateLocale])

  const times = useMemo(() => {
    if (!selDate) return []
    return new Date(selDate + 'T00:00:00').getDay() === 6 ? ['09:00', '10:00', '11:00', '12:00', '13:00'] : ['09:00', '10:00', '11:00', '12:00', '16:00', '17:00', '18:00']
  }, [selDate])

  const dateLong = (opts: Intl.DateTimeFormatOptions) => selDate ? new Date(selDate + 'T00:00:00').toLocaleDateString(c.dateLocale, opts) : ''
  // teléfono: dígitos, +, espacios, guiones y paréntesis; al menos 7 dígitos
  const telOk = /^[\d+()\s-]+$/.test(tel.trim()) && tel.replace(/\D/g, '').length >= 7
  const telBad = tel.trim() !== '' && !telOk
  const ok = !!(selDate && selTime && name.trim() && telOk)
  const reset = () => { setDone(false); setSelDate(null); setSelTime(null); setName(''); setTel('') }

  return (
    <section id="agendar" data-hd="paper" className="au-res-sec dg-t-aura" style={{ ['--au-res-bg' as string]: `url(${bg})`, ['--au-res-bg-m' as string]: `url(${bgM || bg})` }}>
      <div className="au-wrap">
        <div data-reveal className="au-book-head">
          <div className="au-eyebrow">{c.agendarEyebrow}</div>
          <h2>{accent(c.agendarTitle)}</h2>
        </div>
        <div data-reveal className="au-book">
          <div className="au-cal dg dg-t-aura-l dg-r-brass">
            <div className="au-cal-nav">
              <button type="button" aria-label={x.prevMonth} disabled={monthOffset === 0} onClick={() => setMonthOffset((v) => Math.max(0, v - 1))}>‹</button>
              <div>{monthLabel}</div>
              <button type="button" aria-label={x.nextMonth} disabled={monthOffset === 4} onClick={() => setMonthOffset((v) => Math.min(4, v + 1))}>›</button>
            </div>
            <div className="au-cal-grid au-cal-wd" aria-hidden>{c.weekdays.map((d, i) => <span key={i}>{d}</span>)}</div>
            <div className="au-cal-grid">
              {Array.from({ length: cells.lead }, (_, i) => <span key={`e${i}`} aria-hidden />)}
              {cells.list.map((cell) => (
                <button key={cell.key} type="button" disabled={cell.off} aria-pressed={selDate === cell.iso} className="au-day" onClick={() => { setSelDate(cell.iso); setSelTime(null) }}>{cell.d}</button>
              ))}
            </div>
          </div>

          {done ? (
            <div className="au-appt dg dg-t-aura-l dg-r-brass" role="status">
              <span className="au-appt-k">{x.apptEyebrow}</span>
              <span className="au-engr au-appt-date">{dateLong({ weekday: 'long', day: 'numeric', month: 'long' })}</span>
              <span className="au-engr au-appt-time">{x.apptAt} {selTime}</span>
              <span className="au-appt-l">{treat >= 0 ? services[treat] : x.treatNone} · {x.apptWith} {doctor}</span>
              <span className="au-appt-l">{x.apptHonor}</span>
              <p className="au-appt-note">{c.confirmDone}</p>
              <button type="button" className="au-ghost" onClick={reset}>{x.apptNew}</button>
            </div>
          ) : (
            <div className="au-form dg dg-t-aura-l dg-r-brass">
              <div className="au-form-date">{selDate ? dateLong({ weekday: 'long', day: 'numeric', month: 'long' }) : c.dateHint}</div>
              <div className="au-times">
                {times.map((t) => <button key={t} type="button" aria-pressed={selTime === t} onClick={() => setSelTime(t)}>{t}</button>)}
              </div>
              <div className="au-form-k" id="au-treat-l">{x.treatLabel}</div>
              <div className="au-times au-treats" role="group" aria-labelledby="au-treat-l">
                {services.map((s, i) => <button key={i} type="button" aria-pressed={treat === i} onClick={() => onTreat(treat === i ? -1 : i)}>{s}</button>)}
              </div>
              <input className="au-field" aria-label={c.namePh} autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} placeholder={c.namePh} />
              <input className="au-field" aria-label={c.phonePh} autoComplete="tel" type="tel" value={tel} onChange={(e) => setTel(e.target.value)} placeholder={c.phonePh} aria-invalid={telBad || undefined} aria-describedby={telBad ? 'au-tel-err' : undefined} />
              {telBad && <div id="au-tel-err" role="alert" className="au-form-note" style={{ marginTop: -6, marginBottom: 12, color: '#8f2a1f' }}>{lang === 'es' ? 'Teléfono no válido: usa solo números, +, espacios o guiones (mínimo 7 dígitos).' : 'Invalid phone: use only digits, +, spaces or dashes (at least 7 digits).'}</div>}
              <button type="button" className="au-confirm" aria-disabled={!ok} onClick={() => { if (ok) setDone(true) }}>{ok ? c.confirmReady : c.confirmIncomplete}</button>
              <div className="au-form-alt">{c.altContact} <a href={`tel:${phone.replace(/\s/g, '')}`}>{phone}</a> · <a href={`mailto:${mail}`}>{mail}</a></div>
              <div className="au-form-note">{c.agendarNote}</div>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
