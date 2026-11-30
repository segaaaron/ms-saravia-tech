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
import FaqJsonLd from '@/components/seo/FaqJsonLd'
import './home.css'

// INTERINO: todo es Titanio v15 salvo Cotizador y Contacto (F2c) y Proceso (espera las imágenes
// de Codex, solicitud 028): de esos sigue la sección actual de producción.
const EstimateCta = dynamic(() => import('@/components/sections/EstimateCta'))
const Process = dynamic(() => import('@/components/sections/Process'))
const Contact = dynamic(() => import('@/components/sections/Contact'))

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  return (
    <>
      <FaqJsonLd locale={locale} />
      <Hero />
      <ServicesBand />
      <Facts />
      <ProductComplete />
      <NearshoreBand />
      <Observability />
      <WorkShowcase />
      <DemosGallery />
      <div id="estimate" className="scroll-mt-20"><EstimateCta /></div>
      <Process />
      <AboutSection />
      <Contact />
      <FaqSection />
    </>
  )
}
