'use client'

import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { isStill } from '@/components/home/fx/caps'
import type { DemoLang } from '../types'

/* ============================================================
   AURA — Medicina Estética (demo). Port nativo Next.js del
   diseño original .dc.html. Bilingüe (es/en) según el sitio.
   ============================================================ */

import { bgSet, optimized } from '../unsplash'
import SkinSection, { accent } from './SkinSection'
import Tratamientos from './Tratamientos'
import Doctora from './Doctora'
import Resultados from './Resultados'
import Faq from './Faq'
import Reserva from './Reserva'
import Cierre from './Cierre'
import Puertas from './Puertas'
import { LoopProvider, useDgLive } from '../_fx/loop'

const ACCENT = '#c2a274'
const DOCTOR_NAME = 'Dra. Valentina Rivas'
const DOCTOR_NAME_EN = 'Dr. Valentina Rivas'
const PHONE = '+1 555 0100'
const IMMERSION = 1500

// Serie fotográfica propia.
const AUP = (n: string) => `/demos/aura/${n}.webp`
const AU = (n: string, w = 828) => bgSet(AUP(n), w)
const SERVICE_IMG = [
  AUP('au-trat-toxina'),
  AUP('au-trat-hialuronico'),
  AUP('au-trat-bioestim'),
  AUP('au-trat-laser'),
  AUP('au-trat-peeling'),
  AUP('au-trat-hydrafacial'),
]
const SERVICE_META = [
  { n: '01', dur: '20 min' },
  { n: '02', dur: '40 min' },
  { n: '03', dur: '45 min' },
  { n: '04', dur: '50 min' },
  { n: '05', dur: '30 min' },
  { n: '06', dur: '60 min' },
]
const GALLERY_IMG = [
  { src: 'au-entorno-recepcion' },
  { src: 'au-foto-cabina-tratamiento' },
  { src: 'au-entorno-detalle' },
  { src: 'au-entorno-producto' },
] as { src: string; span?: boolean }[]


type Content = {
  footBig: string
  nav: { servicios: string; doctora: string; resultados: string; faq: string; cta: string }
  tagline: string
  enterBadge: string
  enterTitle: string
  enterDesc: string
  ctaBook: string
  ctaTreat: string
  scrollHint: string
  introEyebrow: string
  introTitle: string
  statsExp: string
  statsPat: string
  servicesTitle: string
  servicesNote: string
  bookShort: string
  services: { t: string; d: string; price: string }[]
  doctoraEyebrow: string
  doctoraBio: string
  certLabel: string
  cert: string
  formLabel: string
  form: string
  resultsEyebrow: string
  resultsTitle: string
  testimonialsTitle: string
  testimonials: { q: string; name: string; treat: string }[]
  faqEyebrow: string
  faqTitle: string
  faq: { q: string; a: string }[]
  agendarEyebrow: string
  agendarTitle: string
  namePh: string
  phonePh: string
  confirmReady: string
  confirmIncomplete: string
  agendarNote: string
  altContact: string
  dateHint: string
  weekdays: string[]
  locEyebrow: string
  locTitle: string
  addrLabel: string
  addr: string
  hoursLabel: string
  hours: string
  contactLabel: string
  directions: string
  mapAlt: string
  mapsLink: string
  footerTagline: string
  footerRights: string
  portraitAlt: string
  confirmDone: string
  dateLocale: string
}

