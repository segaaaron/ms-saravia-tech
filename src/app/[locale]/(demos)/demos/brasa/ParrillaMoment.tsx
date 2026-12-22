'use client'

import dynamic from 'next/dynamic'
import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { useGlbMount } from '../_fx/useGlbMount'
import { isFine, isScrub, isStill } from '@/components/home/fx/caps'
import type { DemoLang } from '../types'

const Parrilla3D = dynamic(() => import('./Parrilla3D'), { ssr: false })

/* ============================================================
   «La parrilla por zonas» (BRASA · Inicio): la escena ES la interfaz, a pantalla completa y a sangre.
   Escritorio con puntero fino: pin de 420svh, el scroll recorre los 6 cortes; cada corte cae a su zona
   (transform), un ticket glass `.dg` con el nombre viaja con el corte y el fondo funde al color de la zona.
   Barrido horizontal: la escena es una pista de 3 parrillas (viva, media, rescoldo) que el scroll desliza en X bajo el corte.
   Táctil / estrecho / movimiento reducido: sin pin, pestañas. Parallax de guarniciones con UN rAF (puntero fino).
   ============================================================ */
type Zone = 'viva' | 'media' | 'rescoldo'
const ZONES: Zone[] = ['viva', 'media', 'rescoldo']
const BG: Record<Zone, string> = { viva: '#a53d1e', media: '#855213', rescoldo: '#5a3a2a' }
// Ordenados por zona: el scroll recorre la pista siempre en el mismo sentido (viva → media → rescoldo).
const CUTS: { k: string; zone: Zone; i: number }[] = [
  { k: 'entrana', zone: 'viva', i: 0 }, { k: 'ojo-bife', zone: 'viva', i: 2 },
  { k: 'pollo', zone: 'media', i: 3 }, { k: 'chorizo', zone: 'media', i: 4 }, { k: 'pescado', zone: 'media', i: 5 },
  { k: 'costilla', zone: 'rescoldo', i: 1 },
]

const T = {
  es: {
    eyebrow: 'La parrilla por zonas', title: 'Cada corte, su zona',
    intro: 'El parrillero cocina con zonas, no con llamas: brasa viva para sellar, brasa media para cocinar y rescoldo para el humo lento.',
    tabs: 'Elige un corte', zone: 'Zona', time: 'Tiempo', temp: 'Temperatura orientativa', note: 'Tiempos y temperaturas orientativos.',
    zones: { viva: 'Brasa viva', media: 'Brasa media', rescoldo: 'Rescoldo' } as Record<Zone, string>,
    zshort: { viva: 'Viva', media: 'Media', rescoldo: 'Rescoldo' } as Record<Zone, string>,
    temps: { viva: '≈ 320 °C', media: '≈ 200 °C', rescoldo: '≈ 110 °C' } as Record<Zone, string>,
    cuts: [['Entraña', '3 min por lado'], ['Costilla', '12 h de humo'], ['Ojo de bife', '4 min por lado'], ['Pollo', '12 min por lado'], ['Chorizo', '7 min por lado'], ['Pesca', '5 min por lado']],
  },
  en: {
    eyebrow: 'The grill, by zones', title: 'Every cut, its zone',
    intro: 'A grill master cooks with zones, not flames: live coals to sear, medium coals to cook and embers for slow smoke.',
    tabs: 'Choose a cut', zone: 'Zone', time: 'Time', temp: 'Approximate temperature', note: 'Times and temperatures are approximate.',
    zones: { viva: 'Live coals', media: 'Medium coals', rescoldo: 'Embers' } as Record<Zone, string>,
    zshort: { viva: 'Live', media: 'Medium', rescoldo: 'Embers' } as Record<Zone, string>,
    temps: { viva: '≈ 600 °F', media: '≈ 390 °F', rescoldo: '≈ 230 °F' } as Record<Zone, string>,
    cuts: [['Skirt steak', '3 min per side'], ['Rib', '12 h of smoke'], ['Ribeye', '4 min per side'], ['Chicken', '12 min per side'], ['Chorizo', '7 min per side'], ['Fish', '5 min per side']],
  },
}

