'use client'

import dynamic from 'next/dynamic'
import Image from 'next/image'
import { useCallback, useEffect, useId, useRef, useState, type CSSProperties } from 'react'
import { isFine } from '@/components/home/fx/caps'
import { useGlbMount } from '../_fx/useGlbMount'
import Odo from './Odo'
import type { DemoLang } from '../types'
import type { WheelState } from './Wheel3D'

/* «La rueda, de dentro afuera». Escena 3D en vivo (Wheel3D, GLB de Blender) cargada solo en cliente y solo al acercarse;
   hasta entonces (y siempre que haya movimiento reducido o no haya WebGL2) se muestra el póster estático + la lista de datos.
   Un solo eje de control: despiece `e` (0..1) y enfoque de pinza `d` (0..1). Escritorio con puntero fino: sección fijada,
   el scroll manda. Táctil y estrecho: sin fijar, tres botones. Los botones/radios funcionan con teclado en ambos. */
const Wheel3D = dynamic(() => import('./Wheel3D'), { ssr: false })

const EDITION_COLORS = ['#e50914', '#f2c230', '#8d939b'] // Stradale (rosso), Corsa (giallo), Edizione (titanio): solo pintura/acento, nunca texto
const CALIPER_PAINT = ['#b3121b', '#f2b705', '#3b3f45'] // pintura de la pinza por edición: Stradale (rosso), Corsa (giallo), Edizione (grafito)
const POSTER = { wide: '/demos/savera-gt/sv-rueda-poster-d.webp', tall: '/demos/savera-gt/sv-rueda-poster-m.webp' }

export const FINISH_COLORS = ['#c9ced6', '#8a909a', '#b07a45'] // cromo, grafito, bronce (punto del chip; el material lo pone Wheel3D)
export const FINISH_DELTA = [0, 12000, 18000]
export const BASE_PRICE = [2400000, 3100000, 0] // Edizione es «bajo consulta»: no se inventa una base

const T = {
  es: {
    finishLbl: 'Acabado de la llanta', finishes: ['Cromo', 'Grafito', 'Bronce'], your: 'Su configuración', total: 'Total', opts: 'Opciones', onReq: 'Bajo consulta',
    parts: ['Neumático slick', 'Rin forjado', 'Disco ventilado', 'Pinza monobloque', 'Buje'],
    steps: ['Montada', 'Despiezada', 'Detalle de pinza'],
    view: 'Vista', edition: 'Edición',
    poster: 'Rueda despiezada a lo largo de su eje: neumático, rin de 10 radios, disco perforado, pinza de 6 pistones y buje.',
    live: 'Rueda en 3D. Use los botones de vista y de edición para despiezarla y cambiar el color de la pinza.',
    tyre: '265/35 ZR21 · 325/30 ZR21',
  },
  en: {
    finishLbl: 'Wheel finish', finishes: ['Chrome', 'Graphite', 'Bronze'], your: 'Your configuration', total: 'Total', opts: 'Options', onReq: 'On request',
    parts: ['Slick tyre', 'Forged wheel', 'Ventilated disc', 'Monobloc caliper', 'Hub'],
    steps: ['Assembled', 'Exploded', 'Caliper detail'],
    view: 'View', edition: 'Edition',
    poster: 'Wheel exploded along its axis: tyre, 10-spoke wheel, drilled disc, 6-piston caliper and hub.',
    live: '3D wheel. Use the view and edition buttons to explode it and change the caliper colour.',
    tyre: '265/35 ZR21 · 325/30 ZR21',
  },
} as const

type Wheel = { eyebrow: string; title: string; body: string; points: { k: string; v: string }[]; hint: string }
const ss = (a: number, b: number, v: number) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t) }
const SR: CSSProperties = { position: 'absolute', width: 1, height: 1, margin: -1, overflow: 'hidden', clip: 'rect(0 0 0 0)', whiteSpace: 'nowrap' }