const CONTENT: Record<DemoLang, Content> = {
  es: {
    footBig: 'Reserve su valoración sin costo.',
    nav: { servicios: 'Servicios', doctora: 'Doctora', resultados: 'Resultados', faq: 'FAQ', cta: 'Agendar cita' },
    tagline: 'Medicina Estética · Dermatología',
    enterBadge: 'Bienvenido',
    enterTitle: 'Ha entrado al *consultorio*',
    enterDesc: 'Un espacio diseñado para su bienestar, la tecnología y el cuidado experto de su piel.',
    ctaBook: 'Agendar valoración',
    ctaTreat: 'Ver tratamientos',
    scrollHint: 'Desliza para entrar',
    introEyebrow: 'Su piel, nuestra ciencia',
    introTitle: 'Tratamientos personalizados con tecnología de vanguardia y un enfoque profundamente *humano*.',
    statsExp: 'años de experiencia',
    statsPat: 'pacientes atendidos',
    servicesTitle: 'Tratamientos, *a su medida*',
    servicesNote: 'Valoración inicial sin costo',
    bookShort: 'Agendar →',
    services: [
      { t: 'Toxina Botulínica', d: 'Suaviza líneas de expresión con precisión milimétrica y un gesto natural.', price: 'Desde $3,500' },
      { t: 'Ácido Hialurónico', d: 'Rellenos y armonización facial de aspecto natural y resultados inmediatos.', price: 'Desde $6,900' },
      { t: 'Bioestimuladores', d: 'Estimulan su propio colágeno para una piel firme, densa y luminosa.', price: 'Desde $8,500' },
      { t: 'Láser Fraccionado', d: 'Renovación profunda de textura, manchas, poros y cicatrices.', price: 'Desde $4,200' },
      { t: 'Peeling Médico', d: 'Exfoliación controlada que revela una piel renovada y uniforme.', price: 'Desde $1,800' },
      { t: 'Hidratación profunda', d: 'Limpieza profunda, exfoliación e hidratación intensa en una sesión.', price: 'Desde $1,500' },
    ],
    doctoraEyebrow: 'La especialista',
    doctoraBio: 'Dermatóloga con especialidad certificada, con formación en medicina estética avanzada. Cada protocolo se diseña a partir de un diagnóstico riguroso de su piel, priorizando resultados naturales y seguros.',
    certLabel: 'Certificación',
    cert: 'Especialidad en dermatología',
    formLabel: 'Formación',
    form: 'Medicina estética avanzada',
    resultsEyebrow: 'Espacio & resultados',
    resultsTitle: 'Un entorno pensado para su *confianza*.',
    testimonialsTitle: 'Lo que dicen nuestras pacientes',
    testimonials: [
      { q: 'La atención de la Dra. Rivas es de otro nivel. Me explicó cada paso y los resultados se ven *completamente naturales*.', name: 'Mariana G.', treat: 'Ácido hialurónico' },
      { q: 'Entrar al consultorio ya te transmite *confianza*. Tecnología impecable y un trato humano que se agradece.', name: 'Fernanda L.', treat: 'Láser fraccionado' },
      { q: 'Llevaba años con acné y por fin encontré un plan que funciona. Mi piel *cambió por completo*.', name: 'Daniela R.', treat: 'Protocolo antiacné' },
    ],
    faqEyebrow: 'Preguntas frecuentes',
    faqTitle: 'Resolvemos sus *dudas*',
    faq: [
      { q: '¿La valoración tiene costo?', a: 'La primera valoración es sin costo y sin compromiso. Realizamos un diagnóstico completo de su piel y diseñamos un plan personalizado.' },
      { q: '¿Los tratamientos son dolorosos?', a: 'Utilizamos anestesia tópica y técnicas de mínima molestia. La mayoría de los pacientes describen los procedimientos como muy tolerables.' },
      { q: '¿Cuánto duran los resultados?', a: 'Depende del tratamiento: la toxina botulínica dura de 4 a 6 meses, los rellenos de 9 a 18 meses y los bioestimuladores hasta 2 años.' },
      { q: '¿Puedo retomar mi rutina el mismo día?', a: 'Sí. La mayoría de nuestros tratamientos no requieren reposo y puede volver a sus actividades de inmediato con cuidados básicos.' },
      { q: '¿Qué métodos de pago aceptan?', a: 'Aceptamos efectivo, todas las tarjetas y planes a meses sin intereses con tarjetas participantes.' },
    ],
    agendarEyebrow: 'Agende su cita',
    agendarTitle: 'Reserve su *valoración*',
    namePh: 'Nombre completo',
    phonePh: 'Teléfono',
    confirmReady: 'Confirmar cita',
    confirmIncomplete: 'Elija día, hora y sus datos para continuar',
    agendarNote: 'Confirmamos su cita en minutos.',
    altContact: '¿Prefiere escribirnos?',
    dateHint: 'Seleccione una fecha disponible',
    weekdays: ['L', 'M', 'M', 'J', 'V', 'S', 'D'],
    locEyebrow: 'Visítenos',
    locTitle: 'Ubicación & *horarios*',
    addrLabel: 'Dirección',
    addr: 'Av. Central 200, piso 8|Distrito Centro',
    hoursLabel: 'Horarios',
    hours: 'Lun – Vie · 9:00 – 19:00|Sábado · 9:00 – 14:00',
    contactLabel: 'Contacto',
    mapAlt: 'Fachada de la clínica AURA: puerta de vidrio esmerilado entre muros de piedra caliza.',
    mapsLink: 'Abrir en Mapas',
    directions: 'Cómo llegar: a dos cuadras de la estación central, con estacionamiento para pacientes.',
    footerTagline: 'Medicina Estética & Dermatología',
    footerRights: '© 2026 AURA. Todos los derechos reservados.',
    portraitAlt: `Retrato de ${DOCTOR_NAME}`,
    confirmDone: 'Solicitud registrada. En una clínica real recibiría la confirmación en minutos. Es una demostración: no se envía nada.',
    dateLocale: 'es-MX',
  },
  en: {
    footBig: 'Reserve your free assessment.',
    nav: { servicios: 'Services', doctora: 'Doctor', resultados: 'Results', faq: 'FAQ', cta: 'Book appointment' },
    tagline: 'Aesthetic Medicine · Dermatology',
    enterBadge: 'Welcome',
    enterTitle: 'You have entered the *clinic*',
    enterDesc: 'A space designed for your wellbeing, technology and the expert care of your skin.',
    ctaBook: 'Book assessment',
    ctaTreat: 'View treatments',
    scrollHint: 'Scroll to enter',
    introEyebrow: 'Your skin, our science',
    introTitle: 'Personalized treatments with cutting-edge technology and a deeply *human* approach.',
    statsExp: 'years of experience',
    statsPat: 'patients treated',
    servicesTitle: 'Treatments, *tailored*',
    servicesNote: 'Free initial assessment',
    bookShort: 'Book →',
    services: [
      { t: 'Botulinum Toxin', d: 'Softens expression lines with millimetric precision and a natural look.', price: 'From $3,500' },
      { t: 'Hyaluronic Acid', d: 'Fillers and facial harmonization with a natural look and immediate results.', price: 'From $6,900' },
      { t: 'Biostimulators', d: 'Stimulate your own collagen for firm, dense and luminous skin.', price: 'From $8,500' },
      { t: 'Fractional Laser', d: 'Deep renewal of texture, spots, pores and scars.', price: 'From $4,200' },
      { t: 'Medical Peel', d: 'Controlled exfoliation that reveals renewed, even skin.', price: 'From $1,800' },
      { t: 'Deep hydration facial', d: 'Deep cleansing, exfoliation and intense hydration in a single session.', price: 'From $1,500' },
    ],
    doctoraEyebrow: 'The specialist',
    doctoraBio: 'Board-certified dermatologist, with training in advanced aesthetic medicine. Each protocol is designed from a rigorous diagnosis of your skin, prioritizing natural, safe results.',
    certLabel: 'Certification',
    cert: 'Specialty in dermatology',
    formLabel: 'Training',
    form: 'Advanced aesthetic medicine',
    resultsEyebrow: 'Space & results',
    resultsTitle: 'An environment built for your *confidence*.',
    testimonialsTitle: 'What our patients say',
    testimonials: [
      { q: "Dr. Rivas's care is on another level. She explained every step and the results look *completely natural*.", name: 'Mariana G.', treat: 'Hyaluronic acid' },
      { q: 'Just walking into the clinic gives you *confidence*. Impeccable technology and a human touch you appreciate.', name: 'Fernanda L.', treat: 'Fractional laser' },
      { q: 'I struggled with acne for years and finally found a plan that works. My skin *changed completely*.', name: 'Daniela R.', treat: 'Anti-acne protocol' },
    ],
    faqEyebrow: 'Frequently asked questions',
    faqTitle: 'We answer your *questions*',
    faq: [
      { q: 'Is the assessment free?', a: 'The first assessment is free and with no commitment. We run a full diagnosis of your skin and design a personalized plan.' },
      { q: 'Are the treatments painful?', a: 'We use topical anesthesia and minimal-discomfort techniques. Most patients describe the procedures as very tolerable.' },
      { q: 'How long do results last?', a: 'It depends on the treatment: botulinum toxin lasts 4 to 6 months, fillers 9 to 18 months and biostimulators up to 2 years.' },
      { q: 'Can I resume my routine the same day?', a: 'Yes. Most of our treatments require no downtime and you can return to your activities immediately with basic care.' },
      { q: 'What payment methods do you accept?', a: 'We accept cash, all cards and interest-free installment plans with participating cards.' },
    ],
    agendarEyebrow: 'Book your appointment',
    agendarTitle: 'Reserve your *assessment*',
    namePh: 'Full name',
    phonePh: 'Phone',
    confirmReady: 'Confirm appointment',
    confirmIncomplete: 'Pick a day, a time and your details to continue',
    agendarNote: 'We confirm your appointment within minutes.',
    altContact: 'Prefer to write to us?',
    dateHint: 'Select an available date',
    weekdays: ['M', 'T', 'W', 'T', 'F', 'S', 'S'],
    locEyebrow: 'Visit us',
    locTitle: 'Location & *hours*',
    addrLabel: 'Address',
    addr: '200 Market Street, Suite 8|Downtown District',
    hoursLabel: 'Hours',
    hours: 'Mon – Fri · 9:00 – 19:00|Saturday · 9:00 – 14:00',
    contactLabel: 'Contact',
    mapAlt: 'AURA clinic facade: frosted glass door between limestone walls.',
    mapsLink: 'Open in Maps',
    directions: 'Getting here: two blocks from the central station, with patient parking.',
    footerTagline: 'Aesthetic Medicine & Dermatology',
    footerRights: '© 2026 AURA. All rights reserved.',
    portraitAlt: `Portrait of ${DOCTOR_NAME_EN}`,
    confirmDone: 'Request recorded. At a real clinic you would get a confirmation within minutes. This is a demo: nothing is sent.',
    dateLocale: 'en-US',
  },
}

