'use client'
import { useEffect, useRef, useState, type FormEvent } from 'react'

/* Cierre de VESPER: marquesina de nombres de looks en Bodoni cursiva (30 px/s, se detiene al pasar el cursor o con foco)
   y, encima, el boletín en vidrio de leche: el cristal desenfoca las palabras que pasan por detrás. Título y bajada van
   FUERA del vidrio (editorial). Sin «VESPER» gigante. Error y éxito en línea. */
type Props = {
  names: string[]
  title: string
  sub: string
  emailLabel: string
  placeholder: string
  btn: string
  errText: string
  okText: string
  dark: boolean
  onSubmit: () => void
}
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

export default function VesperFooterClose({ names, title, sub, emailLabel, placeholder, btn, errText, okText, dark, onSubmit }: Props) {
  const setRef = useRef<HTMLSpanElement>(null)
  const [dur, setDur] = useState(60)
  const [state, setState] = useState<'idle' | 'err' | 'ok'>('idle')
  const [email, setEmail] = useState('')
  useEffect(() => {
    const el = setRef.current
    if (!el) return
    const measure = () => setDur(Math.max(20, el.offsetWidth / 30))
    measure()
    const ro = new ResizeObserver(measure); ro.observe(el)
    document.fonts?.ready.then(measure)
    return () => ro.disconnect()
  }, [])
  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!EMAIL_RE.test(email.trim())) { setState('err'); return }
    setState('ok'); setEmail(''); onSubmit()
  }
  const set = names.map((w, i) => <span key={i} className="vs-mq-w" style={{ fontStyle: i % 2 ? 'italic' : 'normal' }}>{w}</span>)
  return (
    <section className="vs-foot" aria-labelledby="vs-nl-h">
      <div className="vs-foot-head">
        <h2 id="vs-nl-h">{title}</h2>
      </div>
      <div className="vs-mq-stage">
        <div className="vs-mq" aria-hidden="true" style={{ ['--mq-d' as string]: dur + 's' }}>
          <div className="vs-mq-in">
            <span ref={setRef} className="vs-mq-set">{set}</span>
            <span className="vs-mq-set">{set}</span>
          </div>
        </div>
        <form onSubmit={submit} noValidate className={'vs-nl dg ' + 'dg-t-vesper' + (dark ? ' dg-t-vesper-d' : '')} data-s={state}>
          <label htmlFor="vs-nl-email" className="vs-sr">{emailLabel}</label>
          <input id="vs-nl-email" type="email" autoComplete="email" value={email} placeholder={placeholder} aria-invalid={state === 'err'} aria-describedby="vs-nl-msg"
            onChange={(e) => { setEmail(e.target.value); if (state !== 'idle') setState('idle') }} />
          <button type="submit">{btn}</button>
        </form>
      </div>
      <p className="vs-foot-sub">{sub}</p>
      <p id="vs-nl-msg" className="vs-nl-msg" role={state === 'err' ? 'alert' : 'status'} data-s={state}>{state === 'err' ? errText : state === 'ok' ? okText : ''}</p>
    </section>
  )
}
