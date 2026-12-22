'use client'
/* eslint-disable @next/next/no-img-element -- fotos WebP locales */
// «Un día en tu gimnasio»: el scroll es la hora. El panel se llena solo de 06:00 a 22:00 y, si existen las 4 fotos del club,
// se encadenan por hito detrás de él.
import { useEffect, useRef, useState } from 'react'
import { isStill } from '@/components/home/fx/caps'
import { useTick } from '../_fx/loop'
import { H0, SPAN, TOASTS } from './data'
import { LivePanel, applyHour } from './LivePanel'
import { APHOTO, DIA, type Avail } from './assets'
import type { Content } from './content'

const MILES = [6, 12, 19.5, 22]
const clamp01 = (v: number) => Math.min(1, Math.max(0, v))

export function Moment({ c, avail, scrub }: { c: Content; avail: Avail; scrub: boolean }) {
  const sec = useRef<HTMLElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const panel = useRef<HTMLDivElement>(null)
  const miles = useRef<(HTMLLIElement | null)[]>([])
  const chips = useRef<(HTMLDivElement | null)[]>([null, null])
  const chipTxt = useRef<HTMLSpanElement>(null)
  const st = useRef({ cur: 1, target: 1, applied: -1, scrub: false, still: false, moving: false, ms: -1, o: [0, 0], pay: -1 })
  const [sel, setSel] = useState(22)
  const shots = useRef<(HTMLElement | null)[]>([])
  const photos = DIA.every((h) => avail[`pl-dia-${h}-d.webp`])
  const mobile = DIA.every((h) => avail[`pl-dia-${h}-m.webp`])

  useEffect(() => { st.current.scrub = scrub; st.current.still = isStill(); st.current.applied = -1 }, [scrub])

  useTick((dt) => {
    const s = st.current
    const el = panel.current
    if (!el) return
    if (s.scrub && sec.current && stage.current) {
      const r = sec.current.getBoundingClientRect()
      s.target = clamp01(-r.top / Math.max(1, r.height - stage.current.clientHeight))
    }
    s.cur = s.still ? s.target : Math.abs(s.target - s.cur) < 0.0004 ? s.target : s.cur + (s.target - s.cur) * (1 - Math.exp(-dt * (s.scrub ? 16 : 7)))
    const h = H0 + SPAN * s.cur
    if (s.cur !== s.applied || s.moving) {
      s.moving = applyHour(el, h, s.still ? 0 : dt, s.still)
      s.applied = s.cur
    }
    // hito activo: enciende el hito y su foto
    const ms = MILES.reduce((a, m, i) => (h >= m - 0.01 ? i : a), 0)
    if (ms !== s.ms) {
      s.ms = ms
      miles.current.forEach((li, i) => li?.setAttribute('data-on', String(i === ms)))
      // las anteriores se quedan debajo: el fundido nunca deja ver el fondo
      shots.current.forEach((el, i) => el?.setAttribute('data-on', String(i <= ms)))
    }
    // avisos flotantes con la misma agenda de cobros y de lista de espera
    const pi = TOASTS.reduce((a, ev, i) => (ev.kind === 'pay' && h >= ev.t && h < ev.t + ev.d + 0.6 ? i : a), -1)
    const tgt = [pi >= 0 ? 1 : 0, h >= 19 ? 1 : 0]
    const k = s.still ? 1 : 1 - Math.exp(-dt * 12)
    if (pi >= 0 && pi !== s.pay && chipTxt.current) {
      s.pay = pi
      const ev = TOASTS[pi]
      chipTxt.current.textContent = `${c.panel.paid} · ${c.panel.plans[ev.plan]} · $${ev.amt}`
    }
    tgt.forEach((g, i) => {
      let o = s.o[i] + (g - s.o[i]) * k
      if (Math.abs(g - o) < 0.01) o = g
      if (o !== s.o[i]) {
        s.o[i] = o
        const n = chips.current[i]
        if (n) { n.style.opacity = String(o); n.style.transform = `translate3d(0,${((1 - o) * 14).toFixed(1)}px,0)` }
      }
    })
  })

  const go = (h: number) => {
    setSel(h)
    const s = st.current
    s.target = (h - H0) / SPAN
    if (s.scrub && sec.current && stage.current) {
      const r = sec.current.getBoundingClientRect()
      window.scrollTo({ top: window.scrollY + r.top + s.target * (r.height - stage.current.clientHeight), behavior: s.still ? 'auto' : 'smooth' })
    }
  }

  return (
    <section ref={sec} className="plm" data-mode={scrub ? 'scrub' : 'manual'} data-photos={photos ? 1 : 0} aria-labelledby="pl-moment-h">
      <div ref={stage} className="plm-stage" data-pl-stage>
        {photos && (
          <div className="plm-bg" aria-hidden>
            {DIA.map((h, i) => (
              <picture key={h} ref={(n) => { shots.current[i] = n }} data-on={i === 0}>
                {mobile && <source media="(max-width: 700px)" srcSet={`${APHOTO}pl-dia-${h}-m.webp`} />}
                <img src={`${APHOTO}pl-dia-${h}-d.webp`} alt="" width={1920} height={1080} loading="lazy" decoding="async" />
              </picture>
            ))}
          </div>
        )}
        <div className="plm-head">
          <h2 id="pl-moment-h" className="pl-u">{c.momentTitle}</h2>
          <p>{scrub ? c.momentSub : c.momentSubManual}</p>
        </div>
        <div className="plm-row">
          <div className="plm-host">
            <div ref={panel} className="plm-frame"><LivePanel t={c.panel} name={c.gym} /></div>
            <div ref={(n) => { chips.current[0] = n }} className="plm-chip" aria-hidden><i className="plm-chip-i plm-chip-ok" /><span ref={chipTxt}>{c.panel.paid}</span></div>
            <div ref={(n) => { chips.current[1] = n }} className="plm-chip plm-chip-b" aria-hidden><i className="plm-chip-i plm-chip-w" /><span>{c.chips.full} · {c.panel.waitShort}</span></div>
          </div>
        </div>
        <ol className="plm-miles" aria-label={c.panel.hour}>
          {c.miles.map((m, i) => (
            <li key={m.h} ref={(n) => { miles.current[i] = n }} data-on={i === 0}>
              <button type="button" className="d-press" aria-pressed={sel === MILES[i]} onClick={() => go(MILES[i])}>
                <b className="pl-m">{m.h}</b>
                <strong>{m.t}</strong>
                <span>{m.d}</span>
              </button>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
