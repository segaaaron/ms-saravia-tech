'use client'

import Image from 'next/image'
import type { DemoLang } from '../types'

type Item = { name: string; tag: string; price: string; tagline: string; specs: { k: string; v: string }[] }
const SYN = 'var(--f-syncopate),sans-serif'
const IMGS = ['/demos/savera-gt/sv-ed-stradale.webp', '/demos/savera-gt/sv-ed-corsa.webp', '/demos/savera-gt/sv-ed-edizione.webp']

/* Modelos: una sola foto a sangre por edición, cambiadas por barrido horizontal (clip-path 500 ms, curva mecánica).
   La ficha es vidrio achaflanado con las cifras; sobre la foto clara sube el tinte (contraste medido, no gusto). */
export default function Editions({ lang, c, ed, setEd, onConfigure }: {
  lang: DemoLang
  c: { eyebrow: string; title: string; sub: string; cta: string; items: Item[] }
  ed: number
  setEd: (n: number) => void
  onConfigure: () => void
}) {
  const it = c.items[ed]
  return (
    <section id="editions" style={{ position: 'relative', background: 'color-mix(in srgb, var(--ed) 10%, #0a0a0c)', transition: 'background .6s' }}>
      <div className="sv-edlight">
        <div className="sv-edhead" data-reveal>
          <div>
            <div style={{ fontFamily: SYN, fontSize: 12, fontWeight: 700, letterSpacing: '.22em', textTransform: 'uppercase', color: '#b3121b', marginBottom: 16 }}>{c.eyebrow}</div>
            <h2 style={{ fontSize: 'clamp(34px, 2.6vw + 14px, 56px)', fontWeight: 600, letterSpacing: '-.025em', lineHeight: 1.04, textWrap: 'balance', margin: 0, maxWidth: '16ch', color: '#0b0b0b' }}>{c.title}</h2>
          </div>
          <div>
            <p style={{ fontSize: 16, lineHeight: 1.6, color: '#2a2a2e', maxWidth: 460, margin: '0 0 20px' }}>{c.sub}</p>
            <div role="group" aria-label={c.eyebrow} style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {c.items.map((x, i) => (
                <button key={x.name} type="button" className="sv-edtab" aria-pressed={ed === i} onClick={() => setEd(i)}>
                  <span className="sv-edtab-in"><span aria-hidden>0{i + 1}</span>{x.name}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      <div className="sv-edstage">
        {IMGS.map((src, i) => (
          <div key={src} className="sv-edlayer" aria-hidden={ed !== i} style={{ zIndex: i, clipPath: i > ed ? 'inset(0 0 0 100%)' : 'inset(0 0 0 0)' }}>
            <Image src={src} alt={ed === i ? (lang === 'es' ? `SAVERA SV-12 ${c.items[i].name}, perfil` : `SAVERA SV-12 ${c.items[i].name}, side view`) : ''} fill sizes="100vw" quality={85} className="sv-img" />
          </div>
        ))}
      </div>
      </div>
      <div className="sv-edwrap">
        <div className="sv-edfiche dg dg-r-chamfer" key={ed}>
          <div>
          <span style={{ fontFamily: SYN, fontSize: 12, letterSpacing: '.2em', color: '#ff4d4d' }}>0{ed + 1} · {it.tag}</span>
          <h3 style={{ margin: '10px 0 0', fontFamily: SYN, fontSize: 'clamp(26px,3vw,40px)', fontWeight: 700, color: '#f5f5f7' }}>{it.name}</h3>
          <div style={{ marginTop: 10, fontSize: 16, fontWeight: 500, color: '#f5f5f7' }}>{it.price}</div>
          <p style={{ margin: '10px 0 0', fontSize: 15, lineHeight: 1.6, color: 'rgba(245,245,247,.82)' }}>{it.tagline}</p>
          </div>
          <dl style={{ margin: 0, display: 'grid', gap: 9, borderTop: '1px solid rgba(255,255,255,.16)', paddingTop: 14, alignSelf: 'stretch', alignContent: 'start' }}>
            {it.specs.map((sp) => (
              <div key={sp.k} style={{ display: 'flex', justifyContent: 'space-between', gap: 14 }}>
                <dt style={{ fontSize: 13, color: 'rgba(245,245,247,.74)' }}>{sp.k}</dt>
                <dd style={{ margin: 0, fontSize: 14, fontWeight: 500, color: '#f5f5f7' }}>{sp.v}</dd>
              </div>
            ))}
          </dl>
          <button type="button" className="sv-cta" onClick={onConfigure} style={{ minHeight: 48, fontSize: 12.5, letterSpacing: '.06em', fontWeight: 600, color: '#fff', background: '#cf0a14', padding: '0 28px', borderRadius: 100 }}>{c.cta}</button>
        </div>
      </div>
    </section>
  )
}
