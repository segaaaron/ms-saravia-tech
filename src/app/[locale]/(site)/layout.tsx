import { Toaster } from 'sonner'
// Navbar and Footer are imported from components (written by other agents)
import Navbar from '@/components/nav/Navbar'
import Footer from '@/components/sections/Footer'
import JsonLd from '@/components/seo/JsonLd'

// Chrome del SITIO de marketing. Es un layout de segmento (NO renderiza <html>/<body>: eso vive
// en el root [locale]/layout.tsx, que además ya monta el NextIntlClientProvider compartido por
// (site) y (demos)). Vive en el grupo (site) para NO envolver a las demos, que tienen su propio
// chrome en (demos). El <html>/<body> es compartido con (demos) → soft-nav site↔demo.

// InteractiveParticles (WebGL decorativo) quitado: el brief del rediseño lo prohíbe
// explícitamente y este layout envuelve TODAS las páginas de (site), home incluida — no hay
// forma de sacarlo solo de home sin leer la ruta aquí. Las páginas interiores (nearshore/
// services/solutions/work/blog) quedan sin partículas también; si alguna las necesitara de
// vuelta sería una decisión de producto nueva, no una omisión.

export default async function SiteLayout({
  children,
  params,
}: {
  children: React.ReactNode
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  return (
    <>
      <JsonLd locale={locale} />
      <Navbar />
      <main>{children}</main>
      <Footer />
      <Toaster
        position="bottom-right"
        toastOptions={{
          style: {
            background: '#0d0f14',
            border: '1px solid rgba(0,229,255,0.2)',
            color: 'white',
          },
        }}
      />
    </>
  )
}
