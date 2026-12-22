'use client'
// Cajón del carrito + checkout de demo (Contacto · Envío · Pago). Sin pago real.
import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { Minus, Plus, X } from 'lucide-react'
import type { DemoLang } from '../types'
import { FREE_SHIP, HAVE, PRODUCTS, STR, SWATCHES, fmt, type Line } from './data'
import Img from './Img'
import Pass from './Pass'

/** color del producto (o de la muestra del personalizador) para el fondo de la miniatura */
const tint = (img: string) => PRODUCTS.find((p) => p.img === img)?.bg ?? SWATCHES.find((s) => s.img === img)?.bg ?? '#e6dfd0'

export default function Cart({ lang, open, lines, onClose, onQty, onClear }: {
  lang: DemoLang; open: boolean; lines: Line[]; onClose: () => void
  onQty: (key: string, d: number) => void; onClear: () => void
}) {
  const t = STR[lang]
  const [step, setStep] = useState(-1) // -1 carrito · 0-2 pasos · 3 éxito
  const [dir, setDir] = useState<'fwd' | 'back'>('fwd')
  const [errs, setErrs] = useState<Record<string, string>>({})
  const saved = useRef<Record<string, string>>({}) // lo escrito sobrevive a Atrás y a los cambios de paso
  const panel = useRef<HTMLElement>(null)
  const sub = lines.reduce((a, l) => a + l.price * l.qty, 0)
  const left = Math.max(0, FREE_SHIP - sub)

  const closeRef = useRef<() => void>(() => {})
  useEffect(() => {
    if (!open) return
    const prevFocus = document.activeElement as HTMLElement | null
    panel.current?.querySelector<HTMLElement>('button')?.focus()
    const k = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeRef.current() // mismo cierre que el botón: tras el éxito, el carrito se reinicia
      if (e.key !== 'Tab' || !panel.current) return
      const f = [...panel.current.querySelectorAll<HTMLElement>('button:not([disabled]),input,a[href]')].filter((x) => x.offsetParent)
      if (!f.length) return
      const first = f[0], last = f[f.length - 1]
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus() }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus() }
    }
    document.addEventListener('keydown', k)
    return () => { document.removeEventListener('keydown', k); prevFocus?.focus?.() }
  }, [open])

  const go = (n: number) => {
    const f = panel.current?.querySelector('form')
    if (f) for (const el of Array.from(f.elements) as HTMLInputElement[]) if (el.name) saved.current[el.name] = el.value
    setDir(n > step ? 'fwd' : 'back'); setErrs({}); setStep(n) }
  const close = () => { onClose(); if (step === 3) { saved.current = {}; setStep(-1) } }
  useEffect(() => { closeRef.current = close })
  const fields = [
    [['fEmail', 'email', 'email'], ['fName', 'text', 'name']],
    [['fAddr', 'text', 'street-address'], ['fCity', 'text', 'address-level2']],
    [['fCard', 'text', 'off']],
  ] as const

  return (
    <>
      <div className={`qp-scrim cart ${open ? 'on' : ''}`} onClick={close} aria-hidden />
      <aside ref={panel} className={`qp-cart dg dg-t-qepi ${open ? 'open' : ''}`} role="dialog" aria-modal="true" aria-label={t.cartTitle} aria-hidden={!open} inert={!open}>
        <header>
          <h2>{step === 3 ? t.doneH : t.cartTitle}</h2>
          <button type="button" aria-label={t.close} onClick={close}><X size={20} strokeWidth={1.75} aria-hidden /></button>
        </header>

        {step === 3 ? (
          <div className="qp-done">
            <div className="qp-mini" aria-hidden>
              <Img name="q-pack-cuerpo-fondo" className="a" />
              <Img name="q-pack-tapa-interior" className="b" />
              <Img name="q-pack-cerrada" className="c" />
            </div>
            <p className="qp-code-l">{t.order}</p>
            <p className="qp-code">Q-20417</p>
            <p>{t.done}</p>
            <button type="button" className="qp-btn" onClick={close}>{t.backBelt}</button>
          </div>
        ) : lines.length === 0 ? (
          <div className="qp-empty">
            <div className="qp-empty-img" aria-hidden><Img name={HAVE.espalda ? 'q-pack-espalda' : 'q-pack-cerrada'} /></div>
            <h3>{t.emptyH}</h3>
            <p>{t.empty}</p>
            <a href="#linea" className="qp-btn" onClick={close}>{t.shopLine}</a>
          </div>
        ) : (
          <>
            <div className="qp-free">
              <p>{left > 0 ? fmt(t.freeAway, { n: left }) : t.freeOn}</p>
              <span aria-hidden><i style={{ transform: `scaleX(${Math.min(1, sub / FREE_SHIP)})` }} /></span>
            </div>
            {step === -1 ? (
              <ul className="qp-lines">
                {lines.map((l) => (
                  <li key={l.key} style={{ '--tc': tint(l.img) } as CSSProperties}>
                    <Img name={l.img} word="Q" />
                    <div>
                      <b>{l.name}</b>
                      {l.sub && <small>{l.sub}</small>}
                      <div className="qp-qty">
                        <button type="button" aria-label={`${t.remove}: ${l.name}`} onClick={() => onQty(l.key, -1)}><Minus size={16} strokeWidth={1.75} aria-hidden /></button>
                        <span aria-live="polite">{l.qty}</span>
                        <button type="button" aria-label={`+1 ${l.name}`} aria-disabled={l.qty >= 99 || undefined} onClick={() => onQty(l.key, 1)}><Plus size={16} strokeWidth={1.75} aria-hidden /></button>
                      </div>
                    </div>
                    <span className="qp-lp">${l.price * l.qty}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <form key={step} className={`qp-form ${dir}`} noValidate onSubmit={(e) => {
                e.preventDefault()
                // validación propia: el mensaje dice la regla y va junto al campo (sin burbuja nativa)
                const bad: Record<string, string> = {}
                for (const [k] of fields[step]) {
                  const v = ((e.currentTarget.elements.namedItem(k) as HTMLInputElement | null)?.value ?? '').trim()
                  const ok = k === 'fEmail' ? /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) : k === 'fCard' ? /^\d{13,19}$/.test(v.replace(/[\s-]/g, '')) : v.length > 0
                  if (!ok) bad[k] = t.errs[k]
                }
                setErrs(bad)
                const first = Object.keys(bad)[0]
                if (first) { (e.currentTarget.elements.namedItem(first) as HTMLInputElement | null)?.focus(); return }
                if (step === 2) { onClear(); go(3) } else go(step + 1)
              }}>
                <ol className="qp-steps" aria-label={t.checkout}>
                  {t.steps.map((s, i) => <li key={s} aria-current={i === step ? 'step' : undefined} className={i <= step ? 'on' : ''}>{s}</li>)}
                </ol>
                {fields[step].map(([k, type, ac]) => (
                  <label key={k}>{t[k]}
                    <input
                      name={k} type={type} defaultValue={saved.current[k] ?? ''} autoComplete={ac} inputMode={k === 'fCard' ? 'numeric' : undefined}
                      aria-required="true" aria-invalid={errs[k] ? true : undefined} aria-describedby={errs[k] ? `qf-${k}` : undefined}
                      onInput={() => { if (errs[k]) setErrs((x) => { const n = { ...x }; delete n[k]; return n }) }}
                    />
                    {errs[k] && <small id={`qf-${k}`} className="qp-err" role="alert">{errs[k]}</small>}
                  </label>
                ))}
                {step === 2 && <p className="qp-demo">{t.demoNote}</p>}
                <div className="qp-form-act">
                  <button type="button" className="qp-btn ghost" onClick={() => go(step - 1 < 0 ? -1 : step - 1)}>{t.back}</button>
                  <button type="submit" className="qp-btn">{step === 2 ? t.place : t.next2}</button>
                </div>
              </form>
            )}
            {step === -1 && (
              <footer>
                <Pass kick={t.cartPass} stub={`×${lines.reduce((a, l) => a + l.qty, 0)}`} label={t.cartItems} className="qp-pass-cart">
                  <p className="qp-route">
                    <span><small>{t.bpFrom}</small>{t.bpFromV}</span>
                    <i aria-hidden>→</i>
                    <span><small>{t.bpTo}</small>{t.bpToV}</span>
                  </p>
                  <p className="qp-sum"><span>{t.cartShip}</span><b>{left > 0 ? '—' : t.cartFree}</b></p>
                  <p className="qp-sum tot"><span>{t.cartTotal}</span><b>${sub}</b></p>
                </Pass>
                <button type="button" className="qp-btn" onClick={() => go(0)}>{t.checkout}</button>
                <p className="qp-demo">{t.demoNote}</p>
              </footer>
            )}
          </>
        )}
      </aside>
    </>
  )
}
