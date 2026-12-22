'use client'

import { useEffect, useState } from 'react'
import Espacios from './Espacios'
import ParrillaMoment from './ParrillaMoment'
import DishStage from './DishStage'
import { hover } from './brasaShared'
import type { BrasaCtx } from './useBrasa'

export default function InicioView({ ctx }: { ctx: BrasaCtx }) {
  const { allTimeOptions, assets, c, carGo, carHover, carIdx, carPaused, carSlides, dateOptions, goCarta, goReservar, heroImg, heroSet, isPast, lang, onQTime, partyOptions, qDateI, qParty, qTime, quickReserve, selectStyle, setCarPaused, setQDateI, setQParty } = ctx
  const [day, setDay] = useState(1) // el horario de hoy se fija en el cliente: la página se genera estática
  useEffect(() => setDay(new Date().getDay()), [])
  return (
    <div key="v-home">
      {/* Preload de la imagen del LCP (React 19 lo sube al <head>): un fondo no se descubre hasta parsear el CSS. */}
      <link rel="preload" as="image" href={heroImg} imageSrcSet={heroSet} imageSizes="(max-width:1100px) 1460px, 100vw" media="(min-width:641px)" fetchPriority="high" />
      <link rel="preload" as="image" href="/demos/brasa/br-hero-m.webp" media="(max-width:640px)" fetchPriority="high" />
      {/* HÉROE: la parrilla a sangre y el widget de reserva flotando sobre las brasas (`.dg`, ahí el vidrio se lee). */}
      <section className="br-hero b-dark">
        <picture>
          <source media="(max-width:640px)" srcSet="/demos/brasa/br-hero-m.webp" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="brasa-hero-img" src={heroImg} srcSet={heroSet} sizes="(max-width:1100px) 1460px, 100vw" width={2048} height={1152} alt="" fetchPriority="high" decoding="async" />
        </picture>
        <div className="brasa-hero-veil" />
        <div className="br-hero-in">
          <div className="dg-lite br-badge"><span aria-hidden="true" className="br-dot" />{c.home.openBadge} {c.hoursRows[day === 0 ? 2 : day === 6 ? 1 : 0].time}</div>
          <h1 className="serif br-hero-h">{c.home.heroTitle}</h1>
          <p className="br-hero-p">{c.home.heroDesc}</p>
          <div className="brasa-q br-q dg" role="search">
            <label className="brasa-q-f"><span className="br-lbl">{c.home.qFecha}</span>
              <select value={String(qDateI)} onChange={(e) => setQDateI(parseInt(e.target.value, 10))} style={selectStyle}>
                {dateOptions.map((d) => <option key={d.value} value={d.value}>{d.label}</option>)}
              </select></label>
            <label className="brasa-q-f"><span className="br-lbl">{c.home.qComensales}</span>
              <select value={String(qParty)} onChange={(e) => setQParty(parseInt(e.target.value, 10))} style={selectStyle}>
                {partyOptions.map((p) => <option key={p.value} value={p.value}>{p.label}</option>)}
              </select></label>
            <label className="brasa-q-f"><span className="br-lbl">{c.home.qHora}</span>
              <select value={qTime} onChange={(e) => onQTime(e.target.value)} style={selectStyle}>
                {allTimeOptions.map((t) => <option key={t.value || 'any'} value={t.value} disabled={!!t.value && isPast(t.value)}>{t.label}</option>)}
              </select></label>
            <button onClick={quickReserve} {...hover({ background: 'var(--ember)' }, { background: '#a53d1e' })} className="br-cta">{c.home.searchTable}</button>
          </div>
        </div>
      </section>

      <ParrillaMoment lang={lang} viva={assets.viva} riel={{ d: assets.rielD, m: assets.rielM }} />

      <Espacios lang={lang} />

      <DishStage dishes={carSlides} idx={carIdx} onGo={carGo} paused={carPaused} onTogglePause={() => setCarPaused((p) => !p)} onHold={(h) => { carHover.current = h }}
        L={{ eyebrow: c.home.sigEyebrow, title: c.home.sigTitle, seeMenu: c.home.seeFullMenu, has: c.home.whatItHas, reserve: c.home.reserveNow, prev: c.a11y.prev, next: c.a11y.next, play: c.a11y.play, pause: c.a11y.pause, slide: c.a11y.slide, onMenu: goCarta, onReserve: goReservar }} />
    </div>
  )
}
