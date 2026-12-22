'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'
import { isStill } from '@/components/home/fx/caps'
import Odo from './Odo'
import type { DemoLang } from '../types'

const SYN = 'var(--f-syncopate),sans-serif'

/* «El foso»: cierre propio. Haces de luz CSS al fondo (sin foto), rejilla de pista (carriles y marcas) y cinco cifras grandes
   que cuentan con odómetro al entrar. Reduce movimiento: cifra final directa. */
export default function Pit({ lang, eyebrow, line, figures, children }: { lang: DemoLang; eyebrow: string; line: string; figures: readonly (readonly [string, string])[]; children?: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  const [on, setOn] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (isStill()) { setOn(true); return }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setOn(true); io.disconnect() } }, { threshold: 0.35 })
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return (
    <div ref={ref} style={{ position: 'relative', maxWidth: 1180, margin: '0 auto' }}>
      <div style={{ fontFamily: SYN, fontSize: 12, fontWeight: 700, letterSpacing: '.22em', textTransform: 'uppercase', color: '#ff4d4d', marginBottom: 16 }}>{eyebrow}</div>
      <p style={{ margin: 0, fontSize: 'clamp(28px,4vw,56px)', fontWeight: 600, letterSpacing: '-.025em', lineHeight: 1.05, maxWidth: '16ch', textWrap: 'balance' }}>{line}</p>
      <div className="sv-pit" style={{ marginTop: 'clamp(48px,8vw,120px)' }}>
        {figures.map(([v, l], i) => (
          <div key={l} className="sv-pitcell">
            <span style={{ fontFamily: SYN, fontWeight: 700, fontSize: 'clamp(30px,4.2vw,66px)', lineHeight: 1, color: '#f5f5f7', fontVariantNumeric: 'tabular-nums' }}>
              <Odo tabular lang={lang} text={on ? v : v.replace(/\d/g, '0')} />
            </span>
            <span style={{ fontSize: 14, color: 'rgba(245,245,247,.82)' }}>{l}</span>
            <span aria-hidden className="sv-pitno">0{i + 1}</span>
          </div>
        ))}
      </div>
      {children}
    </div>
  )
}
