'use client'

import { useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import { isStill } from '@/components/home/fx/caps'
import { bgSet, PORTRAIT_SIZES } from '../unsplash'
import { LazyBg } from '../useLazyBg'
import { LoopProvider } from '../_fx/loop'
import Expediente, { expCss } from './Expediente'
import Balanza from './Balanza'
import type { DemoLang } from '../types'

/* ============================================================
   ROMÁN & ASHFORD — Abogados (demo). Bilingüe (es/en).
   Un solo eje: `.ra-w` (máx. 1200 + gutter) en cabecera, secciones y pie.
   Tokens de movimiento `--d-*` de demos.css. Sin intro por scroll (plan R3).
   ============================================================ */

// R1: cada cifra se define aquí y se pinta una sola vez (Resultados; abogados en La Firma).
// `years` = año del demo (2026) menos `since`; es un dato de demo, no se recalcula.
const FACTS = { since: 1998, years: 28, cases: 500, success: 98, recovered: 120, attorneys: 40 }

const AREA_NUMS = ['01', '02', '03', '04', '05', '06', '07', '08']
// Retratos ficticios (solicitud 039). Nombre y rol coherentes con cada retrato: 4 = socio fundador, 2 = socia directora.
const ATTORNEY_META = [
  { name: 'Alejandro Román', img: '/demos/roman-ashford/ra-socio-4.webp', delay: undefined as string | undefined },
  { name: 'Katherine Ashford', img: '/demos/roman-ashford/ra-socio-2.webp', delay: '100' },
  { name: 'Elena Ferrer', img: '/demos/roman-ashford/ra-socio-1.webp', delay: '200' },
  { name: 'Daniel Okada', img: '/demos/roman-ashford/ra-socio-3.webp', delay: '300' },
]
const TESTIMONIAL_META = [
  { name: 'Grupo Meridiano', delay: undefined as string | undefined },
  { name: 'María Elena V.', delay: '120' },
  { name: 'Daniel R.', delay: '240' },
]

type Content = {
  attorneysAtLaw: string
  since: string
  heroLines: string[]
  play: string
  pause: string
  closeLines: string[]
  closeCta: string
  heroStats: string[]
  heroSub: string
  bookConsult: string
  practiceAreasCta: string
  nav: { firm: string; practice: string; attorneys: string; results: string; contact: string }
  firmEyebrow: string
  firmTitle: string
  firmP1: string
  firmP2: string
  firmStatAttorneys: string
  firmBadgeTitle: string
  firmBadgeDesc: string
  areasEyebrow: string
  areasTitle: string
  areasNote: string
  areas: { t: string; d: string }[]
  casosEyebrow: string
  balanzaAlt: string
  casosTitle: string
  casosStats: string[]
  fileLbl: { no: string; area: string; outcome: string; span: string; stamp: string }
  cases: { no: string; area: string; t: string; res: string; span: string }[]
  abogadosEyebrow: string
  abogadosTitle: string
  attorneys: { role: string; d: string }[]
  procesoEyebrow: string
  procesoTitle: string
  exp: { doc: string; term: string }[]
  termLabel: string
  stepsLabel: string
  stepWord: string
  process: { t: string; d: string }[]
  testimonialsTitle: string
  testimonials: { q: string; role: string }[]
  faqEyebrow: string
  faqTitle: string
  faqs: { q: string; a: string }[]
  consultaEyebrow: string
  consultaTitle: string
  consultaSub: string
  directLine: string
  emailLabel: string
  formName: string
  formEmail: string
  formPhone: string
  formAreaPlaceholder: string
  formMessage: string
  formSubmit: string
  formDisclaimer: string
  contactEyebrow: string
  contactTitle: string
  addrLabel: string
  addr: string
  hoursLabel: string
  hours: string
  contactLabel: string
  getDirections: string
  footerTagline: string
  footerRights: string
  numLocale: string
  menu: string
  reqNote: string
  errName: string
  errEmail: string
  sentTitle: string
  sentDesc: string
}

const CONTENT: Record<DemoLang, Content> = {
  es: {
    attorneysAtLaw: 'Abogados',
    since: 'Desde 1998',
    play: 'Reanudar',
    pause: 'Pausar',
    heroLines: ['Defendemos', 'lo que más', '*le importa.*'],
    closeLines: ['Su caso, en', '*buenas manos.*'],
    closeCta: 'Cuéntenos su caso',
    heroStats: ['Años de práctica', 'Casos ganados', 'Tasa de éxito'],
    heroSub: 'Una firma de servicio integral que representa a personas y empresas con rigor, discreción y resultados.',
    bookConsult: 'Agendar consulta',
    practiceAreasCta: 'Áreas de práctica',
    nav: { firm: 'La Firma', practice: 'Áreas', attorneys: 'Abogados', results: 'Casos', contact: 'Contacto' },
    firmEyebrow: 'La Firma',
    firmTitle: 'Una tradición de excelencia, una obsesión por los *resultados.*',
    firmP1: 'Fundada en 1998, Román & Ashford reúne a abogados reconocidos en sus áreas. Combinamos un profundo conocimiento jurídico con un enfoque personal, discreto y estratégico en cada asunto.',
    firmP2: 'Representamos a personas, familias y empresas ante todo tribunal y autoridad, con la seriedad que su caso merece.',
    firmStatAttorneys: 'Abogados',
    firmBadgeTitle: 'Rigor y discreción',
    firmBadgeDesc: 'Cada caso es atendido por un socio senior.',
    areasEyebrow: 'Áreas de práctica',
    areasTitle: 'Asesoría integral, *experiencia real.*',
    areasNote: 'Ocho áreas de práctica cubiertas por socios especializados.',
    areas: [
      { t: 'Corporativo y Mercantil', d: 'Constitución, contratos, fusiones y gobierno corporativo.' },
      { t: 'Migratorio', d: 'Visas, residencia, ciudadanía y movilidad corporativa.' },
      { t: 'Laboral', d: 'Conflictos individuales y colectivos, cumplimiento y asesoría.' },
      { t: 'Propiedad Intelectual', d: 'Marcas, patentes, derechos de autor y litigio.' },
      { t: 'Litigio Civil', d: 'Disputas complejas, daños y ejecución de sentencias.' },
      { t: 'Familiar', d: 'Divorcios, custodia, sucesiones y mediación.' },
      { t: 'Penal', d: 'Defensa estratégica en todo proceso penal.' },
      { t: 'Fiscal', d: 'Planeación, auditorías y litigio fiscal.' },
    ],
    casosEyebrow: 'Casos y resultados',
    balanzaAlt: 'Balanza de latón sobre base de mármol que se inclina a favor del resultado.',
    casosTitle: 'Un historial que *habla por sí solo.*',
    casosStats: ['Casos ganados', 'Recuperados', 'Tasa de éxito', 'Años de práctica'],
    fileLbl: { no: 'Expediente', area: 'Área', outcome: 'Resultado', span: 'Duración', stamp: 'Cerrado' },
    cases: [
      { no: '2019-0417', area: 'Litigio comercial', t: 'Disputa de un contrato de distribución', res: '$42 M recuperados', span: '14 meses' },
      { no: '2021-0233', area: 'Corporativo', t: 'Adquisición entre dos países', res: 'Cierre en la fecha pactada', span: '7 meses' },
      { no: '2022-0881', area: 'Familia y sucesiones', t: 'Herencia en disputa', res: 'Acuerdo sin juicio', span: '5 meses' },
    ],
    abogadosEyebrow: 'Nuestros abogados',
    abogadosTitle: 'Dirigidos por socios de *reconocido prestigio.*',
    attorneys: [
      { role: 'Socio Fundador · Corporativo', d: 'Décadas asesorando a empresas en transacciones complejas y gobierno corporativo.' },
      { role: 'Socia Directora · Litigio', d: 'Litigante de referencia en disputas civiles y mercantiles de alto impacto.' },
      { role: 'Socia · Migratorio', d: 'Especialista en visas, residencia y movilidad corporativa para personas y empresas.' },
      { role: 'Socio · Penal', d: 'Defensa estratégica en todo proceso penal, con enfoque en prevención y cumplimiento.' },
    ],
    procesoEyebrow: 'Nuestro proceso',
    procesoTitle: 'Claridad desde la *primera reunión.*',
    exp: [{ doc: 'Carta de confidencialidad', term: '24–48 horas' }, { doc: 'Memorando de estrategia', term: '1–2 semanas' }, { doc: 'Escritos y audiencias', term: 'Según el asunto' }, { doc: 'Resolución y cierre', term: 'Al cierre del caso' }],
    termLabel: 'Plazo orientativo',
    stepsLabel: 'Pasos del proceso',
    stepWord: 'Paso',
    process: [
      { t: 'Consulta confidencial', d: 'Escuchamos su caso con total discreción y sin compromiso.' },
      { t: 'Análisis y estrategia', d: 'Estudiamos cada detalle y diseñamos un plan de acción claro.' },
      { t: 'Representación', d: 'Le representamos con firmeza ante toda autoridad y tribunal.' },
      { t: 'Resolución', d: 'Buscamos el mejor resultado posible y protegemos sus intereses.' },
    ],
    testimonialsTitle: 'Lo que dicen *nuestros clientes.*',
    testimonials: [
      { q: 'Resolvieron una disputa corporativa que parecía imposible. Estrategia y comunicación impecables.', role: 'Cliente corporativo' },
      { q: 'Me sentí acompañada en cada paso de mi caso. Humanos, profesionales y efectivos.', role: 'Derecho familiar' },
      { q: 'Obtuvieron mi residencia en tiempo récord. Guía clara desde el primer día.', role: 'Migratorio' },
    ],
    faqEyebrow: 'Preguntas frecuentes',
    faqTitle: 'Respuestas antes de *comenzar.*',
    faqs: [
      { q: '¿La primera consulta tiene costo?', a: 'La primera consulta es confidencial y sin costo, sin ningún compromiso.' },
      { q: '¿Cómo se estructuran los honorarios?', a: 'Ofrecemos cuotas fijas, por hora o esquemas por resultado según el asunto. Todo se acuerda por escrito de antemano.' },
      { q: '¿Atienden casos fuera de nuestra ciudad?', a: 'Sí. Litigamos en todo el país y coordinamos asuntos internacionales con firmas aliadas.' },
      { q: '¿Mi información se mantiene confidencial?', a: 'Absolutamente. El secreto profesional protege cada conversación desde el primer contacto.' },
      { q: '¿Qué tan rápido pueden atenderme?', a: 'Los asuntos urgentes se atienden en menos de 24 horas. Agende una consulta y le confirmamos de inmediato.' },
    ],
    consultaEyebrow: 'Agendar consulta',
    consultaTitle: 'Cuéntenos *su caso.*',
    consultaSub: 'Complete el formulario y un socio le contactará en menos de 24 horas. Confidencial y sin compromiso.',
    directLine: 'Línea directa',
    emailLabel: 'Correo',
    formName: 'Nombre completo',
    formEmail: 'Correo',
    formPhone: 'Teléfono',
    formAreaPlaceholder: 'Área de interés',
    formMessage: 'Describa brevemente su caso',
    formSubmit: 'Solicitar consulta',
    formDisclaimer: 'Su información está protegida por el secreto profesional.',
    contactEyebrow: 'Visítenos',
    contactTitle: 'Oficinas y contacto',
    addrLabel: 'Dirección',
    addr: 'Av. Central 200, piso 8',
    hoursLabel: 'Horario',
    hours: 'Lun – Vie · 9:00 – 19:00',
    contactLabel: 'Contacto',
    getDirections: 'Cómo llegar: a dos cuadras de la estación central, con estacionamiento para clientes.',
    footerTagline: 'Abogados',
    footerRights: '© 2026 Román & Ashford. Todos los derechos reservados.',
    numLocale: 'es',
    menu: 'Menú',
    reqNote: 'Los campos con * son obligatorios.',
    errName: 'Escriba su nombre completo.',
    errEmail: 'Escriba un correo válido, por ejemplo nombre@dominio.com.',
    sentTitle: 'Solicitud recibida',
    sentDesc: 'Un socio le contactará en menos de 24 horas. Esto es una demo: no se envió ningún dato.',
  },
  en: {
    attorneysAtLaw: 'Attorneys at Law',
    since: 'Since 1998',
    play: 'Play',
    pause: 'Pause',
    heroLines: ['We defend', 'what matters', '*most to you.*'],
    closeLines: ['Your case, in', '*good hands.*'],
    closeCta: 'Tell us about your case',
    heroStats: ['Years of practice', 'Cases won', 'Success rate'],
    heroSub: 'A full-service firm representing individuals and companies with rigor, discretion and results.',
    bookConsult: 'Book a consultation',
    practiceAreasCta: 'Practice areas',
    nav: { firm: 'Firm', practice: 'Practice', attorneys: 'Attorneys', results: 'Results', contact: 'Contact' },
    firmEyebrow: 'The Firm',
    firmTitle: 'A tradition of excellence, an obsession with *results.*',
    firmP1: 'Founded in 1998, Román & Ashford brings together attorneys recognized in their fields. We combine deep legal knowledge with a personal, discreet and strategic approach to each matter.',
    firmP2: 'We represent individuals, families and companies before every court and authority, with the seriousness your case deserves.',
    firmStatAttorneys: 'Attorneys',
    firmBadgeTitle: 'Rigor & discretion',
    firmBadgeDesc: 'Every case is handled by a senior partner.',
    areasEyebrow: 'Practice areas',
    areasTitle: 'Comprehensive counsel, *real expertise.*',
    areasNote: 'Eight practice areas covered by specialized partners.',
    areas: [
      { t: 'Corporate & Commercial', d: 'Incorporation, contracts, M&A and corporate governance.' },
      { t: 'Immigration', d: 'Visas, residency, citizenship and corporate mobility.' },
      { t: 'Labor & Employment', d: 'Individual and collective disputes, compliance and advisory.' },
      { t: 'Intellectual Property', d: 'Trademarks, patents, copyright and litigation.' },
      { t: 'Civil Litigation', d: 'Complex disputes, damages and enforcement.' },
      { t: 'Family Law', d: 'Divorce, custody, inheritance and mediation.' },
      { t: 'Criminal Defense', d: 'Strategic defense in all criminal proceedings.' },
      { t: 'Tax', d: 'Planning, audits and tax litigation.' },
    ],
    casosEyebrow: 'Results',
    balanzaAlt: 'Brass scales on a marble base tipping toward the result.',
    casosTitle: 'A record that *speaks for itself.*',
    casosStats: ['Cases won', 'Recovered', 'Success rate', 'Years of practice'],
    fileLbl: { no: 'Case file', area: 'Area', outcome: 'Outcome', span: 'Duration', stamp: 'Closed' },
    cases: [
      { no: '2019-0417', area: 'Commercial litigation', t: 'Distribution contract dispute', res: '$42M recovered', span: '14 months' },
      { no: '2021-0233', area: 'Corporate', t: 'Cross-border acquisition', res: 'Closed on schedule', span: '7 months' },
      { no: '2022-0881', area: 'Family & estates', t: 'Contested estate', res: 'Settled out of court', span: '5 months' },
    ],
    abogadosEyebrow: 'Attorneys',
    abogadosTitle: 'Led by partners of *recognized prestige.*',
    attorneys: [
      { role: 'Founding Partner · Corporate', d: 'Decades advising companies on complex transactions and governance.' },
      { role: 'Managing Partner · Litigation', d: 'A leading litigator in high-stakes civil and commercial disputes.' },
      { role: 'Partner · Immigration', d: 'Specialist in visas, residency and corporate mobility for individuals and companies.' },
      { role: 'Partner · Criminal Defense', d: 'Strategic defense in all criminal proceedings, with a focus on prevention and compliance.' },
    ],
    procesoEyebrow: 'Our process',
    procesoTitle: 'Clear from the *first meeting.*',
    exp: [{ doc: 'Confidentiality letter', term: '24–48 hours' }, { doc: 'Strategy memorandum', term: '1–2 weeks' }, { doc: 'Filings and hearings', term: 'Depends on the matter' }, { doc: 'Resolution and close-out', term: 'At case close' }],
    termLabel: 'Typical timeline',
    stepsLabel: 'Process steps',
    stepWord: 'Step',
    process: [
      { t: 'Confidential consultation', d: 'We listen to your case with total discretion and no commitment.' },
      { t: 'Analysis & strategy', d: 'We study every detail and design a clear plan of action.' },
      { t: 'Representation', d: 'We represent you firmly before every authority and court.' },
      { t: 'Resolution', d: 'We pursue the best possible outcome and protect your interests.' },
    ],
    testimonialsTitle: 'What our *clients say.*',
    testimonials: [
      { q: 'They resolved a corporate dispute that seemed impossible. Impeccable strategy and communication.', role: 'Corporate client' },
      { q: 'I felt accompanied at every step of my case. Human, professional and effective.', role: 'Family law' },
      { q: 'They obtained my residency in record time. Clear guidance from day one.', role: 'Immigration' },
    ],
    faqEyebrow: 'FAQ',
    faqTitle: 'Answers before *we begin.*',
    faqs: [
      { q: 'Does the first consultation have a cost?', a: 'The first consultation is confidential and free of charge, with no obligation.' },
      { q: 'How are your fees structured?', a: 'We offer flat fees, hourly rates or success-based schemes depending on the matter. Everything is agreed in writing beforehand.' },
      { q: 'Do you handle cases outside our city?', a: 'Yes. We litigate nationwide and coordinate international matters with allied firms.' },
      { q: 'Is my information kept confidential?', a: 'Absolutely. Attorney–client privilege protects every conversation from the first contact.' },
      { q: 'How soon can I be seen?', a: 'Urgent matters are attended within 24 hours. Book a consultation and we will confirm right away.' },
    ],
    consultaEyebrow: 'Book a consultation',
    consultaTitle: 'Tell us about *your case.*',
    consultaSub: 'Complete the form and a partner will contact you within 24 hours. Confidential and no obligation.',
    directLine: 'Direct line',
    emailLabel: 'Email',
    formName: 'Full name',
    formEmail: 'Email',
    formPhone: 'Phone',
    formAreaPlaceholder: 'Area of interest',
    formMessage: 'Briefly describe your case',
    formSubmit: 'Request consultation',
    formDisclaimer: 'Your information is protected by attorney–client privilege.',
    contactEyebrow: 'Visit us',
    contactTitle: 'Offices & contact',
    addrLabel: 'Address',
    addr: '200 Market Street, Suite 8',
    hoursLabel: 'Hours',
    hours: 'Mon – Fri · 9:00 – 19:00',
    contactLabel: 'Contact',
    getDirections: 'Getting here: two blocks from the central station, with client parking.',
    footerTagline: 'Attorneys at Law',
    footerRights: '© 2026 Román & Ashford. All rights reserved.',
    numLocale: 'en-US',
    menu: 'Menu',
    reqNote: 'Fields marked * are required.',
    errName: 'Enter your full name.',
    errEmail: 'Enter a valid email, for example name@domain.com.',
    sentTitle: 'Request received',
    sentDesc: 'A partner will contact you within 24 hours. This is a demo: no data was sent.',
  },
}

const NAV_IDS = ['firma', 'areas', 'abogados', 'casos', 'contacto'] as const
const EMAIL_RE = /^[^\s@]+@([^\s@.]+\.)+[A-Za-z]{2,}$/ // dominio con TLD de 2+ letras

// Cifra que cuenta al entrar en pantalla. El HTML ya trae el valor final (SSR, movimiento reducido).
const Num = ({ n, pre = '', suf = '' }: { n: number; pre?: string; suf?: string }) => (
  <span data-count={n} data-prefix={pre} data-suffix={suf}>{pre}{n}{suf}</span>
)

/* Odómetro: cada cifra es una columna 0-9 que rueda hasta su valor al entrar en pantalla (movimiento reducido: valor final directo). */
function Odo({ value, pre = '', suf = '', locale }: { value: number; pre?: string; suf?: string; locale: string }) {
  const [on, setOn] = useState(false)
  const ref = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (isStill() || typeof IntersectionObserver === 'undefined') { setOn(true); return }
    const io = new IntersectionObserver((e) => { if (e.some((x) => x.isIntersecting)) { setOn(true); io.disconnect() } }, { threshold: 0.5 })
    io.observe(el)
    return () => io.disconnect()
  }, [])
  const txt = value.toLocaleString(locale)
  return (
    <span ref={ref} className="ra-odo" role="text" aria-label={pre + txt + suf}>
      {pre}
      {[...txt].map((ch, i) => /\d/.test(ch)
        ? <span key={i} className="ra-odo-d" aria-hidden><span className="ra-odo-c" style={{ transform: `translateY(${on ? -Number(ch) * 10 : 0}%)`, ['--i' as string]: i }}>{'0123456789'.split('').map((d) => <span key={d}>{d}</span>)}</span></span>
        : <span key={i} aria-hidden>{ch}</span>)}
      {suf}
    </span>
  )
}