// Anchos en cqw con tope en px: los recursos miden 220 px (sal, limón) y 400 px (pinza); no se agrandan más de ~1,2×.
const GLOW: Record<Zone, string> = {
  viva: 'radial-gradient(90% 80% at 50% 85%,rgba(255,132,48,.9),rgba(190,60,20,.4) 60%,transparent 100%)',
  media: 'radial-gradient(90% 80% at 50% 85%,rgba(226,110,40,.55),rgba(140,50,20,.28) 60%,transparent 100%)',
  rescoldo: 'radial-gradient(90% 80% at 50% 85%,rgba(150,52,30,.5),rgba(70,28,16,.25) 60%,transparent 100%)',
}
const GARN = [
  { src: 'br-pinza', depth: 22, rot: '8deg', css: { right: '4cqw', top: '17%', width: 'min(26cqw,440px)' } },
  { src: 'br-sal', depth: 12, rot: '0deg', css: { right: '24cqw', top: '72%', width: 'min(8cqw,120px)' } },
  { src: 'br-chimichurri', depth: 18, rot: '0deg', css: { left: '8cqw', top: '72%', width: 'min(8cqw,120px)' } },
  { src: 'br-limon', depth: 9, rot: '0deg', css: { right: '7cqw', top: '73%', width: 'min(8cqw,120px)' } },
] as const

