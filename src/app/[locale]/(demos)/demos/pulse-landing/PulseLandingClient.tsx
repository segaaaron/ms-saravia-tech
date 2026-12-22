'use client'

import { useEffect, useRef, useState } from 'react'
import PulseMark from './PulseMark'
import { ArrowRight, Check, Menu, X } from './pulseIcons'
import { Link } from '@/i18n/navigation'
import type { DemoLang } from '../types'
import { isStill } from '@/components/home/fx/caps'
import { LoopProvider } from '../_fx/loop'
import { CONTENT, type Content } from './content'
import type { Avail } from './assets'
import { useScrubMode } from './hooks'
import { Hero } from './Hero'
import { Moment } from './Moment'
import { Features } from './Features'
import { Gallery } from './Gallery'
import { Odometer } from './Odometer'
import './pulse-landing.css'

/* PULSE landing · D1 «Campaña de esfuerzo» (nota 2026-12-18 §3): grafito en hero, día y cierre; marfil en lo editorial.
   Lima solo en la acción principal y en el dato vivo, siempre sobre oscuro. */

const PLAN_META = [{ m: 29 }, { m: 59 }, { m: 99 }]

export default function PulseLandingClient({ lang, avail }: { lang: DemoLang; avail: Avail }) {
  return <LoopProvider><PulseLanding lang={lang} avail={avail} /></LoopProvider>
}

function Nav({ c }: { c: Content }) {
  const [open, setOpen] = useState(false)
  useEffect(() => {
    if (!open) return
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false) }
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [open])
  const links = [['#producto', c.nav.producto], ['#funciones', c.nav.funciones], ['#precios', c.nav.precios], ['#clientes', c.nav.clientes]] as const
  return (
    <nav className="pl-nav" aria-label="PULSE">
      <Link href="/demos/pulse-landing" className="pl-logo" aria-label="PULSE"><PulseMark height={24} /></Link>
      <div className="pl-nav-l dnav-hide">{links.map(([h, l]) => <a key={h} href={h} className="pl-nl">{l}</a>)}</div>
      <div className="pl-nav-r dnav-hide">
        <Link href="/demos/pulse-login" className="pl-nl">{c.navLogin}</Link>
        <Link href="/demos/pulse-login" className="pl-navcta d-press">{c.navTry}</Link>
      </div>
      <div className="dnav-only">
        <button type="button" className="pl-menu d-press" aria-label={c.menu} aria-expanded={open} aria-controls="pl-menu-p" onClick={() => setOpen((s) => !s)}>{open ? <X size={20} aria-hidden /> : <Menu size={20} aria-hidden />}</button>
        {open && <div className="pl-veil" onClick={() => setOpen(false)} aria-hidden />}
        {open && (
          <div id="pl-menu-p" className="pl-menu-p">
            {links.map(([h, l]) => <a key={h} href={h} className="pl-nl" onClick={() => setOpen(false)}>{l}</a>)}
            <Link href="/demos/pulse-login" className="pl-nl" onClick={() => setOpen(false)}>{c.navLogin}</Link>
            <Link href="/demos/pulse-login" className="pl-cta d-press" onClick={() => setOpen(false)}>{c.navTry}</Link>
          </div>
        )}
      </div>
    </nav>
  )
}

