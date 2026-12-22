import type { Metadata } from 'next'
// Link locale-aware de next-intl: hrefs sin prefijo (`/`, `/estimate`, `/demos/<slug>`) y él
// añade `/es` cuando corresponde. Las demos ya viven en el mismo root layout que el sitio, así
// que estos enlaces son soft-nav normales (no cruzan a otro <html> — se acabó el hard-nav).
import { Link } from '@/i18n/navigation'
import type { DemoLang } from './types'
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import GalleryCard from './_GalleryCard'
import GalleryGrid from './_GalleryGrid'
import MaskIcon from './_fx/MaskIcon'

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params
  const es = locale === 'es'
  return {
    title: es ? 'MSS · Showcase — Galería de demos' : 'MSS · Showcase — Demo gallery',
    description: es ? 'Demos de producto en vivo: animación, objetos 3D y flujos reales, construidas por MS Tech Stack.' : 'Live product demos: animation, 3D objects and real flows, built by MS Tech Stack.',
    robots: { index: false, follow: false },
  }
}

type CardCopy = { vertical: string; name: string; desc: string }
type Demo = {
  slug: string
  i18n: Record<DemoLang, CardCopy>
}

const DEMOS: Demo[] = [
  {
    slug: 'savera-gt',
    i18n: {
      es: { vertical: 'Automotriz', name: 'SAVERA GT · Superdeportivo', desc: 'Landing de superdeportivo de lujo con scroll cinematográfico: imágenes que encadenan cabina, motor V12 y aerodinámica.' },
      en: { vertical: 'Automotive', name: 'SAVERA GT · Hypercar', desc: 'Luxury supercar landing with a cinematic scroll: imagery chaining cabin, V12 engine and aerodynamics.' },
    },
  },
  {
    slug: 'aura',
    i18n: {
      es: { vertical: 'Estética', name: 'AURA · Clínica de piel', desc: 'Landing de clínica dermoestética con bodegón por capas, resultados, doctora y reserva en línea.' },
      en: { vertical: 'Aesthetics', name: 'AURA · Skin Clinic', desc: 'Dermato-aesthetic clinic landing with a layered still life, results, doctor and online booking.' },
    },
  },
  {
    slug: 'brasa',
    i18n: {
      es: { vertical: 'Restaurante', name: 'BRASA · Web del comensal', desc: 'Parrilla de autor: reserva de mesas, historial y pago con QR sin filas.' },
      en: { vertical: 'Restaurant', name: 'BRASA · Guest Web', desc: 'Signature grill: table reservations, history and QR payment with no lines.' },
    },
  },
  {
    slug: 'brasa-panel',
    i18n: {
      es: { vertical: 'Restaurante · Panel', name: 'BRASA · Panel operativo', desc: 'Panel de personal del restaurante: el pulso del local en un solo lugar.' },
      en: { vertical: 'Restaurant · Panel', name: 'BRASA · Operations Panel', desc: 'Restaurant staff panel: the pulse of the venue in one place.' },
    },
  },
  {
    slug: 'vesper-dashboard',
    i18n: {
      es: { vertical: 'Analítica', name: 'VESPER · Dashboard', desc: 'Panel de rendimiento de la tienda VESPER con métricas y rangos de fecha.' },
      en: { vertical: 'Analytics', name: 'VESPER · Dashboard', desc: 'Performance panel for the VESPER store with metrics and date ranges.' },
    },
  },
  {
    slug: 'pulse-landing',
    i18n: {
      es: { vertical: 'Gimnasio · SaaS', name: 'PULSE · Landing', desc: 'Software de gimnasio conectado: check-in, pago y reserva actualizan el panel en vivo.' },
      en: { vertical: 'Gym · SaaS', name: 'PULSE · Landing', desc: 'Connected gym software: check-in, payment and booking update the panel live.' },
    },
  },
  {
    slug: 'pulse-dashboard',
    i18n: {
      es: { vertical: 'Gimnasio · Panel', name: 'PULSE · Dashboard', desc: 'Panel de administración del gimnasio con socios, clases y métricas.' },
      en: { vertical: 'Gym · Panel', name: 'PULSE · Dashboard', desc: 'Gym admin panel with members, classes and metrics.' },
    },
  },
  {
    slug: 'pulse-login',
    i18n: {
      es: { vertical: 'Gimnasio · Acceso', name: 'PULSE · Acceso', desc: 'Pantalla de acceso del ecosistema PULSE.' },
      en: { vertical: 'Gym · Auth', name: 'PULSE · Login', desc: 'Access screen for the PULSE ecosystem.' },
    },
  },
  {
    slug: 'pulse-socio',
    i18n: {
      es: { vertical: 'Gimnasio · App socio', name: 'PULSE · App del socio', desc: 'App del socio del gimnasio: reserva clases y elige tu horario del día.' },
      en: { vertical: 'Gym · Member app', name: 'PULSE · Member App', desc: 'Gym member app: book classes and pick your daily time slot.' },
    },
  },
  {
    slug: 'roman-ashford',
    i18n: {
      es: { vertical: 'Legal', name: 'Roman Ashford · Bufete', desc: 'Landing de bufete: ocho áreas de práctica cubiertas por socios especializados.' },
      en: { vertical: 'Legal', name: 'Roman Ashford · Law Firm', desc: 'Law firm landing: eight practice areas covered by specialized partners.' },
    },
  },
  {
    slug: 'vesper-store',
    i18n: {
      es: { vertical: 'Tienda online', name: 'VESPER · Store', desc: 'Tienda online con lista de deseos, catálogo y envío gratis desde $80.' },
      en: { vertical: 'E-commerce', name: 'VESPER · Store', desc: 'Online store with wishlist, catalog and free shipping from $80.' },
    },
  },
  {
    slug: 'qepi',
    i18n: {
      es: { vertical: 'Tienda online', name: 'QEPI · Mochilas de viaje', desc: 'Tienda con cinta de equipaje arrastrable, prueba de carga por scroll, personalizador y carrito.' },
      en: { vertical: 'E-commerce', name: 'QEPI · Travel packs', desc: 'Store with a draggable baggage belt, a scroll-driven pack test, a customizer and a cart.' },
    },
  },
  {
    slug: 'escuadra',
    i18n: {
      es: { vertical: 'Ferretería', name: 'ESCUADRA · Ferretería', desc: 'Tablero perforado con 6 herramientas, paleta por departamento y un taladro que se despieza al hacer scroll. Bilingüe, para contratistas.' },
      en: { vertical: 'Hardware', name: 'ESCUADRA · Hardware Store', desc: 'Pegboard with 6 tools, a palette per department and a drill that explodes apart as you scroll. Bilingual, built for contractors.' },
    },
  },
]

