'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import Image from 'next/image'
import { isScrub, isStill } from '@/components/home/fx/caps'
import { useTick } from '../_fx/loop'
import { clamp01, ease } from '../_fx/fit'

/* «El expediente» (plan §3.6). Escritorio cenital, carpeta que se abre y cuatro hojas que entran con el scroll.
   - Solo con `isScrub()` (puntero fino ≥901 px, sin movimiento reducido) la sección se ancla y avanza con el scroll.
     En táctil y con movimiento reducido es el estado final: cuatro hojas legibles, sin anclaje ni animación.
   - Sin palabra gigante (retirada: patrón repetido en otras demos). Panel de texto en cristal biselado (.dg-t-roman) solo en modo anclado.
   - Todo el texto es HTML (las imágenes no llevan letras). Un solo bucle rAF (`useTick` de _fx/loop): solo transform/opacity.
   - Teclado: cada paso es un botón que lleva el scroll a ese punto; `aria-current="step"` marca el activo. */

export type ExpProps = {
  eyebrow: string
  title: ReactNode
  stepsLabel: string
  termLabel: string
  stepWord: string
  steps: { t: string; d: string; doc: string; term: string }[]
  papers: string[] // hojas 1-3 (ra-hoja.webp, ra-hoja-2/3 si existen); la 4.ª es la hoja con clip
  cta: string
}

const IMG = '/demos/roman-ashford/'
const A0 = 0.2 // la carpeta termina de abrirse
const SPAN = 0.17 // reparto del scroll por hoja
const ROT = [-1.5, 1.2, -0.8, 1.5]
const OFF = [-21, -14, -7, 0] // pila: 7 px de desfase entre hojas
const seg = (p: number, a: number, b: number) => clamp01((p - a) / (b - a))
const stepAt = (p: number) => (p < A0 ? 0 : Math.min(3, Math.floor((p - A0) / SPAN)))