const navLink: CSSProperties = { display: 'inline-flex', alignItems: 'center', justifyContent: 'center', minHeight: 44, minWidth: 44, fontSize: 13, letterSpacing: '.06em', color: 'rgba(246,242,236,.68)', textDecoration: 'none' }

export default function AuraClient(props: { lang: DemoLang; have: string[] }) {
  return <LoopProvider><Aura {...props} /></LoopProvider>
}

function Aura({ lang, have }: { lang: DemoLang; have: string[] }) {
  const c = CONTENT[lang]
  // Recurso de Blender que puede no existir todavía: el nombre se cablea y, si falta, cae al siguiente sin pedir un 404.
  const pick = (...names: string[]) => names.find((n) => have.includes(`${n}.webp`)) ?? ''
  const bgDark = pick('au-fondo-vidrio-noche', 'au3d-seda-onda', 'au-capas-muro-d')
  const bgLight = pick('au-fondo-vidrio-marfil', 'au3d-lino-pliegue', 'au-entorno-producto')
  const slab = pick('au-losa-d', 'au-capas-muro-d')
  const slabM = pick('au-losa-m', 'au-capas-muro-m')
  const skinPhoto = pick('au-foto-piel-macro-luz', 'au-trat-peeling')
  const u = (n: string, w = 1440) => (n ? optimized(AUP(n), w) : '')
  const rootEl = useRef<HTMLDivElement>(null)
  const headEl = useRef<HTMLElement>(null)
  const heroEl = useRef<HTMLElement>(null)
  const stageEl = useRef<HTMLDivElement>(null)
  const setDoor = useRef<((d: number) => void) | null>(null)

  const [treat, setTreat] = useState(-1)
  useDgLive(rootEl)
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    // Las CSS vars del portal (--accent, --door, --p, --fly, --heroText, --enterText, --flare,
    // --mx, --my) se escriben en el ROOT propio de la demo, no en document.documentElement (:root
    // global). Se heredan igual a todos los descendientes —que son quienes las leen— y se van con
    // el elemento al desmontar, así no quedan pegadas en :root tras un soft-nav a otra ruta.
    const host = rootEl.current
    if (!host) return
    const r = host.style
    r.setProperty('--accent', ACCENT)

    // Tono de la cabecera según la sección que queda bajo ella: las secciones claras llevan data-hd="paper".
    const paperUnder = () => {
      const hd = headEl.current
      if (!hd) return false
      const y = hd.offsetHeight / 2
      const el = document.elementsFromPoint(window.innerWidth / 2, y).find((e) => !hd.contains(e))
      return !!el?.closest('[data-hd="paper"]')
    }

    // Reduced-motion: sin portal animado. Estado "entrado" estático (puertas abiertas + CTA) y
    // colapsa el track a una pantalla para no dejar 340svh de scroll vacío. Sin listeners.
    if (isStill()) {
      if (heroEl.current) heroEl.current.style.height = '100svh'
      r.setProperty('--door', '1'); r.setProperty('--doorText', '0'); r.setProperty('--p', '1'); r.setProperty('--fly', String(IMMERSION))
      r.setProperty('--heroText', '0'); r.setProperty('--enterText', '1'); r.setProperty('--flare', '0.3')
      const tone = () => headEl.current?.setAttribute('data-tone', paperUnder() ? 'paper' : 'dark')
      tone()
      window.addEventListener('scroll', tone, { passive: true })
      return () => window.removeEventListener('scroll', tone)
    }

    let ticking = false
    const updateScene = () => {
      const t = heroEl.current
      if (!t) return
      // Altura del stage sticky REAL (px), no window.innerHeight: en mobile la barra de URL
      // cambia innerHeight a mitad de scroll y desincroniza el progreso → la puerta "saltaba".
      // El stage usa svh (constante), así este valor no cambia durante el scroll.
      const stageH = stageEl.current?.offsetHeight || window.innerHeight
      const total = t.offsetHeight - stageH
      const scrolled = Math.min(Math.max(-t.getBoundingClientRect().top, 0), Math.max(total, 1))
      const p = total > 0 ? scrolled / total : 0
      const ease = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2
      const clamp = (x: number) => Math.max(0, Math.min(1, x))
      r.setProperty('--p', p.toFixed(4))
      // Sobre la puerta beige: cabecera transparente con tinta oscura. El marrón entra escalonado (--hd-k, p 0.30→0.42) en vez de saltar.
      const hk = clamp((p - 0.3) / 0.12)
      headEl.current?.style.setProperty('--hd-k', hk.toFixed(3))
      headEl.current?.setAttribute('data-tone', hk < 0.5 ? 'light' : paperUnder() ? 'paper' : 'dark')
      r.setProperty('--fly', (ease * IMMERSION).toFixed(1))
      const door = clamp((p - 0.42) / 0.24)
      r.setProperty('--door', door.toFixed(4))
      r.setProperty('--doorText', (1 - clamp((p - 0.36) / 0.1)).toFixed(4))
      setDoor.current?.(door)
      r.setProperty('--heroText', (1 - clamp(p / 0.3)).toFixed(4))
      r.setProperty('--enterText', clamp((p - 0.66) / 0.22).toFixed(4))
      r.setProperty('--flare', clamp((p - 0.5) / 0.3).toFixed(4))
    }
    const onScroll = () => {
      if (ticking) return
      ticking = true
      requestAnimationFrame(() => { updateScene(); ticking = false })
    }
    const onMove = (e: MouseEvent) => {
      r.setProperty('--mx', ((e.clientX / window.innerWidth - 0.5) * 2).toFixed(3))
      r.setProperty('--my', ((e.clientY / window.innerHeight - 0.5) * 2).toFixed(3))
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    window.addEventListener('mousemove', onMove, { passive: true })
    updateScene()

    let io: IntersectionObserver | undefined
    const cleanups: (() => void)[] = []
    if (rootEl.current) {
      const els = [...rootEl.current.querySelectorAll<HTMLElement>('[data-reveal]')]
      els.forEach((el) => {
        el.style.opacity = '0'
        el.style.transform = 'translateY(30px)'
        el.style.transition = 'opacity .9s cubic-bezier(.16,1,.3,1), transform .9s cubic-bezier(.16,1,.3,1)'
      })
      io = new IntersectionObserver((ents) => {
        ents.forEach((en) => {
          if (en.isIntersecting) {
            ;(en.target as HTMLElement).style.opacity = '1'
            ;(en.target as HTMLElement).style.transform = 'none'
            io!.unobserve(en.target)
          }
        })
      }, { threshold: 0.12 })
      els.forEach((el) => io!.observe(el))
      // Fachada: entra con un zoom lento (scale 1.06 → 1, 1,2 s) al llegar a pantalla.
      const zoom = rootEl.current.querySelector<HTMLElement>('[data-zoom]')
      if (zoom) {
        zoom.style.transform = 'scale(1.06)'; zoom.style.transition = 'transform 1.2s cubic-bezier(.16,1,.3,1)'
        const zo = new IntersectionObserver(([en]) => { if (en.isIntersecting) { zoom.style.transform = 'none'; zo.disconnect() } }, { threshold: 0.2 })
        zo.observe(zoom.parentElement!)
        cleanups.push(() => zo.disconnect())
      }
    }

    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      window.removeEventListener('mousemove', onMove)
      io?.disconnect()
      cleanups.forEach((f) => f())
    }
  }, [])

  return (
    <div ref={rootEl} id="top" style={{ position: 'relative', background: '#f6f2ec', fontFamily: "var(--font-manrope),system-ui,sans-serif", color: '#191b1f' }}>
      <style>{`
        @keyframes auDoorTrack { from { letter-spacing: .34em; padding-left: .34em; opacity: .0; } to { letter-spacing: .26em; padding-left: .26em; opacity: 1; } }
        .au-door-logo { animation: auDoorTrack .9s cubic-bezier(.16,1,.3,1) both; }
        @media (prefers-reduced-motion: reduce) { .au-door-logo { animation: none; } }
        @keyframes auraSpin { to { transform: rotate(360deg); } }
        @keyframes scrollDot { 0%{ transform:translateY(0); opacity:0;} 30%{opacity:1;} 70%{opacity:1;} 100%{ transform:translateY(20px); opacity:0;} }
        @keyframes waRing { 0%{ transform:scale(1); opacity:.55;} 100%{ transform:scale(1.9); opacity:0;} }
        .au-dk .au-ac { --ac: #e8cd9a; }
        .au-ic { display: block; width: 18px; height: 18px; background: currentColor; -webkit-mask: var(--m) center/contain no-repeat; mask: var(--m) center/contain no-repeat; }
        .au-hd { padding: 16px 34px; background: rgba(38,27,14,calc(.6 * var(--hd-k, 1))); backdrop-filter: blur(10px); -webkit-backdrop-filter: blur(10px); border-bottom: 1px solid rgba(232,205,154,.14); transition: background .35s, border-color .35s; }
        .au-hd-fg { color: #f6f2ec; transition: color .35s, background .35s; }
        .au-hd-btn { background: rgba(38,27,14,.35); }
        .au-hd[data-tone=light] { background: rgba(38,27,14,calc(.6 * var(--hd-k, 0))); backdrop-filter: blur(calc(10px * var(--hd-k, 0))); -webkit-backdrop-filter: blur(calc(10px * var(--hd-k, 0))); border-bottom-color: rgba(232,205,154,calc(.14 * var(--hd-k, 0))); }
        .au-hd[data-tone=light] .au-hd-fg { color: #2b2419 !important; }
        .au-hd[data-tone=light] .au-hd-btn { background: rgba(251,248,242,.55); }
        .au-hd[data-tone=paper] { background: rgba(246,242,236,.9); backdrop-filter: blur(14px); -webkit-backdrop-filter: blur(14px); border-bottom-color: rgba(43,36,25,.1); }
        .au-hd[data-tone=paper] .au-hd-fg { color: #2b2419 !important; }
        .au-hd[data-tone=paper] .au-hd-btn { background: rgba(251,248,242,.55); }
        .au-door-sub { --sub-ls: .08em; --sub-gap: 24px; --sub-w: 94vw; } /* ≤360: cada mitad en 1 línea y dentro del cristal (11 px, sin tracking) */
        @media (max-width: 360px) { .au-door-sub { font-size: 11px !important; letter-spacing: 0 !important; } }
        .au-door-logo { transform: translateX(-3px); }
        .au-door-logo .au-door-r { margin-left: 28px; } /* móvil: el poste (≈23 px) cae en el hueco entre U y R con aire a cada lado */
        @media (min-width: 668px) { .au-door-logo { transform: none; } .au-door-logo .au-door-r { margin-left: 0; } }
        @media (min-width: 361px) { .au-door-sub { --sub-ls: .1em; --sub-gap: 30px; --sub-w: min(92vw, 44em); } }
        @media (min-width: 668px) { .au-door-sub { --sub-ls: clamp(.24em, .9vw, .34em); --sub-gap: clamp(48px, 3.6vw, 56px); --sub-w: min(88vw, 44em); } } /* poste de las puertas ≈ 23 px: ≥ 12 px de aire a cada lado */
        .au-hint { padding: 0; }
        @media (min-width: 668px) { .au-hint { padding: 10px 18px 9px; border-radius: 100px; background: rgba(38,27,14,.72); -webkit-backdrop-filter: blur(8px); backdrop-filter: blur(8px); } .au-hint .au-hint-t { color: #fbf8f2 !important; text-shadow: none !important; } .au-hint .au-hint-m { display: none; } }
        @media (max-width: 400px) { .au-hd { padding-inline: 14px; } .au-hd .au-logo { width: 118px; } .au-hd-cta { padding: 0 14px !important; } }
        @media (max-width: 340px) { .au-hd .au-logo { width: 104px; } .au-hd-cta { padding: 0 11px !important; letter-spacing: .03em !important; } }
        .au-logo { display: block; width: 170px; height: 34px; background: currentColor; -webkit-mask: url(/demos/aura/au-logo-lujo.svg) left center/contain no-repeat; mask: url(/demos/aura/au-logo-lujo.svg) left center/contain no-repeat; }
        .au-sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
      `}</style>

      {/* HEADER */}
      <header ref={headEl} data-tone="light" className="au-hd" style={{ position: 'fixed', top: 0, left: 0, right: 0, zIndex: 60, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <a href="#top" aria-label="AURA" className="au-hd-fg" style={{ display: 'flex', alignItems: 'center', textDecoration: 'none', minHeight: 44 }}>
          <span aria-hidden className="au-logo" />
        </a>
        {/* Navegación inline (desktop) */}
        <nav className="dnav-hide" style={{ display: 'flex', gap: 28, alignItems: 'center' }}>
          <a href="#servicios" className="au-hd-fg" style={navLink}>{c.nav.servicios}</a>
          <a href="#doctora" className="au-hd-fg" style={navLink}>{c.nav.doctora}</a>
          <a href="#resultados" className="au-hd-fg" style={navLink}>{c.nav.resultados}</a>
          <a href="#faq" className="au-hd-fg" style={navLink}>{c.nav.faq}</a>
          <a href="#agendar" style={{ fontSize: 13, letterSpacing: '.08em', color: '#0a0d12', background: ACCENT, minHeight: 44, padding: '0 20px', borderRadius: 100, textDecoration: 'none', fontWeight: 600, display: 'inline-flex', alignItems: 'center' }}>{c.nav.cta}</a>
        </nav>
        {/* Menú hamburguesa (móvil) */}
        <div className="dnav-only" style={{ position: 'relative', alignItems: 'center', gap: 10 }}>
          <a href="#agendar" className="au-hd-cta" style={{ fontSize: 13, letterSpacing: '.06em', color: '#0a0d12', background: ACCENT, minHeight: 44, padding: '0 18px', borderRadius: 100, textDecoration: 'none', fontWeight: 600, display: 'inline-flex', alignItems: 'center' }}>{lang === 'es' ? 'Reservar' : 'Book'}</a>
          <button
            className="au-hd-fg au-hd-btn"
            onClick={() => setMenuOpen((s) => !s)}
            aria-label={lang === 'es' ? 'Menú' : 'Menu'}
            aria-expanded={menuOpen}
            style={{ width: 44, height: 44, borderRadius: 100, border: `1px solid ${ACCENT}66`, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 19, lineHeight: 1 }}
          >
            <span aria-hidden className="au-ic" style={{ '--m': `url(/demos/aura/${menuOpen ? 'au-ic-close' : 'au-ic-menu'}.svg)` } as CSSProperties} />
          </button>
          {menuOpen && <div onClick={() => setMenuOpen(false)} style={{ position: 'fixed', inset: 0, zIndex: 69 }} />}
          {menuOpen && (
            <div style={{ position: 'absolute', top: 54, right: 0, minWidth: 220, background: 'rgba(14,17,22,.98)', border: `1px solid ${ACCENT}33`, borderRadius: 16, boxShadow: '0 26px 56px -20px rgba(0,0,0,.7)', padding: 10, zIndex: 70, display: 'flex', flexDirection: 'column', gap: 2 }}>
              <a href="#servicios" onClick={() => setMenuOpen(false)} style={{ ...navLink, padding: '13px 14px', borderRadius: 10 }}>{c.nav.servicios}</a>
              <a href="#doctora" onClick={() => setMenuOpen(false)} style={{ ...navLink, padding: '13px 14px', borderRadius: 10 }}>{c.nav.doctora}</a>
              <a href="#resultados" onClick={() => setMenuOpen(false)} style={{ ...navLink, padding: '13px 14px', borderRadius: 10 }}>{c.nav.resultados}</a>
              <a href="#faq" onClick={() => setMenuOpen(false)} style={{ ...navLink, padding: '13px 14px', borderRadius: 10 }}>{c.nav.faq}</a>
              <a href="#agendar" onClick={() => setMenuOpen(false)} style={{ fontSize: 13, letterSpacing: '.08em', color: '#0a0d12', background: ACCENT, padding: '13px 20px', borderRadius: 100, textDecoration: 'none', fontWeight: 600, textAlign: 'center', marginTop: 6 }}>{c.nav.cta}</a>
            </div>
          )}
        </div>
      </header>

      <main id="main">
      {/* HERO PORTAL */}
      <section ref={heroEl} style={{ position: 'relative', height: '340svh', background: '#080b0f' }}>
        <div ref={stageEl} style={{ position: 'sticky', top: 0, height: '100svh', overflow: 'hidden', background: '#0e1116' }}>
          <Puertas setDoor={setDoor} />
          <div style={{ position: 'absolute', inset: 0, opacity: 'var(--doorText,1)' as unknown as number, pointerEvents: 'none' }}>
            <DoorText tagline={c.tagline} />
          </div>

          <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', background: 'radial-gradient(46% 50% at 50% 46%, rgba(255,255,255,.7), rgba(255,255,255,0) 72%)', opacity: 'var(--flare,0)' as unknown as number }} />
          <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', background: 'radial-gradient(100% 100% at 50% 50%, rgba(5,7,10,0) 45%, rgba(5,7,10,.72) 100%)' }} />

          <div style={{ position: 'absolute', left: 0, right: 0, bottom: 40, display: 'flex', justifyContent: 'center', pointerEvents: 'none', opacity: 'var(--heroText,1)' as unknown as number }}>
            <div className="au-hint" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 11 }}>
            <span className="au-hint-t" style={{ fontSize: 12, letterSpacing: '.16em', color: '#2b2419', fontWeight: 600, textTransform: 'uppercase', textShadow: '0 0 12px rgba(251,248,242,.9), 0 0 2px rgba(251,248,242,.8)' }}>{c.scrollHint}</span>
            <div className="au-hint-m" style={{ width: 26, height: 44, border: '1px solid rgba(43,36,25,.7)', borderRadius: 16, position: 'relative' }}>
              <span className="au-hint-d" style={{ position: 'absolute', left: '50%', top: 8, transform: 'translateX(-50%)', width: 4, height: 8, borderRadius: 3, background: '#2b2419', animation: 'scrollDot 1.8s ease-in-out infinite' }} />
            </div>
            </div>
          </div>

          <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: '0 24px', opacity: 'var(--enterText,0)' as unknown as number, background: 'radial-gradient(closest-side at 50% 50%, rgba(246,242,236,.9), rgba(246,242,236,.6) 55%, rgba(246,242,236,0)) center/min(100vw,920px) 86% no-repeat' }}>
            <div style={{ fontSize: 12, letterSpacing: '.28em', color: '#7d5f2a', textTransform: 'uppercase', marginBottom: 16 }}>{c.enterBadge}</div>
            <h1 style={{ fontFamily: "var(--f-marcellus),serif", fontSize: 'clamp(34px,5.5vw,64px)', lineHeight: 1.05, color: '#2b2419', margin: 0, maxWidth: '14ch', textWrap: 'balance' }}>{accent(c.enterTitle)}</h1>
            <p style={{ maxWidth: 400, fontSize: 15, lineHeight: 1.7, color: '#6a5c44', margin: '20px auto 0', padding: '0 24px' }}>{c.enterDesc}</p>
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 14, marginTop: 34 }}>
              <a href="#agendar" style={{ fontSize: 13, letterSpacing: '.05em', color: '#f6f2ec', background: '#2b2419', padding: '14px clamp(18px,5vw,26px)', borderRadius: 100, textDecoration: 'none', fontWeight: 600 }}>{c.ctaBook}</a>
              <a href="#servicios" style={{ fontSize: 13, letterSpacing: '.05em', color: '#2b2419', background: 'transparent', border: '1px solid rgba(43,36,25,.35)', padding: '14px clamp(18px,5vw,26px)', borderRadius: 100, textDecoration: 'none', fontWeight: 500 }}>{c.ctaTreat}</a>
            </div>
          </div>
        </div>
      </section>

      {/* INTRO STRIP */}
      <section data-hd="paper" style={{ background: '#f6f2ec', padding: '96px 34px 40px' }}>
        <div data-reveal style={{ maxWidth: 1180, margin: '0 auto' }}>
          <div style={{ maxWidth: 640 }}>
            <div style={{ fontSize: 12, letterSpacing: '.28em', color: '#7d5f2a', textTransform: 'uppercase', marginBottom: 18 }}>{c.introEyebrow}</div>
            <h2 style={{ fontFamily: "var(--f-marcellus),serif", fontSize: 'clamp(30px,4vw,50px)', lineHeight: 1.12, color: '#20211f', margin: '0 0 34px', textWrap: 'balance' as CSSProperties['textWrap'] }}>{accent(c.introTitle)}</h2>
            <div style={{ display: 'flex', gap: 44 }}>
              <div><div style={{ fontFamily: "var(--f-marcellus),serif", fontSize: 42, color: '#20211f' }}>12+</div><div style={{ fontSize: 13, color: '#5d6470', marginTop: 4 }}>{c.statsExp}</div></div>
              <div><div style={{ fontFamily: "var(--f-marcellus),serif", fontSize: 42, color: '#20211f' }}>8k+</div><div style={{ fontSize: 13, color: '#5d6470', marginTop: 4 }}>{c.statsPat}</div></div>
            </div>
          </div>
        </div>
      </section>

      {/* LA PIEL POR CAPAS (3D procedural con póster) */}
      <SkinSection lang={lang} treatments={c.services} />

      <Tratamientos lang={lang} title={c.servicesTitle} note={c.servicesNote} items={c.services} images={SERVICE_IMG} durations={SERVICE_META.map((m) => m.dur)} onPick={setTreat} />

      <Doctora lang={lang} name={lang === 'es' ? DOCTOR_NAME : DOCTOR_NAME_EN} eyebrow={c.doctoraEyebrow} bio={c.doctoraBio} portrait={AUP('au-doctora')} alt={c.portraitAlt} certLabel={c.certLabel} cert={c.cert} formLabel={c.formLabel} form={c.form} bg={u(bgDark, 1920)} />

      <Resultados lang={lang} photo={u(skinPhoto, 1200)} gallery={GALLERY_IMG.map((g) => AU(g.src, 640))} galleryTitle={c.resultsTitle}>
        <Quotes title={c.testimonialsTitle} items={c.testimonials} lang={lang} />
      </Resultados>

      <Faq lang={lang} portrait={AUP('au-doctora')} doctor={lang === 'es' ? DOCTOR_NAME : DOCTOR_NAME_EN} phone={PHONE} hoursLabel={c.hoursLabel} hours={c.hours} eyebrow={c.faqEyebrow} title={c.faqTitle} items={c.faq} bg={u(bgDark, 1920)} sep="/demos/aura/svg/au-separador-hoja-fina.svg" />

      <Reserva lang={lang} c={c} services={c.services.map((s) => s.t)} treat={treat} onTreat={setTreat} doctor={lang === 'es' ? DOCTOR_NAME : DOCTOR_NAME_EN} phone={PHONE} bg={u(bgLight, 1920)} bgM={u(pick('au-fondo-vidrio-m'), 828)} />

      </main>

      <Cierre lang={lang} c={c} phone={PHONE} facade={AUP('au-fachada')} slab={u(slab, 1920)} slabM={u(slabM, 828)} />

    </div>
  )
}

