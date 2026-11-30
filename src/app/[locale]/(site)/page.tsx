import dynamic from 'next/dynamic'
import Hero from '@/components/home/Hero'
import ServicesBand from '@/components/home/ServicesBand'
import Facts from '@/components/home/Facts'
import ProductComplete from '@/components/home/ProductComplete'
import NearshoreBand from '@/components/home/NearshoreBand'
import Observability from '@/components/home/Observability'
import WorkShowcase from '@/components/home/WorkShowcase'
import DemosGallery from '@/components/home/DemosGallery'
import AboutSection from '@/components/home/AboutSection'
import FaqSection from '@/components/home/FaqSection'
import EstimatorSection from '@/components/home/EstimatorSection'
import ContactSection from '@/components/home/ContactSection'
import IntroSeal from '@/components/home/IntroSeal'
import { Spine } from '@/components/home/primitives'
import HomeEffects from '@/components/home/HomeEffects'
import FaqJsonLd from '@/components/seo/FaqJsonLd'
import './home.css'

// INTERINO: todo es Titanio v15 salvo Proceso (espera las imágenes de Codex, solicitud 028): de
// esa sección sigue la actual de producción.
const Process = dynamic(() => import('@/components/sections/Process'))

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  return (
    <>
    <IntroSeal />
    <div className="ti-home" suppressHydrationWarning>
      {/* Banderas de geometría, antes del primer pintado y con las mismas media queries que `fx/scrub.ts` y
          `fx/trace.ts`: `scrub-on` (escenas fijas: alturas, sticky) y `trace-on` + `--tr-x` (la espina
          mueve paddings). Esperar a la hidratación movía media portada (CLS 0,8). Sin JS no se ponen y
          queda la maqueta normal. `--tr-x` = margen izquierdo del contenedor menos 36 px (GAP). */}
      <script dangerouslySetInnerHTML={{ __html: "(function(){var r=document.currentScript.parentElement,c=r.classList,m=matchMedia;if(m('(min-width:901px) and (prefers-reduced-motion:no-preference)').matches)c.add('scrub-on');if(!m('(prefers-reduced-motion: reduce)').matches)c.add('tr-live');if(m('(min-width:1101px)').matches){var w=document.documentElement.clientWidth;r.style.setProperty('--tr-x',Math.round((w-Math.min(1240,w-144))/2-36)+'px');c.add('trace-on')}})()" }} />
      <HomeEffects />
      <FaqJsonLd locale={locale} />
      <Hero />
      <ServicesBand />
      <Facts />
      <ProductComplete />
      <NearshoreBand />
      <Observability />
      <WorkShowcase />
      <DemosGallery />
      <EstimatorSection />
      {/* TODO(028): Proceso sigue siendo el de producción. Sin empalme: la espina lo atraviesa con una
          parada simple. Al llegar ProcessTrack, pasar a <Section> y añadir la vía de empalme. */}
      <div className="ti tr-host">
        <Spine theme="light" />
        <span className="via" data-sec="process" aria-hidden="true" />
        <Process />
      </div>
      <AboutSection />
      <ContactSection />
      <FaqSection />
    </div>
    </>
  )
}