// Orden de la galería agrupado POR PROYECTO/marca (antes se mezclaban: VESPER
// store y dashboard quedaban separados por el bloque PULSE). Flagship legal
// primero; luego cada marca con sus piezas contiguas (web → panel → app).
const ORDER = [
  'savera-gt',
  'roman-ashford',
  'aura',
  'brasa', 'brasa-panel',
  'vesper-store', 'vesper-dashboard',
  'qepi',
  'escuadra',
  'pulse-landing', 'pulse-dashboard', 'pulse-socio', 'pulse-login',
] as const
const ORDERED_DEMOS = ORDER.map((slug) => DEMOS.find((d) => d.slug === slug)!).filter(Boolean)

// Tipo de pieza (etiqueta mono discreta)
const KIND: Record<string, 'Web' | 'Panel' | 'App'> = {
  'savera-gt': 'Web', 'roman-ashford': 'Web', aura: 'Web', brasa: 'Web', 'brasa-panel': 'Panel', 'vesper-store': 'Web', 'vesper-dashboard': 'Panel',
  qepi: 'Web', escuadra: 'Web', 'pulse-landing': 'Web', 'pulse-dashboard': 'Panel', 'pulse-socio': 'App', 'pulse-login': 'App',
}

const COPY = {
  es: {
    back: 'Volver al sitio',
    title: 'Demos en vivo.',
    intro: 'Piezas de portafolio con datos ficticios — animación, objetos 3D y flujos reales. Cada demo termina en un CTA que registra un lead. Construidas por MS Tech Stack.',
    view: 'Ver demo',
    pieces: 'piezas',
    foot: '¿Tienes un producto en mente?',
    footP: 'Estima el costo de tu app en USD en segundos — gratis y sin registro — o vuelve al sitio.',
    cta: 'Cotizar mi app',
  },
  en: {
    back: 'Back to site',
    title: 'Live product demos.',
    intro: 'Portfolio pieces with fictional data — animation, 3D objects and real flows. Each demo ends in a CTA that captures a lead. Built by MS Tech Stack.',
    view: 'View demo',
    pieces: 'pieces',
    foot: 'Have a product in mind?',
    footP: 'Estimate your app cost in USD in seconds — free, no signup — or head back to the site.',
    cta: 'Estimate my app',
  },
} satisfies Record<DemoLang, { back: string; title: string; intro: string; view: string; pieces: string; foot: string; footP: string; cta: string }>

