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
    <div className="ti-home" suppressHydrationWarning>
      {/* Escenas fijas: la bandera `scrub-on` cambia la geometría (alturas, sticky). Se pone aquí, antes
          del primer pintado, con la misma media query que `fx/scrub.ts`; esperar a la hidratación
          movía media portada (CLS 0,8). Sin JS no se pone y queda la maqueta normal. */}
      <script dangerouslySetInnerHTML={{ __html: "if(matchMedia('(min-width:901px) and (prefers-reduced-motion:no-preference)').matches)document.currentScript.parentElement.classList.add('scrub-on')" }} />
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
      <Process />
      <AboutSection />
      <ContactSection />
      <FaqSection />
    </div>
  )
}