const CSS = `
.sv-wheel{--ax:max(clamp(18px,5vw,44px),calc((100% - 1180px)/2));position:relative;background:#08080a;transition:background .6s}
.sv-wheel-pin{position:relative;padding:clamp(72px,10vw,110px) 0 0;display:flex;flex-direction:column}
.sv-wheel-stage{position:relative;height:auto;aspect-ratio:4/5;max-height:78svh;width:100%;overflow:hidden;touch-action:pan-y;background:radial-gradient(70% 60% at 50% 46%, color-mix(in srgb, var(--ed) 14%, #15161a), #08080a 74%)}
.sv-w-head{position:relative;z-index:3;padding:0 clamp(18px,5vw,44px) 28px var(--ax);max-width:600px;box-sizing:border-box}
.sv-w-tail{position:relative;z-index:3;padding:28px clamp(18px,5vw,44px) clamp(56px,8vw,96px) var(--ax)}
.sv-p-tall{display:none}
.sv-p-fade{position:absolute;top:0;bottom:0;right:4%;aspect-ratio:4/3;-webkit-mask-image:radial-gradient(closest-side,#000 55%,transparent);mask-image:radial-gradient(closest-side,#000 55%,transparent)}
.sv-p-img{mix-blend-mode:lighten}
.sv-w-opt{position:relative}
.sv-w-opt input{position:absolute;opacity:0;width:1px;height:1px;margin:0}
.sv-w-ctl{padding:14px 16px;--g-tint:rgba(10,10,12,.72)}
.sv-w-pill{display:inline-flex;padding:1px;background:rgba(245,245,247,.3);clip-path:polygon(0 0,calc(100% - 9px) 0,100% 9px,100% 100%,0 100%);cursor:pointer;transition:background .2s}
.sv-w-in{display:inline-flex;align-items:center;gap:8px;min-height:42px;padding:0 16px;background:rgba(8,8,10,.86);clip-path:polygon(0 0,calc(100% - 8px) 0,100% 8px,100% 100%,0 100%);font-size:14px;font-weight:500;color:#f5f5f7;transition:background .2s,color .2s}
.sv-w-pill:hover{background:rgba(245,245,247,.7)}
.sv-w-opt input:checked+.sv-w-pill{background:#f5f5f7}
.sv-w-opt input:checked+.sv-w-pill .sv-w-in{background:#f5f5f7;color:#0b0b0b}
.sv-w-opt input:focus-visible+.sv-w-pill .sv-w-in{box-shadow:inset 0 0 0 2px #ff4d4d}
.sv-w-dot{width:14px;height:14px;border-radius:50%;border:1px solid rgba(255,255,255,.5)}
.sv-w-lbl{position:absolute;left:0;top:0;opacity:0;padding:8px 12px 9px;border-left:2px solid var(--ed);background:linear-gradient(90deg,rgba(8,8,10,.82),rgba(8,8,10,.3));white-space:nowrap;will-change:transform}
.sv-w-n{display:none}
.sv-w-lbl b{display:block;font-size:13px;font-weight:600;color:#f5f5f7;letter-spacing:.01em}
.sv-w-lbl span{display:block;font-size:12.5px;color:rgba(245,245,247,.78);margin-top:2px}
@media (min-width:821px){.sv-w-dl-sr{position:absolute;width:1px;height:1px;margin:-1px!important;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;border:0!important}}
@media (max-width:820px){
  .sv-w-lbl span,.sv-w-lbl b{display:none}.sv-w-lbl .sv-w-n{display:block;font-size:13px;font-weight:700;color:#f5f5f7;font-style:normal;padding:0 2px}.sv-w-lbl{padding:7px 10px;background:rgba(8,8,10,.7)}
  .sv-w-ctl{position:sticky;bottom:10px;z-index:5;margin:0 0 6px;gap:8px!important}
  .sv-w-in{padding:0 12px;gap:6px;font-size:13.5px}
  .sv-p-wide{display:none}.sv-p-tall{display:block}.sv-p-fade{inset:0;right:0;aspect-ratio:auto}
}
@media (min-width:821px) and (max-width:1024px){.sv-wheel-stage{aspect-ratio:16/11}}
@media (min-width:1025px) and (min-height:640px) and (hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference){
  .sv-wheel{--pin:1;height:420svh}
  .sv-wheel-pin{position:sticky;top:0;height:100svh;padding:0;overflow:hidden}
  .sv-wheel-stage{position:absolute;inset:0;height:auto;max-height:none;aspect-ratio:auto}
  .sv-p-box{left:calc(var(--ax) + min(520px,36vw) + 16px)!important}
  .sv-w-head{position:absolute;left:0;top:50%;transform:translateY(-54%);width:calc(var(--ax) + min(360px,27vw));padding:0 0 0 var(--ax);max-width:none}
  .sv-w-tail{position:absolute;left:0;bottom:0;padding:0 0 clamp(24px,4svh,44px) var(--ax);width:calc(var(--ax) + min(520px,36vw))}
}
@media (prefers-reduced-motion:reduce){.sv-w-pill,.sv-w-in,.sv-wheel{transition:none}}
`