// Miniaturas = capturas reales (1600x1000) en public/demos/galeria/.
// El objeto 3D de cada demo (Blender) y su giro de 24 fotogramas se cablean por nombre y solo se pintan si el archivo existe:
//   obj-<slug>.webp (512 px con alfa) y obj-<slug>-spin.webp (sprite 24 x 512 px en horizontal). Sin 404 mientras no lleguen.
const PUB = join(process.cwd(), 'public/demos/galeria')
const has = (f: string) => existsSync(join(PUB, f))

export default async function DemosGallery({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  const lang = locale as DemoLang
  const copy = COPY[lang]

  return (
    <main className="dg-t-galeria gal">
      <div className="gal-in">
        <Link href="/" className="gal-back">
          <span className="gal-back-arrow" aria-hidden>←</span>
          {copy.back}
        </Link>
        <header className="gal-hd">
          <div className="gal-eyebrow"><span>MSS · Showcase</span><span>{String(ORDERED_DEMOS.length).padStart(2, '0')} {copy.pieces} · EN / ES</span></div>
          <div className="gal-hd-row">
            <h1 className="gal-h1">{copy.title}</h1>
            <p className="gal-p">{copy.intro}</p>
          </div>
        </header>

        <GalleryGrid>
          {ORDERED_DEMOS.map((d, i) => {
            const c = d.i18n[lang]
            const thumb = `${d.slug}-${lang}.webp`
            const tall = `${d.slug}-${lang}-tall.webp`
            return (
              <GalleryCard
                key={d.slug}
                data={{
                  href: `/demos/${d.slug}`,
                  thumb: has(thumb) ? `/demos/galeria/${thumb}` : undefined,
                  tall: has(tall) ? `/demos/galeria/${tall}` : undefined,
                  kind: KIND[d.slug],
                  obj: has(`obj-${d.slug}.webp`) ? `/demos/galeria/obj-${d.slug}.webp` : undefined,
                  spin: has(`obj-${d.slug}-spin.webp`) ? `/demos/galeria/obj-${d.slug}-spin.webp` : undefined,
                  name: c.name,
                  desc: `${c.vertical}. ${c.desc}`,
                  view: copy.view,
                  priority: i < 2,
                }}
              />
            )
          })}
        </GalleryGrid>

        <footer className="gal-foot dg-lite">
          <div>
            <h2 className="gal-foot-t">{copy.foot}</h2>
            <p className="gal-foot-p">{copy.footP}</p>
          </div>
          <div className="gal-foot-cta">
            <Link href="/estimate" className="gal-btn gal-btn-p">{copy.cta}<MaskIcon src="/demos/galeria/iconos/ic-arrow-up-right.svg" size={18} style={{ marginLeft: 8 }} /></Link>
            <Link href="/" className="gal-btn">{copy.back}</Link>
          </div>
        </footer>
      </div>

      <style>{`
        .gal{min-height:100vh;color:#EAF0F7;font-family:var(--font-inter-demo),system-ui,sans-serif;padding:clamp(32px,4vw,56px) clamp(20px,5vw,64px) clamp(56px,8vw,112px);overflow-x:clip;
          background:radial-gradient(60rem 38rem at 12% -8%,rgba(79,70,229,.22),transparent 60%),radial-gradient(50rem 34rem at 92% 8%,rgba(0,229,255,.12),transparent 60%),radial-gradient(48rem 30rem at 50% 118%,rgba(79,70,229,.16),transparent 62%),#060810}
        .gal{position:relative;isolation:isolate}
        .gal::before{content:"";position:absolute;inset:0 0 auto;height:120vh;z-index:-1;pointer-events:none;background:url(/demos/galeria/gl-fondo-atmosfera-d.webp) center top/cover no-repeat;-webkit-mask-image:linear-gradient(#000 35%,transparent);mask-image:linear-gradient(#000 35%,transparent)}
        @media (max-width:667px){.gal::before{background-image:url(/demos/galeria/gl-fondo-atmosfera-m.webp)}}
        .gal::after{content:"";position:absolute;inset:0 0 auto;height:90vh;z-index:-1;pointer-events:none;background:rgba(150,175,255,.2);-webkit-mask:url(/demos/galeria/svg/gl-trama-puntos.svg) 0 0/24px 24px repeat,linear-gradient(#000 20%,transparent);-webkit-mask-composite:source-in;mask:url(/demos/galeria/svg/gl-trama-puntos.svg) 0 0/24px 24px repeat,linear-gradient(#000 20%,transparent);mask-composite:intersect}
        .gal-in{max-width:1240px;margin:0 auto}
        .gal-back{display:inline-flex;align-items:center;gap:8px;min-height:44px;margin-bottom:clamp(24px,4vw,44px);color:#9aa8bb;font:500 14px var(--font-manrope),sans-serif;text-decoration:none;transition:color .2s ease}
        .gal-back:hover{color:#EAF0F7}.gal-back-arrow{transition:transform .25s}.gal-back:hover .gal-back-arrow{transform:translateX(-4px)}
        .gal-hd{margin-bottom:clamp(36px,5vw,72px);padding-bottom:clamp(24px,3vw,40px);border-bottom:1px solid rgba(255,255,255,.1)}
        .gal-eyebrow{display:flex;justify-content:space-between;gap:16px;flex-wrap:wrap;font:500 12px ui-monospace,SFMono-Regular,Menlo,monospace;letter-spacing:.2em;text-transform:uppercase;color:#00E5FF;margin-bottom:clamp(20px,3vw,36px)}
        .gal-eyebrow span:last-child{color:#a9b6c8}
        .gal-hd-row{display:grid;gap:20px 64px;align-items:end}
        @media (min-width:900px){.gal-hd-row{grid-template-columns:minmax(0,7fr) minmax(0,4fr)}}
        .gal-h1{font:800 clamp(2.8rem,7.4vw,6.4rem)/.95 var(--font-manrope),sans-serif;letter-spacing:-.045em;margin:0;text-wrap:balance}
        .gal-p{color:#9aa8bb;font-size:clamp(1rem,1.3vw,1.1rem);margin:0;line-height:1.65;max-width:44ch}
        .gal-foot{background:linear-gradient(rgba(6,8,16,.35),rgba(6,8,16,.35)),url(/demos/galeria/gl-fondo-atmosfera-pie.webp) center/cover;display:flex;align-items:center;justify-content:space-between;gap:28px 48px;flex-wrap:wrap;margin-top:clamp(40px,6vw,88px);padding:clamp(28px,4vw,56px)}
        .gal-foot-t{font:800 clamp(1.6rem,3.4vw,2.8rem)/1.05 var(--font-manrope),sans-serif;letter-spacing:-.03em;margin:0}
        .gal-foot-p{color:#9aa8bb;margin:12px 0 0;max-width:52ch;line-height:1.6}
        .gal-foot-cta{display:flex;gap:12px;flex-wrap:wrap}
        .gal-btn{display:inline-flex;align-items:center;min-height:48px;padding:0 24px;border-radius:999px;border:1px solid rgba(255,255,255,.22);color:#EAF0F7;font:600 14px var(--font-manrope),sans-serif;text-decoration:none;white-space:nowrap;transition:background .2s,border-color .2s}
        .gal-btn:hover{border-color:#EAF0F7}
        .gal-btn-p{background:#4F46E5;border-color:#4F46E5}.gal-btn-p:hover{background:#6258f0;border-color:#6258f0}
        .gal-btn:focus-visible{outline:2px solid #00E5FF;outline-offset:3px}
        .gal-grid{display:grid;grid-template-columns:minmax(0,1fr);gap:clamp(20px,2.4vw,32px)}
        @media (min-width:640px){.gal-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.gal-grid>a:last-child{grid-column:span 2}}
        /* 2-3-2-3-3 en seis columnas */
        @media (min-width:1000px){.gal-grid{grid-template-columns:repeat(6,minmax(0,1fr))}.gal-grid>a{grid-column:span 2}.gal-grid>a:nth-child(1),.gal-grid>a:nth-child(2),.gal-grid>a:nth-child(6),.gal-grid>a:nth-child(7){grid-column:span 3}}
      `}</style>
    </main>
  )
}
