'use client'
/* eslint-disable @next/next/no-img-element -- webp locales con su versión 2x */

import { useEffect, useRef, useState } from 'react'
import { Icon, set2x } from './brasaShared'
import type { BrasaCtx } from './useBrasa'

// Menú de la semana: arriba, los 7 días como índice (fecha y segundo de cada día, para comparar sin abrir nada); debajo, el
// almuerzo elegido como tríptico de fotos en orden de servicio (sopa, segundo, postre) y una línea con bebida, precio y pedido.
const T = {
  es: { days: 'Días de la semana', today: 'Hoy', hours: 'Almuerzo de 12:00 a 15:00. Incluye sopa, segundo, postre y refresco.', soup: 'Sopa', served: (d: string) => `Se sirve el ${d.toLowerCase()}`, was: (d: string) => `Se sirvió el ${d.toLowerCase()}`, back: 'Ver el de hoy', drink: 'Para beber' },
  en: { days: 'Days of the week', today: 'Today', hours: 'Lunch from 12:00 to 15:00. Includes soup, main, dessert and a drink.', soup: 'Soup', served: (d: string) => `Served on ${d}`, was: (d: string) => `Already served on ${d}`, back: 'See today’s', drink: 'To drink' },
}

export default function SemanaBoard({ ctx }: { ctx: BrasaCtx }) {
  const { c, isGuest, lang, openLogin, weekMenu } = ctx
  const t = T[lang]
  const today = Math.max(0, weekMenu.findIndex((w) => w.on))
  const [on, setOn] = useState(today)
  const w = weekMenu[on]
  const days = useRef<HTMLDivElement>(null)
  const dayBtn = (i: number) => days.current?.children[i] as HTMLElement | undefined
  // móvil: la tira de días se desplaza; el día elegido queda a la vista (también al entrar)
  useEffect(() => { if (days.current) days.current.scrollLeft = (dayBtn(on)?.offsetLeft ?? 0) - 16 }, [on])

  return (
    <section className="b-dark sw" aria-labelledby="brasa-sw-h">
      <header className="sw-head">
        <h2 id="brasa-sw-h" className="serif">{c.carta.weekTitle}</h2>
        <p>{t.hours}</p>
      </header>

      <div ref={days} className="sw-days" role="group" aria-label={t.days}>
        {weekMenu.map((d, i) => (
          <button key={d.day} type="button" className="sw-day" aria-pressed={on === i} onClick={() => setOn(i)}>
            <span className="sw-dn">{i === today ? t.today : d.day.slice(0, 3)}</span>
            <span className="serif sw-dd">{d.date}</span>
            <span className="sw-dm">{d.courses[1].name}</span>
          </button>
        ))}
      </div>

      <p className="br-sr" aria-live="polite">{w.day}: {w.courses[1].name}</p>
      <div key={on} className="sw-menu">
        <h3 className="br-sr">{w.day}</h3>
        <ol className="sw-courses">
          {w.courses.map((s, i) => (
            <li key={s.label} className={i === 1 ? 'is-main' : undefined}>
              <span className="sw-ph"><img src={s.img} srcSet={set2x(s.img, 960)} sizes={i === 1 ? '(max-width:760px) 92vw, 480px' : '(max-width:760px) 38vw, 270px'} alt={s.name} decoding="async" width={960} height={i === 1 ? 720 : 1280} /></span>
              <div className="sw-tx">
                <span className="sw-lbl">{i === 0 ? t.soup : s.label}</span>
                <h4 className="serif">{s.name}</h4>
                <p>{s.detail}</p>
              </div>
            </li>
          ))}
        </ol>
        <footer className="sw-foot">
          <div className="sw-drink">
            <img src={w.drink.img} alt="" decoding="async" width={512} height={640} />
            <div><span className="sw-lbl">{t.drink}</span><b className="serif">{w.drink.name}</b></div>
          </div>
          <div className="sw-price"><span className="serif">${w.precioNum}</span><small>{c.carta.perPerson}</small></div>
          {on !== today ? (
            <div className="sw-off"><span>{on < today ? t.was(w.day) : t.served(w.day)}</span><button type="button" className="cm-add cm-add-ghost" onClick={() => { setOn(today); dayBtn(today)?.focus() }}>{t.back}</button></div>
          ) : isGuest ? <button type="button" className="cm-add cm-add-ghost" onClick={openLogin}>{c.carta.loginToOrder}</button>
            : <button type="button" className="cm-add" onClick={w.onAddAlmuerzo}><Icon name="plus" size={15} />{c.carta.orderLunch}</button>}
        </footer>
      </div>
      <p className="sw-note">{c.carta.nightNote}</p>
    </section>
  )
}