function Quotes({ title, items, lang }: { title: string; items: { q: string; name: string; treat: string }[]; lang: DemoLang }) {
  const [i, setI] = useState(0)
  const [paused, setPaused] = useState(false)
  useEffect(() => {
    if (paused || isStill()) return
    const id = window.setInterval(() => setI((v) => (v + 1) % items.length), 6000)
    return () => window.clearInterval(id)
  }, [paused, items.length, i])
  return (
    <div data-reveal>
      <div style={{ fontSize: 12, letterSpacing: '.28em', color: '#7d5f2a', textTransform: 'uppercase', marginBottom: 36 }}>{title}</div>
      <div style={{ display: 'grid' }} role="group" aria-live={paused ? 'polite' : 'off'}>
        {items.map((t, k) => (
          <figure key={k} aria-hidden={k !== i} style={{ gridArea: '1/1', margin: 0, opacity: k === i ? 1 : 0, transform: k === i ? 'none' : 'translateY(14px)', transition: 'opacity .6s cubic-bezier(.23,1,.32,1), transform .6s cubic-bezier(.23,1,.32,1)', pointerEvents: k === i ? 'auto' : 'none' }}>
            <blockquote style={{ margin: 0, fontFamily: 'var(--f-marcellus),serif', fontSize: 'clamp(26px,3vw,40px)', lineHeight: 1.22, color: '#20211f', maxWidth: '26em', textWrap: 'balance' as CSSProperties['textWrap'] }}>&ldquo;{accent(t.q)}&rdquo;</blockquote>
            <figcaption style={{ marginTop: 26, fontSize: 14, color: '#4a4f55' }}><span style={{ fontFamily: 'var(--f-marcellus),serif', fontSize: 18, color: '#20211f' }}>{t.name}</span> · {t.treat}</figcaption>
          </figure>
        ))}
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginTop: 28 }}>
        {items.map((_, k) => (
          <button key={k} type="button" aria-label={`${lang === 'es' ? 'Testimonio' : 'Testimonial'} ${k + 1}`} aria-pressed={k === i} onClick={() => setI(k)} style={{ minWidth: 44, minHeight: 44, background: 'none', border: 0, cursor: 'pointer', fontSize: 12, letterSpacing: '.14em', fontWeight: 600, color: k === i ? '#20211f' : '#5d6470', borderBottom: `1px solid ${k === i ? '#7d5f2a' : 'transparent'}`, fontFamily: 'var(--font-manrope),sans-serif' }}>{String(k + 1).padStart(2, '0')}</button>
        ))}
        <button type="button" onClick={() => setPaused((v) => !v)} aria-pressed={paused} style={{ minHeight: 44, padding: '0 14px', background: 'none', border: 0, cursor: 'pointer', fontSize: 12, letterSpacing: '.08em', color: '#5d6470', fontFamily: 'var(--font-manrope),sans-serif' }}>{paused ? (lang === 'es' ? 'Reanudar' : 'Play') : (lang === 'es' ? 'Pausa' : 'Pause')}</button>
      </div>
    </div>
  )
}