export default function ParrillaMoment({ lang, riel, viva }: { lang: DemoLang; riel: { d: boolean; m: boolean }; viva?: boolean }) {
  const t = T[lang]
  const [sel, setSel] = useState(0)
  const [pinned, setPinned] = useState(false)
  const cut = CUTS[sel]
  const cutT = t.cuts[cut.i]
  const nameOf = (j: number) => t.cuts[CUTS[j].i][0]
  const zi = ZONES.indexOf(cut.zone)
  const secRef = useRef<HTMLElement>(null)
  const sceneRef = useRef<HTMLDivElement>(null)
  const mount3d = useGlbMount(sceneRef)
  const [ready3d, setReady3d] = useState(false)
  const [lost3d, setLost3d] = useState(false)
  const [wide, setWide] = useState(false)
  useEffect(() => { const mq = matchMedia('(min-width:700px)'); const f = () => setWide(mq.matches); f(); mq.addEventListener('change', f); return () => mq.removeEventListener('change', f) }, [])
  const show3d = !!viva && mount3d && !lost3d
  const cutRef = useRef<HTMLDivElement>(null)
  const garnRefs = useRef<(HTMLDivElement | null)[]>([])
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([])
  const selRef = useRef(0)

  // Pin solo con puntero fino ≥901 y movimiento permitido (caps.ts, única fuente).
  useEffect(() => {
    const set = () => setPinned(isScrub())
    set()
    addEventListener('resize', set)
    return () => removeEventListener('resize', set)
  }, [])

  // Scroll → corte activo + leve giro del corte (un rAF por evento, solo escribe transform).
  useEffect(() => {
    const sec = secRef.current
    if (!sec || !pinned) return
    let raf = 0
    const upd = () => {
      raf = 0
      const r = sec.getBoundingClientRect()
      const range = r.height - innerHeight
      if (range <= 0) return
      const p = Math.min(0.9999, Math.max(0, -r.top / range))
      const i = Math.floor(p * CUTS.length)
      const sp = p * CUTS.length - i
      if (i !== selRef.current) { selRef.current = i; setSel(i) }
      if (cutRef.current) cutRef.current.style.transform = `translate3d(0,${((0.5 - sp) * 26).toFixed(1)}px,0) rotate(${((sp - 0.5) * 5).toFixed(2)}deg)`
    }
    const on = () => { if (!raf) raf = requestAnimationFrame(upd) }
    upd()
    addEventListener('scroll', on, { passive: true })
    addEventListener('resize', on)
    return () => { removeEventListener('scroll', on); removeEventListener('resize', on); cancelAnimationFrame(raf) }
  }, [pinned])

  // Parallax por profundidad: un solo rAF, solo con puntero fino y movimiento permitido.
  useEffect(() => {
    const scene = sceneRef.current
    if (!scene || isStill() || !isFine()) return
    let tx = 0, ty = 0, cx = 0, cy = 0, raf = 0
    const tick = () => {
      cx += (tx - cx) * 0.12; cy += (ty - cy) * 0.12
      garnRefs.current.forEach((g, i) => {
        if (!g) return
        // la pinza (0) sigue al cursor con más recorrido y se inclina hacia él; el resto conserva el paralaje inverso por profundidad
        g.style.transform = i === 0
          ? `translate3d(${(-cx * 70).toFixed(1)}px,${(-cy * 50).toFixed(1)}px,0) rotate(${(-cx * 9).toFixed(2)}deg)`
          : `translate3d(${(cx * GARN[i].depth).toFixed(2)}px,${(cy * GARN[i].depth).toFixed(2)}px,0)`
      })
      raf = Math.abs(tx - cx) + Math.abs(ty - cy) > 0.002 ? requestAnimationFrame(tick) : 0
    }
    const move = (e: PointerEvent) => {
      const r = scene.getBoundingClientRect()
      tx = ((e.clientX - r.left) / r.width - 0.5) * -2; ty = ((e.clientY - r.top) / r.height - 0.5) * -2
      if (!raf) raf = requestAnimationFrame(tick)
    }
    const leave = () => { tx = 0; ty = 0; if (!raf) raf = requestAnimationFrame(tick) }
    scene.addEventListener('pointermove', move); scene.addEventListener('pointerleave', leave)
    return () => { scene.removeEventListener('pointermove', move); scene.removeEventListener('pointerleave', leave); cancelAnimationFrame(raf) }
  }, [])

  const go = (i: number) => {
    const sec = secRef.current
    if (pinned && sec) {
      const range = sec.offsetHeight - innerHeight
      scrollTo({ top: sec.getBoundingClientRect().top + scrollY + ((i + 0.5) / CUTS.length) * range, behavior: 'smooth' })
    } else setSel(i)
    tabRefs.current[i]?.focus()
  }
  const onKey = (e: KeyboardEvent) => {
    const n = CUTS.length
    const next = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? (sel + 1) % n : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? (sel + n - 1) % n : e.key === 'Home' ? 0 : e.key === 'End' ? n - 1 : -1
    if (next < 0) return
    e.preventDefault(); go(next)
  }

  const num = String(sel + 1).padStart(2, '0')

  return (
    <section ref={secRef} aria-labelledby="brasa-mom-h" className="bpm" style={pinned ? { height: '420svh' } : undefined}>
      <style>{`
        @keyframes brasaGlow{0%,100%{opacity:.55}50%{opacity:.95}}
        @keyframes bpmWord{from{transform:translateY(46%);opacity:0}to{transform:none;opacity:1}}
        .bpm{position:relative;color:#f6f0e6;background:#1a0f08}
        .bpm-stick{position:relative;height:100svh;min-height:640px;overflow:hidden;isolation:isolate}
        .bpm[style*="height"] .bpm-stick{position:sticky;top:0}
        .bpm-bg{position:absolute;inset:0;opacity:0;transition:opacity 520ms var(--d-ease-out,ease);pointer-events:none}
        .bpm-vig{position:absolute;inset:0;background:radial-gradient(120% 90% at 50% 55%,transparent 40%,rgba(10,5,2,.7) 100%);pointer-events:none}
        .bpm-scene{position:absolute;inset:0;container-type:inline-size;--cw:min(40cqw,600px)}
        .bpm-track{position:absolute;left:0;top:0;bottom:0;width:300%;display:grid;grid-template-columns:repeat(3,1fr);transform:translate3d(calc(var(--zi) * -33.3333%),0,0);transition:transform 620ms var(--riel,cubic-bezier(.2,.9,.25,1.15));will-change:transform}
        .bpm-3d{position:absolute;left:0;right:0;top:28%;bottom:116px;pointer-events:none}
        .bpm-scene[data-3d='1'] .bpm-grate{opacity:0}
        .bpm-grate{transition:opacity .4s}
        .bpm-zone{position:relative;min-width:0}
        .bpm-zone+.bpm-zone{border-left:1px dashed rgba(246,240,230,.2)}
        .bpm-bed{position:absolute;left:0;right:0;bottom:0;top:50%;-webkit-mask-image:linear-gradient(180deg,transparent,#000 30%);mask-image:linear-gradient(180deg,transparent,#000 30%)}
        .bpm-grate{position:absolute;left:0;right:0;top:44%;bottom:150px;pointer-events:none;-webkit-mask-image:linear-gradient(180deg,#000 70%,transparent);mask-image:linear-gradient(180deg,#000 70%,transparent)}
        .bpm-grate img{width:100%;height:100%;object-fit:cover;object-position:50% 12%;display:block;filter:drop-shadow(0 -10px 30px rgba(0,0,0,.5))}
        .bpm-riel{position:absolute;left:0;right:0;top:calc(14% - 6px);z-index:2;pointer-events:none}.bpm-riel img{width:100%;height:auto;display:block}
        /* El recurso del riel trae la luz de un solo lado (oscuro a la izquierda, acero claro a la derecha): se compensa por encima para que se lea como UNA pieza. */
        .bpm-riel::after{content:'';position:absolute;inset:0;background:linear-gradient(90deg,rgba(255,236,214,.18) 0%,transparent 30%,rgba(26,15,8,.28) 58%,rgba(26,15,8,.65) 100%)}
        @media (min-width:901px){.bpm-riel{-webkit-mask-image:linear-gradient(180deg,transparent,#000 26%,#000 76%,transparent);mask-image:linear-gradient(180deg,transparent,#000 26%,#000 76%,transparent)}}
        .bpm-tk{position:absolute;left:50%;top:15%;z-index:3;width:min(300px,78cqw);margin-left:calc(min(300px,78cqw) / -2);padding:16px 18px 24px;text-align:center}
        .bpm-tk-k{font-size:11.5px;letter-spacing:.16em;text-transform:uppercase;color:#f0d9c4}
        .bpm-tk-n{display:block;margin:6px 0 4px;font-size:clamp(26px,3vw,34px);font-style:italic;font-weight:500;line-height:1.05;color:#f3e7d3}
        .bpm-tk-t{font-size:13px;color:#e2803f}
        .bpm-cut{position:absolute;left:50%;top:60%;width:var(--cw);aspect-ratio:3/2;margin:calc(var(--cw) / -3) 0 0 calc(var(--cw) / -2)}
        .bpm-scene[data-whole='1']{--cw:min(40cqw,600px,calc((var(--gw,900px) - 2 * var(--zp,0px)) * .88))}
        .bpm-scene[data-whole='1']{--lim:calc(var(--gw,900px) * .41 - var(--cw) / 2)}
        /* El corte de cada zona se acota al interior de la parrilla (clamp): ni Costilla ni Ojo de bife sobresalen del marco en ningún ancho. */
        .bpm-scene[data-whole='1'] .bpm-cut{transform:translate3d(clamp(calc(var(--lim) * -1),calc((var(--zi) - 1) * var(--zp,0px)),var(--lim)),0,0);transition:transform 620ms var(--riel,cubic-bezier(.2,.9,.25,1.15))}
        .bpm-cut-in{position:absolute;inset:0;will-change:transform}
        .bpm-cut img{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;transition:opacity 360ms ease;filter:drop-shadow(0 22px 26px rgba(0,0,0,.6))}
        .bpm-garn{position:absolute;will-change:transform}
        .bpm-garn img{width:100%;height:auto;display:block;filter:drop-shadow(0 8px 12px rgba(0,0,0,.55))}
        .bpm-zl{position:absolute;left:0;right:0;bottom:18px;display:grid;grid-template-columns:repeat(3,1fr);text-align:center;font-size:12px;letter-spacing:.16em;text-transform:uppercase;font-weight:700}
        .bpm-zshort{display:none}
        .bpm-head{position:absolute;z-index:4;left:max(26px,5vw);top:max(104px,calc(14% + 52px));max-width:30ch}.bpm-head p{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}
        .bpm-info{position:absolute;z-index:4;left:max(26px,5vw);bottom:62px;display:grid;grid-template-columns:repeat(3,auto);gap:0 36px;margin:0}
        .bpm-info dt{font-size:11.5px;letter-spacing:.14em;text-transform:uppercase;color:#f0d9c4}
        .bpm-info dd{margin:4px 0 0;font-size:26px;font-weight:600;white-space:nowrap}
        .bpm-tabs{position:absolute;z-index:4;right:max(26px,5vw);bottom:62px;display:flex;gap:8px}
        .bpm-tab{min-height:44px;min-width:44px;padding:0 16px;border-radius:40px;border:1px solid rgba(246,240,230,.4);background:rgba(20,10,5,.6);color:#f6f0e6;font-size:13.5px;font-weight:600;cursor:pointer;white-space:nowrap;transition:background var(--d-ui,220ms),color var(--d-ui,220ms)}
        .bpm-tab[aria-selected="true"]{background:#f6f0e6;color:#2a1a10;border-color:#f6f0e6}
        .bpm-num{position:absolute;z-index:4;right:max(26px,5vw);top:max(78px,calc(14% - 40px));font-size:13px;letter-spacing:.16em;font-weight:600;color:#f0d9c4}
        .bpm :is(button):focus-visible{outline:2px solid #fff;outline-offset:2px}
        @media (max-width:1180px){.bpm-tab{padding:0 11px;font-size:12.5px}.bpm-info{gap:0 22px;grid-template-columns:auto auto minmax(0,15ch)}.bpm-info dd{font-size:22px}.bpm-info>div{display:flex;flex-direction:column;justify-content:flex-end}.bpm-info dt{line-height:1.3}}
        @media (max-width:900px){
          .bpm-head p{position:static;width:auto;height:auto;clip:auto}
          .bpm-stick{height:auto;min-height:0;display:flex;flex-direction:column;padding:64px 22px 40px;gap:18px}
          .bpm-head,.bpm-info,.bpm-tabs,.bpm-num{position:static;max-width:none}
          .bpm-head{order:1}.bpm-tabs{order:2;display:grid;grid-template-columns:repeat(3,minmax(0,1fr))}.bpm-tab{padding:0 4px;font-size:13px}
          .bpm-scene{position:relative;inset:auto;order:3;height:min(112vw,520px);margin:0 -22px;--cw:66cqw}.bpm-3d{top:22%;bottom:12%}.bpm-g0{display:none}.bpm-cut{top:62%}.bpm-tk{top:6%}
          .bpm-info{order:4;grid-template-columns:repeat(3,minmax(0,1fr));gap:0 10px}.bpm-info dd{font-size:19px;white-space:normal;line-height:1.15}
          .bpm-num{display:none}.bpm-bed{top:40%}.bpm-grate{top:26%;bottom:4%;-webkit-mask-image:none;mask-image:none}.bpm-grate img{object-position:50% 38%}.bpm-riel{top:calc(6% - 6px)}
          .bpm-zlong{display:none}.bpm-zshort{display:inline}.bpm-zl{letter-spacing:.06em;font-size:11px}
        }
        @media (prefers-reduced-motion:reduce){.bpm *{transition:none!important}.bpm .br-print{animation:brFade 150ms both!important}}
      `}</style>
      <div className="bpm-stick b-dark" style={{ ['--zi' as string]: zi }}>
        {ZONES.map((z) => <div key={z} aria-hidden="true" className="bpm-bg" style={{ background: `radial-gradient(90% 80% at 50% 100%,${BG[z]},#1a0f08 88%)`, opacity: z === cut.zone ? 1 : 0 }} />)}
        <div className="bpm-vig" aria-hidden="true" />

        <div className="bpm-head">
          <div style={{ fontSize: 12, letterSpacing: '.16em', textTransform: 'uppercase', fontWeight: 600, color: '#f0d9c4', marginBottom: 10 }}>{t.eyebrow}</div>
          <h2 id="brasa-mom-h" className="serif" style={{ margin: 0, fontSize: 'clamp(30px,3.4vw,46px)', fontWeight: 600, lineHeight: 1.05 }}>{t.title}</h2>
          <p style={{ margin: '12px 0 0', fontSize: 14.5, lineHeight: 1.6, color: '#f0d9c4' }}>{t.intro}</p>
        </div>
        <div className="bpm-num serif" aria-hidden="true">{num} / 0{CUTS.length}</div>

        <div ref={sceneRef} aria-hidden="true" className="bpm-scene" data-3d={show3d && ready3d ? '1' : '0'} data-whole={show3d && ready3d && wide ? '1' : '0'} style={{ ['--zi' as string]: zi }}>
          <div className="bpm-track">
            {ZONES.map((z, k) => (
              <div key={z} className="bpm-zone">
                <div className="bpm-bed" style={{ ['--glow' as string]: GLOW[z], animation: `brasaGlow ${2.8 + k * 0.6}s ease-in-out infinite` }} />
                {/* Parrilla de Blender (alfa entre las barras): las brasas de la cama brillan detrás por los huecos. Una por zona. */}
                <picture className="bpm-grate">
                  <source media="(max-width:900px)" srcSet="/demos/brasa/br-parrilla-m.webp" width={1440} height={3120} />
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src="/demos/brasa/br-parrilla-d.webp" width={3840} height={2160} alt="" loading={k === 0 ? 'eager' : 'lazy'} decoding="async" />
                </picture>
              </div>
            ))}
          </div>
          {show3d && <div className="bpm-3d"><Parrilla3D mode="hero" zone={zi} whole={wide} onReady={() => setReady3d(true)} onLost={() => setLost3d(true)} /></div>}
          {(riel.d || riel.m) && (
            <picture className="bpm-riel">
              {riel.m && <source media="(max-width:900px)" srcSet="/demos/brasa/3d/br-riel-m.webp" />}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {riel.d && <img src="/demos/brasa/3d/br-riel-d.webp" alt="" loading="lazy" decoding="async" />}
            </picture>
          )}
          <div key={sel} className="bpm-tk dg dg-r-ticket br-print">
            <div className="bpm-tk-k mono">{t.zones[cut.zone]} · {num}</div>
            <span className="bpm-tk-n serif">{cutT[0]}</span>
            <div className="bpm-tk-t mono">{cutT[1]}</div>
          </div>
          <div className="bpm-cut">
            <div ref={cutRef} className="bpm-cut-in">
              {CUTS.map((c, i) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img key={c.k} src={`/demos/brasa/br-corte-${c.k}.webp`} alt="" loading={i === 0 ? 'eager' : 'lazy'} style={{ opacity: i === sel ? 1 : 0 }} />
              ))}
            </div>
          </div>
          {GARN.map((g, i) => (
            <div key={g.src} className={'bpm-garn bpm-g' + i} ref={(el) => { garnRefs.current[i] = el }} style={{ ...g.css, transform: 'translate3d(0,0,0)' }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`/demos/brasa/${g.src}.webp`} alt="" loading="lazy" style={{ rotate: g.rot }} />
            </div>
          ))}
          <div className="bpm-zl">
            {ZONES.map((z) => <span key={z} style={{ color: z === cut.zone ? '#fff' : 'rgba(246,240,230,.6)', transition: 'color 300ms' }}><span className="bpm-zlong">{t.zones[z]}</span><span className="bpm-zshort">{t.zshort[z]}</span></span>)}
          </div>
        </div>

        <div className="bpm-tabs" role="tablist" aria-label={t.tabs} onKeyDown={onKey}>
          {CUTS.map((c, i) => (
            <button key={c.k} ref={(el) => { tabRefs.current[i] = el }} role="tab" id={'brasa-mom-t' + i} aria-selected={sel === i} aria-controls="brasa-mom-p" tabIndex={sel === i ? 0 : -1} className="bpm-tab" onClick={() => go(i)}>{nameOf(i)}</button>
          ))}
        </div>
        <div id="brasa-mom-p" role="tabpanel" aria-labelledby={'brasa-mom-t' + sel} aria-live="polite" style={{ display: 'contents' }}>
          <dl className="bpm-info serif">
            <div><dt style={{ fontFamily: 'var(--f-figtree),system-ui,sans-serif' }}>{t.zone}</dt><dd>{t.zones[cut.zone]}</dd></div>
            <div><dt style={{ fontFamily: 'var(--f-figtree),system-ui,sans-serif' }}>{t.time}</dt><dd>{cutT[1]}</dd></div>
            <div><dt style={{ fontFamily: 'var(--f-figtree),system-ui,sans-serif' }}>{t.temp}</dt><dd>{t.temps[cut.zone]}</dd></div>
          </dl>
        </div>
      </div>
    </section>
  )
}
