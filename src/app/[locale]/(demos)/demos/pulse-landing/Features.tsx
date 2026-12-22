'use client'
/* eslint-disable @next/next/no-img-element -- fotos WebP locales */
// Funciones: foto + fragmento VIVO del producto en HTML (solo corre mientras es visible).
import { Check, TriangleAlert } from './pulseIcons'
import { APHOTO, type Avail, type AssetName } from './assets'
import { Odometer } from './Odometer'
import { useVisibleTicker } from './hooks'
import type { Content } from './content'

const BARS = [38, 44, 41, 52, 58, 55, 63, 61, 70, 74, 72, 81]

function PayFrag({ c }: { c: Content }) {
  const [ref, n] = useVisibleTicker<HTMLDivElement>(1800)
  const paid = n % 4 >= 2
  return (
    <div ref={ref} className="pl-frag">
      <div className="pl-fr"><span>{c.frag.plan}</span><em className={paid ? 'is-ok' : 'is-wait'}>{paid && <Check size={13} aria-hidden />}{paid ? c.frag.paid : c.frag.pending}</em></div>
      <div className="pl-fr"><span>{c.panel.plan} {c.panel.plans[0]} · $29</span><em className="is-ok"><Check size={13} aria-hidden />{c.frag.paid}</em></div>
    </div>
  )
}
function ClassFrag({ c }: { c: Content }) {
  const [ref, n] = useVisibleTicker<HTMLDivElement>(700)
  const fill = Math.min(18, 12 + (n % 12))
  const full = fill >= 18
  return (
    <div ref={ref} className="pl-frag">
      <div className="pl-fr pl-fr-col">
        <div className="pl-fr-h"><span>{c.panel.classNames[2]} 19:30</span><b className="pl-m"><Odometer value={`${fill}/18`} /></b></div>
        <div className="pl-bar"><i style={{ transform: `scaleX(${fill / 18})` }} /></div>
        <em className={`pl-wl ${full ? 'is-on' : ''}`}><TriangleAlert size={12} aria-hidden />{c.frag.full} · {c.frag.waitlist} 3</em>
      </div>
    </div>
  )
}
function GateFrag({ c }: { c: Content }) {
  const [ref, n] = useVisibleTicker<HTMLDivElement>(1100)
  return (
    <div ref={ref} className="pl-frag pl-frag-gate">
      <span className="pl-hc-k">{c.frag.turnstile}</span>
      <b className="pl-m pl-gate"><Odometer value={String(212 + n)} /></b>
      <span className="pl-m pl-hc-s"><i className="pl-live" aria-hidden />{c.frag.today}</span>
    </div>
  )
}
function RetFrag({ c }: { c: Content }) {
  const [ref, , on] = useVisibleTicker<HTMLDivElement>(5000)
  return (
    <div ref={ref} className={`pl-frag pl-frag-ret ${on ? 'is-in' : ''}`}>
      <div className="pl-fr-h"><span>{c.frag.retention}</span><b className="pl-m">81% · 12 {c.frag.weeks}</b></div>
      <div className="pl-bars" aria-hidden>{BARS.map((h, i) => <i key={i} style={{ height: `${h}%`, ['--i' as string]: i }} />)}</div>
    </div>
  )
}

// Orden de c.tiles: cobros, clases, recepción, retención. `alt` = foto interina hasta que exista la `file`.
const PHOTOS: { file: AssetName; alt: string }[] = [
  { file: 'pl-func-pagos.webp', alt: 'pl-acceso-club-m.webp' },
  { file: 'pl-func-clases.webp', alt: 'gym-clases.webp' },
  { file: 'pl-func-recepcion.webp', alt: 'gym-recepcion.webp' },
  { file: 'pl-func-retencion.webp', alt: 'gym-peso-libre.webp' },
]

export function Features({ c, avail }: { c: Content; avail: Avail }) {
  const frags = [<PayFrag key="a" c={c} />, <ClassFrag key="b" c={c} />, <GateFrag key="c" c={c} />, <RetFrag key="d" c={c} />]
  return (
    <section id="funciones" className="pl-sec pl-light pl-feat">
      <span id="producto" aria-hidden />
      <div className="pl-wrap">
        <div className="pl-eyebrow">{c.featEyebrow}</div>
        <h2 className="pl-u pl-h2">{c.featTitle}</h2>
        <p className="pl-lead">{c.featSub}</p>
        <div className="pl-feats">
          {c.tiles.map((t, i) => (
            <article key={t.t} className="pl-tile">
              <div className="pl-shot">
                <img src={`${APHOTO}${avail[PHOTOS[i].file] ? PHOTOS[i].file : PHOTOS[i].alt}`} alt="" width={1122} height={1402} loading="lazy" decoding="async" />
                {frags[i]}
              </div>
              <h3>{t.t}</h3>
              <p>{t.d}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
