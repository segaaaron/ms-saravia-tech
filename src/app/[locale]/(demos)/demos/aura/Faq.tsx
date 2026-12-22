'use client'

import { useState } from 'react'
import { imgSet, optimized } from '../unsplash'
import { accent } from './SkinSection'
import { X } from './copy'
import type { DemoLang } from '../types'

type Props = {
  lang: DemoLang
  eyebrow: string; title: string; items: { q: string; a: string }[]
  bg?: string; sep?: string
  portrait: string; doctor: string; phone: string; hoursLabel: string; hours: string
}

/* Acordeón 7/12 sin cajas (líneas de latón de 1 px, altura animada 360 ms, + que gira 45°) y columna 5/12: tarjeta de vitrina «¿Otra pregunta?». */
export default function Faq({ lang, eyebrow, title, items, bg, sep, portrait, doctor, phone, hoursLabel, hours }: Props) {
  const x = X[lang]
  const [open, setOpen] = useState(-1)
  const digits = phone.replace(/\D/g, '')
  return (
    <section id="faq" className="au-faq dg-t-aura" style={bg ? { ['--au-faq-bg' as string]: `url(${bg})` } : undefined}>
      <div className="au-wrap au-faq-grid">
        <div>
          <div data-reveal className="au-faq-head">
            <div className="au-eyebrow au-eyebrow-d">{eyebrow}</div>
            <h2>{accent(title)}</h2>
          </div>
          <div data-reveal>
            {items.map((f, i) => {
              const on = open === i
              return (
                <div key={i} className="au-q" data-open={on}>
                  <h3>
                    <button type="button" id={`au-q-${i}`} aria-expanded={on} aria-controls={`au-a-${i}`} onClick={() => setOpen(on ? -1 : i)}>
                      <span>{f.q}</span>
                      <span aria-hidden className="au-plus">+</span>
                    </button>
                  </h3>
                  <div className="au-a" id={`au-a-${i}`} role="region" aria-labelledby={`au-q-${i}`}>
                    <div><p>{f.a}</p></div>
                  </div>
                </div>
              )
            })}
          </div>
          {sep && <div aria-hidden className="au-faq-sep" style={{ backgroundImage: `url(${sep})` }} />}
        </div>
        <aside data-reveal className="au-ask-wrap">
          <div className="au-ask dg dg-r-brass" data-dg-live>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={optimized(portrait, 128)} srcSet={imgSet(portrait, 72)} alt="" width={72} height={72} loading="lazy" decoding="async" />
            <h3>{x.askTitle}</h3>
            <p>{x.askText}</p>
            <div className="au-ask-by">{doctor}</div>
            <div className="au-ask-btns">
              <a className="au-brass-btn" href={`https://wa.me/${digits}`} target="_blank" rel="noopener noreferrer">{x.askWa}</a>
              <a className="au-ghost au-ghost-d" href={`tel:+${digits}`}>{x.askCall} {phone}</a>
            </div>
            <dl><dt>{hoursLabel}</dt><dd>{hours.split('|').map((h, i) => <span key={i}>{h}</span>)}</dd></dl>
          </div>
        </aside>
      </div>
    </section>
  )
}
