'use client'

import type { DemoLang } from '../types'
import { optimized } from '../unsplash'

// «Espacios» (Inicio): cuatro fotos, cada una una sola vez en toda la demo (WebP 1x/2x).
const T = {
  es: { eyebrow: 'La casa', title: 'Donde se come con fuego', items: [
    ['br-foto-manos-parrillero', 'El fuego', 'Cada corte se voltea a mano sobre las brasas.'],
    ['br-foto-terraza-atardecer', 'Terraza al atardecer', 'Mesas al aire libre, con la parrilla al fondo.'],
    ['br-foto-mesa-penumbra', 'Mesa en penumbra', 'Velas, vidrio y cuero para las noches largas.'],
    ['br-foto-salon-noche', 'El salón', 'Cuero, vidrio y una parrilla a la vista del comedor.'],
  ] },
  en: { eyebrow: 'The house', title: 'Where dinner is cooked by fire', items: [
    ['br-foto-manos-parrillero', 'The fire', 'Every cut is turned by hand over the coals.'],
    ['br-foto-terraza-atardecer', 'Terrace at dusk', 'Open-air tables with the grill in the background.'],
    ['br-foto-mesa-penumbra', 'A table in low light', 'Candles, glass and leather for long nights.'],
    ['br-foto-salon-noche', 'The dining room', 'Leather, glass and an open grill in view of the tables.'],
  ] },
}
export default function Espacios({ lang }: { lang: DemoLang }) {
  const t = T[lang]
  return (
    <section className="br-esp b-dark" aria-labelledby="brasa-esp-h">
      <div className="br-esp-in">
        <div className="br-eyebrow">{t.eyebrow}</div>
        <h2 id="brasa-esp-h" className="serif">{t.title}</h2>
        <ul className="br-esp-grid">
          {t.items.map(([src, name, desc]) => (
            <li key={src} className="br-esp-i">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`/demos/brasa/${src}.webp`} srcSet={[640, 1080, 1920].map((w) => `${optimized(`/demos/brasa/${src}-2x.webp`, w, 78)} ${w}w`).join(', ')} sizes="(max-width: 700px) 85vw, 900px" alt={name} loading="lazy" decoding="async" width={1536} height={1024} />
              <div className="br-esp-c"><strong className="serif">{name}</strong><span>{desc}</span></div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
