'use client'
/* eslint-disable @next/next/no-img-element -- fotos y pósteres WebP ya optimizados */
import { useEffect, useRef, useState } from 'react'
import { isStill } from '@/components/home/fx/caps'
import { Link } from '@/i18n/navigation'
import { ArrowRight } from './pulseIcons'
import { Odometer } from './Odometer'
import { useVisibleTicker } from './hooks'
import { APHOTO, HERO_VIDEO_D, HERO_VIDEO_M, type Avail } from './assets'
import type { Content } from './content'

const hhmm = (n: number) => `${String(7 + Math.floor((2 + n * 4) / 60)).padStart(2, '0')}:${String((2 + n * 4) % 60).padStart(2, '0')}`

/* Foto a sangre; encima, el clip si existe. Con movimiento reducido o ahorro de datos el <video> no se monta: no se descarga. */
function HeroMedia({ c, avail }: { c: Content; avail: Avail }) {
  const video = useRef<HTMLVideoElement>(null)
  const [srcs, setSrcs] = useState<string[]>([])
  const [playing, setPlaying] = useState(false)
  useEffect(() => {
    const save = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData
    if (isStill() || save) return
    setSrcs((window.innerWidth <= 700 ? HERO_VIDEO_M : HERO_VIDEO_D).filter((n) => avail[n]))
  }, [avail])
  const posterD = avail['pl-hero-poster-d.webp'] ? `${APHOTO}pl-hero-poster-d.webp` : null
  const posterM = avail['pl-hero-poster-m.webp'] ? `${APHOTO}pl-hero-poster-m.webp` : null
  const toggle = () => { const v = video.current; if (!v) return; if (v.paused) v.play().catch(() => {}); else v.pause() }
  return (
    <>
      <picture className="pl-hero-media">
        {posterM && <source media="(max-width: 700px)" srcSet={posterM} />}
        {posterD
          ? <img src={posterD} alt="" width={1920} height={1080} fetchPriority="high" decoding="async" />
          : <img src={`${APHOTO}pl-sala-4.webp`} srcSet={`${APHOTO}pl-sala-4.webp 1586w, ${APHOTO}pl-sala-4@2x.webp 3172w`} sizes="(max-width: 700px) 1280px, 100vw" alt="" width={3172} height={1984} fetchPriority="high" decoding="async" />}
      </picture>
      {srcs.length > 0 && (
        <>
          <video ref={video} className="pl-hero-media" autoPlay muted loop playsInline aria-hidden tabIndex={-1} onPlaying={() => setPlaying(true)} onPause={() => setPlaying(false)}>
            {/* el error de carga llega al último <source>: se desmonta el vídeo y queda el póster */}
            {srcs.map((s, i) => <source key={s} src={`${APHOTO}${s}`} type={s.endsWith('webm') ? 'video/webm' : 'video/mp4'} onError={i === srcs.length - 1 ? () => setSrcs([]) : undefined} />)}
          </video>
          <button type="button" className="pl-vpause d-press" onClick={toggle}>{playing ? c.pause : c.play}</button>
        </>
      )}
    </>
  )
}

export function Hero({ c, avail }: { c: Content; avail: Avail }) {
  const [ref, n] = useVisibleTicker<HTMLElement>(4000)
  const rev = 1284 + n * 59
  const occ = 58 + ((n * 7) % 14)
  const who = c.cards.who[n % c.cards.who.length]
  const words = c.heroB.split(' ')
  return (
    <header ref={ref} className="pl-hero" data-still={avail['pl-hero-poster-m.webp'] ? undefined : ''}>
      <HeroMedia c={c} avail={avail} />
      <div className="pl-hero-copy">
        <div className="pl-eyebrow">{c.heroEyebrow}</div>
        <h1 className="pl-u pl-h1"><span>{c.heroA}</span> <span>{words[0]}</span> <span>{words.slice(1).join(' ')}</span></h1>
        <p className="pl-lead">{c.heroSub}</p>
        <div className="pl-btns">
          <Link href="/demos/pulse-login" className="pl-cta d-press">{c.heroCta1} <ArrowRight size={18} aria-hidden /></Link>
          <Link href="/demos/pulse-dashboard" className="pl-quiet">{c.heroCta2}</Link>
        </div>
        <div className="pl-note">{c.heroNote}</div>
      </div>
      <p className="pl-line">
        <span className="pl-line-who"><i className="pl-live" aria-hidden /><span className="pl-m">{hhmm(n)}</span> {c.cards.checkin} · {who}</span>
        <span className="pl-line-rev">{c.cards.revenue} <b className="pl-m"><Odometer value={`$${rev.toLocaleString('en-US')}`} /></b></span>
        <span>{c.cards.occ} <b className="pl-m"><Odometer value={`${occ}%`} /></b></span>
      </p>
    </header>
  )
}
