import { imgSet, optimized } from '../unsplash'
import { accent } from './SkinSection'
import { X } from './copy'
import type { DemoLang } from '../types'

type Props = {
  lang: DemoLang
  name: string
  eyebrow: string
  bio: string
  portrait: string
  alt: string
  certLabel: string; cert: string; formLabel: string; form: string
  bg: string
}

/* Retrato 5/12 + cita en Cormorant cursiva 7/12; las credenciales van en una tarjeta de vitrina .dg sobre el muro de travertino. */
export default function Doctora({ lang, name, eyebrow, bio, portrait, alt, certLabel, cert, formLabel, form, bg }: Props) {
  const x = X[lang]
  return (
    <section id="doctora" className="au-doc dg-t-aura" style={{ ['--au-doc-bg' as string]: `url(${bg})` }}>
      <div className="au-wrap au-doc-grid">
        <figure data-reveal className="au-doc-fig">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={optimized(portrait, 640)} srcSet={imgSet(portrait, 640)} alt={alt} loading="lazy" decoding="async" />
          <figcaption>{name}</figcaption>
        </figure>
        <div data-reveal className="au-doc-body">
          <div className="au-eyebrow au-eyebrow-d">{eyebrow}</div>
          <h2>{accent(x.quote.replace(/(sana|Healthy)/, '*$1*'))}</h2>
          <p className="au-doc-by"><strong>{x.quoteBy}</strong> · {x.quoteRole}</p>
          <p className="au-doc-bio">{bio}</p>
          <dl className="au-cred dg dg-r-brass">
            <div><dt>{certLabel}</dt><dd>{cert}</dd></div>
            <div><dt>{formLabel}</dt><dd>{form}</dd></div>
            <div><dt>{x.credFirst}</dt><dd>{x.credFirstV}</dd></div>
          </dl>
        </div>
      </div>
    </section>
  )
}