function DoorText({ tagline }: { tagline: string }) {
  // «AURA» marfil con sombra cálida sobre el vidrio esmerilado; el subtítulo va en tinta bronce oscura (contraste medido ≥ 4.5:1), sin sombra. El bloque queda por encima de las manijas.
  // Subtítulo en dos mitades a cada lado del poste central de las puertas (hueco --sub-gap ≥ 24 px, centrado en el eje).
  const [left, ...rest] = tagline.split(' · ')
  const right = rest.join(' · ')
  return (
    <div style={{ position: 'absolute', left: '50%', top: '29%', transform: 'translateX(-50%)', textAlign: 'center', whiteSpace: 'nowrap', pointerEvents: 'none' }}>
      <div className="au-door-logo" style={{ position: 'relative', fontFamily: "var(--f-marcellus),serif", fontSize: 'clamp(48px,7.6vw,126px)', letterSpacing: '.26em', paddingLeft: '.26em', color: '#fbf8f2', lineHeight: 1, textShadow: '0 1px 2px rgba(30,22,12,.5), 0 4px 30px rgba(30,22,12,.5), 0 0 60px rgba(30,22,12,.3)' }}>AU<span className="au-door-r">RA</span></div>
      <div className="au-door-sub" style={{ position: 'relative', marginTop: 16, marginInline: 'auto', width: 'var(--sub-w)', display: 'grid', gridTemplateColumns: '1fr 1fr', columnGap: 'var(--sub-gap)', whiteSpace: 'normal', lineHeight: 1.9, fontSize: 'clamp(12px,1.3vw,15px)', letterSpacing: 'var(--sub-ls)', color: '#342718', textTransform: 'uppercase', fontWeight: 600 }}>
        <span data-sub="l" style={{ textAlign: 'right', marginRight: 'calc(-1 * var(--sub-ls))' }}>{left}</span>
        <span data-sub="r" style={{ textAlign: 'left' }}>{right}</span>
      </div>
    </div>
  )
}
