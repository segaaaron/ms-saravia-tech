import Image from 'next/image'
import { getTranslations } from 'next-intl/server'
import reticle from '@/assets/home/orn-reticle.svg'
import p1 from '@/assets/home/process-1-discovery.webp'
import p2 from '@/assets/home/process-2-design.webp'
import p3 from '@/assets/home/process-3-build.webp'
import p4 from '@/assets/home/process-4-launch.webp'
import p5 from '@/assets/home/process-5-scale.webp'
import { Section, SectionHead } from './primitives'

type Step = { title: string; res: string; desc: string }
const PICS = [p1, p2, p3, p4, p5]

// Proceso: qué recibes en cada etapa. Rejilla estática en móvil / reduce-motion; con `scrub-on` la
// pista (`data-s3d="track"`, fx/scroll3d.ts) avanza en horizontal dentro de una escena fija
// (`pscroll` = recorrido, `ppin` = sticky). `.via-j` es el empalme con la espina.
export default async function ProcessTrack() {
  const t = await getTranslations('home.process')
  const steps = t.raw('steps') as Step[]

  return (
    <Section id="process" labelledBy="process-title" className="process">
      {/* eager: SVG ligero de adorno; en lazy, recortado por `overflow:clip` de la sección, el navegador nunca lo pedía */}
      <Image className="reticle" src={reticle} alt="" aria-hidden="true" loading="eager" />
      <span className="via via-j" aria-hidden="true" />
      <div className="pscroll">
      <div className="ppin">
      <div className="wrap">
        <SectionHead id="process-title" eyebrow={t('eyebrow')} title={t('title')}><p>{t('lead')}</p></SectionHead>
        <div className="ptrack" data-s3d="track" data-end=".35">
          <ol className="steps ptrack-row">
            {steps.map((s, i) => (
              <li key={s.title}>
                <Image className="pt-img" src={PICS[i]} alt="" sizes="(max-width: 620px) 140px, (max-width: 900px) 284px, 520px" quality={90} />
                <span className="step-n">{String(i + 1).padStart(2, '0')}</span>
                <h3>{s.title}</h3>
                <p className="res">{s.res}</p>
                <p className="pt-d">{s.desc}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
      </div>
      </div>
    </Section>
  )
}