function Pricing({ c }: { c: Content }) {
  const [annual, setAnnual] = useState(false)
  const [pick, setPick] = useState(1)
  const [dot, setDot] = useState(1)
  const cols = useRef<HTMLDivElement>(null)
  // móvil: carrusel con el plan central abierto
  useEffect(() => {
    const el = cols.current
    if (el && el.scrollWidth > el.clientWidth + 8) el.scrollTo({ left: (el.scrollWidth - el.clientWidth) / 2 })
  }, [])
  const onScroll = () => {
    const el = cols.current
    if (el) setDot(Math.round((el.scrollLeft / Math.max(1, el.scrollWidth - el.clientWidth)) * (c.plans.length - 1)))
  }
  const toDot = (i: number) => {
    const el = cols.current
    if (el) el.scrollTo({ left: (i / (c.plans.length - 1)) * (el.scrollWidth - el.clientWidth), behavior: isStill() ? 'auto' : 'smooth' })
  }
  const price = (m: number) => '$' + (annual ? Math.round(m * 0.8) : m)
  return (
    <section id="precios" className="pl-sec pl-light pl-pricing">
      <div className="pl-wrap">
        <div className="pl-center">
          <div className="pl-eyebrow">{c.pricingEyebrow}</div>
          <h2 className="pl-u pl-h2">{c.pricingTitle}</h2>
          <p className="pl-lead">{c.pricingSub}</p>
          <div className="pl-seg" data-annual={annual ? 1 : 0} role="group" aria-label={c.pricingTitle}>
            <span className="pl-seg-i" aria-hidden />
            <button type="button" aria-pressed={!annual} onClick={() => setAnnual(false)}>{c.monthly}</button>
            <button type="button" aria-pressed={annual} onClick={() => setAnnual(true)}>{c.annual} <span className="pl-save">−20%</span></button>
          </div>
        </div>
        <div ref={cols} className="pl-cols" onScroll={onScroll}>
          {c.plans.map((p, i) => {
            const on = pick === i
            return (
              <article key={p.name} className={`pl-col ${on ? 'is-on' : ''}`}>
                <h3>{p.name}</h3>
                <p className="pl-col-t">{p.tagline}</p>
                <div className="pl-price"><Odometer value={price(PLAN_META[i].m)} className="pl-m pl-price-v" /><span>{c.perMonth}</span></div>
                <div className="pl-col-b">{annual ? c.billingAnnual : c.billingMonthly}</div>
                {on
                  ? <Link href="/demos/pulse-login" className="pl-cta d-press">{c.ctaFeatured}</Link>
                  : <button type="button" className="pl-ghost d-press" onClick={() => setPick(i)} aria-pressed={false}>{c.ctaRegular}</button>}
                <ul>{p.features.map((f) => <li key={f}><Check size={16} aria-hidden />{f}</li>)}</ul>
              </article>
            )
          })}
        </div>
        <div className="pl-dots" role="group" aria-label={c.pricingTitle}>
          {c.plans.map((p, i) => <button key={p.name} type="button" aria-label={p.name} aria-current={dot === i} onClick={() => toDot(i)}><i /></button>)}
        </div>
      </div>
    </section>
  )
}

function Quote({ c }: { c: Content }) {
  const [q, setQ] = useState(0)
  const [paused, setPaused] = useState(false)
  const names = ['Marcos C.', 'Aisha K.', 'Sofía L.']
  useEffect(() => {
    if (paused || isStill()) return
    const id = setInterval(() => setQ((v) => (v + 1) % names.length), 6000)
    return () => clearInterval(id)
  }, [paused, q, names.length])
  return (
    <section id="clientes" className="pl-sec pl-light pl-cl" aria-label={c.testimonialsTitle}>
      <div className="pl-wrap">
        <div className="pl-eyebrow">{c.testimonialsTitle}</div>
        <figure key={q} className="pl-quote">
          <blockquote><p className="pl-qt">&ldquo;{c.testimonials[q]}&rdquo;</p></blockquote>
          <figcaption><b>{names[q]}</b> <span>{c.gym}</span></figcaption>
        </figure>
        <div className="pl-qctl">
          {names.map((n, i) => <button key={n} type="button" className="pl-qdot" aria-label={`${i + 1}/${names.length} · ${n}`} aria-current={q === i} onClick={() => setQ(i)}><i /></button>)}
          <button type="button" className="pl-qpause" aria-pressed={paused} onClick={() => setPaused((v) => !v)}>{paused ? c.play : c.pause}</button>
        </div>
      </div>
    </section>
  )
}

function PulseLanding({ lang, avail }: { lang: DemoLang; avail: Avail }) {
  const c = CONTENT[lang]
  const scrub = useScrubMode()
  return (
    <div className="pl-root" data-lang={lang}>
      <Nav c={c} />
      <main>
        <Hero c={c} avail={avail} />
        <Moment c={c} avail={avail} scrub={scrub} />
        <Features c={c} avail={avail} />
        <Gallery c={c} avail={avail} scrub={scrub} />
        <Pricing c={c} />
        <Quote c={c} />
        <section className="plc" aria-labelledby="pl-close-h">
          <div className="pl-wrap">
            <div className="pl-eyebrow pl-m">{c.closeStamp}</div>
            <h2 id="pl-close-h" className="pl-u plc-h">{c.closeTitle}</h2>
            <Link href="/demos/pulse-login" className="pl-cta d-press">{c.closeCta} <ArrowRight size={18} aria-hidden /></Link>
          </div>
        </section>
      </main>
      <footer className="pl-foot">
        <nav className="pl-foot-l" aria-label="Footer">
          <a href="#producto">{c.footerLinks.producto}</a>
          <a href="#precios">{c.footerLinks.precios}</a>
          <Link href="/demos/pulse-login">{c.footerLinks.login}</Link>
        </nav>
        <span className="pl-foot-r">{c.footerRights}</span>
      </footer>
    </div>
  )
}
