import Hero from '@/components/home/Hero'
import ServicesBand from '@/components/home/ServicesBand'
import Facts from '@/components/home/Facts'
import ProductComplete from '@/components/home/ProductComplete'
import NearshoreBand from '@/components/home/NearshoreBand'
import Observability from '@/components/home/Observability'
import WorkShowcase from '@/components/home/WorkShowcase'
import DemosGallery from '@/components/home/DemosGallery'
import ProcessTrack from '@/components/home/ProcessTrack'
import AboutSection from '@/components/home/AboutSection'
import FaqSection from '@/components/home/FaqSection'
import EstimatorSection from '@/components/home/EstimatorSection'
import ContactSection from '@/components/home/ContactSection'
import IntroSeal from '@/components/home/IntroSeal'
import HomeEffects from '@/components/home/HomeEffects'
import FaqJsonLd from '@/components/seo/FaqJsonLd'
import { applyFlags, QUERIES } from '@/components/home/fx/caps'
import './home.css'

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
      {/* Banderas de geometría antes del primer pintado: `applyFlags` (fx/caps.ts) serializada con toString(), la misma
          función que usa HomeEffects. Esperar a la hidratación movía media portada (CLS 0,8). Sin JS no se ponen y
          queda la maqueta normal. */}
      <script dangerouslySetInnerHTML={{ __html: `(${applyFlags.toString()})(document.currentScript.parentElement,${JSON.stringify(QUERIES)})` }} />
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
      <ProcessTrack />
      <AboutSection />
      <ContactSection />
      <FaqSection />
    </div>
    </>
  )
}