// `*palabra*` → cursiva de acento (Halcyon/Northbank): la palabra clave del titular.
const rich = (t: string) => t.split('*').map((p, i) => (i % 2 ? <em key={i} className="ra-it">{p}</em> : p))

const Eyebrow = ({ children, center }: { children: string; center?: boolean }) => (
  <div className={center ? 'ra-eyebrow ra-eyebrow-c' : 'ra-eyebrow'}>{children}</div>
)

/* Sello de lacre que se estampa al confirmar. Con la secuencia de 12 fotogramas (Blender, ra-sello-00..11) los recorre;
   mientras no exista, el sello estático ya entregado cae con una sola animación CSS. */
function Stamp({ frames, size }: { frames: number; size: number }) {
  const [i, setI] = useState(0)
  useEffect(() => {
    if (!frames) return
    if (isStill()) { setI(frames - 1); return }
    let f = 0
    const id = setInterval(() => { f += 1; setI(f); if (f >= frames - 1) clearInterval(id) }, 55)
    return () => clearInterval(id)
  }, [frames])
  const src = '/demos/roman-ashford/' + (frames ? `ra-sello-${String(i).padStart(2, '0')}.webp` : 'ra-sello.webp')
  return <Image className={frames ? 'ra-stamp-img' : 'ra-stamp-img ra-stamp-fall'} src={src} alt="" width={size} height={size} unoptimized aria-hidden />
}

