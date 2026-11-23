'use client'
import { useEffect, useRef, useState } from 'react'
import { m, useReducedMotion } from 'framer-motion'
import { useTranslations } from 'next-intl'
import { Search, PenTool, Code2, Rocket, TrendingUp, type LucideIcon } from 'lucide-react'
import { fadeInUp, staggerContainer } from '@/lib/motion'

type Step = { num: string; title: string; desc: string }

// Un icono real por paso (Discovery/Design/Build/Launch/Scale, en.json process.steps) — feedback
// directo del dueño 2026-11-22: "no veo animación" sobre esta sección. El defecto real no era
// que faltara movimiento (el pin + el cambio de color del número ya existían), era que el único
// indicador de progreso cambiaba 2px de borde: imperceptible. El icono, la barra de progreso de
// abajo y el relleno de la línea conectora dan 3 señales grandes en vez de 1 pequeña.
const STEP_ICONS: LucideIcon[] = [Search, PenTool, Code2, Rocket, TrendingUp]

export default function Process() {
  const t = useTranslations('process')
  const steps = t.raw('steps') as Step[]

  const reduce = useReducedMotion()
  const sectionRef = useRef<HTMLDivElement>(null)
  const stepsRef = useRef<HTMLDivElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const [activeStep, setActiveStep] = useState(0)

  // Cada paso que cruza el medio del viewport se enciende (direccion-visual.md § 8.6),
  // independiente del pin de GSAP: funciona igual en el stack vertical de móvil y en el pin
  // horizontal de escritorio, y no pelea con `matchMedia()` de abajo.
  useEffect(() => {
    const stepEls = stepsRef.current?.querySelectorAll<HTMLElement>('[data-step-index]')
    if (!stepEls || !stepEls.length) return
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveStep(Number((entry.target as HTMLElement).dataset.stepIndex))
          }
        })
      },
      { threshold: 0, rootMargin: '-45% 0px -45% 0px' }
    )
    stepEls.forEach((s) => io.observe(s))
    return () => io.disconnect()
  }, [])

  // GSAP se importa DENTRO del efecto, no arriba del archivo. Es la única sección que lo usa y
  // es la novena de la home: importándolo estático, los ~118 kB de gsap + ScrollTrigger viajaban
  // en el bundle inicial de TODA la landing, aunque el visitante no bajara nunca hasta acá.
  // El HTML de los pasos se sigue sirviendo igual (SEO intacto: esto solo mueve CUÁNDO baja la
  // librería de animación, no el contenido).
  //
  // El QUÉ hace el pin no cambió: lo decide `gsap.matchMedia()`, igual que antes. Eso importa —
  // matchMedia de GSAP escucha el resize y monta/desmonta la animación al cruzar el breakpoint
  // solo. Una versión previa lo reemplazó por un `window.matchMedia().matches` de una sola vez y
  // rompía al redimensionar: de móvil a escritorio el pin no arrancaba nunca, y de escritorio a
  // móvil quedaba pegado recortando las cards. Rotar un teléfono cruza ese límite (390px vertical
  // vs 844px horizontal), así que no era un caso raro.
  //
  // El único gate propio es CUÁNDO se pide la librería: un listener de ancho (para no bajarla en
  // teléfonos que nunca la van a usar) más un IntersectionObserver (para no bajarla si el
  // visitante no llega hasta acá).
  useEffect(() => {
    const el = sectionRef.current
    if (!el) return

    let cancelado = false
    let limpiar: (() => void) | undefined
    let cargando = false

    const cargar = async () => {
      if (cargando || cancelado) return
      cargando = true
      const [{ default: gsap }, { ScrollTrigger }] = await Promise.all([
        import('gsap'),
        import('gsap/ScrollTrigger'),
      ])
      if (cancelado || !sectionRef.current || !stepsRef.current || !containerRef.current) return

      // Si el salto de scroll (ancla directa como #about, o "atrás" del navegador) ya dejó al
      // visitante MÁS ABAJO que esta sección antes de que llegáramos a este punto, crear el pin
      // ahora es la causa real del bug: GSAP inserta un "pin-spacer" que alarga el documento en
      // el lugar donde vive Process, y esa altura nueva se suma DEBAJO del scroll ya fijado por
      // el navegador — el resultado es que el scrollY que antes caía en #about ahora cae dentro
      // del spacer nuevo de Process, y el pin lo atrapa ahí mostrando el último paso. Si la
      // sección ya quedó completamente arriba del viewport, no hay pin que montar: el visitante
      // no va a volver a cruzarla.
      if (sectionRef.current.getBoundingClientRect().bottom <= 0) return

      gsap.registerPlugin(ScrollTrigger)

      const ctx = gsap.context(() => {
        // El pin + scroll horizontal SOLO en ≥768px Y con movimiento permitido. En móvil el pin
        // con 100vh se rompe con la barra dinámica y recorta las cards; con prefers-reduced-motion
        // el scroll-hijack es desorientador → en ambos casos los pasos van en stack vertical.
        // matchMedia de GSAP revierte solo al salir de la condición.
        const mm = gsap.matchMedia()
        mm.add('(min-width: 768px) and (prefers-reduced-motion: no-preference)', () => {
          if (!sectionRef.current || !stepsRef.current || !containerRef.current) return

          const totalWidth = stepsRef.current.scrollWidth
          const viewportWidth = containerRef.current.offsetWidth
          const scrollDistance = totalWidth - viewportWidth

          const tl = gsap.timeline({
            scrollTrigger: {
              trigger: sectionRef.current,
              start: 'top top',
              end: `+=${scrollDistance + 200}`,
              pin: true,
              scrub: 1,
              anticipatePin: 1,
              invalidateOnRefresh: true,
            },
          })
          tl.to(stepsRef.current, { x: -scrollDistance, ease: 'none' })
        })
      }, sectionRef)
      limpiar = () => ctx.revert()
    }

    // Se pide gsap cuando la sección se acerca Y la ventana es lo bastante ancha. El listener de
    // `change` cubre el resize/rotación: si el visitante empieza angosto y agranda, se pide ahí.
    const anchoOk = window.matchMedia('(min-width: 768px)')
    let cerca = false
    const intentar = () => { if (cerca && anchoOk.matches) cargar() }

    const io = new IntersectionObserver(
      (entries) => { if (entries.some((e) => e.isIntersecting)) { cerca = true; io.disconnect(); intentar() } },
      { rootMargin: '800px' }
    )
    io.observe(el)
    anchoOk.addEventListener('change', intentar)

    return () => {
      cancelado = true
      io.disconnect()
      anchoOk.removeEventListener('change', intentar)
      limpiar?.()
    }
  }, [])

  const progressPct = steps.length > 1 ? (activeStep / (steps.length - 1)) * 100 : 0

  return (
    <section
      ref={sectionRef}
      id="process"
      className="relative overflow-hidden md:min-h-[100dvh] border-y"
      style={{ background: 'var(--color-white)', borderColor: 'var(--color-line)' }}
    >
      <div className={`relative z-10 flex flex-col py-16 lg:py-20 ${reduce ? '' : 'md:h-[100dvh] md:py-16'}`}>
        {/* Header + barra de progreso: la barra es la señal de animación grande y legible que
            faltaba — se llena con el scroll, sincronizada con `activeStep`, visible de un
            vistazo sin tener que leer el color de un borde de 2px. */}
        <m.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-100px' }}
          className="w-full max-w-3xl mb-8 px-4 sm:px-6 lg:px-8 mx-auto space-y-4 shrink-0"
        >
          <m.h2
            variants={fadeInUp}
            className="font-display-l text-4xl sm:text-5xl"
            style={{ color: 'var(--color-ink-900)' }}
          >
            {t('title')}
          </m.h2>

          <m.p variants={fadeInUp} className="text-lg" style={{ color: 'var(--color-ink-600)' }}>
            {t('subtitle')}
          </m.p>
        </m.div>

        <div className="w-full max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 mb-10 shrink-0" aria-hidden="true">
          <div className="h-1.5 w-full rounded-full overflow-hidden" style={{ background: 'var(--color-line)' }}>
            <div
              className="h-full rounded-full transition-[width] duration-500 ease-out"
              style={{ width: `${progressPct}%`, background: 'var(--color-indigo-600)' }}
            />
          </div>
          <div className="flex justify-between mt-2 text-xs font-semibold" style={{ color: 'var(--color-ink-600)' }}>
            <span>{steps[activeStep]?.title}</span>
            <span style={{ color: 'var(--color-indigo-700)' }}>{activeStep + 1} / {steps.length}</span>
          </div>
        </div>

        {/* Horizontal scroll container */}
        <div ref={containerRef} className={`flex-1 flex items-center ${reduce ? '' : 'md:overflow-hidden'}`}>
          <div ref={stepsRef} className={`flex flex-col items-stretch gap-6 px-4 sm:px-6 lg:px-8 will-change-transform ${reduce ? '' : 'md:flex-row md:gap-0'}`}>
            {/* Left padding */}
            <div className={`${reduce ? 'hidden' : 'hidden md:block'} shrink-0 w-[8vw]`} />

            {steps.map((step, i) => {
              const isActive = activeStep === i
              const isDone = i < activeStep
              const isLast = i === steps.length - 1
              const Icon = STEP_ICONS[i] ?? Search

              return (
                <div
                  key={step.num}
                  data-step-index={i}
                  className={`flex items-center w-full ${reduce ? '' : 'md:w-auto md:shrink-0'}`}
                >
                  {/* Step card: el paso activo se eleva y pasa a fondo blanco — contraste claro
                      contra sus vecinos en porcelana, no solo un borde más oscuro. */}
                  <div
                    className="w-full md:w-[360px] rounded-3xl border p-8 flex flex-col gap-4 cursor-default transition-all duration-300"
                    style={{
                      borderColor: isActive ? 'var(--color-indigo-600)' : 'var(--color-line)',
                      background: isActive ? 'var(--color-white)' : 'var(--color-porcelain)',
                      boxShadow: isActive
                        ? '0 20px 40px -16px rgb(27 25 64 / 0.22)'
                        : '0 1px 2px rgb(27 25 64 / 0.06)',
                      transform: isActive && !reduce ? 'translateY(-6px) scale(1.02)' : 'none',
                    }}
                  >
                    <div className="flex items-center justify-between">
                      {/* Número: relleno sólido índigo cuando está activo, no solo borde — el
                          mismo cambio de antes pero con suficiente área para notarse. */}
                      <div
                        className="w-14 h-14 rounded-2xl flex items-center justify-center font-display font-extrabold text-lg transition-colors duration-300"
                        style={{
                          background: isActive ? 'var(--color-indigo-600)' : 'var(--color-white)',
                          border: isActive ? 'none' : '2px solid var(--color-line)',
                          color: isActive ? '#FFFFFF' : 'var(--color-ink-600)',
                        }}
                      >
                        {step.num}
                      </div>
                      <Icon
                        size={28}
                        strokeWidth={1.75}
                        style={{ color: isActive ? 'var(--color-indigo-600)' : 'var(--color-ink-400)' }}
                        aria-hidden="true"
                      />
                    </div>

                    <h3 className="font-display font-bold text-xl tracking-tight" style={{ color: 'var(--color-ink-900)' }}>
                      {step.title}
                    </h3>

                    <p className="text-sm leading-relaxed flex-1" style={{ color: 'var(--color-ink-600)' }}>
                      {step.desc}
                    </p>
                  </div>

                  {/* Línea conectora: se rellena de índigo a medida que se pasan pasos, en vez
                      de quedarse gris y vacía bajo toda la fila — es la señal de progreso que
                      llena el hueco en blanco que el dueño vio entre las columnas 1-4. */}
                  {!isLast && (
                    <div className={`${reduce ? 'hidden' : 'hidden md:flex'} shrink-0 items-center mx-4`}>
                      <div className="w-16 h-0.5 relative" style={{ background: 'var(--color-line)' }}>
                        <div
                          className="absolute inset-0 origin-left transition-transform duration-500 ease-out"
                          style={{
                            background: 'var(--color-indigo-600)',
                            transform: `scaleX(${isDone ? 1 : 0})`,
                          }}
                        />
                      </div>
                    </div>
                  )}
                </div>
              )
            })}

            {/* Right padding */}
            <div className={`${reduce ? 'hidden' : 'hidden md:block'} shrink-0 w-[8vw]`} />
          </div>
        </div>
      </div>
    </section>
  )
}
