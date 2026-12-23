/* eslint-disable @next/next/no-img-element */
'use client'

import { useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { isFine, isStill } from '@/components/home/fx/caps'
import { useLazyBg } from '../useLazyBg'
import { BANDS, BASE, DROP_FALL, FIELDS, FRAME, GOBO, LIT, OBJ, PRIMER_PLANO, RECT, SKIN_TEXT, type RectKey } from './skin'
import type { DemoLang } from '../types'

const ACCENT = '#c2a274'
const STEP = 62 // svh de scroll por tratamiento
const WIDE = '(min-width:900px) and (min-aspect-ratio:1/1)' // escritorio: texto a un lado; si no, texto abajo

// «texto *acento*» → el tramo entre asteriscos va en cursiva de acento.
export const accent = (s: string): ReactNode[] => s.split('*').map((p, i) => (i % 2 ? <em key={i} className="au-ac">{p}</em> : p))

// Rectángulo de un recurso dentro del marco 16:9 (todas las capas salen de la misma cámara de Blender: se apilan sin recolocar).
const box = (k: RectKey): CSSProperties => {
  const [x, y, w, h] = RECT[k]
  return { left: `${x * 100}%`, top: `${y * 100}%`, width: `${w * 100}%`, height: `${h * 100}%` }
}
const poly = (i: number) => `polygon(${BANDS[i].poly})`
// Mismo polígono con todos los vértices en uno: la franja «no existe» y puede viajar (los clip-path interpolan con igual nº de vértices).
const flat = (i: number) => { const v = BANDS[i].poly.split(',')[3]; return `polygon(${Array(6).fill(v).join(',')})` }
const mask = (k: string) => ({ WebkitMaskImage: `url(${BASE}au-obj-${k}.webp)`, maskImage: `url(${BASE}au-obj-${k}.webp)` }) as CSSProperties

// El escenario es un bodegón fijado (sticky) mientras dura el capítulo: peana de cuatro piedras (una por capa de la piel),
// el objeto del tratamiento encima, la franja de la capa que trabaja encendida y la palabra gigante detrás. Todo son renders de
// Blender apilados; el código solo los compone y anima (transform, opacity, clip-path y mask-position). No depende de WebGL.
const CSS = `
.sk{background:#2a241d;color:#f6f2ec}
.sk-intro{max-width:1180px;margin:0 auto;padding:110px 34px 56px}
.sk-track{position:relative;height:calc(100svh + ${5 * STEP}svh)}
.sk-steps{position:absolute;left:0;right:0;top:${50 - STEP / 2}svh;pointer-events:none}
.sk-steps i{display:block;height:${STEP}svh}
.sk-stage{position:sticky;top:0;height:100svh;overflow:hidden;background:#2a241d}
.sk-art{position:absolute;inset:0;overflow:hidden}
.sk-wall,.sk-wall img{position:absolute;inset:0;width:100%;height:100%;display:block}
.sk-wall img{object-fit:cover}
.sk-field{position:absolute;inset:0;opacity:0;mix-blend-mode:soft-light;transition:opacity .6s cubic-bezier(.4,0,.2,1)}
.sk-field[data-on]{opacity:.9}
.sk-word{position:absolute;left:0;right:0;top:17.5%;margin:0;text-align:center;white-space:nowrap;pointer-events:none;user-select:none;
  font:400 min(20vw,calc(94vw / (var(--n) * .8)))/1 var(--f-marcellus),serif;letter-spacing:.02em;text-transform:uppercase;
  color:rgba(246,242,236,.1);-webkit-text-stroke:2px rgba(232,205,154,.7);opacity:0;transform:translateY(calc(-50% + 7%));
  transition:opacity .55s cubic-bezier(.23,1,.32,1),transform .8s cubic-bezier(.23,1,.32,1)}
.sk-word[data-on]{opacity:1;transform:translateY(-50%)}
.sk-words,.sk-par{position:absolute;inset:0;will-change:transform}
.sk-frame{position:absolute;left:50%;top:40%;width:min(calc(700px + 110%),190svh);aspect-ratio:16/9;transform:translate(-50%,-47%) scale(.78);transform-origin:50% 100%;pointer-events:none} /* vertical: peana más baja y pequeña para que lente/frasco no tapen la palabra de fondo */
.sk-frame>.sk-par{inset:0}
.sk-pp{pointer-events:none}@media(max-width:1000px){.sk-pp{display:none}}
.sk-fr{position:absolute;display:block;max-width:none}
.sk-fr img,img.sk-fr{width:100%;height:100%;display:block}
.sk-lit{mix-blend-mode:normal;filter:brightness(1.5) saturate(1.2) contrast(1.05);transition:clip-path .5s cubic-bezier(.23,1,.32,1)}
.sk-scr{mix-blend-mode:screen}
.sk-o,.sk-sh{opacity:0}
.sk-o[data-s=on]{animation:sk-fade .18s linear both,sk-drop .52s cubic-bezier(.22,1.2,.36,1) both}
.sk-o[data-s=out]{animation:sk-up .24s cubic-bezier(.4,0,1,1) both}
.sk-sh[data-s=on]{animation:sk-settle .52s cubic-bezier(.22,1,.36,1) both}
.sk-sh[data-s=out]{animation:sk-fade-out .24s linear both}
.sk-gl{overflow:hidden;mix-blend-mode:screen;-webkit-mask-size:100% 100%;mask-size:100% 100%;opacity:0}
.sk-gl i{position:absolute;top:0;bottom:0;left:0;width:60%;background:linear-gradient(105deg,transparent 15%,rgba(255,255,255,.85) 50%,transparent 85%);transform:translateX(-100%)}
.sk-o[data-s=on]~.sk-gl{opacity:1}
.sk-fx{opacity:0}
.sk-fx[data-on]{animation-fill-mode:both}
.sk-gel[data-on]{transform-origin:50% 0;animation:sk-gel .7s cubic-bezier(.22,1,.36,1) .5s both}
.sk-gota[data-on]{animation:sk-fall .42s cubic-bezier(.5,0,1,1) .15s both}
.sk-onda[data-on]{animation:sk-onda .6s cubic-bezier(.2,.7,.3,1) .57s both}
.sk-beam{-webkit-mask-image:linear-gradient(180deg,#000 0 40%,transparent 60%);mask-image:linear-gradient(180deg,#000 0 40%,transparent 60%);-webkit-mask-size:100% 280%;mask-size:100% 280%;-webkit-mask-repeat:no-repeat;mask-repeat:no-repeat;-webkit-mask-position:0 100%;mask-position:0 100%}
.sk-laser{filter:blur(.7px);-webkit-mask-image:linear-gradient(90deg,transparent,rgba(0,0,0,.35) 55%,#000 88%,transparent);mask-image:linear-gradient(90deg,transparent,rgba(0,0,0,.35) 55%,#000 88%,transparent);-webkit-mask-size:42% 100%;mask-size:42% 100%;-webkit-mask-repeat:no-repeat;mask-repeat:no-repeat;-webkit-mask-position:0 0;mask-position:0 0}
.sk-laser[data-on]{animation:sk-sweep 1.6s cubic-bezier(.45,0,.55,1) .1s infinite both}
.sk-brillo[data-on]{animation:sk-beam .9s cubic-bezier(.4,0,.2,1) .1s both}
.sk-bead[data-on]{animation:sk-bead .36s cubic-bezier(.22,1,.36,1) both;animation-delay:calc(.2s + var(--i) * 80ms)}
.sk-lab{position:absolute;inset:0;pointer-events:none;display:none}
.sk-dot{position:absolute;left:var(--ax);top:var(--ay);width:16px;height:16px;margin:-8px 0 0 -8px;background:#e8cd9a;-webkit-mask:url(${BASE}au-terminal.svg) center/contain no-repeat;mask:url(${BASE}au-terminal.svg) center/contain no-repeat;animation:sk-pop .4s .1s cubic-bezier(.23,1,.32,1) both}
.sk-line{position:absolute;top:var(--ay);height:1px;left:min(var(--ax),var(--tx));width:calc(max(var(--ax),var(--tx)) - min(var(--ax),var(--tx)));transform-origin:var(--org);background:linear-gradient(var(--dir),rgba(232,205,154,.2),rgba(232,205,154,.9));animation:sk-draw .6s .1s cubic-bezier(.23,1,.32,1) both}
.sk-pan{position:absolute;left:0;right:0;bottom:84px;padding:0 24px;text-shadow:0 1px 14px rgba(8,10,14,.9),0 0 3px rgba(8,10,14,.6)}
.sk-ti{display:block;animation:sk-in .5s cubic-bezier(.23,1,.32,1) both}
.sk-pan small{display:block;font:600 11px/1.2 var(--font-manrope),system-ui,sans-serif;letter-spacing:.24em;text-transform:uppercase;color:${ACCENT};margin-bottom:8px}
.sk-pan h3{margin:0 0 10px;font:400 clamp(28px,8vw,34px)/1.05 var(--f-marcellus),serif;color:#f6f2ec}
.sk-pan p{margin:0;font:400 14px/1.55 var(--font-manrope),system-ui,sans-serif;color:rgba(246,242,236,.82)}
.sk-pan b{display:block;margin-top:12px;font:600 12px/1.3 var(--font-manrope),system-ui,sans-serif;letter-spacing:.06em;color:#e8cd9a}
.sk-veil{position:absolute;left:0;right:0;bottom:0;height:46%;pointer-events:none;background:linear-gradient(180deg,rgba(20,16,12,0),rgba(20,16,12,.72))}
.sk-rail{position:absolute;left:0;right:0;bottom:18px;display:flex;justify-content:center;gap:6px;list-style:none;margin:0;padding:0}
.sk-btn{display:flex;align-items:center;justify-content:center;min-width:44px;min-height:44px;padding:0 6px;cursor:pointer;color:rgba(246,242,236,.7);background:transparent;border:0;font:600 12px/1 var(--font-manrope),system-ui,sans-serif;letter-spacing:.14em;position:relative;transition:color .25s}
.sk-btn::after{content:'';position:absolute;left:8px;right:8px;bottom:6px;height:1px;background:${ACCENT};transform:scaleX(.18);opacity:.55;transition:transform .45s cubic-bezier(.23,1,.32,1),opacity .3s}
.sk-btn[aria-pressed=true]{color:#f6f2ec}
.sk-btn[aria-pressed=true]::after{transform:scaleX(1);opacity:1}
.sk-btn:focus-visible{outline:2px solid #e8cd9a;outline-offset:2px;border-radius:6px}
.au-ac{font-family:var(--f-corm),var(--f-marcellus),serif;font-style:italic;font-weight:500;color:var(--ac,#7d5f2a);font-size:1.1em;letter-spacing:0}
.sk .au-ac{--ac:#e8cd9a}
@keyframes sk-in{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}
@keyframes sk-draw{from{transform:scaleX(0)}to{transform:scaleX(1)}}
@keyframes sk-pop{from{transform:scale(0)}to{transform:scale(1)}}
@keyframes sk-fade{from{opacity:0}to{opacity:1}}
@keyframes sk-fade-out{from{opacity:1}to{opacity:0}}
@keyframes sk-drop{from{transform:translateY(-36px)}to{transform:none}}
@keyframes sk-up{from{opacity:1;transform:none}to{opacity:0;transform:translateY(-16px)}}
@keyframes sk-settle{0%,61%{opacity:0;transform:scale(.7)}100%{opacity:1;transform:none}}
@keyframes sk-glint{from{transform:translateX(-100%)}to{transform:translateX(240%)}}
@keyframes sk-gel{from{opacity:0;transform:scale(.2)}35%{opacity:1}to{opacity:1;transform:translateY(6px) scale(1)}}
@keyframes sk-fall{0%{opacity:0;transform:translateY(0)}12%{opacity:1}88%{opacity:1}100%{opacity:0;transform:translateY(${((DROP_FALL / RECT.gota[3]) * 100).toFixed(1)}%)}}
@keyframes sk-onda{from{opacity:1;transform:scale(.3)}to{opacity:0;transform:scale(1)}}
@keyframes sk-sweep{from{opacity:.55;-webkit-mask-position:0 0;mask-position:0 0}to{opacity:.55;-webkit-mask-position:100% 0;mask-position:100% 0}}
@keyframes sk-beam{from{opacity:1;-webkit-mask-position:0 100%;mask-position:0 100%}to{opacity:1;-webkit-mask-position:0 0;mask-position:0 0}}
@keyframes sk-bead{from{opacity:0;transform:scale(.4)}to{opacity:1;transform:none}}
.sk-o[data-s=on]~.sk-gl i{animation:sk-glint .9s cubic-bezier(.4,0,.2,1) .35s both}
@media ${WIDE}{
  .sk-word{top:25%}
  .sk-frame{width:max(100%,177.78svh);top:50%;transform:translate(-50%,-50%);transform-origin:50% 50%}
  .sk-lab{display:block}
  .sk-lab:not([data-ok]){visibility:hidden}
  .sk-veil{display:none}
  .sk-pan::before{content:'';position:absolute;inset:-64px -88px;z-index:-1;pointer-events:none;background:radial-gradient(closest-side,rgba(20,14,8,.84),rgba(20,14,8,.62) 58%,rgba(20,14,8,0))}
  .sk-pan p{color:rgba(246,242,236,.94)}
  .sk-pan{top:50%;bottom:auto;left:6vw;right:auto;width:min(360px,28vw);padding:0;transform:translateY(-50%)}
  .sk-pan[data-side=r]{transform:translate(calc(88vw - min(360px,28vw)),-50%)}
  .sk-pan h3{font-size:clamp(34px,3vw,46px)}
  .sk-pan p{font-size:15px}
  .sk-lab[data-side=l]{--dir:90deg;--org:left}
  .sk-lab[data-side=r]{--dir:270deg;--org:right}
}
@media (hover:hover) and (pointer:fine){.sk-btn:hover{color:#f6f2ec}}
@media (prefers-reduced-motion:reduce){
  .sk-track{height:auto}.sk-steps{display:none}.sk-stage{position:relative;height:min(100svh,820px)}
  .sk-field,.sk-word,.sk-btn,.sk-btn::after{transition:opacity .15s}.sk-word,.sk-word[data-on]{transform:translateY(-50%)}
  .sk-o,.sk-sh{transition:opacity .15s}
  .sk-o[data-s],.sk-sh[data-s],.sk-o[data-s]~.sk-gl i,.sk-fx[data-on]{animation:none!important}
  .sk-o[data-s=on],.sk-sh[data-s=on]{opacity:1}
  .sk-gl,.sk-fx{display:none}
  .sk-lit{transition:none}
  .sk-ti,.sk-dot,.sk-line{animation:none}
}
`

// Franjas (hexágonos en la imagen de la peana) que enciende cada tratamiento; la segunda (si existe) entra 160 ms después.
const litStyle = (t: number, slot: 0 | 1): CSSProperties => {
  const delay = LIT[t].delay, bands: readonly number[] = LIT[t].bands
  const hidden = slot === 1 && bands.length < 2
  const i = slot === 1 && !hidden ? bands[1] : bands[0]
  return { clipPath: hidden ? flat(i) : poly(i), transitionDelay: `${delay + slot * 160}ms` }
}

const ox = 'au-obj-'
const src = (k: string) => `${BASE}${k}.webp`

export default function SkinSection({ lang, treatments }: { lang: DemoLang; treatments: { t: string; d: string }[] }) {
  const x = SKIN_TEXT[lang]
  const [st, setSt] = useState({ a: 0, p: -1 }) // a = tratamiento activo, p = el anterior (sale en 240 ms)
  const active = st.a
  const [lazyRef, near] = useLazyBg<HTMLDivElement>('100% 0px')
  const stageRef = useRef<HTMLDivElement | null>(null)
  const setStage = useCallback((n: HTMLDivElement | null) => { stageRef.current = n; lazyRef(n) }, [lazyRef])
  const frameRef = useRef<HTMLDivElement>(null)
  const panRef = useRef<HTMLDivElement>(null)
  const labelRef = useRef<HTMLDivElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)
  const stepsRef = useRef<HTMLDivElement>(null)
  const [seen, setSeen] = useState<number[]>([0, 1])

  // El activo y sus vecinos se piden cuando la sección está cerca; el resto no baja hasta que hace falta.
  useEffect(() => {
    if (!near) return
    setSeen((s) => { const n = [active - 1, active, active + 1].filter((i) => i >= 0 && i < OBJ.length && !s.includes(i)); return n.length ? [...s, ...n] : s })
  }, [near, active])

  // El scroll elige el tratamiento: seis centinelas, uno por paso; el que cruza el centro de la pantalla manda (sin escuchar scroll).
  useEffect(() => {
    const box = stepsRef.current
    if (!box) return
    const io = new IntersectionObserver((es) => {
      es.forEach((e) => { if (e.isIntersecting) { const i = Number((e.target as HTMLElement).dataset.i); setSt((s) => (s.a === i ? s : { a: i, p: s.a })) } })
    }, { rootMargin: '-50% 0px -50% 0px' })
    ;[...box.children].forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [])

  // Parallax del cursor en profundidades (±4 palabra, ±10 bodegón, ∓14 gobo, ±26 primer plano): un solo bucle rAF con lerp .08,
  // solo con puntero fino y sin movimiento reducido; transform directo en los grupos (sin variables CSS heredadas).
  useEffect(() => {
    const stage = stageRef.current
    if (!stage || !near || !isFine() || isStill()) return
    const els = [...stage.querySelectorAll<HTMLElement>('[data-d]')]
    const cur = { x: 0, y: 0 }, tgt = { x: 0, y: 0 }
    let raf = 0
    const tick = () => {
      cur.x += (tgt.x - cur.x) * 0.08; cur.y += (tgt.y - cur.y) * 0.08
      els.forEach((el) => { const d = Number(el.dataset.d); el.style.transform = `translate3d(${(cur.x * d).toFixed(2)}px,${(cur.y * d).toFixed(2)}px,0)` })
      raf = Math.abs(tgt.x - cur.x) + Math.abs(tgt.y - cur.y) > 0.002 ? requestAnimationFrame(tick) : 0
    }
    const kick = () => { if (!raf) raf = requestAnimationFrame(tick) }
    const move = (e: PointerEvent) => { const r = stage.getBoundingClientRect(); tgt.x = ((e.clientX - r.left) / r.width - 0.5) * 2; tgt.y = ((e.clientY - r.top) / r.height - 0.5) * 2; kick() }
    const leave = () => { tgt.x = 0; tgt.y = 0; kick() }
    stage.addEventListener('pointermove', move, { passive: true })
    stage.addEventListener('pointerleave', leave)
    return () => { stage.removeEventListener('pointermove', move); stage.removeEventListener('pointerleave', leave); cancelAnimationFrame(raf) }
  }, [near])

  // Línea guía: del borde de la franja (en el marco) al borde del panel de texto. Geometría en tiempo de ejecución.
  const side = active % 2 === 0 ? 'l' : 'r'
  useEffect(() => {
    const stage = stageRef.current, fr = frameRef.current, pan = panRef.current, lab = labelRef.current
    if (!stage || !fr || !pan || !lab) return
    const place = () => {
      if (!matchMedia(WIDE).matches) { lab.removeAttribute('data-ok'); return }
      const s = stage.getBoundingClientRect(), f = fr.getBoundingClientRect(), pw = Math.min(360, 0.28 * s.width) // panel: 6vw del borde, ancho min(360px, 28vw)
      const bs = LIT[active].bands.map((i) => BANDS[i]), k = side // ancla en el borde de la franja más cercano al panel (sin cruzar la piedra)
      const ys = bs.map((b) => b[k][1]), px = bs[0][k][0]
      const y = (Math.min(...ys) + Math.max(...ys)) / 2
      lab.style.setProperty('--ax', `${f.left - s.left + px * f.width}px`)
      lab.style.setProperty('--ay', `${f.top - s.top + y * f.height}px`)
      lab.style.setProperty('--tx', `${side === 'l' ? 0.06 * s.width + pw : 0.94 * s.width - pw}px`)
      lab.setAttribute('data-ok', '')
    }
    const raf = requestAnimationFrame(place)
    window.addEventListener('resize', place)
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', place) }
  }, [active, side, near])

  // Botón: con el escenario fijado lleva el scroll a ese paso; con movimiento reducido (sin pasos) cambia el tratamiento directo.
  const pick = (i: number) => {
    const track = trackRef.current, steps = stepsRef.current
    if (track && steps && getComputedStyle(steps).display !== 'none') {
      window.scrollTo({ top: track.getBoundingClientRect().top + window.scrollY + (STEP * i * window.innerHeight) / 100 + 2, behavior: isStill() ? 'auto' : 'smooth' })
    } else setSt((s) => (s.a === i ? s : { a: i, p: s.a }))
  }

  const state = (i: number) => (i === active ? 'on' : i === st.p ? 'out' : 'off')
  const on = (i: number) => (i === active ? '' : undefined)

  return (
    <section id="capas" className="sk">
      <style>{CSS}</style>
      <div className="sk-intro">
        <div style={{ fontSize: 12, letterSpacing: '.28em', color: ACCENT, textTransform: 'uppercase', marginBottom: 16 }}>{x.eyebrow}</div>
        <h2 style={{ fontFamily: 'var(--f-marcellus),serif', fontSize: 'clamp(34px,4.4vw,64px)', lineHeight: 1.06, margin: '0 0 16px', fontWeight: 400, maxWidth: '16ch', textWrap: 'balance' as CSSProperties['textWrap'] }}>{accent(x.title)}</h2>
        <p style={{ margin: 0, fontSize: 16, lineHeight: 1.6, color: 'rgba(246,242,236,.74)', maxWidth: 520 }}>{x.lead}</p>
      </div>
      <div ref={trackRef} className="sk-track">
        <div ref={setStage} className="sk-stage">
          <div role="img" aria-label={x.figure} className="sk-art">
            {near && (
              <picture className="sk-wall" aria-hidden>
                <source media={WIDE} srcSet={src('au-capas-muro-d')} />
                <img src={src('au-capas-muro-m')} alt="" width={1180} height={2560} decoding="async" />
              </picture>
            )}
            {FIELDS.map((c, i) => (
              <div key={i} aria-hidden className="sk-field" data-on={on(i)} style={{ background: `radial-gradient(70% 65% at 50% 50%,color-mix(in srgb,${c} 55%,#e8cd9a 45%),${c} 80%)` }} />
            ))}
            <div className="sk-words" data-d="4" aria-hidden>
              {x.words.map((w, i) => (
                <p key={i} className="sk-word" data-on={on(i)} style={{ '--n': w.length } as CSSProperties}>{w}</p>
              ))}
            </div>
            {GOBO && <div className="sk-par" data-d="-14" aria-hidden><img className="sk-fr" src={src('au-capas-gobo')} loading="lazy" alt="" style={{ inset: 0, mixBlendMode: 'multiply', opacity: 0.35, width: '100%', height: '100%', objectFit: 'cover' }} /></div>}
            <div ref={frameRef} className="sk-frame" style={{ aspectRatio: FRAME }}>
              {near && (
                <div className="sk-par" data-d="10" aria-hidden>
                  <img className="sk-fr" src={src('au-capas-peana')} alt="" style={box('peana')} decoding="async" />
                  {[0, 1].map((slot) => (
                    <img key={slot} className="sk-fr sk-lit" src={src('au-capas-peana')} alt="" style={{ ...box('peana'), ...litStyle(active, slot as 0 | 1) }} decoding="async" />
                  ))}
                  {OBJ.map((k, i) => seen.includes(i) && (
                    <span key={k} style={{ display: 'contents' }}>
                      <img className="sk-fr sk-sh" data-s={state(i)} src={src(`${ox}${k}-sombra`)} alt="" style={box(`${k}-sombra` as RectKey)} decoding="async" />
                      <img className="sk-fr sk-o" data-s={state(i)} src={src(`${ox}${k}`)} alt="" style={box(k)} decoding="async" />
                      <div className="sk-fr sk-gl" style={{ ...box(k), ...mask(k) }}><i /></div>
                    </span>
                  ))}
                  <img className="sk-fr sk-fx sk-gel" data-on={on(1)} src={src('au-capas-gota-gel')} alt="" style={box('gota-gel')} decoding="async" />
                  <img className="sk-fr sk-fx sk-gota" data-on={on(4)} src={src('au-capas-gota')} alt="" style={box('gota')} decoding="async" />
                  <img className="sk-fr sk-fx sk-onda" data-on={on(4)} src={src('au-capas-onda')} alt="" style={box('onda')} decoding="async" />
                  <img className="sk-fr sk-fx sk-scr sk-laser" data-on={on(3)} src={src('au-capas-luz-puntos')} alt="" style={box('luz-puntos')} decoding="async" />
                  <img className="sk-fr sk-fx sk-scr sk-beam sk-brillo" data-on={on(5)} src={src('au-capas-brillo')} alt="" style={box('brillo')} decoding="async" />
                  {[0, 1, 2].map((n) => (
                    <img key={n} className="sk-fr sk-fx sk-bead" data-on={on(5)} src={src('au-capas-gotas')} alt="" style={{ ...box('gotas'), '--i': n, clipPath: ['inset(0 56% 0 37%)', 'inset(0 47.5% 0 44%)', 'inset(0 38% 0 56%)'][n] } as CSSProperties} decoding="async" />
                  ))}
                </div>
              )}
            </div>
            {PRIMER_PLANO && <div className="sk-par sk-pp" data-d="26" aria-hidden><img className="sk-fr" src={src('au-capas-primer-plano')} loading="lazy" alt="" style={{ inset: 'auto -2% -3% auto', width: 'auto', height: '82%', maxWidth: 'none' }} /></div>}
            <div className="sk-veil" aria-hidden />
          </div>
          <div ref={labelRef} className="sk-lab" data-side={side} aria-hidden>
            <i className="sk-dot" key={`d${active}`} />
            <i className="sk-line" key={`l${active}`} />
          </div>
          <div ref={panRef} className="sk-pan" data-side={side} aria-live="polite">
            <span className="sk-ti" key={active}>
              <small>{String(active + 1).padStart(2, '0')} / 06</small>
              <h3>{treatments[active].t}</h3>
              <p>{treatments[active].d}</p>
              <b>{x.acts}: {x.targets[active]}</b>
            </span>
          </div>
          <ul aria-label={x.list} className="sk-rail">
            {treatments.map((s, i) => (
              <li key={i}>
                <button type="button" className="sk-btn" aria-pressed={active === i} aria-label={s.t} onClick={() => pick(i)}>{String(i + 1).padStart(2, '0')}</button>
              </li>
            ))}
          </ul>
        </div>
        <div ref={stepsRef} className="sk-steps" aria-hidden>
          {treatments.map((_, i) => <i key={i} data-i={i} />)}
        </div>
      </div>
    </section>
  )
}