export default function Expediente({ eyebrow, title, stepsLabel, termLabel, stepWord, steps, papers, cta }: ExpProps) {
  const [scrub, setScrub] = useState(false)
  const [step, setStep] = useState(0)
  const [end, setEnd] = useState(false)
  const track = useRef<HTMLDivElement>(null)
  const txt = useRef<HTMLDivElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const closed = useRef<HTMLDivElement>(null)
  const open = useRef<HTMLDivElement>(null)
  const pen = useRef<HTMLDivElement>(null)
  const day = useRef<HTMLDivElement>(null)
  const sheets = useRef<(HTMLDivElement | null)[]>([])
  const last = useRef(-1)
  const st = useRef({ step: 0, end: false })

  useEffect(() => {
    const sync = () => { setScrub(isScrub()); last.current = -1 }
    sync()
    window.addEventListener('resize', sync)
    return () => window.removeEventListener('resize', sync)
  }, [])

  const apply = useCallback((p: number) => {
    // Apertura real: la tapa gira desde el lomo y, en un solo fotograma, la carpeta abierta ocupa su lugar (nunca dos a la vez).
    const c = ease(seg(p, 0.02, 0.1)), swap = p >= 0.1
    const o = ease(seg(p, 0.1, A0))
    if (closed.current) { closed.current.style.opacity = swap ? '0' : '1'; closed.current.style.transform = `translate(-50%,0) perspective(1100px) rotateY(${-72 * c}deg)` }
    if (open.current) { open.current.style.opacity = swap ? '1' : '0'; open.current.style.transform = `scaleX(${0.55 + 0.45 * o})` }
    if (pen.current) { const q = ease(seg(p, 0.1, 0.17)); pen.current.style.opacity = String(q); pen.current.style.transform = `translateX(${(1 - q) * 40}px) rotate(-7deg)` }
    if (day.current) day.current.style.opacity = String(seg(p, A0, 0.95))
    sheets.current.forEach((el, i) => {
      if (!el) return
      const t = ease(seg(p, A0 + i * SPAN, A0 + i * SPAN + 0.14))
      el.style.opacity = t > 0 ? '1' : '0' // opaca: entra desde el borde inferior del bloc, recortada por él
      el.style.transform = `translate(-50%,${(1 - t) * 110}%) translateY(${OFF[i]}px) rotate(${ROT[i] + (1 - t) * (i % 2 ? -5 : 5)}deg)`
    })
    const ns = stepAt(p), ne = p > 0.93
    if (ns !== st.current.step) { st.current.step = ns; setStep(ns) }
    if (ne !== st.current.end) { st.current.end = ne; setEnd(ne) }
  }, [])

  const progress = () => {
    const t = track.current, s = stage.current
    if (!t || !s) return null
    const r = t.getBoundingClientRect()
    return { r, p: clamp01(-r.top / Math.max(1, r.height - s.offsetHeight)) }
  }

  useTick(() => {
    if (!scrub) return
    const m = progress()
    if (!m || m.r.bottom < -60 || m.r.top > innerHeight + 60) return
    if (Math.abs(m.p - last.current) < 1e-4) return
    last.current = m.p
    apply(m.p)
  })

  const goTo = (i: number) => {
    const t = track.current, s = stage.current
    if (!t || !s) return
    const range = t.offsetHeight - s.offsetHeight
    const target = i === 3 ? 0.97 : A0 + i * SPAN + 0.1
    window.scrollTo({ top: t.getBoundingClientRect().top + scrollY + range * target, behavior: isStill() ? 'auto' : 'smooth' })
  }

  return (
    <section id="proceso" className="ra-ex ra-dark" data-scrub={scrub} data-seal={scrub && end}>
      <div ref={track} className="ra-ex-track">
        <div ref={stage} className="ra-ex-stage">
          <div className="ra-ex-bg" aria-hidden><Image src={IMG + 'ra-escritorio.webp'} alt="" fill sizes={scrub ? '(max-aspect-ratio: 16/9) 135vw, 100vw' : '(max-width: 1024px) 1140px, 100vw'} quality={80} style={{ objectFit: 'cover', objectPosition: '30% 40%' }} /></div>
          <div className="ra-ex-veil" aria-hidden />
          <div ref={day} className="ra-ex-day" aria-hidden />
          <div className="ra-w ra-ex-in">
            <div ref={txt} className={scrub ? 'ra-ex-txt dg dg-t-roman dg-r-bevel' : 'ra-ex-txt'}>
              <div className="ra-eyebrow">{eyebrow}</div>
              <h2 className="ra-h2" style={{ margin: 0 }}>{title}</h2>
              <ol className="ra-ex-steps" aria-label={stepsLabel}>
                {steps.map((s, i) => {
                  const num = String(i + 1).padStart(2, '0')
                  const on = scrub && step === i
                  return (
                    <li key={s.t} className="ra-ex-li" data-on={on} style={i < 3 ? { ['--hoja' as string]: `url(${IMG}${papers[i]})` } : undefined}>
                      <h3 className="ra-ex-h">
                        {scrub
                          ? <button type="button" className="ra-ex-btn" aria-current={on ? 'step' : 'false'} onClick={() => goTo(i)}><span className="ra-ex-n">{num}</span>{s.t}</button>
                          : <><span className="ra-ex-n">{num}</span>{s.t}</>}
                      </h3>
                      <div className="ra-ex-d"><div>
                        <p>{s.d}</p>
                        <dl className="ra-ex-meta">
                          <div><dt>{stepWord} {num}</dt><dd>{s.doc}</dd></div>
                          <div><dt>{termLabel}</dt><dd>{s.term}</dd></div>
                        </dl>
                      </div></div>
                    </li>
                  )
                })}
              </ol>
              <a href="#consulta" className="ra-btn ra-gold d-press ra-ex-cta" data-on={!scrub || end}>{cta}</a>
            </div>
            <div className="ra-ex-obj" aria-hidden>
              <div ref={open} className="ra-ex-open"><Image src={IMG + 'ra-carpeta-abierta.webp'} alt="" width={1100} height={704} unoptimized loading="eager" />
                <div className="ra-ex-pad">
              {steps.map((s, i) => (
                    <div key={s.t} ref={(el) => { sheets.current[i] = el }} className={(i === 3 ? 'ra-sheet ra-sheet-clip' : 'ra-sheet') + (i < step ? ' is-old' : '')} style={i < 3 ? { ['--hoja' as string]: `url(${IMG}${papers[i]})` } : undefined}>
                      <div className="ra-sh-in">
                        <div className="ra-sh-head"><span className="ra-sh-n">{String(i + 1).padStart(2, '0')}</span><span className="ra-sh-t">{s.doc}</span></div>
                        <span className="ra-sh-l">{termLabel}</span>
                        <span className="ra-sh-v">{s.term}</span>
                        {i === 3 && <span className="ra-seal" />}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <div ref={closed} className="ra-ex-closed"><Image src={IMG + 'ra-carpeta-cerrada.webp'} alt="" width={600} height={714} unoptimized loading="eager" /></div>
              <div ref={pen} className="ra-ex-pen"><Image src={IMG + 'ra-pluma.webp'} alt="" width={1500} height={165} unoptimized loading="eager" /></div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export const expCss = `
.ra-ex{position:relative}
.ra-ex-track{position:relative;padding-block:var(--ra-pad)}
.ra-ex-stage{position:relative;overflow:hidden;isolation:isolate}
.ra-ex-bg{position:absolute;inset:0 0 auto;height:min(100%,640px);z-index:-3;-webkit-mask-image:linear-gradient(#000 62%,transparent);mask-image:linear-gradient(#000 62%,transparent)}
.ra-ex[data-scrub=true] .ra-ex-bg{inset:0;height:auto;-webkit-mask-image:none;mask-image:none}
.ra-ex-veil{position:absolute;inset:0;z-index:-2;background:rgba(12,15,20,.8)}
.ra-ex-day,.ra-ex-obj{display:none}
.ra-ex-in{display:block;padding-block:0}
.ra-ex-steps{list-style:none;margin:40px 0 0;padding:0;display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:28px}
.ra-ex-li{position:relative;padding:34px 30px;min-height:290px;color:#1a1c20;background:var(--hoja,url(${IMG}ra-hoja.webp)) center/cover;box-shadow:0 18px 34px -16px rgba(0,0,0,.65)}
.ra-ex-li:nth-child(odd){transform:rotate(-1deg)}
.ra-ex-li:nth-child(even){transform:rotate(1deg)}
.ra-ex-h{margin:0 0 10px;font-family:var(--f-caslon),serif;font-weight:400;font-size:26px;line-height:1.15}
.ra-ex-btn{display:block;width:100%;text-align:left;font:inherit;color:inherit}
.ra-ex-n{display:block;font-size:36px;line-height:1.2;color:#7f6129;font-variant-numeric:lining-nums}
.ra-ex-d>div>p{margin:0;font-size:15px;line-height:1.65;color:#3a3f48}
.ra-ex-meta{margin:16px 0 0;padding-top:14px;border-top:1px solid rgba(20,25,30,.16);display:grid;gap:10px}
.ra-ex-meta dt{font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:#5a5e64}
.ra-ex-meta dd{margin:0;font-size:15px;color:#1a1c20;font-weight:500}
.ra-ex-cta{margin-top:40px}
/* Modo anclado */
.ra-ex[data-scrub=true] .ra-ex-track{height:380svh;padding:0}
.ra-ex[data-scrub=true] .ra-ex-stage{position:sticky;top:0;height:100svh}
.ra-ex[data-scrub=true] .ra-ex-veil{background:linear-gradient(90deg,rgba(12,15,20,.92) 0%,rgba(12,15,20,.78) 38%,rgba(12,15,20,.3) 72%,rgba(12,15,20,.12) 100%)}
.ra-ex[data-scrub=true] .ra-ex-day{display:block;position:absolute;inset:0;z-index:-1;opacity:0;pointer-events:none;background:linear-gradient(115deg,transparent 35%,rgba(255,244,222,.34) 100%)}
.ra-ex[data-scrub=true] .ra-ex-in{height:100%;display:grid;grid-template-columns:5fr 7fr;gap:clamp(24px,4vw,64px);align-items:center;padding-top:84px;padding-bottom:28px}
.ra-ex[data-scrub=true] .ra-ex-txt{padding:clamp(24px,2.6vw,44px)}
.ra-ex[data-scrub=true] .ra-ex-steps{display:block;margin-top:28px;border-bottom:1px solid rgba(236,231,221,.16)}
.ra-ex[data-scrub=true] .ra-ex-li{padding:0;min-height:0;background:none;box-shadow:none;transform:none;color:#b8bfca;border-top:1px solid rgba(236,231,221,.16)}
.ra-ex[data-scrub=true] .ra-ex-li[data-on=true]{color:#f3efe8}
.ra-ex[data-scrub=true] .ra-ex-h{margin:0;font-size:clamp(22px,1.4vw + 10px,28px)}
.ra-ex[data-scrub=true] .ra-ex-btn{display:flex;align-items:baseline;gap:16px;min-height:52px;padding:12px 0;cursor:pointer;transition:color var(--d-ui) var(--d-ease-out)}
.ra-ex[data-scrub=true] .ra-ex-btn:hover{color:#f3efe8}
.ra-ex[data-scrub=true] .ra-ex-n{display:inline;font-size:18px;color:#c2a15a;min-width:28px}
.ra-ex[data-scrub=true] .ra-ex-d{display:grid;grid-template-rows:0fr;transition:grid-template-rows 300ms var(--d-ease-out)}
.ra-ex[data-scrub=true] .ra-ex-d>div{overflow:hidden;visibility:hidden;transition:visibility 0s linear 300ms}
.ra-ex[data-scrub=true] .ra-ex-li[data-on=true] .ra-ex-d{grid-template-rows:1fr}
.ra-ex[data-scrub=true] .ra-ex-li[data-on=true] .ra-ex-d>div{visibility:visible;transition-delay:0s}
.ra-ex[data-scrub=true] .ra-ex-d>div>p{color:#b8bfca;padding:0 0 16px 44px;max-width:44ch}
.ra-ex[data-scrub=true] .ra-ex-meta{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);margin:0;padding:0;border:0}
.ra-ex[data-scrub=true] .ra-ex-cta{margin-top:28px;opacity:0;visibility:hidden;transition:opacity var(--d-ui) var(--d-ease-out),visibility 0s linear var(--d-ui),background var(--d-ui) var(--d-ease-out)}
.ra-ex[data-scrub=true] .ra-ex-cta[data-on=true]{opacity:1;visibility:visible;transition-delay:0s}
.ra-ex[data-scrub=true] .ra-ex-obj{display:block;position:relative;justify-self:end;width:min(100%,calc(100svh - 120px));aspect-ratio:1/1}
.ra-ex-open,.ra-ex-closed,.ra-ex-pen,.ra-sheet{position:absolute}
.ra-ex-open{left:0;right:0;bottom:6%;opacity:0;transform-origin:26% 50%;will-change:transform,opacity}
.ra-ex-closed{transform-origin:0 50%}
.ra-ex-pad{position:absolute;left:52%;right:0;top:0;bottom:4%;overflow:hidden}
.ra-ex-closed{left:50%;bottom:14%;width:48%;will-change:transform,opacity;transform:translate(-50%,0)}
.ra-ex-open img,.ra-ex-closed img,.ra-ex-pen img{width:100%;height:auto;display:block;filter:drop-shadow(0 18px 22px rgba(0,0,0,.55))}
.ra-ex-pen{left:-2%;bottom:-3%;width:62%;opacity:0;will-change:transform,opacity}
.ra-sheet{left:48%;top:14.6%;width:70.8%;aspect-ratio:700/1031;opacity:0;container-type:inline-size;background:var(--hoja,url(${IMG}ra-hoja.webp)) center/100% 100% no-repeat;box-shadow:0 14px 26px -12px rgba(0,0,0,.65);color:#1a1c20;will-change:transform,opacity;transform:translate(-50%,70%)}
.ra-sheet-clip{top:6%;width:76.6%;aspect-ratio:640/1045;background-image:url(${IMG}ra-hoja-clip.webp);background-size:100% 100%;box-shadow:none}
.ra-sh-in{position:absolute;inset:0;padding:6cqw 9cqw}
.ra-sheet-clip .ra-sh-in{padding-top:31cqw;padding-right:13cqw}
.ra-sh-in>span{display:block;position:relative}
.ra-sh-l,.ra-sh-v{transition:opacity 200ms var(--d-ease-out)}
.is-old .ra-sh-l,.is-old .ra-sh-v{opacity:0}
.ra-sh-n{font-family:var(--f-caslon),serif;font-size:max(16px,8cqw);line-height:1.1;color:#7f6129}
.ra-sh-head{display:flex;align-items:baseline;gap:3cqw;margin-bottom:5cqw;padding-bottom:4cqw;border-bottom:1px solid rgba(20,25,30,.18)}
.ra-sh-t{font-family:var(--f-caslon),serif;font-weight:400;font-size:max(17px,7.8cqw);line-height:1.1}
.ra-sh-l{font-size:max(12px,4.4cqw);letter-spacing:.06em;text-transform:uppercase;color:#5a5e64}
.ra-sh-v{font-size:max(13px,6cqw);font-weight:500;margin-top:1cqw}
.ra-seal{position:absolute!important;right:10cqw;bottom:14cqw;width:32cqw;aspect-ratio:1;background:url(${IMG}ra-sello.webp) center/contain no-repeat;opacity:0;transform:scale(1.12) rotate(-5deg);transform-origin:50% 50%;transition:opacity 180ms var(--d-ease-out),transform 260ms var(--d-ease-out)}
.ra-ex[data-seal=true] .ra-seal{opacity:1;transform:none}
@media (prefers-reduced-motion:reduce){.ra-seal{transition:none}}
`