export default function RomanClient({ lang, sheets, sealFrames, fachada, mapa }: { lang: DemoLang; sheets: string[]; sealFrames: number; fachada: string; mapa: boolean }) {
  const c = CONTENT[lang]
  const rootEl = useRef<HTMLDivElement>(null)
  const headEl = useRef<HTMLElement>(null)
  const sentEl = useRef<HTMLHeadingElement>(null)
  const [menuOpen, setMenuOpen] = useState(false)
  const [faqOpen, setFaqOpen] = useState<number | null>(null)
  const [errs, setErrs] = useState<{ nombre?: boolean; email?: boolean }>({})
  const [sent, setSent] = useState(false)
  const [quote, setQuote] = useState(0)
  const [quotePause, setQuotePause] = useState(false)
  // Cita que rota cada 6 s; con movimiento reducido no rota sola (se navega con los puntos).
  useEffect(() => {
    if (quotePause || isStill()) return
    const id = setInterval(() => setQuote((q) => (q + 1) % TESTIMONIAL_META.length), 6000)
    return () => clearInterval(id)
  }, [quotePause, quote])

  useEffect(() => {
    const root = rootEl.current
    if (!root) return
    const still = isStill()
    const cleanups: Array<() => void> = []

    // Cabecera: transparente sobre el héroe, sólida al bajar (legible sobre las secciones crema).
    let solid = false
    const setSolid = () => {
      const s = window.scrollY > 40
      if (s !== solid) { solid = s; headEl.current?.setAttribute('data-solid', String(s)) }
    }
    window.addEventListener('scroll', setSolid, { passive: true })
    setSolid()
    cleanups.push(() => window.removeEventListener('scroll', setSolid))

    if (!still) {
      // Reveal al entrar en pantalla (solo opacity/transform, ver .ra-rv).
      const io = new IntersectionObserver((ents) => {
        ents.forEach((en) => {
          if (!en.isIntersecting) return
          const el = en.target as HTMLElement
          el.style.transitionDelay = parseFloat(el.dataset.delay || '0') + 'ms'
          el.classList.add('ra-rv-on')
          io.unobserve(el)
        })
      }, { threshold: 0.14 })
      root.querySelectorAll<HTMLElement>('[data-reveal]').forEach((el) => { el.classList.add('ra-rv'); io.observe(el) })
      cleanups.push(() => io.disconnect())

      // Contadores: 0 → valor final al entrar (están bajo el pliegue).
      const numLocale = CONTENT[lang].numLocale
      const cio = new IntersectionObserver((ents) => {
        ents.forEach((en) => {
          if (!en.isIntersecting) return
          const el = en.target as HTMLElement
          cio.unobserve(el)
          const target = parseFloat(el.dataset.count || '0')
          const t0 = performance.now()
          const step = (t: number) => {
            const p = Math.min(1, (t - t0) / 1500)
            el.textContent = (el.dataset.prefix || '') + Math.round(target * (1 - Math.pow(1 - p, 3))).toLocaleString(numLocale) + (el.dataset.suffix || '')
            if (p < 1) requestAnimationFrame(step)
          }
          requestAnimationFrame(step)
        })
      }, { threshold: 0.5 })
      root.querySelectorAll<HTMLElement>('[data-count]').forEach((el) => {
        el.textContent = (el.dataset.prefix || '') + '0' + (el.dataset.suffix || '')
        cio.observe(el)
      })
      cleanups.push(() => cio.disconnect())
    }
    return () => cleanups.forEach((f) => f())
  }, [lang])

  useEffect(() => {
    if (!menuOpen) return
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setMenuOpen(false) }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [menuOpen])

  useEffect(() => { if (sent) sentEl.current?.focus() }, [sent])

  const submitForm = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const f = e.currentTarget
    const nombre = f.elements.namedItem('nombre') as HTMLInputElement
    const email = f.elements.namedItem('email') as HTMLInputElement
    const bad = { nombre: !nombre.value.trim(), email: !EMAIL_RE.test(email.value.trim()) }
    setErrs(bad)
    if (bad.nombre) nombre.focus()
    else if (bad.email) email.focus()
    else setSent(true) // demo: no se envía nada
  }
  const clearErr = (k: 'nombre' | 'email') => { if (errs[k]) setErrs((s) => ({ ...s, [k]: false })) }

  const navLabels = [c.nav.firm, c.nav.practice, c.nav.attorneys, c.nav.results, c.nav.contact]

  return (
    <LoopProvider><div ref={rootEl} id="top" className="ra">
      <style>{expCss}</style>
      <style>{`
        .ra{--ra-g:clamp(20px,4vw,40px);--ra-pad:clamp(72px,9vw,130px);position:relative;background:#0c0f14;color:#ece7dd;font-family:var(--f-franklin),system-ui,sans-serif;-webkit-font-smoothing:antialiased;overflow-x:clip}
        .ra-w{width:100%;max-width:calc(1200px + 2 * var(--ra-g));margin-inline:auto;padding-inline:var(--ra-g)}
        .ra-dark{background:#0c0f14;color:#ece7dd}
        .ra-light{background:#f3efe8;color:#1a1c20}
        .ra-sec{padding-block:var(--ra-pad);scroll-margin-top:56px}
        #areas.ra-sec{padding-bottom:calc(var(--ra-pad)*.3)}
        #casos.ra-sec{padding-top:calc(var(--ra-pad)*.25)}
        .ra-quote-sec{background:#0c0f14 url(/demos/roman-ashford/ra-fondo-vidrio-noche.webp) center/cover}
        @media (max-width:667px){.ra-quote-sec{background-image:url(/demos/roman-ashford/ra-fondo-vidrio-m.webp)}}
        .ra-faq-sec{background:linear-gradient(rgba(243,239,232,.78),rgba(243,239,232,.78)),url(/demos/roman-ashford/ra-tex-papel-verjurado.webp) center/768px auto #f3efe8}
        .ra-faq-sep{display:block;height:24px;margin:0 0 56px;background:#9c7f3f;-webkit-mask:url(/demos/roman-ashford/svg/ra-separador-asterismo.svg) center/1440px 24px no-repeat;mask:url(/demos/roman-ashford/svg/ra-separador-asterismo.svg) center/1440px 24px no-repeat}
        .ra-dark :focus-visible{outline:2px solid #c2a15a;outline-offset:3px}
        .ra-light :focus-visible{outline:2px solid #7f6129;outline-offset:3px}
        .ra-serif{font-family:var(--f-caslon),serif}
        .ra-num{font-family:var(--f-caslon),serif;font-variant-numeric:lining-nums tabular-nums}
        .ra-h2{font-family:var(--f-caslon),serif;font-size:clamp(34px,2.6vw + 14px,60px);line-height:1.08;font-weight:500;letter-spacing:-.012em;text-wrap:balance}
        .ra-dark .ra-h2{color:#f3efe8}
        .ra-h3{font-family:var(--f-caslon),serif;font-weight:500}
        .ra-eyebrow{display:flex;align-items:center;gap:14px;margin-bottom:22px;font-size:12px;letter-spacing:.28em;text-transform:uppercase;font-weight:600}
        .ra-eyebrow::before{content:'';width:36px;height:1px;background:#c2a15a;flex:none}
        .ra-eyebrow-c{justify-content:center}
        .ra-eyebrow-c::after{content:'';width:36px;height:1px;background:#c2a15a;flex:none}
        .ra-dark .ra-eyebrow{color:#c2a15a}
        .ra-light .ra-eyebrow{color:#7f6129}
        .ra-p{font-size:17px;line-height:1.7;font-weight:400}
        .ra-light .ra-p{color:#3a3f48}
        .ra-dark .ra-p{color:#b8bfca}
        .ra-btn{display:inline-flex;align-items:center;justify-content:center;min-height:52px;padding:0 30px;font-size:14px;letter-spacing:.05em;font-weight:600;white-space:nowrap;text-decoration:none;transition:background var(--d-ui) var(--d-ease-out),border-color var(--d-ui) var(--d-ease-out),transform var(--d-press) var(--d-ease-out)}
        .ra-btn:active{transform:scale(.97)}
        .ra-gold{background:#c2a15a;color:#0c0f14;border:0}
        .ra-gold:hover{background:#d9c088}
        .ra-outline{color:#ece7dd;border:1px solid rgba(236,231,221,.55)}
        .ra-outline:hover{border-color:#c2a15a}
        /* Cabecera */
        .ra-hd{position:fixed;top:0;left:0;right:0;z-index:60;border-bottom:1px solid transparent;transition:background var(--d-theme) var(--d-ease-out),border-color var(--d-theme) var(--d-ease-out)}
        .ra-hd[data-solid=true]{background:rgba(10,13,18,.94);border-bottom-color:rgba(255,255,255,.08);-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px)}
        .ra-hd-in{display:flex;align-items:center;justify-content:space-between;padding-block:14px}
        .ra-nav{display:inline-flex;align-items:center;justify-content:center;min-height:44px;min-width:44px;font-size:13px;letter-spacing:.05em;color:rgba(236,231,221,.9);text-decoration:none;padding:0 4px;transition:color var(--d-ui) var(--d-ease-out)}
        .ra-nav:hover{color:#c2a15a}
        /* Héroe */
        .ra-hero{position:relative;overflow:hidden;isolation:isolate;min-height:100svh;display:flex;align-items:center;padding-block:104px 56px}
        .ra-hero-bg{position:absolute;inset:0;z-index:-2}
        .ra-hero-veil{position:absolute;inset:0;z-index:-1;background:linear-gradient(180deg,rgba(12,15,20,.62) 0%,rgba(12,15,20,.5) 48%,rgba(12,15,20,.9) 100%)}
        @media (min-width:900px){.ra-hero-veil{background:linear-gradient(180deg,rgba(12,15,20,.8) 0,rgba(12,15,20,0) 160px),linear-gradient(0deg,rgba(12,15,20,.78) 0,rgba(12,15,20,0) 30%),linear-gradient(90deg,rgba(12,15,20,.9) 0%,rgba(12,15,20,.62) 24%,rgba(12,15,20,.12) 44%,rgba(12,15,20,0) 56%)}}
        @media (max-aspect-ratio:1/1){.ra-hero-bg{inset:0 0 auto;height:min(100%,125vw);-webkit-mask-image:linear-gradient(#000 70%,transparent);mask-image:linear-gradient(#000 70%,transparent)}}
        .ra-hero-bg>div{position:absolute;inset:0;animation:ra-dolly 2400ms cubic-bezier(.16,1,.3,1) both}
        @keyframes ra-dolly{from{transform:scale(1.08)}to{transform:none}}
        .ra-ln{display:block;overflow:hidden;padding:0 .08em .1em;margin:0 -.08em -.1em}
        .ra-ln>span{display:block;animation:ra-ln 900ms cubic-bezier(.16,1,.3,1) both;animation-delay:calc(260ms + var(--i,0) * 130ms)}
        @keyframes ra-ln{from{transform:translateY(108%)}to{transform:none}}
        .ra-it{font-family:var(--f-caslon-i),var(--f-caslon),serif;font-style:italic;font-weight:400;color:#d9bb72}
        .ra-light .ra-it{color:#7f6129}
        .ra-hero .ra-h1,.ra-hero .ra-p{text-shadow:0 2px 28px rgba(0,0,0,.45)}
        .ra-hstats{display:flex;flex-wrap:wrap;gap:clamp(24px,5vw,64px);margin-top:56px;padding-top:26px;border-top:1px solid rgba(236,231,221,.22);width:fit-content;max-width:100%}
        @media (max-width:520px){.ra-hstats{display:grid;grid-template-columns:repeat(3,minmax(0,auto));gap:16px;width:100%;justify-content:space-between}.ra-hstats .ra-stat-l{font-size:12px;line-height:1.3}}
        .ra-hstats .ra-num{font-size:clamp(36px,3.4vw,52px);line-height:1;color:#e3cd96}
        .ra-hstats .ra-stat-l{margin-top:8px;font-size:13px;color:#d6dbe2}
        .ra-qt{font-family:var(--f-caslon-i),var(--f-caslon),serif;font-style:italic;font-weight:400;font-size:clamp(28px,3.4vw,52px);line-height:1.2;color:#f3efe8;margin:0;text-wrap:balance;min-height:3.6em}
        .ra-qctl{display:flex;align-items:center;gap:6px;margin-top:36px}
        .ra-qdot{width:44px;height:44px;display:grid;place-items:center;cursor:pointer}
        .ra-qdot i{display:block;width:28px;height:2px;background:rgba(236,231,221,.3);transition:background var(--d-ui) var(--d-ease-out)}
        .ra-qdot[aria-current=true] i{background:#c2a15a}
        .ra-qpause{margin-left:auto;min-height:44px;padding:0 14px;font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:#b8bfca;cursor:pointer}
        .ra-qpause:hover{color:#c2a15a}
        @keyframes ra-qin{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}
        @media (prefers-reduced-motion:no-preference){.ra-quote{animation:ra-qin 700ms var(--d-ease-out) both}}
        /* Cierre de marca */
        .ra-close{position:relative;overflow:hidden;padding:clamp(48px,6vw,88px) 0 clamp(40px,6vw,88px);background:#0c0f14}
        .ra-close-t{font-family:var(--f-caslon),serif;font-weight:500;font-size:clamp(40px,5.4vw,88px);line-height:1.02;letter-spacing:-.012em;color:#f3efe8;margin:0 0 28px}
        /* Pie: hoja con membrete (monograma, señas en versalitas, línea de firma y sello) */
        .ra-memb{position:relative;margin:clamp(28px,4vw,48px) auto 0;max-width:1000px;padding:clamp(28px,5vw,64px);color:#1a1c20;background:url(/demos/roman-ashford/ra-hoja.webp) center/cover #f3efe8;box-shadow:0 40px 70px -30px rgba(0,0,0,.85),0 2px 0 rgba(255,255,255,.4) inset}
        .ra-memb-hd{display:flex;flex-wrap:wrap;gap:24px 40px;justify-content:space-between;align-items:flex-start;padding-bottom:28px;border-bottom:1px solid rgba(20,25,30,.22)}
        .ra-memb-mono{width:56px;height:56px;border:1px solid #7f6129;display:inline-flex;align-items:center;justify-content:center;font-family:var(--f-caslon),serif;font-size:24px;color:#7f6129;flex:none}
        .ra-memb-name{font-family:var(--f-caslon),serif;font-size:clamp(17px,5vw,38px);letter-spacing:.08em;line-height:1.1;color:#1a1c20}
        .ra-memb-sc{overflow-wrap:anywhere;font-size:12px;letter-spacing:.2em;text-transform:uppercase;color:#4a4f57;line-height:1.9}
        @media (max-width:480px){.ra-memb-sc{letter-spacing:.08em}}
        .ra-memb-sc b{display:block;font-weight:600;color:#7f6129}
        .ra-memb-sign{display:flex;flex-wrap:wrap;align-items:flex-end;justify-content:space-between;gap:24px;padding-top:clamp(32px,6vw,72px)}
        .ra-memb-line{flex:1 1 260px;max-width:420px;border-top:1px solid #1a1c20;padding-top:10px;font-size:12px;letter-spacing:.16em;text-transform:uppercase;color:#4a4f57}
        .ra-memb-line b{display:block;font-family:var(--f-caslon),serif;font-size:20px;letter-spacing:.04em;text-transform:none;color:#1a1c20;font-weight:400}
        .ra-memb-seal{position:relative;width:clamp(84px,11vw,120px);aspect-ratio:1;margin:0 clamp(0px,3vw,36px) -8px 0;flex:none}
        .ra-memb .ra-memb-seal{transition:opacity 220ms var(--d-ease-out),transform 420ms cubic-bezier(.3,1.4,.5,1) 500ms}
        .ra-memb.ra-rv:not(.ra-rv-on) .ra-memb-seal{opacity:0;transform:scale(1.5) rotate(-12deg);transition:none}
        .ra-memb-seal .ra-stamp-img{width:100%;height:100%;display:block;filter:drop-shadow(0 6px 8px rgba(0,0,0,.35));transform:rotate(-6deg)}
        .ra-stamp-fall{animation:ra-stamp 520ms cubic-bezier(.3,1.5,.5,1) both}
        @keyframes ra-stamp{from{opacity:0;transform:scale(1.6) rotate(-14deg)}60%{opacity:1}to{opacity:1;transform:rotate(-6deg)}}
        .ra-memb-base{display:flex;flex-wrap:wrap;gap:12px 24px;justify-content:space-between;margin-top:28px;padding-top:18px;border-top:1px solid rgba(20,25,30,.14);font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:#4a4f57}
        /* Consulta: cristal biselado sobre foto de biblioteca */
        .ra-cons{position:relative;overflow:hidden;isolation:isolate}
        .ra-cons-bg{position:absolute;inset:0;z-index:-2;opacity:.6;filter:saturate(.85)}
        .ra-cons-veil{position:absolute;inset:0;z-index:-1;background:linear-gradient(90deg,rgba(12,15,20,.94) 0,rgba(12,15,20,.7) 45%,rgba(12,15,20,.45) 100%)}
        .ra-cons-card{padding:clamp(24px,4vw,44px)}
        .ra-cons-card .ra-field{background:rgba(8,10,14,.55);border-color:rgba(236,231,221,.46)}
        .ra-sent{position:relative;text-align:center;padding:24px 0}
        .ra-sent .ra-memb-seal{margin:20px auto 0}
        .ra-h1{font-family:var(--f-caslon),serif;font-size:clamp(48px,6vw + 8px,112px);line-height:.96;letter-spacing:-.012em;font-weight:500;color:#f3efe8;max-width:15ch;text-wrap:balance}
        .ra-ctas{display:flex;flex-wrap:wrap;gap:14px;margin-top:40px}
        .ra-in{opacity:1}
        @keyframes ra-up{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:none}}
        .ra-up{animation:ra-up 700ms var(--d-ease-out) both;animation-delay:calc(var(--i,0) * 90ms)}
        /* Reveal */
        .ra-rv{opacity:0;transform:translateY(24px);transition:opacity 700ms var(--d-ease-out),transform 700ms var(--d-ease-out)}
        .ra-rv.ra-rv-on{opacity:1;transform:none}
        /* Áreas (R5) */
        .ra-areas-sec{position:relative;overflow:hidden;isolation:isolate}
        .ra-areas-bg{position:absolute;inset:-40px;z-index:-2;opacity:.5;filter:blur(18px) saturate(.9)}
        .ra-areas-sec::before{content:'';position:absolute;inset:0;z-index:-1;background:linear-gradient(180deg,#0c0f14 0,rgba(12,15,20,.55) 30%,rgba(12,15,20,.55) 70%,#0c0f14 100%)}
        .ra-areas{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:18px}
        .ra-area{display:flex;flex-direction:column;gap:10px;padding:28px 24px 30px;min-height:230px;background:rgba(10,13,18,.62);transition:border-color var(--d-ui) var(--d-ease-out)}
        .ra-area::after{content:'';position:absolute;left:24px;right:24px;bottom:0;height:1px;background:#c2a15a;transform:scaleX(0);transform-origin:left}
        .ra-area-n{font-family:var(--f-caslon),serif;font-size:20px;line-height:1.2;color:#c2a15a;font-variant-numeric:lining-nums}
        .ra-area-t{font-family:var(--f-caslon),serif;font-size:25px;line-height:1.15;font-weight:400;color:#f3efe8;margin:0}
        .ra-area-d{font-size:14.5px;line-height:1.6;color:#b8bfca;margin:0}
        @media (max-width:1100px){.ra-areas{grid-template-columns:repeat(2,minmax(0,1fr))}}
        /* Casos: odómetros y expedientes */
        .ra-cas-head{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:24px;margin:0 0 clamp(36px,5vw,56px)}
        .ra-bal{--bw:min(42vw,540px);position:relative;width:var(--bw);aspect-ratio:700/595;margin-top:calc(var(--bw)*-.175);pointer-events:none} /* mismo aspecto que el póster (700×595): el encuadre no cambia; deja ~21 % vacío arriba, compensado por el margen */
        @media (max-width:900px){.ra-cas-head{grid-template-columns:minmax(0,1fr)}.ra-bal{width:100%;height:300px;aspect-ratio:auto;margin-top:0}}
        .ra-odos{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:24px;margin-bottom:clamp(40px,6vw,72px);padding-bottom:clamp(28px,4vw,48px);border-bottom:1px solid rgba(236,231,221,.14)}
        .ra-odos .ra-num{font-size:clamp(40px,5vw,84px);line-height:1;color:#c2a15a;white-space:nowrap}
        .ra-odo{display:inline-flex;align-items:flex-start;line-height:1}
        .ra-odo-d{display:inline-block;width:.6em;text-align:center;height:1em;overflow:hidden}
        .ra-odo-c{display:flex;flex-direction:column;transition:transform 1.8s cubic-bezier(.16,1,.3,1) calc(var(--i,0) * 110ms)}
        .ra-odo-c>span{display:block;height:1em;line-height:1}
        .ra-files{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:clamp(18px,2.4vw,32px)}
        .ra-file{position:relative;margin-top:22px;padding:clamp(24px,2.4vw,34px);color:#1a1c20;background:var(--hoja,url(/demos/roman-ashford/ra-hoja.webp)) center/cover #f3efe8;box-shadow:0 24px 40px -22px rgba(0,0,0,.8);transition:transform 500ms var(--d-ease-out)}
        .ra-file::before{content:attr(data-no);position:absolute;left:0;top:-22px;height:22px;padding:0 16px;display:flex;align-items:center;background:#c9b07a;color:#2b2415;font:600 11px/1 var(--f-franklin),sans-serif;letter-spacing:.16em;text-transform:uppercase}
        .ra-file h3{font-family:var(--f-caslon),serif;font-weight:400;font-size:clamp(21px,1.7vw,27px);line-height:1.2;margin:0 0 18px;padding-right:112px} /* ≥ ancho del sello «CERRADO» (~98 px + 20 de margen) */
        .ra-file dl{margin:0;display:grid;gap:10px}
        .ra-file dt{font-size:11px;letter-spacing:.14em;text-transform:uppercase;color:#5a5e64}
        .ra-file dd{margin:2px 0 0;font-size:15px;font-weight:500}
        .ra-file-stamp{position:absolute;right:20px;top:22px;padding:5px 10px;border:2px solid rgba(138,42,42,.75);color:rgba(138,42,42,.85);font:700 12px/1 var(--f-franklin),sans-serif;letter-spacing:.2em;text-transform:uppercase;transform:rotate(-8deg)}
        @media (hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference){.ra-file:hover{transform:translateY(-6px) rotate(-.6deg)}}
        @media (max-width:900px){.ra-odos{grid-template-columns:repeat(2,minmax(0,1fr))}.ra-files{grid-template-columns:minmax(0,1fr)}}
        /* Abogados: retrato editorial */
        .ra-att-fr{position:relative;aspect-ratio:4/5;overflow:hidden;background:#e9e3d8;margin-bottom:20px}
        .ra-att-fr::after{content:'';position:absolute;inset:10px;border:1px solid rgba(255,255,255,.55);pointer-events:none;transition:inset 500ms var(--d-ease-out),border-color 500ms}
        .ra-att{filter:grayscale(.5) contrast(1.04);transition:transform 900ms var(--d-ease-out),filter 600ms var(--d-ease-out)}
        .ra-att-n{position:absolute;left:18px;bottom:14px;z-index:1;font-family:var(--f-caslon),serif;font-size:34px;line-height:1;color:#fff;text-shadow:0 2px 14px rgba(0,0,0,.55)}
        .ra-att-w:hover .ra-att,.ra-att-w:focus-within .ra-att{filter:none;transform:scale(1.05)}
        .ra-att-w:hover .ra-att-fr::after{inset:16px;border-color:#e3cd96}
        /* Oficinas y contacto */
        .ra-off{display:grid;grid-template-columns:minmax(0,5fr) minmax(0,7fr);gap:clamp(32px,6vw,80px);align-items:stretch}
        .ra-off-ph{position:relative;min-height:clamp(320px,38vw,520px);overflow:hidden;background:#dcd6ca}
        .ra-plaque{position:absolute;left:clamp(14px,2vw,28px);bottom:clamp(14px,2vw,28px);padding:20px 26px;color:#ece7dd;max-width:calc(100% - 28px)}
        .ra-plaque dt{font-size:11px;letter-spacing:.2em;text-transform:uppercase;color:#e3cd96;margin-bottom:6px}
        .ra-plaque dd{margin:0;font-family:var(--f-caslon),serif;font-size:clamp(20px,2vw,26px);line-height:1.2}
        .ra-map{position:absolute;right:clamp(14px,2vw,28px);top:clamp(14px,2vw,28px);width:clamp(120px,24%,200px);aspect-ratio:1;border:1px solid rgba(255,255,255,.6);outline:1px solid rgba(255,255,255,.3);outline-offset:-5px;background:center/cover}
        /* Sin foto (hasta que llegue ra-fachada.webp): papel con filete de latón y la placa de cristal centrada */
        .ra-off-paper{display:grid;place-items:center;background:var(--hoja,url(/demos/roman-ashford/ra-hoja.webp)) center/cover #ece6da;border-top:2px solid #c9b07a;border-bottom:2px solid #c9b07a;min-height:clamp(240px,26vw,340px)}
        .ra-plaque-c{position:relative;left:auto;bottom:auto;background:#12161d;-webkit-backdrop-filter:none;backdrop-filter:none}
        @media (max-width:900px){.ra-off{grid-template-columns:minmax(0,1fr)}}
        /* Resultados, abogados, testimonios */
        .ra-stat-l{font-size:14px;color:#b8bfca;margin-top:10px;letter-spacing:.04em}
        /* FAQ */
        .ra-q{width:100%;min-height:64px;text-align:left;padding:22px 0;display:flex;align-items:center;justify-content:space-between;gap:20px;font-family:var(--f-franklin),system-ui,sans-serif;color:#1a1c20;font-size:18px;font-weight:500;cursor:pointer}
        .ra-plus{font-family:var(--f-caslon),serif;font-size:30px;line-height:1;color:#7f6129;flex:none;transition:transform var(--d-ui) var(--d-ease-out)}
        .ra-q[aria-expanded=true] .ra-plus{transform:rotate(45deg)}
        .ra-ans{display:grid;grid-template-rows:0fr;transition:grid-template-rows 300ms var(--d-ease-out)}
        .ra-ans>div{overflow:hidden;visibility:hidden;transition:visibility 0s linear 300ms}
        .ra-ans[data-open=true]{grid-template-rows:1fr}
        .ra-ans[data-open=true]>div{visibility:visible;transition-delay:0s}
        /* Formulario */
        .ra-label{display:block;font-size:12px;letter-spacing:.08em;color:#b8bfca;margin-bottom:8px}
        .ra-field{display:block;width:100%;padding:14px 16px;background:#0c0f14;border:1px solid rgba(236,231,221,.42);border-radius:2px;color:#ece7dd;font:400 15px/1.4 var(--f-franklin),system-ui,sans-serif}
        .ra-field[aria-invalid=true]{border-color:#f0907f}
        .ra-field::selection{background:#c2a15a;color:#0c0f14}
        .ra-err{margin:8px 0 0;font-size:13px;line-height:1.4;color:#f0907f}
        .ra-info{border-top:1px solid rgba(20,25,30,.14);padding-top:20px}
        .ra-info dt{font-size:13px;color:#5a5e64;margin-bottom:5px;letter-spacing:.04em}
        .ra-info dd{margin:0;font-size:16px}
        @media (max-width:600px){
          .ra-areas{grid-template-columns:minmax(0,1fr)}
          .ra-ctas .ra-btn{flex:1 1 100%}
        }
        @media (hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference){
          .ra-area::after{transition:transform 300ms var(--d-ease-out)}
          .ra-area:hover::after{transform:scaleX(1)}
          .ra-area:hover{border-color:rgba(201,168,106,.55)}
        }
        @media (prefers-reduced-motion:reduce){.ra-up,.ra-rv,.ra-hero-bg>div,.ra-ln>span,.ra-stamp-fall{animation:none;transition:none}}
      `}</style>

      {/* ===================== NAV ===================== */}
      <header ref={headEl} data-solid="false" className="ra-hd ra-dark">
        <div className="ra-w ra-hd-in">
          <a href="#top" style={{ display: 'flex', alignItems: 'center', gap: 13, minHeight: 44 }}>
            <span className="ra-serif" style={{ width: 38, height: 38, border: '1px solid #c2a15a', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, color: '#c2a15a' }}>R&amp;A</span>
            <span style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.1 }}>
              <span className="ra-serif" style={{ fontSize: 'clamp(14px,4.8vw,20px)', letterSpacing: '.1em', whiteSpace: 'nowrap', color: '#ece7dd' }}>ROMÁN &amp; ASHFORD</span>
              <span style={{ fontSize: 12, letterSpacing: '.16em', whiteSpace: 'nowrap', color: '#b8bfca', textTransform: 'uppercase' }}>{c.attorneysAtLaw}</span>
            </span>
          </a>
          <nav className="dnav-hide" aria-label={c.menu} style={{ display: 'flex', gap: 28, alignItems: 'center' }}>
            {NAV_IDS.map((id, i) => <a key={id} href={'#' + id} className="ra-nav">{navLabels[i]}</a>)}
            <a href="#consulta" className="ra-btn ra-gold d-press" style={{ minHeight: 44, padding: '0 20px', fontSize: 12, letterSpacing: '.08em' }}>{c.bookConsult}</a>
          </nav>
          <div className="dnav-only" style={{ position: 'relative' }}>
            <button
              onClick={() => setMenuOpen((s) => !s)}
              aria-label={c.menu}
              aria-expanded={menuOpen}
              aria-controls="ra-menu"
              style={{ width: 44, height: 44, borderRadius: 6, border: '1px solid rgba(194,161,90,.6)', background: 'rgba(12,15,20,.55)', color: '#ece7dd', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
            >
              {menuOpen
                ? <svg aria-hidden width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round"><line x1="6" y1="6" x2="18" y2="18" /><line x1="18" y1="6" x2="6" y2="18" /></svg>
                : <svg aria-hidden width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round"><line x1="4" y1="7" x2="20" y2="7" /><line x1="4" y1="12" x2="20" y2="12" /><line x1="4" y1="17" x2="20" y2="17" /></svg>}
            </button>
            {menuOpen && <div onClick={() => setMenuOpen(false)} style={{ position: 'fixed', inset: 0, zIndex: 69 }} />}
            {menuOpen && (
              <div id="ra-menu" style={{ position: 'absolute', top: 54, right: 0, minWidth: 230, background: '#12161d', border: '1px solid rgba(194,161,90,.28)', borderRadius: 8, boxShadow: '0 26px 56px -20px rgba(0,0,0,.7)', padding: 10, zIndex: 70, display: 'flex', flexDirection: 'column', gap: 2 }}>
                {NAV_IDS.map((id, i) => <a key={id} href={'#' + id} onClick={() => setMenuOpen(false)} className="ra-nav" style={{ padding: '13px 14px', borderRadius: 6 }}>{navLabels[i]}</a>)}
                <a href="#consulta" onClick={() => setMenuOpen(false)} className="ra-btn ra-gold" style={{ minHeight: 44, fontSize: 12, letterSpacing: '.08em', borderRadius: 6, marginTop: 6 }}>{c.bookConsult}</a>
              </div>
            )}
          </div>
        </div>
      </header>

      <main id="main">
      {/* ===================== HÉROE (R3: 100svh, sin intro por scroll) ===================== */}
      <section className="ra-hero ra-dark">
        <div className="ra-hero-bg" aria-hidden>
          <div><Image src="/demos/roman-ashford/ra-hero-corredor.webp" alt="" fill priority sizes={PORTRAIT_SIZES} quality={80} style={{ objectFit: 'cover', objectPosition: '72% 50%' }} /></div>
        </div>
        <div className="ra-hero-veil" aria-hidden />
        <div className="ra-w">
          <div className="ra-eyebrow ra-up" style={{ ['--i' as string]: 0, marginBottom: 26, color: '#e3cd96', width: 'fit-content' }}>{c.since}</div>
          <h1 className="ra-h1">{c.heroLines.map((l, i) => <span key={i}><span className="ra-ln"><span style={{ ['--i' as string]: i }}>{rich(l)}</span></span>{' '}</span>)}</h1>
          <p className="ra-p ra-up" style={{ ['--i' as string]: 2, maxWidth: 520, margin: '28px 0 0', color: '#d6dbe2' }}>{c.heroSub}</p>
          <div className="ra-ctas ra-up" style={{ ['--i' as string]: 3 }}>
            <a href="#consulta" className="ra-btn ra-gold d-press">{c.bookConsult}</a>
            <a href="#areas" className="ra-btn ra-outline d-press">{c.practiceAreasCta}</a>
          </div>
          <div className="ra-hstats ra-up" style={{ ['--i' as string]: 4 }}>
            {[<Num key="y" n={FACTS.years} />, <Num key="c" n={FACTS.cases} suf="+" />, <Num key="s" n={FACTS.success} suf="%" />].map((num, i) => (
              <div key={i}><div className="ra-num">{num}</div><div className="ra-stat-l">{c.heroStats[i]}</div></div>
            ))}
          </div>
        </div>
      </section>

      {/* ===================== SOBRE LA FIRMA ===================== */}
      <section id="firma" className="ra-sec ra-light">
        <div className="ra-w dcol-2" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 80, alignItems: 'center' }}>
          <div data-reveal>
            <Eyebrow>{c.firmEyebrow}</Eyebrow>
            <h2 className="ra-h2" style={{ margin: '0 0 26px' }}>{rich(c.firmTitle)}</h2>
            <p className="ra-p" style={{ margin: '0 0 22px' }}>{c.firmP1}</p>
            <p className="ra-p" style={{ margin: '0 0 34px' }}>{c.firmP2}</p>
            <div style={{ borderTop: '1px solid rgba(20,25,30,.14)', paddingTop: 28 }}>
              <div className="ra-num" style={{ fontSize: 44, lineHeight: 1.1, color: '#1a1c20' }}><Num n={FACTS.attorneys} suf="+" /></div>
              <div style={{ fontSize: 14, color: '#5a5e64', marginTop: 2 }}>{c.firmStatAttorneys}</div>
            </div>
          </div>
          <div data-reveal data-delay="120" style={{ position: 'relative' }}>
            <div style={{ aspectRatio: '4/5', overflow: 'hidden', background: '#dcd6ca' }}><LazyBg src={bgSet('/demos/roman-ashford/ra-despacho.webp', 828)} style={{ width: '100%', height: '100%', backgroundColor: '#dcd6ca', backgroundSize: 'cover', backgroundPosition: 'center' }} /></div>
            <div className="dg dg-t-roman dg-r-bevel" style={{ position: 'absolute', left: 'clamp(12px,2vw,24px)', bottom: 'clamp(12px,2vw,24px)', color: '#ece7dd', padding: '24px 28px', maxWidth: 270 }}>
              <div className="ra-serif" style={{ fontSize: 22, color: '#c2a15a', marginBottom: 6 }}>{c.firmBadgeTitle}</div>
              <div style={{ fontSize: 14, lineHeight: 1.6, color: '#b8bfca' }}>{c.firmBadgeDesc}</div>
            </div>
          </div>
        </div>
      </section>

      {/* ===================== ÁREAS DE PRÁCTICA (R5) ===================== */}
      <section id="areas" className="ra-sec ra-dark ra-areas-sec">
        <div className="ra-areas-bg" aria-hidden><LazyBg src={bgSet('/demos/roman-ashford/ra-escritorio.webp', 1440)} style={{ position: 'absolute', inset: 0, backgroundSize: 'cover', backgroundPosition: '85% 50%' }} /></div>
        <div className="ra-w">
          <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', flexWrap: 'wrap', gap: 20, marginBottom: 56 }} data-reveal>
            <div>
              <Eyebrow>{c.areasEyebrow}</Eyebrow>
              <h2 className="ra-h2" style={{ margin: 0 }}>{rich(c.areasTitle)}</h2>
            </div>
            <p className="ra-p" style={{ maxWidth: 340, margin: 0, fontSize: 15 }}>{c.areasNote}</p>
          </div>
          <ul className="ra-areas">
            {AREA_NUMS.map((n, i) => (
              <li key={n} className="ra-area dg-lite dg-t-roman dg-r-bevel" data-reveal data-delay={String((i % 4) * 70)}>
                <span className="ra-area-n">{n}</span>
                <h3 className="ra-area-t">{c.areas[i].t}</h3><p className="ra-area-d">{c.areas[i].d}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ===================== CASOS Y RESULTADOS ===================== */}
      <section id="casos" className="ra-sec ra-dark" style={{ position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', inset: 0 }}><LazyBg src={bgSet('/demos/roman-ashford/ra-biblioteca.webp', 1080)} style={{ position: 'absolute', inset: 0, backgroundSize: 'cover', backgroundPosition: 'center', opacity: 0.22 }} /></div>
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg,#0c0f14,rgba(12,15,20,.85),#0c0f14)' }} />
        <div className="ra-w" style={{ position: 'relative' }}>
          <div className="ra-cas-head">
            <div style={{ maxWidth: 640 }} data-reveal>
              <Eyebrow>{c.casosEyebrow}</Eyebrow>
              <h2 className="ra-h2" style={{ margin: 0 }}>{rich(c.casosTitle)}</h2>
            </div>
            <Balanza label={c.balanzaAlt} />
          </div>
          <div className="ra-odos" data-reveal>
            {[<Odo key="c" value={FACTS.cases} suf="+" locale={c.numLocale} />, <Odo key="r" value={FACTS.recovered} pre="$" suf="M" locale={c.numLocale} />, <Odo key="s" value={FACTS.success} suf="%" locale={c.numLocale} />, <Odo key="y" value={FACTS.years} locale={c.numLocale} />].map((o, i) => (
              <div key={i}><div className="ra-num">{o}</div><div className="ra-stat-l">{c.casosStats[i]}</div></div>
            ))}
          </div>
          <div className="ra-files">
            {c.cases.map((f, i) => (
              <article key={f.no} className="ra-file" data-no={`${c.fileLbl.no} ${f.no}`} data-reveal data-delay={String(i * 120)} style={{ ['--hoja' as string]: `url(/demos/roman-ashford/${sheets[i] ?? 'ra-hoja.webp'})` }}>
                <span className="ra-file-stamp" aria-hidden>{c.fileLbl.stamp}</span>
                <h3>{f.t}</h3>
                <dl>
                  <div><dt>{c.fileLbl.area}</dt><dd>{f.area}</dd></div>
                  <div><dt>{c.fileLbl.outcome}</dt><dd>{f.res}</dd></div>
                  <div><dt>{c.fileLbl.span}</dt><dd>{f.span}</dd></div>
                </dl>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ===================== ABOGADOS ===================== */}
      <section id="abogados" className="ra-sec ra-light">
        <div className="ra-w">
          <div style={{ marginBottom: 56 }} data-reveal>
            <Eyebrow>{c.abogadosEyebrow}</Eyebrow>
            <h2 className="ra-h2" style={{ margin: 0, maxWidth: '16ch' }}>{rich(c.abogadosTitle)}</h2>
          </div>
          <div className="dcards-4" style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 28 }}>
            {ATTORNEY_META.map((at, i) => (
              <div key={at.name} className="ra-att-w" data-reveal data-delay={at.delay}>
                <div className="ra-att-fr"><LazyBg className="ra-att" src={at.img} style={{ width: '100%', height: '100%', backgroundColor: '#e9e3d8', backgroundSize: 'cover', backgroundPosition: 'center top' }} /><span className="ra-att-n" aria-hidden>{String(i + 1).padStart(2, '0')}</span></div>
                <h3 className="ra-h3" style={{ fontSize: 27, margin: '0 0 4px' }}>{at.name}</h3>
                <div style={{ fontSize: 12, letterSpacing: '.14em', color: '#7f6129', textTransform: 'uppercase', marginBottom: 12, fontWeight: 600 }}>{c.attorneys[i].role}</div>
                <p style={{ fontSize: 15, lineHeight: 1.65, color: '#3a3f48', margin: 0 }}>{c.attorneys[i].d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===================== PROCESO: «El expediente» (§3.6) ===================== */}
      <Expediente eyebrow={c.procesoEyebrow} title={rich(c.procesoTitle)} stepsLabel={c.stepsLabel} termLabel={c.termLabel} stepWord={c.stepWord}
        steps={c.process.map((p, k) => ({ ...p, ...c.exp[k] }))} papers={sheets} cta={c.bookConsult} />

      {/* ===================== TESTIMONIOS ===================== */}
      <section className="ra-sec ra-dark ra-quote-sec" aria-label={c.testimonialsTitle}>
        <div className="ra-w" style={{ maxWidth: 'calc(1000px + 2 * var(--ra-g))' }}>
          <h2 className="ra-h2" style={{ margin: '0 0 40px' }} data-reveal>{rich(c.testimonialsTitle)}</h2>
          <figure key={quote} className="ra-quote" style={{ margin: 0 }}>
            <blockquote style={{ margin: 0 }}><p className="ra-qt">“{c.testimonials[quote].q}”</p></blockquote>
            <figcaption style={{ marginTop: 28, display: 'flex', alignItems: 'baseline', gap: 14, flexWrap: 'wrap' }}><span className="ra-serif" style={{ fontSize: 22, color: '#c2a15a' }}>{TESTIMONIAL_META[quote].name}</span><span style={{ fontSize: 13, letterSpacing: '.08em', color: '#b8bfca' }}>{c.testimonials[quote].role}</span></figcaption>
          </figure>
          <div className="ra-qctl">
            {TESTIMONIAL_META.map((t, i) => <button key={t.name} type="button" className="ra-qdot" aria-label={`${i + 1}/${TESTIMONIAL_META.length} · ${t.name}`} aria-current={quote === i} onClick={() => setQuote(i)}><i /></button>)}
            <button type="button" className="ra-qpause" aria-pressed={quotePause} onClick={() => setQuotePause((v) => !v)}>{quotePause ? c.play : c.pause}</button>
          </div>
        </div>
      </section>

      {/* ===================== FAQ ===================== */}
      <section className="ra-sec ra-light ra-faq-sec" style={{ paddingTop: 0 }}>
        <div className="ra-w"><span aria-hidden className="ra-faq-sep" /></div>
        <div className="ra-w dcol-2" style={{ display: 'grid', gridTemplateColumns: '5fr 7fr', gap: 80, alignItems: 'start' }}>
          <div data-reveal>
            <Eyebrow>{c.faqEyebrow}</Eyebrow>
            <h2 className="ra-h2" style={{ margin: 0 }}>{rich(c.faqTitle)}</h2>
          </div>
          <div data-reveal data-delay="120" style={{ borderTop: '1px solid rgba(20,25,30,.14)' }}>
            {c.faqs.map((f, i) => (
              <div key={f.q} style={{ borderBottom: '1px solid rgba(20,25,30,.14)' }}>
                <h3 style={{ margin: 0 }}>
                  <button className="ra-q" aria-expanded={faqOpen === i} aria-controls={'ra-a' + i} id={'ra-q' + i} onClick={() => setFaqOpen(faqOpen === i ? null : i)}>
                    <span>{f.q}</span><span aria-hidden className="ra-plus">+</span>
                  </button>
                </h3>
                <div id={'ra-a' + i} role="region" aria-labelledby={'ra-q' + i} className="ra-ans" data-open={faqOpen === i}>
                  <div><p style={{ fontSize: 16, lineHeight: 1.7, color: '#3a3f48', margin: 0, padding: '0 0 24px' }}>{f.a}</p></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===================== AGENDAR CONSULTA ===================== */}
      <section id="consulta" className="ra-sec ra-dark ra-cons">
        <div className="ra-cons-bg" aria-hidden><LazyBg src={bgSet('/demos/roman-ashford/ra-foto-sala-reuniones.webp', 1440)} style={{ position: 'absolute', inset: 0, backgroundSize: 'cover', backgroundPosition: 'center 30%' }} /></div>
        <div className="ra-cons-veil" aria-hidden />
        <div className="ra-w dcol-2" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 70, alignItems: 'start' }}>
          <div data-reveal>
            <Eyebrow>{c.consultaEyebrow}</Eyebrow>
            <h2 className="ra-h2" style={{ margin: '0 0 22px' }}>{rich(c.consultaTitle)}</h2>
            <p className="ra-p" style={{ margin: '0 0 34px' }}>{c.consultaSub}</p>
            <dl style={{ margin: 0, display: 'flex', flexDirection: 'column', gap: 20 }}>
              <div><dt style={{ fontSize: 13, color: '#b8bfca', marginBottom: 2 }}>{c.directLine}</dt><dd style={{ margin: 0, fontSize: 17, color: '#ece7dd' }}>+1 555 0100</dd></div>
              <div><dt style={{ fontSize: 13, color: '#b8bfca', marginBottom: 2 }}>{c.emailLabel}</dt><dd style={{ margin: 0, fontSize: 17, color: '#ece7dd' }}>{lang === 'es' ? 'contacto' : 'contact'}@romanashford.example</dd></div>
            </dl>
          </div>
          <div data-reveal data-delay="120" className="ra-cons-card dg dg-t-roman dg-r-bevel">
            <div role="status" aria-live="polite">
              {sent && (
                <div className="ra-sent">
                  <h3 ref={sentEl} tabIndex={-1} className="ra-h3" style={{ fontSize: 32, color: '#c2a15a', margin: '0 0 12px' }}>{c.sentTitle}</h3>
                  <p className="ra-p" style={{ margin: 0 }}>{c.sentDesc}</p>
                  <div className="ra-memb-seal"><Stamp frames={sealFrames} size={120} /></div>
                </div>
              )}
            </div>
            {!sent && (
              <form onSubmit={submitForm} noValidate style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
                <p style={{ margin: 0, fontSize: 13, color: '#b8bfca' }}>{c.reqNote}</p>
                <div>
                  <label className="ra-label" htmlFor="ra-nombre">{c.formName} *</label>
                  <input id="ra-nombre" name="nombre" required autoComplete="name" className="ra-field" aria-invalid={!!errs.nombre} aria-describedby={errs.nombre ? 'ra-nombre-e' : undefined} onChange={() => clearErr('nombre')} />
                  {errs.nombre && <p id="ra-nombre-e" className="ra-err">{c.errName}</p>}
                </div>
                <div className="dcards-2" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, alignItems: 'start' }}>
                  <div>
                    <label className="ra-label" htmlFor="ra-email">{c.formEmail} *</label>
                    <input id="ra-email" name="email" type="email" required autoComplete="email" className="ra-field" aria-invalid={!!errs.email} aria-describedby={errs.email ? 'ra-email-e' : undefined} onChange={() => clearErr('email')} />
                    {errs.email && <p id="ra-email-e" className="ra-err">{c.errEmail}</p>}
                  </div>
                  <div>
                    <label className="ra-label" htmlFor="ra-tel">{c.formPhone}</label>
                    <input id="ra-tel" name="telefono" type="tel" autoComplete="tel" className="ra-field" />
                  </div>
                </div>
                <div>
                  <label className="ra-label" htmlFor="ra-area">{c.formAreaPlaceholder}</label>
                  <select id="ra-area" name="area" className="ra-field" defaultValue="">
                    <option value="">—</option>
                    {c.areas.map((a) => <option key={a.t}>{a.t}</option>)}
                  </select>
                </div>
                <div>
                  <label className="ra-label" htmlFor="ra-msg">{c.formMessage}</label>
                  <textarea id="ra-msg" name="mensaje" rows={4} className="ra-field" style={{ resize: 'vertical' }} />
                </div>
                <button type="submit" className="ra-btn ra-gold d-press" style={{ width: '100%', cursor: 'pointer', fontFamily: 'var(--f-franklin),system-ui,sans-serif' }}>{c.formSubmit}</button>
                <div style={{ fontSize: 12, color: '#b8bfca', textAlign: 'center' }}>{c.formDisclaimer}</div>
              </form>
            )}
          </div>
        </div>
      </section>

      {/* ===================== CONTACTO ===================== */}
      <section id="contacto" className="ra-sec ra-light">
        <div className="ra-w ra-off">
          <div data-reveal>
            <Eyebrow>{c.contactEyebrow}</Eyebrow>
            <h2 className="ra-h2" style={{ margin: '0 0 24px' }}>{c.contactTitle}</h2>
            <p className="ra-p" style={{ margin: '0 0 36px', maxWidth: 420 }}>{c.getDirections}</p>
            <dl style={{ margin: 0, display: 'flex', flexDirection: 'column', gap: 22 }}>
              <div className="ra-info"><dt>{c.addrLabel}</dt><dd>{c.addr}</dd></div>
              <div className="ra-info"><dt>{c.contactLabel}</dt><dd>+1 555 0100<br />{lang === 'es' ? 'contacto' : 'contact'}@romanashford.example</dd></div>
            </dl>
          </div>
          <div className={fachada ? 'ra-off-ph' : 'ra-off-ph ra-off-paper'} data-reveal data-delay="120">
            {fachada && <LazyBg src={bgSet('/demos/roman-ashford/' + fachada, 1080)} style={{ position: 'absolute', inset: 0, backgroundSize: 'cover', backgroundPosition: 'center 70%' }} />}
            {mapa && <div className="ra-map" aria-hidden style={{ backgroundImage: 'url(/demos/roman-ashford/ra-mapa.webp)' }} />}
            <dl className={fachada ? 'ra-plaque dg dg-t-roman dg-r-bevel' : 'ra-plaque ra-plaque-c dg dg-t-roman dg-r-bevel'}><dt>{c.hoursLabel}</dt><dd>{c.hours}</dd></dl>
          </div>
        </div>
      </section>

      </main>

      {/* ===================== FOOTER ===================== */}
      <footer className="ra-close ra-dark">
        <div className="ra-w">
          <h2 className="ra-close-t">{c.closeLines.map((l, i) => <span key={i} style={{ display: 'block' }}>{rich(l)}</span>)}</h2>
          <a href="#consulta" className="ra-btn ra-gold d-press">{c.closeCta}</a>
        </div>
        <div className="ra-w">
          <div className="ra-memb" data-reveal>
            <div className="ra-memb-hd">
              <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
                <span className="ra-memb-mono" aria-hidden>R&amp;A</span>
                <div><div className="ra-memb-name">ROMÁN &amp; ASHFORD</div><div className="ra-memb-sc">{c.footerTagline}</div></div>
              </div>
              <div className="ra-memb-sc"><b>{c.addrLabel}</b>{c.addr}</div>
              <div className="ra-memb-sc"><b>{c.contactLabel}</b>+1 555 0100<br />{lang === 'es' ? 'contacto' : 'contact'}@romanashford.example</div>
            </div>
            <div className="ra-memb-sign">
              <div className="ra-memb-line"><b>{ATTORNEY_META[0].name}</b>{c.attorneys[0].role}</div>
              <div className="ra-memb-seal" aria-hidden><Image className="ra-stamp-img" src="/demos/roman-ashford/ra-sello.webp" alt="" width={120} height={120} unoptimized /></div>
            </div>
            <div className="ra-memb-base"><span>{c.footerRights}</span><span>{c.hours}</span></div>
          </div>
        </div>
      </footer>
    </div></LoopProvider>
  )
}
