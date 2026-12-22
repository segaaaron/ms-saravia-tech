'use client'

import { useEffect, useRef, useState } from 'react'
import { Icon, set2x } from './brasaShared'
import { TizaSubrayado } from './TrazosBrasa'
import type { BrasaCtx } from './useBrasa'

// Menú de la semana como pizarra de 7 días (§2.1): hoy más ancho con resplandor de brasa. Al elegir un día, su columna se
// ensancha (flex-grow, 420 ms con el rebote del riel) y sus fotos entran escalonadas 60 ms. < 900 px: un día por pantalla
// con scroll-snap y los días arriba como puntos. `.dg-lite`: sin desenfoque en vivo (siete columnas).
// Icono por tiempo (sopa, segundo, postre, refresco); el segundo según el plato: pez, muslo o corte de carne.
const COURSE_IC = ['ic-salad', 'ic-steak', 'ic-cake', 'ic-lemon']
const FISH = /pesca|catch|fish|trucha|trout/i
const BIRD = /pollo|chicken|pato|duck/i
const mainIc = (n: string) => (FISH.test(n) ? 'ic-fish' : BIRD.test(n) ? 'ic-drumstick' : 'ic-steak')
const T = { es: { days: 'Días de la semana', today: 'Hoy' }, en: { days: 'Days of the week', today: 'Today' } }

export default function SemanaBoard({ ctx }: { ctx: BrasaCtx }) {
  const { almuerzoWeekPrice, c, isGuest, lang, openLogin, weekMenu } = ctx
  const t = T[lang]
  const [on, setOn] = useState(Math.max(0, weekMenu.findIndex((w) => w.on)))
  const boardRef = useRef<HTMLDivElement>(null)
  const cols = useRef<(HTMLElement | null)[]>([])
  // móvil: el scroll horizontal fija el día activo (el más cercano al borde izquierdo)
  useEffect(() => {
    const el = boardRef.current
    if (!el) return
    let raf = 0
    const f = () => {
      raf = 0
      if (getComputedStyle(el).overflowX === 'visible') return
      const w = (cols.current[0]?.offsetWidth ?? 1) + 12
      setOn(Math.min(weekMenu.length - 1, Math.max(0, Math.round(el.scrollLeft / w))))
    }
    const h = () => { if (!raf) raf = requestAnimationFrame(f) }
    el.addEventListener('scroll', h, { passive: true })
    return () => { el.removeEventListener('scroll', h); cancelAnimationFrame(raf) }
  }, [weekMenu.length])
  // móvil: al entrar, el día de hoy queda a la vista (sin animar)
  useEffect(() => {
    const el = boardRef.current, col = cols.current[on]
    if (el && col && getComputedStyle(el).overflowX !== 'visible') el.scrollLeft = col.offsetLeft - el.offsetLeft
    // eslint-disable-next-line react-hooks/exhaustive-deps -- solo al montar
  }, [])
  const pick = (i: number) => {
    setOn(i)
    const el = boardRef.current, col = cols.current[i]
    if (el && col && getComputedStyle(el).overflowX !== 'visible') el.scrollTo({ left: col.offsetLeft - el.offsetLeft, behavior: 'smooth' })
  }

  return (
    <section className="b-dark sw" aria-labelledby="brasa-sw-h">
      <div className="sw-head">
        <div>
          <div className="br-eyebrow">{c.carta.lunchBadge}</div>
          <h2 id="brasa-sw-h" className="serif">{c.carta.weekTitle}</h2>
        </div>
        <div className="sw-from"><span className="serif">{c.carta.fromPre}{almuerzoWeekPrice}</span><small>{c.carta.perPersonFull}</small></div>
      </div>
      <div className="sw-dots" role="group" aria-label={t.days}>
        {weekMenu.map((w, i) => <button key={i} type="button" aria-pressed={on === i} onClick={() => pick(i)}>{w.day.slice(0, 3)}</button>)}
      </div>
      <div ref={boardRef} className="sw-board">
        {weekMenu.map((w, i) => {
          const act = on === i
          return (
            <article key={i} ref={(el) => { cols.current[i] = el }} className={'dg-lite sw-col' + (act ? ' is-on' : '') + (w.on ? ' is-today' : '')} aria-label={w.day}>
              <button type="button" className="sw-day" aria-expanded={act} aria-label={w.day} onClick={() => pick(i)}>
                <span className="serif sw-df" aria-hidden="true">{w.day}</span><span className="serif sw-da" aria-hidden="true">{w.day.slice(0, 3)}</span>
                {w.on && <span className="mono sw-today">{t.today}<TizaSubrayado className="sw-tiza" /></span>}
              </button>
              <div className="sw-mini" aria-hidden="true">
                {[w.courses[0].img, w.mainImg, w.courses[2].img].filter(Boolean).map((u, k) => (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img key={k} src={u} alt="" loading="lazy" decoding="async" width={320} height={320} />
                ))}
              </div>
              {
                <div className="sw-body">
                  <ol className="sw-courses">
                    {w.courses.map((s, si) => {
                      const img = s.main ? w.mainImg : s.img
                      return (
                        <li key={si} style={{ animationDelay: si * 60 + 'ms' }}>
                          {!!img && (
                            <span className="sw-ph">
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img src={img} srcSet={set2x(img, 960)} sizes="120px" alt={s.name} loading="lazy" decoding="async" width={960} height={720} />
                            </span>
                          )}
                          <span className="sw-tx">
                            <span className="mono sw-lbl"><Icon name={si === 1 ? mainIc(s.name) : COURSE_IC[si]} size={16} />{String(si + 1).padStart(2, '0')} · {s.label}</span>
                            <span className="serif sw-nm">{s.name}</span>
                            <span className="sw-dt">{s.detail}</span>
                          </span>
                        </li>
                      )
                    })}
                  </ol>
                  <div className="sw-foot">
                    <div className="sw-price"><span className="mono">$</span><span className="serif">{w.precioNum}</span><small>{c.carta.perPerson}</small></div>
                    {w.orderAuthed && <button type="button" className="cm-add" onClick={w.onAddAlmuerzo}><Icon name="plus" size={15} />{c.carta.orderLunch}</button>}
                    {w.disabledDay && <p className="sw-off"><Icon name="lock" size={14} /><span>{w.disabledLabel}. {c.carta.lunchOnlyToday}.</span></p>}
                    {isGuest && <button type="button" className="cm-add cm-add-ghost" onClick={openLogin}>{c.carta.loginToOrder}</button>}
                  </div>
                </div>
              }
            </article>
          )
        })}
      </div>
      <p className="sw-note">{c.carta.nightNote}</p>
    </section>
  )
}
