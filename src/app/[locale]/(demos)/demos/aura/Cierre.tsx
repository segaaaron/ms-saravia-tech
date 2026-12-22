import { imgSet, optimized } from '../unsplash'
import { X } from './copy'
import type { DemoLang } from '../types'

type Props = {
  lang: DemoLang
  c: { locEyebrow: string; footBig: string; ctaBook: string; addrLabel: string; addr: string; hoursLabel: string; hours: string; contactLabel: string; directions: string; mapAlt: string; mapsLink: string; footerTagline: string; footerRights: string; nav: { servicios: string; doctora: string; resultados: string; faq: string } }
  phone: string
  facade: string
  slab: string
  slabM: string
}

/* Contacto + pie: losa de travertino con la placa de latón (vidrio .dg con filete) y la dirección grabada, CTA de latón y la fachada.
   Sin logotipo gigante (nota 2026-12-16 §4). */
export default function Cierre({ lang, c, phone, facade, slab, slabM }: Props) {
  const x = X[lang]
  const mail = `${lang === 'es' ? 'hola' : 'hello'}@aura.example`
  const [a1, a2] = c.addr.split('|'), [h1, h2] = c.hours.split('|')
  return (
    <>
      <section id="contacto" className="au-slab dg-t-aura" style={{ ['--au-slab' as string]: `url(${slab})`, ['--au-slab-m' as string]: `url(${slabM})` }}>
        <div className="au-wrap au-slab-grid">
          <div className="au-slab-l">
            <div className="au-eyebrow au-eyebrow-d">{c.locEyebrow}</div>
            <h2 data-reveal>{c.footBig}</h2>
            <a href="#agendar" className="au-brass-btn">{c.ctaBook}</a>
            <dl className="au-plate dg dg-r-brass">
              <div><dt>{c.addrLabel}</dt><dd className="au-engr-d">{a1}<br />{a2}</dd></div>
              <div><dt>{c.hoursLabel}</dt><dd className="au-engr-d">{h1}<br />{h2}</dd></div>
              <div><dt>{c.contactLabel}</dt><dd className="au-engr-d">{phone}<br />{mail}</dd></div>
            </dl>
            <p className="au-slab-dir">{c.directions}</p>
          </div>
          <figure className="au-facade">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img data-zoom src={optimized(facade, 828, 75)} srcSet={imgSet(facade, 590, 75)} sizes="(min-width:900px) 480px, 100vw" alt={c.mapAlt} loading="lazy" decoding="async" />
            <a className="au-map-link" href={`https://maps.google.com/?q=${encodeURIComponent(c.addr.replace('|', ', '))}`} target="_blank" rel="noopener noreferrer">{c.mapsLink}</a>
          </figure>
        </div>
      </section>
      <footer className="au-foot">
        <div className="au-foot-in">
          <a href="#top" className="au-foot-logo" aria-label="AURA"><span aria-hidden className="au-logo" /></a>
          <nav aria-label={x.footNav}>
            <a href="#servicios">{c.nav.servicios}</a><a href="#doctora">{c.nav.doctora}</a><a href="#resultados">{c.nav.resultados}</a><a href="#faq">{c.nav.faq}</a>
          </nav>
          <span>{c.footerTagline}</span>
          <span>{c.footerRights}</span>
        </div>
      </footer>
    </>
  )
}