export default function WheelSection({ lang, c, names, fontSyncopate, ed, setEd, finish, setFinish }: { lang: DemoLang; c: Wheel; names: string[]; fontSyncopate: string; ed: number; setEd: (n: number) => void; finish: number; setFinish: (n: number) => void }) {
  const t = T[lang]
  const uid = useId()
  const head = useRef<HTMLDivElement>(null), sec = useRef<HTMLElement>(null), pin = useRef<HTMLDivElement>(null), stage = useRef<HTMLDivElement>(null), overlay = useRef<HTMLDivElement>(null)
  const S = useRef<WheelState>({ e: 0, d: 0, turn: 0, padL: 0, padT: 8, px: 0, py: 0, scroll: 0, active: false, invalidate: () => {} })
  const pinned = useRef(false), lock = useRef(0)
  const [ready, setReady] = useState(false), [lost, setLost] = useState(false)
  const [step, setStep] = useState(0)
  const mounted = useGlbMount(sec) // póster o escena según caps.ts, a ≤ 1 pantalla y tras un momento ocioso
  const live = mounted && ready && !lost
  const dprMax = typeof window !== 'undefined' && isFine() ? 1.75 : 1.5

  // pausa fuera de pantalla y con la pestaña oculta; scroll → objetivos
  useEffect(() => {
    if (!mounted) return
    const el = sec.current!
    let inView = false
    const sync = () => { S.current.active = inView && !document.hidden; if (S.current.active) S.current.invalidate() }
    const io = new IntersectionObserver(([en]) => { inView = en.isIntersecting; sync() })
    io.observe(el)
    document.addEventListener('visibilitychange', sync)
    const mode = () => {
      pinned.current = getComputedStyle(el).getPropertyValue('--pin').trim() === '1'
      const s = S.current, st = stage.current?.getBoundingClientRect(), hd = head.current?.getBoundingClientRect()
      s.padL = pinned.current && st && hd ? hd.right - st.left + 16 : 0
      s.padT = pinned.current ? 104 : 8
    }
    let tick = false
    const update = () => {
      tick = false
      mode()
      if (!pinned.current) return
      const total = el.offsetHeight - (pin.current?.offsetHeight ?? innerHeight)
      const p = Math.min(1, Math.max(0, -el.getBoundingClientRect().top / Math.max(total, 1)))
      const s = S.current
      s.turn = ss(0.02, 0.32, p)
      s.e = ss(0.32, 0.6, p) * (1 - ss(0.86, 0.99, p))
      s.d = ss(0.6, 0.74, p) * (1 - ss(0.8, 0.9, p))
      s.scroll = p * 0.6
      s.invalidate()
      if (performance.now() > lock.current) setStep(p < 0.28 ? 0 : s.d > 0.5 ? 2 : 1)
    }
    const on = () => { if (!tick) { tick = true; requestAnimationFrame(update) } }
    mode(); update()
    addEventListener('scroll', on, { passive: true }); addEventListener('resize', on)
    return () => { io.disconnect(); document.removeEventListener('visibilitychange', sync); removeEventListener('scroll', on); removeEventListener('resize', on) }
  }, [mounted])

  const go = useCallback((n: number) => {
    setStep(n)
    const s = S.current, el = sec.current!
    if (pinned.current) {
      const total = el.offsetHeight - (pin.current?.offsetHeight ?? innerHeight)
      const p = [0.03, 0.55, 0.72][n]
      lock.current = performance.now() + 900
      window.scrollTo({ top: el.getBoundingClientRect().top + scrollY + p * total, behavior: 'smooth' })
    } else { s.e = n > 0 ? 1 : 0; s.d = n === 2 ? 1 : 0; s.turn = n > 0 ? 1 : 0; s.invalidate() }
  }, [])

  const onMove = (ev: React.PointerEvent) => {
    if (ev.pointerType === 'touch') return
    const r = stage.current!.getBoundingClientRect()
    S.current.px = ((ev.clientX - r.left) / r.width) * 2 - 1
    S.current.py = ((ev.clientY - r.top) / r.height) * 2 - 1
    S.current.invalidate()
  }
  const onLeave = () => { S.current.px = 0; S.current.py = 0; S.current.invalidate() }

  const data = [t.tyre, c.points[0].v, c.points[1].v, c.points[2].v, c.points[3].v]
  const base = BASE_PRICE[ed], opts = FINISH_DELTA[finish]
  const radio = (group: string, items: { label: string; dot?: string }[], val: number, set: (n: number) => void) =>
    items.map((it, i) => (
      <label key={i} className="sv-w-opt">
        <input type="radio" name={`${uid}-${group}`} checked={val === i} onChange={() => set(i)} />
        <span className="sv-w-pill"><span className="sv-w-in">{it.dot && <i className="sv-w-dot" style={{ background: it.dot }} />}{it.label}</span></span>
      </label>
    ))

  return (
    <section id="engineering" ref={sec} className="sv-wheel">
      <style>{CSS}</style>
      <div ref={pin} className="sv-wheel-pin">
        <div ref={stage} className="sv-wheel-stage" onPointerMove={onMove} onPointerLeave={onLeave}>
          {/* Póster del mismo tamaño (0 CLS) y respaldo definitivo sin WebGL2 o con movimiento reducido */}
          <div aria-hidden={live} className="sv-p-box" style={{ position: 'absolute', inset: 0, opacity: live ? 0 : 1, transition: 'opacity .24s' }}>
            <div className="sv-p-fade sv-p-wide"><Image className="sv-p-img" src={POSTER.wide} alt={t.poster} fill sizes="(min-width:821px) 80vw, 1px" quality={85} style={{ objectFit: 'contain' }} /></div>
            <div className="sv-p-fade sv-p-tall"><Image className="sv-p-img" src={POSTER.tall} alt={t.poster} fill sizes="100vw" quality={85} style={{ objectFit: 'contain' }} /></div>
          </div>
          {mounted && !lost && (
            <div aria-hidden style={{ position: 'absolute', inset: 0, zIndex: 2, opacity: ready ? 1 : 0, transition: 'opacity .24s' }}>
              <Wheel3D state={S} color={CALIPER_PAINT[ed]} finish={finish} overlay={overlay} dprMax={dprMax} onReady={() => setReady(true)} onLost={() => setLost(true)} />
              <div ref={overlay} style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
                <svg width="100%" height="100%" style={{ position: 'absolute', inset: 0 }} fill="none">
                  {t.parts.map((p) => (<g key={p}><path data-line pathLength="1" strokeDasharray="1" strokeDashoffset="1" stroke="var(--ed)" strokeWidth="1.25" opacity="0" /><circle data-dot r="3.5" fill="var(--ed)" opacity="0" /></g>))}
                </svg>
                {t.parts.map((p, i) => (<div key={p} data-lbl className="sv-w-lbl"><i className="sv-w-n">0{i + 1}</i><b>{p}</b><span>{data[i]}</span></div>))}
              </div>
            </div>
          )}
          {live && <p style={SR}>{t.live}</p>}
        </div>
        <div ref={head} className="sv-w-head" style={{ order: -1 }}>
          <div style={{ fontFamily: fontSyncopate, fontSize: 12, fontWeight: 700, letterSpacing: '.22em', textTransform: 'uppercase', color: '#ff4d4d', marginBottom: 18 }}>{c.eyebrow}</div>
          <h2 style={{ fontSize: 'clamp(34px, 2.6vw + 14px, 56px)', fontWeight: 600, letterSpacing: '-.025em', lineHeight: 1.04, textWrap: 'balance', margin: '0 0 20px' }}>{c.title}</h2>
          <p style={{ fontSize: 16, lineHeight: 1.6, color: 'rgba(245,245,247,.74)', maxWidth: 440, margin: 0 }}>{c.body}</p>
        </div>
        <div className="sv-w-tail">
          {live && (
            <div className="sv-w-ctl dg dg-r-chamfer" style={{ display: 'grid', gap: 12, marginBottom: 6 }}>
              <fieldset style={{ border: 0, padding: 0, margin: 0 }}>
                <legend style={SR}>{t.view}</legend>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>{radio('v', t.steps.map((label) => ({ label })), step, go)}</div>
              </fieldset>
              <fieldset style={{ border: 0, padding: 0, margin: 0 }}>
                <legend style={SR}>{t.edition}</legend>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>{radio('e', names.map((label, i) => ({ label, dot: EDITION_COLORS[i] })), ed, (n) => { setEd(n); S.current.invalidate() })}</div>
              </fieldset>
              <fieldset style={{ border: 0, padding: 0, margin: 0 }}>
                <legend style={SR}>{t.finishLbl}</legend>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>{radio('f', t.finishes.map((label, i) => ({ label, dot: FINISH_COLORS[i] })), finish, (n) => { setFinish(n); S.current.invalidate() })}</div>
              </fieldset>
              <div className="sv-w-price" style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 12, borderTop: '1px solid rgba(255,255,255,.16)', paddingTop: 10 }}>
                <span style={{ fontSize: 12.5, color: 'rgba(245,245,247,.78)' }}>{base ? t.total : t.opts}</span>
                <span style={{ fontFamily: fontSyncopate, fontWeight: 700, fontSize: 'clamp(18px,1.6vw,22px)', color: '#f5f5f7' }}>
                  {base ? <>€&nbsp;<Odo value={base + opts} lang={lang} /></> : <>+&nbsp;€&nbsp;<Odo value={opts} lang={lang} /></>}
                </span>
              </div>
              {!base && <p style={{ margin: 0, fontSize: 12.5, color: 'rgba(245,245,247,.78)' }}>{t.onReq}</p>}
            </div>
          )}
          {/* Datos de compra: visibles con póster; con la escena viva los lleva cada rótulo y la lista queda solo para lectores de pantalla. */}
          <dl className={live ? 'sv-w-dl sv-w-dl-sr' : 'sv-w-dl'} style={{ margin: '8px 0 0', maxWidth: 440, borderTop: '1px solid rgba(245,245,247,.12)' }}>
            {t.parts.map((p, i) => (
              <div key={p} style={{ display: 'flex', justifyContent: 'space-between', gap: 16, padding: '12px 0', borderBottom: '1px solid rgba(245,245,247,.12)', fontSize: 15 }}>
                <dt style={{ color: 'rgba(245,245,247,.74)' }}><span style={{ color: '#ff4d4d', fontWeight: 600, marginRight: 10 }}>0{i + 1}</span>{p}</dt>
                <dd style={{ margin: 0, fontWeight: 500, textAlign: 'right' }}>{data[i]}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  )
}
