import dynamic from 'next/dynamic'
import Hero from '@/components/home/Hero'
import ServicesBand from '@/components/home/ServicesBand'
import Facts from '@/components/home/Facts'
import ProductComplete from '@/components/home/ProductComplete'
import NearshoreBand from '@/components/home/NearshoreBand'
import Observability from '@/components/home/Observability'
import FaqJsonLd from '@/components/seo/FaqJsonLd'
import './home.css'

// INTERINO (F2a): Hero … Observabilidad ya son Titanio v15. Del resto sigue la sección actual
// de producción; se sustituye en F2b/F2c. next/dynamic solo para esas.
const Work = dynamic(() => import('@/components/sections/Work'))
const DemosShowcase = dynamic(() => import('@/components/sections/DemosShowcase'))
const EstimateCta = dynamic(() => import('@/components/sections/EstimateCta'))
const Process = dynamic(() => import('@/components/sections/Process'))
const About = dynamic(() => import('@/components/sections/About'))
const Faq = dynamic(() => import('@/components/sections/Faq'))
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
      <Work />
      <DemosShowcase />
      <div id="estimate" className="scroll-mt-20"><EstimateCta /></div>
      <Process />
      <About />
      <Faq />
      <Contact />
    </>
  )
}
