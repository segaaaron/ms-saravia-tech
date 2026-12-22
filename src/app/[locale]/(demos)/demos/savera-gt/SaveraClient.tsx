'use client'

import { useEffect, useMemo, useRef, useState, type CSSProperties, type FormEvent } from 'react'
import { isStill } from '@/components/home/fx/caps'
import WheelSection from './WheelSection'
import Editions from './Editions'
import Pit from './Pit'
import SpeedLines from './SpeedLines'
import MaskIcon from '../_fx/MaskIcon'
import Key, { KEY_READY } from './Key'
import { LoopProvider, useDgLive } from '../_fx/loop'
import type { DemoLang } from '../types'
import { LazyBg } from '../useLazyBg'

/* Fondo de sección con pieza (carga diferida). `velo` = capa oscura encima para que el texto mantenga contraste.
   Las piezas de desenfoque/estela se funden con el color de la sección por arriba y por abajo (máscara). */
const Ph = ({ f, velo = 'rgba(8,8,10,.6)', pos = '50% 50%', cls = '' }: { f: string; velo?: string; pos?: string; cls?: string }) => (
  <LazyBg className={`sv-ph ${cls}`} src={`/demos/savera-gt/${f}.webp`} style={{ '--velo': velo, '--pp': pos } as CSSProperties} />
)

/* Foto de escena: apaisada (`x.webp`) y, en pantalla vertical, su recomposición `x-v.webp` (misma regla que .sv-phbox). */
const Pic = ({ src, alt, priority = false }: { src: string; alt: string; priority?: boolean }) => (
  <picture>
    <source media="(max-aspect-ratio: 1/1)" srcSet={src.replace('.webp', '-v.webp')} />
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img src={src} alt={alt} className="sv-img" decoding="async" loading={priority ? 'eager' : 'lazy'} fetchPriority={priority ? 'high' : 'auto'} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} />
  </picture>
)

/* ============================================================================
   SAVERA GT — landing premium de superdeportivo (demo de portafolio, ficticia).
   Scroll cinematográfico con FOTOS REALES (Unsplash) + secciones editoriales.
   Bilingüe es/en.

   El scroll manda una secuencia de cross-fades full-bleed (hero → cabina →
   motor → aero) con Ken Burns sutil, y revela/oculta las cards glassmorphism
   de cada fase. El progreso (0→1) NO pasa por React state: se escribe en CSS
   vars (opacidad + zoom de cada foto, opacidad de cada card) leídas por el
   layout. Cero re-render por scroll — el handler solo toca `style` en rAF.

   Imágenes por next/image (locales): el hero
   con `priority` (es el LCP), el resto lazy. Sin three.js: la versión 3D
   procedural low-poly no daba el nivel premium.
   ============================================================================ */

const ROSSO = '#e50914'
const ROSSO_BTN = '#cf0a14' // relleno de botones con texto blanco (5,67:1)
// Iconos de la telemetría (public/demos/savera-gt/iconos, trazo 1,5): aceleración, velocidad, arranque, agarre lateral y carga aero.
const METRIC_IC = ['ic-bolt', 'ic-gauge', 'ic-cog', 'ic-lateral-g', 'ic-wind']
const ROSSO_TEXT = '#ff4d4d' // texto/subtítulos sobre carbono (6,02:1); ROSSO queda para rellenos
const CHALK = '#f5f5f7'
const CARBON = '#0b0b0b'
const H2S = 'clamp(34px, 2.6vw + 14px, 56px)'

// Imágenes genéricas del encargo 037 (sin emblemas ni matrículas), locales en /public/demos/savera-gt. Orden = fases del scroll.
// Serie de estudio (solicitud 045): cada pieza tiene su vertical `-v` que <Pic> sirve en pantallas verticales.
const HERO_IMG = '/demos/savera-gt/sv-s-perfil.webp'
const PHASE_IMG = [
  '/demos/savera-gt/sv-s-cabina.webp', // F1 cabina
  '/demos/savera-gt/sv-s-motor.webp', // F2 motor V12
  '/demos/savera-gt/sv-s-aleron.webp', // F3 chasis / aero
]
const STAGE_IMG = [HERO_IMG, ...PHASE_IMG]
// Origen de zoom por foto → cada Ken Burns entra distinto (no todos al centro).
const KB_ORIGIN = ['50% 42%', '38% 50%', '58% 46%', '46% 58%']

// Visually-hidden accesible (para el valor real de los contadores animados).
const SR_ONLY: CSSProperties = { position: 'absolute', width: 1, height: 1, padding: 0, margin: -1, overflow: 'hidden', clip: 'rect(0 0 0 0)', whiteSpace: 'nowrap', border: 0 }

type TechIconName = 'aero' | 'engine' | 'gearbox' | 'brake' | 'vector' | 'chassis'
type Phase = { badge: string; title: string; body: string; specs: { k: string; v: string }[] }
type Content = {
  nav: { models: string; engineering: string; experience: string; contact: string }
  cta: string
  heroModel: string
  heroSub: string
  scrollHint: string
  phases: Phase[]
  imgAlt: string[]
  manifesto: { eyebrow: string; title: string; paras: string[]; sign: string }
  telemetry: {
    eyebrow: string
    title: string
    sub: string
    metrics: { to: number; decimals?: number; prefix?: string; suffix: string; label: string }[]
  }
  wheel: { eyebrow: string; title: string; body: string; points: { k: string; v: string }[]; hint: string }
  editions: {
    eyebrow: string
    title: string
    sub: string
    cta: string
    items: { name: string; tag: string; price: string; tagline: string; specs: { k: string; v: string }[] }[]
  }
  tech: { eyebrow: string; title: string; sub: string; items: { icon: TechIconName; title: string; body: string }[] }
  atelier: { eyebrow: string; title: string; sub: string; groups: { title: string; items: string[] }[] }
  fullspec: { eyebrow: string; title: string; sub: string; groups: { title: string; rows: { k: string; v: string }[] }[] }
  owner: { eyebrow: string; title: string; sub: string; perks: { title: string; body: string }[] }
  press: { eyebrow: string; title: string; quotes: { quote: string; author: string; source: string }[] }
  faq: { eyebrow: string; title: string; items: { q: string; a: string }[] }
  interlude: { eyebrow: string; of: number; line: string }
  closing: { eyebrow: string; line: string }
  contactEyebrow: string
  contactTitle: string
  contactSub: string
  form: { name: string; email: string; phone: string; dealer: string; message: string }
  send: string
  sending: string
  sent: string
  sentNote: string
  legal: string[]
  rights: string
  builtBy: string
}

const CONTENT: Record<DemoLang, Content> = {
  es: {
    nav: { models: 'Modelos', engineering: 'Ingeniería', experience: 'Experiencia', contact: 'Contacto' },
    cta: 'Reservar Test Drive',
    heroModel: 'SAVERA SV-12 Stradale',
    heroSub: 'Doce cilindros forjados a mano. Una carrocería nacida en el túnel de viento. Un manifiesto de ingeniería llevado a su forma más pura.',
    scrollHint: 'Scroll para explorar',
    imgAlt: [
      'SAVERA SV-12 Stradale, exterior de superdeportivo',
      'Cabina de carreras del SAVERA SV-12, cockpit',
      'Motor V12 biturbo del SAVERA SV-12',
      'Chasis y aerodinámica en fibra de carbono',
    ],
    phases: [
      {
        badge: 'Fase 01 · Habitáculo',
        title: 'Puertas ala-de-gaviota',
        body: 'Se abren hacia el cielo y revelan una cabina envuelta en microfibra tipo ante. Volante de carreras aplanado, cluster OLED curvo y control háptico donde antes hubo botones.',
        specs: [
          { k: 'Volante', v: 'Carreras · aplanado' },
          { k: 'Instrumentación', v: 'OLED curvo 12,3"' },
          { k: 'Tapizado', v: 'Microfibra tipo ante y fibra' },
        ],
      },
      {
        badge: 'Fase 02 · Corazón V12',
        title: '6.5L V12 Biturbo',
        body: 'La cubierta se levanta sobre un bloque forjado que respira por doce gargantas. Respuesta instantánea, corte a 9.500 rpm y una banda sonora que no pide disculpas.',
        specs: [
          { k: 'Potencia', v: '980 CV' },
        ],
      },
      {
        badge: 'Fase 03 · Chasis & Aero',
        title: 'Monocasco de fibra de carbono',
        body: 'Un chasis de 1.380 kg tallado en carbono, alerón activo retráctil y difusor de doble plano. Frenos carbo-cerámicos que detienen el tiempo tanto como la velocidad.',
        specs: [
          { k: 'Chasis', v: 'Monocasco carbono' },
          { k: 'Frenos', v: 'Carbo-cerámicos' },
          { k: 'Aero', v: 'Alerón activo' },
        ],
      },
    ],
    manifesto: {
      eyebrow: 'Manifiesto',
      title: 'No perseguimos el récord. Perseguimos la emoción de estar vivo a 300 km/h.',
      paras: [
        'Fundada por ingenieros de competición, SAVERA nació de una obsesión sencilla y peligrosa: que una máquina pudiera hacerte sentir. Cada SV-12 se ensambla a mano por doce técnicos que firman el bloque antes de cerrarlo.',
        'No fabricamos coches en serie. Fabricamos capítulos. El SV-12 Stradale es el más reciente: 199 unidades, doce cilindros de aspiración natural, y una única promesa — que ninguna curva vuelva a sentirse igual.',
      ],
      sign: 'Equipo fundador',
    },
    telemetry: {
      eyebrow: 'Telemetría',
      title: 'Prestaciones, medidas en pista',
      sub: 'Cifras verificadas en el circuito de pruebas propio. Neumático slick, tanque medio, piloto de fábrica.',
      metrics: [
        { to: 2.5, decimals: 1, suffix: ' s', label: '0–100 km/h' },
        { to: 6.9, decimals: 1, suffix: ' s', label: '0–200 km/h' },
        { to: 9.7, decimals: 1, suffix: ' s', label: '400 m salida parada' },
        { to: 1.6, decimals: 1, suffix: ' g', label: 'Aceleración lateral' },
        { to: 342, suffix: ' km/h', label: 'Velocidad máxima' },
        { to: 390, suffix: ' kg', label: 'Carga aero a 250 km/h' },
      ],
    },
    wheel: {
      eyebrow: 'Ingeniería · Tren rodante',
      title: 'Rin forjado monobloque de 21″',
      body: 'Una sola pieza de aleación forjada, mecanizada a partir de un tocho macizo para eliminar 3,2 kg de masa no suspendida por esquina. Detrás, el disco carbo-cerámico de 410 mm y la pinza monobloque de seis pistones en rojo competición.',
      points: [
        { k: 'Medida', v: '21″ · forjado monobloque' },
        { k: 'Disco', v: 'Carbo-cerámico 410 mm' },
        { k: 'Pinza', v: 'Monobloque · 6 pistones' },
        { k: 'Masa no susp.', v: '−3,2 kg por esquina' },
      ],
      hint: 'Rin forjado 21″ · disco carbo-cerámico',
    },
    editions: {
      eyebrow: 'Ediciones',
      title: 'Tres interpretaciones del mismo instinto',
      sub: 'Del asfalto abierto al ápice de la pista. Cada edición redefine el equilibrio entre confort y pura intención.',
      cta: 'Configurar',
      items: [
        {
          name: 'Stradale',
          tag: 'Gran Turismo de calle',
          price: 'desde € 2,4 M',
          tagline: 'El SV-12 en su forma más habitable, sin renunciar a un ápice de teatro.',
          specs: [
            { k: 'Potencia', v: '980 CV' },
            { k: 'Peso seco', v: '1.380 kg' },
            { k: 'Unidades', v: '199' },
          ],
        },
        {
          name: 'Corsa',
          tag: 'Homologada pista',
          price: 'desde € 3,1 M',
          tagline: 'Aero fija, suspensión de altura variable y 50 kg menos. Nacida para el cronómetro.',
          specs: [
            { k: 'Potencia', v: '1.030 CV' },
            { k: 'Peso seco', v: '1.290 kg' },
            { k: 'Unidades', v: '99' },
          ],
        },
        {
          name: 'Edizione',
          tag: 'Serie Aniversario',
          price: 'bajo consulta',
          tagline: 'Carrocería íntegra en carbono visto y librea a mano. La expresión definitiva.',
          specs: [
            { k: 'Potencia', v: '1.030 CV' },
            { k: 'Peso seco', v: '1.270 kg' },
            { k: 'Carga aero', v: '+18%' },
            { k: 'Unidades', v: '40' },
          ],
        },
      ],
    },
    tech: {
      eyebrow: 'Tecnología',
      title: 'Ingeniería sin atajos',
      sub: 'Seis sistemas que convierten 980 caballos en una coreografía, no en un caos.',
      items: [
        { icon: 'aero', title: 'Aerodinámica activa', body: 'Alerón trasero y flaps de suelo que se reconfiguran en 0,2 s según velocidad, ángulo de dirección y frenada.' },
        { icon: 'engine', title: 'V12 6.5L biturbo', body: 'Bloque de aluminio forjado, corte a 9.500 rpm y dos turbos de baja inercia. 980 CV entregados con voz propia.' },
        { icon: 'gearbox', title: 'DCT de 8 marchas', body: 'Doble embrague con cambios en 40 ms y estrategia predictiva ligada al GPS del circuito cargado.' },
        { icon: 'brake', title: 'Freno carbo-cerámico', body: 'Discos de 410/390 mm con refrigeración por canal cerrado. Cero fatiga tras vueltas de resistencia.' },
        { icon: 'vector', title: 'Torque vectoring', body: 'Reparto de par por rueda vía diferencial electrónico y frenado selectivo. El coche gira contigo, no contra ti.' },
        { icon: 'chassis', title: 'Monocasco de carbono', body: 'Célula de fibra de 1.380 kg con subchasis de aluminio. Rigidez torsional un 22% superior a la generación previa.' },
      ],
    },
    atelier: {
      eyebrow: 'Atelier Savera',
      title: 'Suyo, hasta el último hilo',
      sub: 'Un programa de personalización sin catálogo cerrado. Si puede imaginarlo, nuestro taller puede tallarlo.',
      groups: [
        { title: 'Pinturas', items: ['Rojo Competición histórico', 'Grigio Titanio mate', 'Blu Notte metalizado', 'Muestra a medida (su color)'] },
        { title: 'Cabina', items: ['Microfibra tipo ante bicolor', 'Cuero curado vegetal', 'Cinturones de arnés a juego', 'Bordado del monograma'] },
        { title: 'Fibra & detalles', items: ['Carbono visto satinado', 'Carbono forjado', 'Titanio pulido', 'Placa numerada grabada'] },
        { title: 'Dinámica', items: ['Kit de pista Corsa', 'Suspensión de altura variable', 'Escape en titanio', 'Rines forjados a medida'] },
      ],
    },
    fullspec: {
      eyebrow: 'Ficha técnica completa',
      title: 'Cada tornillo, documentado',
      sub: 'SAVERA SV-12 Stradale · especificación de homologación europea 2026.',
      groups: [
        {
          title: 'Motor',
          rows: [
            { k: 'Arquitectura', v: 'V12 60° biturbo' },
            { k: 'Cilindrada', v: '6.498 cm³' },
            { k: 'Potencia máx.', v: '980 CV @ 9.000 rpm' },
            { k: 'Par máx.', v: '760 Nm @ 6.500 rpm' },
            { k: 'Corte de encendido', v: '9.500 rpm' },
          ],
        },
        {
          title: 'Transmisión',
          rows: [
            { k: 'Caja', v: 'DCT 8 marchas doble embrague' },
            { k: 'Tracción', v: 'Trasera + torque vectoring' },
            { k: 'Diferencial', v: 'Electrónico E-Diff' },
          ],
        },
        {
          title: 'Chasis y frenos',
          rows: [
            { k: 'Estructura', v: 'Monocasco fibra de carbono' },
            { k: 'Suspensión', v: 'Doble triángulo, amortiguación adaptativa' },
            { k: 'Frenos del.', v: 'Carbo-cerámico 410 mm, 6 pistones' },
            { k: 'Frenos tras.', v: 'Carbo-cerámico 390 mm, 4 pistones' },
            { k: 'Neumáticos', v: '265/35 ZR21 · 325/30 ZR21' },
          ],
        },
        {
          title: 'Dimensiones y pesos',
          rows: [
            { k: 'Longitud', v: '4.710 mm' },
            { k: 'Batalla', v: '2.700 mm' },
            { k: 'Peso en seco', v: '1.380 kg' },
            { k: 'Reparto de peso', v: '41 / 59 %' },
            { k: 'Depósito', v: '78 L' },
          ],
        },
      ],
    },
    owner: {
      eyebrow: 'Programa de propietario',
      title: 'La entrega de la llave es el comienzo',
      sub: 'Ser propietario de un SAVERA es ingresar a un círculo. Estos son algunos de sus privilegios.',
      perks: [
        { title: 'Concierge 24/7', body: 'Un gestor dedicado, disponible en cualquier huso horario, para todo lo relacionado con su vehículo y sus viajes.' },
        { title: 'Corso Pilota', body: 'Tres jornadas anuales de conducción en circuitos de competición homologados, con instructores de competición de fábrica.' },
        { title: 'Garantía & mantenimiento', body: 'Siete años de cobertura integral y servicio a domicilio con técnico e ingeniero de SAVERA.' },
        { title: 'Atelier privado', body: 'Acceso reservado a nuestro taller para reconfigurar, restaurar o crear una segunda librea.' },
        { title: 'Cronologia Eventi', body: 'Invitaciones a estrenos mundiales, subastas selectas y concentraciones de coleccionistas por temporada.' },
        { title: 'Certificato di Autenticità', body: 'Registro de por vida en el archivo histórico SAVERA, con trazabilidad de cada componente firmado.' },
      ],
    },
    press: {
      eyebrow: 'Prensa',
      title: 'Lo que dijeron al bajarse',
      quotes: [
        { quote: 'El V12 no acelera: te reordena las prioridades. No he conducido nada tan honesto en una década.', author: 'Marco Devienne', source: 'Corsa & Strada' },
        { quote: 'Un hipercar que recuerda que el objetivo no era el dato, sino la sonrisa. El Stradale es una carta de amor a la carretera.', author: 'Helena Ward', source: 'Apex Journal' },
        { quote: 'Frena desde 300 con la compostura de un coche de calle y gira con la de un prototipo. Brujería de ingeniería.', author: 'Takeshi Ono', source: 'Velocità Magazine' },
      ],
    },
    faq: {
      eyebrow: 'Preguntas frecuentes',
      title: 'Antes de reservar',
      items: [
        { q: '¿Cuál es el plazo de entrega?', a: 'La producción del SV-12 Stradale está asignada hasta 14 meses. Al confirmar la configuración recibirá una fecha de entrega en firme y acceso al seguimiento del ensamblaje.' },
        { q: '¿El vehículo está homologado para calle?', a: 'Sí. Las ediciones Stradale y Edizione cumplen la homologación europea y estadounidense. La edición Corsa es exclusiva de pista.' },
        { q: '¿Cómo funciona el mantenimiento?', a: 'Cada SAVERA incluye siete años de servicio integral. Un técnico y un ingeniero de fábrica pueden desplazarse a su domicilio para las revisiones programadas.' },
        { q: '¿Puedo personalizarlo por completo?', a: 'El Atelier Savera no trabaja con catálogo cerrado: pintura, materiales, fibra y dinámica se definen contigo en una sesión privada en nuestro taller.' },
        { q: '¿Ofrecen prueba dinámica?', a: 'Sí. Nuestro concierge coordina una jornada de conducción en circuito antes de cualquier compromiso de compra.' },
        { q: '¿Existe financiación o leasing?', a: 'SAVERA Financial Services ofrece esquemas a medida, incluyendo leasing de colección y planes con valor residual garantizado.' },
      ],
    },
    interlude: { eyebrow: 'Serie limitada', of: 199, line: 'Doce técnicos firman cada bloque antes de cerrarlo. Después, el número queda grabado en la placa.' },
    closing: { eyebrow: 'Su turno', line: 'Una plaza en la parrilla de 199.' },
    contactEyebrow: 'VIP Concierge',
    contactTitle: 'Reserve su encuentro privado',
    contactSub: 'Un especialista de SAVERA le contactará para coordinar una prueba dinámica y una configuración a medida. Cupos limitados por temporada.',
    form: { name: 'Nombre completo', email: 'Correo electrónico', phone: 'Teléfono', dealer: 'Concesionario / País', message: 'Cuéntenos qué busca' },
    send: 'Solicitar invitación',
    sending: 'Enviando…',
    sent: 'Solicitud recibida',
    sentNote: 'Gracias. Nuestro concierge le contactará en menos de 24 horas. (Demo — no se envía nada real.)',
    legal: ['Aviso legal', 'Privacidad', 'Cookies'],
    rights: '© 2026 SAVERA GT. Marca ficticia. Todos los derechos reservados.',
    builtBy: 'Demo construida por MS Tech Stack',
  },
  en: {
    nav: { models: 'Models', engineering: 'Engineering', experience: 'Experience', contact: 'Contact' },
    cta: 'Book a Test Drive',
    heroModel: 'SAVERA SV-12 Stradale',
    heroSub: 'Twelve hand-forged cylinders. A body born in the wind tunnel. A manifesto of engineering distilled to its purest form.',
    scrollHint: 'Scroll to explore',
    imgAlt: [
      'SAVERA SV-12 Stradale, supercar exterior',
      'SAVERA SV-12 racing cabin, cockpit',
      'SAVERA SV-12 twin-turbo V12 engine',
      'Carbon-fibre chassis and aerodynamics',
    ],
    phases: [
      {
        badge: 'Phase 01 · Cockpit',
        title: 'Gullwing doors',
        body: 'They rise toward the sky and reveal a cabin wrapped in suede microfiber. Flat-bottomed racing wheel, curved OLED cluster and haptic control where buttons used to live.',
        specs: [
          { k: 'Wheel', v: 'Racing · flat-bottom' },
          { k: 'Cluster', v: 'Curved 12.3" OLED' },
          { k: 'Trim', v: 'Suede microfiber & carbon' },
        ],
      },
      {
        badge: 'Phase 02 · V12 Heart',
        title: '6.5L V12 Biturbo',
        body: 'The cover lifts over a forged block that breathes through twelve throats. Instant response, a 9,500 rpm redline and a soundtrack that offers no apologies.',
        specs: [
          { k: 'Power', v: '980 HP' },
        ],
      },
      {
        badge: 'Phase 03 · Chassis & Aero',
        title: 'Carbon-fibre monocoque',
        body: 'A 1,380 kg chassis carved from carbon, a retractable active wing and a dual-plane diffuser. Carbon-ceramic brakes that stop time as much as speed.',
        specs: [
          { k: 'Chassis', v: 'Carbon monocoque' },
          { k: 'Brakes', v: 'Carbon-ceramic' },
          { k: 'Aero', v: 'Active wing' },
        ],
      },
    ],
    manifesto: {
      eyebrow: 'Manifesto',
      title: 'We do not chase the record. We chase the feeling of being alive at 300 km/h.',
      paras: [
        'Founded by racing engineers, SAVERA was born from one simple, dangerous obsession: that a machine could make you feel. Every SV-12 is hand-assembled by twelve technicians who sign the block before it is sealed.',
        'We do not build cars in series. We build chapters. The SV-12 Stradale is the latest: 199 units, twelve naturally aspirated cylinders, and a single promise — that no corner will ever feel the same again.',
      ],
      sign: 'Founding team',
    },
    telemetry: {
      eyebrow: 'Telemetry',
      title: 'Performance, measured on track',
      sub: 'Figures verified at our own proving ground. Slick tyres, half tank, factory driver.',
      metrics: [
        { to: 2.5, decimals: 1, suffix: ' s', label: '0–100 km/h' },
        { to: 6.9, decimals: 1, suffix: ' s', label: '0–200 km/h' },
        { to: 9.7, decimals: 1, suffix: ' s', label: 'Quarter mile' },
        { to: 1.6, decimals: 1, suffix: ' g', label: 'Lateral acceleration' },
        { to: 342, suffix: ' km/h', label: 'Top speed' },
        { to: 390, suffix: ' kg', label: 'Downforce @ 250 km/h' },
      ],
    },
    wheel: {
      eyebrow: 'Engineering · Running gear',
      title: 'Forged 21″ monobloc wheel',
      body: 'A single piece of forged alloy, machined from a solid billet to strip 3.2 kg of unsprung mass per corner. Behind it, the 410 mm carbon-ceramic disc and the six-piston monobloc caliper in Competition Red.',
      points: [
        { k: 'Size', v: '21″ · forged monobloc' },
        { k: 'Disc', v: 'Carbon-ceramic 410 mm' },
        { k: 'Caliper', v: 'Monobloc · 6 pistons' },
        { k: 'Unsprung mass', v: '−3.2 kg per corner' },
      ],
      hint: 'Forged 21″ wheel · carbon-ceramic disc',
    },
    editions: {
      eyebrow: 'Editions',
      title: 'Three readings of the same instinct',
      sub: 'From open tarmac to the apex of the track. Each edition redraws the balance between comfort and pure intent.',
      cta: 'Configure',
      items: [
        {
          name: 'Stradale',
          tag: 'Road Grand Tourer',
          price: 'from € 2.4 M',
          tagline: 'The SV-12 at its most liveable, without surrendering an ounce of theatre.',
          specs: [
            { k: 'Power', v: '980 HP' },
            { k: 'Dry weight', v: '1,380 kg' },
            { k: 'Units', v: '199' },
          ],
        },
        {
          name: 'Corsa',
          tag: 'Track-homologated',
          price: 'from € 3.1 M',
          tagline: 'Fixed aero, ride-height adjustable suspension and 50 kg less. Built for the clock.',
          specs: [
            { k: 'Power', v: '1,030 HP' },
            { k: 'Dry weight', v: '1,290 kg' },
            { k: 'Units', v: '99' },
          ],
        },
        {
          name: 'Edizione',
          tag: 'Anniversary Series',
          price: 'on request',
          tagline: 'Full exposed-carbon body and a hand-painted livery. The definitive expression.',
          specs: [
            { k: 'Power', v: '1,030 HP' },
            { k: 'Dry weight', v: '1,270 kg' },
            { k: 'Downforce', v: '+18%' },
            { k: 'Units', v: '40' },
          ],
        },
      ],
    },
    tech: {
      eyebrow: 'Technology',
      title: 'Engineering without shortcuts',
      sub: 'Six systems that turn 980 horsepower into choreography, not chaos.',
      items: [
        { icon: 'aero', title: 'Active aerodynamics', body: 'Rear wing and floor flaps that reconfigure in 0.2 s based on speed, steering angle and braking.' },
        { icon: 'engine', title: 'V12 6.5L biturbo', body: 'Forged aluminium block, a 9,500 rpm redline and two low-inertia turbos. 980 HP delivered with a voice of its own.' },
        { icon: 'gearbox', title: '8-speed DCT', body: 'Dual-clutch with 40 ms shifts and a predictive strategy tied to the loaded circuit GPS.' },
        { icon: 'brake', title: 'Carbon-ceramic brakes', body: '410/390 mm discs with closed-channel cooling. Zero fade after endurance laps.' },
        { icon: 'vector', title: 'Torque vectoring', body: 'Per-wheel torque split via electronic differential and selective braking. The car turns with you, not against you.' },
        { icon: 'chassis', title: 'Carbon monocoque', body: 'A 1,380 kg fibre cell with aluminium subframes. Torsional rigidity 22% higher than the previous generation.' },
      ],
    },
    atelier: {
      eyebrow: 'Atelier Savera',
      title: 'Yours, down to the last thread',
      sub: 'A personalisation programme with no closed catalogue. If you can imagine it, our workshop can carve it.',
      groups: [
        { title: 'Paint', items: ['Historic Competition Red', 'Matte Grigio Titanio', 'Metallic Blu Notte', 'Bespoke sample (your colour)'] },
        { title: 'Cabin', items: ['Two-tone suede microfiber', 'Vegetable-tanned leather', 'Matching harness belts', 'Monogram embroidery'] },
        { title: 'Fibre & details', items: ['Satin exposed carbon', 'Forged carbon', 'Polished titanium', 'Engraved numbered plate'] },
        { title: 'Dynamics', items: ['Corsa track kit', 'Ride-height adjustable suspension', 'Titanium exhaust', 'Bespoke forged wheels'] },
      ],
    },
    fullspec: {
      eyebrow: 'Full technical sheet',
      title: 'Every bolt, documented',
      sub: 'SAVERA SV-12 Stradale · 2026 European homologation specification.',
      groups: [
        {
          title: 'Engine',
          rows: [
            { k: 'Architecture', v: 'V12 60° biturbo' },
            { k: 'Displacement', v: '6,498 cc' },
            { k: 'Max power', v: '980 HP @ 9,000 rpm' },
            { k: 'Max torque', v: '760 Nm @ 6,500 rpm' },
            { k: 'Redline', v: '9,500 rpm' },
          ],
        },
        {
          title: 'Transmission',
          rows: [
            { k: 'Gearbox', v: '8-speed dual-clutch DCT' },
            { k: 'Drive', v: 'Rear + torque vectoring' },
            { k: 'Differential', v: 'Electronic E-Diff' },
          ],
        },
        {
          title: 'Chassis & brakes',
          rows: [
            { k: 'Structure', v: 'Carbon-fibre monocoque' },
            { k: 'Suspension', v: 'Double wishbone, adaptive damping' },
            { k: 'Front brakes', v: 'Carbon-ceramic 410 mm, 6-piston' },
            { k: 'Rear brakes', v: 'Carbon-ceramic 390 mm, 4-piston' },
            { k: 'Tyres', v: '265/35 ZR21 · 325/30 ZR21' },
          ],
        },
        {
          title: 'Dimensions & weights',
          rows: [
            { k: 'Length', v: '4,710 mm' },
            { k: 'Wheelbase', v: '2,700 mm' },
            { k: 'Dry weight', v: '1,380 kg' },
            { k: 'Weight distribution', v: '41 / 59 %' },
            { k: 'Fuel tank', v: '78 L' },
          ],
        },
      ],
    },
    owner: {
      eyebrow: 'Owner programme',
      title: 'Handing over the key is the beginning',
      sub: 'Owning a SAVERA means joining a circle. These are a few of its privileges.',
      perks: [
        { title: 'Concierge 24/7', body: 'A dedicated manager, reachable in any time zone, for everything related to your car and your travels.' },
        { title: 'Corso Pilota', body: 'Three annual driving days at homologated racing circuits, with factory competition instructors.' },
        { title: 'Warranty & servicing', body: 'Seven years of full coverage and at-home service with a SAVERA technician and engineer.' },
        { title: 'Private atelier', body: 'Reserved access to our workshop to reconfigure, restore or create a second livery.' },
        { title: 'Cronologia Eventi', body: 'Invitations to world premieres, select auctions and collector gatherings every season.' },
        { title: 'Certificato di Autenticità', body: 'Lifetime registration in the SAVERA historical archive, with traceability of every signed component.' },
      ],
    },
    press: {
      eyebrow: 'Press',
      title: 'What they said as they stepped out',
      quotes: [
        { quote: 'The V12 does not accelerate: it reorders your priorities. I have not driven anything this honest in a decade.', author: 'Marco Devienne', source: 'Corsa & Strada' },
        { quote: 'A hypercar that remembers the goal was never the number, but the smile. The Stradale is a love letter to the road.', author: 'Helena Ward', source: 'Apex Journal' },
        { quote: 'It brakes from 300 with the composure of a road car and turns like a prototype. Engineering witchcraft.', author: 'Takeshi Ono', source: 'Velocità Magazine' },
      ],
    },
    faq: {
      eyebrow: 'Frequently asked',
      title: 'Before you reserve',
      items: [
        { q: 'What is the delivery lead time?', a: 'SV-12 Stradale production is allocated up to 14 months out. Once you confirm the configuration you receive a firm delivery date and access to assembly tracking.' },
        { q: 'Is the car road-legal?', a: 'Yes. The Stradale and Edizione editions meet European and US homologation. The Corsa edition is track-only.' },
        { q: 'How does servicing work?', a: 'Every SAVERA includes seven years of full service. A factory technician and engineer can travel to your home for scheduled maintenance.' },
        { q: 'Can I fully personalise it?', a: 'Atelier Savera works without a closed catalogue: paint, materials, fibre and dynamics are defined with you in a private session at our workshop.' },
        { q: 'Do you offer a dynamic drive?', a: 'Yes. Our concierge arranges a circuit driving day before any purchase commitment.' },
        { q: 'Is financing or leasing available?', a: 'SAVERA Financial Services offers bespoke schemes, including collection leasing and guaranteed residual-value plans.' },
      ],
    },
    interlude: { eyebrow: 'Limited run', of: 199, line: 'Twelve technicians sign every block before it is closed. Then the number is engraved on the plate.' },
    closing: { eyebrow: 'Your turn', line: 'One place on the grid of 199.' },
    contactEyebrow: 'VIP Concierge',
    contactTitle: 'Reserve your private encounter',
    contactSub: 'A SAVERA specialist will reach out to arrange a dynamic drive and a bespoke configuration. Seasonal seats are limited.',
    form: { name: 'Full name', email: 'Email address', phone: 'Phone', dealer: 'Dealership / Country', message: 'Tell us what you are after' },
    send: 'Request invitation',
    sending: 'Sending…',
    sent: 'Request received',
    sentNote: 'Thank you. Our concierge will contact you within 24 hours. (Demo — nothing is actually sent.)',
    legal: ['Legal notice', 'Privacy', 'Cookies'],
    rights: '© 2026 SAVERA GT. Fictional brand. All rights reserved.',
    builtBy: 'Demo built by MS Tech Stack',
  },
}

/* Textos del bloque nuevo (foso, prueba de manejo, prensa). Aparte de CONTENT para no tocar el resto. */
const EXTRA = {
  es: {
    date: 'Fecha preferida de la prueba', dateTbd: 'Fecha por confirmar', driveTitle: 'Su prueba de manejo', driveOn: 'Fecha',
    pitEyebrow: 'El foso', pitLine: 'Cinco cifras. Una plaza en la parrilla de 199.',
    pit: [['980', 'CV'], ['342', 'km/h'], ['2,5', 's · 0–100'], ['1.380', 'kg en seco'], ['199', 'unidades']],
    pressFig: 'Cita',
  },
  en: {
    date: 'Preferred test-drive date', dateTbd: 'Date to be confirmed', driveTitle: 'Your test drive', driveOn: 'Date',
    pitEyebrow: 'The pit', pitLine: 'Five figures. One place on the grid of 199.',
    pit: [['980', 'HP'], ['342', 'km/h'], ['2.5', 's · 0–100'], ['1,380', 'kg dry'], ['199', 'units']],
    pressFig: 'Quote',
  },
} as const

const clamp01 = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x)
const ramp = (p: number, a: number, b: number) => clamp01((p - a) / (b - a))
/* opacidad triangular: sube a→b, mantiene b→c, baja c→d */
const winOp = (p: number, a: number, b: number, c: number, d: number) => {
  if (p <= a || p >= d) return 0
  if (p < b) return (p - a) / (b - a)
  if (p > c) return 1 - (p - c) / (d - c)
  return 1
}


/* Contador 0→valor al entrar en viewport. Animación FINITA (una vez, rAF con easing),
   no un loop infinito. Respeta prefers-reduced-motion: muestra el valor final directo. */
function Counter({ to, decimals = 0, prefix = '', suffix = '', lang }: { to: number; decimals?: number; prefix?: string; suffix?: string; lang: DemoLang }) {
  const ref = useRef<HTMLSpanElement>(null)
  const nf = useMemo(
    () => new Intl.NumberFormat(lang === 'es' ? 'es-ES' : 'en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals }),
    [lang, decimals],
  )
  const [val, setVal] = useState(0)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (isStill()) { setVal(to); return }
    let raf = 0
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return
      io.disconnect()
      const start = performance.now()
      const dur = 1400
      const tick = (now: number) => {
        const p = Math.min((now - start) / dur, 1)
        const eased = 1 - Math.pow(1 - p, 3)
        setVal(to * eased)
        if (p < 1) raf = requestAnimationFrame(tick)
        else setVal(to)
      }
      raf = requestAnimationFrame(tick)
    }, { threshold: 0.4 })
    io.observe(el)
    return () => { io.disconnect(); cancelAnimationFrame(raf) }
  }, [to])
  // Sizer invisible que FIJA la caja (ancho + salto de línea) para que la cuenta no
  // reflowee cada frame. Syncopate no tiene cifras tabulares y sus dígitos varían mucho
  // de ancho ('0' es el más ancho, '1' el más angosto), así que reservar el valor FINAL
  // no basta: un intermedio como "288" es más ancho que "342" y se desbordaba. Reservamos
  // con '0' en cada posición → la caja cubre CUALQUIER combinación de dígitos del rango.
  const finalStr = `${prefix}${nf.format(to)}${suffix}`
  const sizerStr = finalStr.replace(/[0-9]/g, '0')
  return (
    <span ref={ref} style={{ position: 'relative', display: 'inline-block' }}>
      {/* accesible: valor final real para lectores de pantalla */}
      <span style={SR_ONLY}>{finalStr}</span>
      {/* reserva el máximo ancho posible (dígitos '0'), invisible */}
      <span aria-hidden style={{ opacity: 0 }}>{sizerStr}</span>
      {/* valor animado, absoluto encima — nunca afecta el layout */}
      <span aria-hidden style={{ position: 'absolute', inset: 0 }}>{prefix}{nf.format(val)}{suffix}</span>
    </span>
  )
}

const ED_COLORS = ['#e50914', '#f2c230', '#8d939b'] // Stradale, Corsa, Edizione: solo pintura/acento

/* Prensa: las tres citas en una franja de cifras (sin logotipos de medios), todas a la vista. */
function PressStrip({ c }: { c: Content['press'] }) {
  return (
    <div style={{ maxWidth: 1180, margin: '0 auto' }}>
      <div data-reveal style={{ fontFamily: "var(--f-syncopate),sans-serif", fontSize: 12, fontWeight: 700, letterSpacing: '.22em', textTransform: 'uppercase', color: ROSSO_TEXT, marginBottom: 'clamp(24px,3vw,40px)' }}>{c.eyebrow}</div>
      <div className="sv-pressgrid" data-reveal>
        {c.quotes.map((q, i) => (
          <figure key={i} style={{ margin: 0, padding: 'clamp(20px,2.4vw,32px) clamp(0px,2vw,28px) 0 0', borderTop: '1px solid rgba(245,245,247,.2)' }}>
            <div aria-hidden style={{ fontFamily: "var(--f-syncopate),sans-serif", fontWeight: 700, fontSize: 'clamp(40px,4.4vw,64px)', lineHeight: 1, color: ROSSO_TEXT, marginBottom: 20 }}>0{i + 1}</div>
            <blockquote style={{ margin: 0, fontSize: 'clamp(17px,1.5vw,20px)', lineHeight: 1.5, color: CHALK, textWrap: 'pretty' }}>&ldquo;{q.quote}&rdquo;</blockquote>
            <figcaption style={{ marginTop: 22, display: 'flex', flexWrap: 'wrap', gap: '4px 12px', alignItems: 'baseline' }}>
              <span style={{ fontSize: 15, fontWeight: 500, color: CHALK }}>{q.author}</span>
              <span style={{ fontSize: 13, color: ROSSO_TEXT, letterSpacing: '.04em' }}>{q.source}</span>
            </figcaption>
          </figure>
        ))}
      </div>
    </div>
  )
}

export default function SaveraClient({ lang }: { lang: DemoLang }) {
  return <LoopProvider><SaveraPage lang={lang} /></LoopProvider>
}

function SaveraPage({ lang }: { lang: DemoLang }) {
  const x = EXTRA[lang]
  const [ed, setEd] = useState(0), [finish, setFinish] = useState(0)
  const [testDate, setTestDate] = useState('')
  const [pick, setPick] = useState('')
  const [days, setDays] = useState<{ iso: string; wd: string; n: string }[]>([])
  // próximos 10 días (solo en cliente: la fecha de hoy no puede salir del servidor sin desajuste de hidratación)
  useEffect(() => {
    const f = new Intl.DateTimeFormat(lang === 'es' ? 'es-ES' : 'en-GB', { weekday: 'short', timeZone: 'UTC' })
    const t = new Date(); t.setUTCHours(0, 0, 0, 0)
    setDays(Array.from({ length: 10 }, (_, i) => { const d = new Date(t.getTime() + (i + 2) * 864e5); return { iso: d.toISOString().slice(0, 10), wd: f.format(d).replace('.', ''), n: String(d.getUTCDate()) } }))
  }, [lang])
  const c = CONTENT[lang]
  const bigM = c.telemetry.metrics[4], smallM = c.telemetry.metrics.filter((_, i) => i !== 4)
  const rootEl = useRef<HTMLDivElement>(null)
  const trackEl = useRef<HTMLElement>(null)
  const stageEl = useRef<HTMLDivElement>(null)
  const kmhEl = useRef<HTMLSpanElement>(null)
  useDgLive(rootEl)

  const [reduced, setReduced] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent'>('idle')
  const [errs, setErrs] = useState<{ name?: string; email?: string }>({})


  useEffect(() => {
    const host = rootEl.current
    if (!host) return
    const r = host.style
    const rm = isStill()
    setReduced(rm)

    // Reduced-motion: sin scroll-driving. Hero fijo, track colapsado a una pantalla y
    // las fases se muestran como secciones apiladas normales (cada foto con su card).
    if (rm) {
      if (trackEl.current) trackEl.current.style.height = '100svh'
      r.setProperty('--heroText', '1')
      r.setProperty('--hint', '0')
      r.setProperty('--o0', '1')
      return
    }

    let ticking = false
    const update = () => {
      const t = trackEl.current
      if (!t) return
      // Altura del stage sticky REAL (svh constante), no innerHeight: en móvil la barra
      // de URL cambia innerHeight a mitad de scroll y desincroniza el progreso.
      const stageH = stageEl.current?.offsetHeight || window.innerHeight
      const total = t.offsetHeight - stageH
      const scrolled = Math.min(Math.max(-t.getBoundingClientRect().top, 0), Math.max(total, 1))
      const p = total > 0 ? scrolled / total : 0
      // opacidad de las 4 fotos (cross-fade encadenado)
      r.setProperty('--o0', (1 - ramp(p, 0.2, 0.28)).toFixed(3))
      r.setProperty('--o1', winOp(p, 0.2, 0.28, 0.46, 0.54).toFixed(3))
      r.setProperty('--o2', winOp(p, 0.46, 0.54, 0.7, 0.78).toFixed(3))
      r.setProperty('--o3', ramp(p, 0.7, 0.78).toFixed(3))
      // Ken Burns: cada foto crece 1.0→1.08 a lo largo de su permanencia
      r.setProperty('--z0', (1 + ramp(p, 0, 0.3) * 0.08).toFixed(4))
      r.setProperty('--z1', (1 + ramp(p, 0.24, 0.54) * 0.08).toFixed(4))
      r.setProperty('--z2', (1 + ramp(p, 0.5, 0.78) * 0.08).toFixed(4))
      r.setProperty('--z3', (1 + ramp(p, 0.72, 1) * 0.08).toFixed(4))
      // textos
      r.setProperty('--heroText', (1 - ramp(p, 0.04, 0.14)).toFixed(3))
      r.setProperty('--hint', (1 - ramp(p, 0.02, 0.08)).toFixed(3))
      r.setProperty('--c1', winOp(p, 0.28, 0.33, 0.43, 0.48).toFixed(3))
      r.setProperty('--c2', winOp(p, 0.54, 0.59, 0.67, 0.72).toFixed(3))
      r.setProperty('--c3', winOp(p, 0.78, 0.83, 0.93, 0.98).toFixed(3))
      r.setProperty('--vl', Math.max(winOp(p, 0.28, 0.33, 0.43, 0.48), winOp(p, 0.54, 0.59, 0.67, 0.72), winOp(p, 0.78, 0.83, 0.93, 0.98)).toFixed(3))
      r.setProperty('--prog', ramp(p, 0.04, 0.96).toFixed(3))
      if (kmhEl.current) kmhEl.current.textContent = String(Math.round(342 * ramp(p, 0.04, 0.96)))
    }
    const onScroll = () => {
      if (ticking) return
      ticking = true
      requestAnimationFrame(() => { update(); ticking = false })
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    update()

    // Reveal progresivo de las secciones normales
    const reveals = [...host.querySelectorAll<HTMLElement>('[data-reveal]')]
    reveals.forEach((el) => {
      el.style.opacity = '0'
      el.style.transform = 'translateY(28px)'
      el.style.transition = 'opacity .8s cubic-bezier(.16,1,.3,1), transform .8s cubic-bezier(.16,1,.3,1)'
    })
    const rio = new IntersectionObserver((ents) => {
      ents.forEach((en) => {
        if (en.isIntersecting) {
          ;(en.target as HTMLElement).style.opacity = '1'
          ;(en.target as HTMLElement).style.transform = 'none'
          rio.unobserve(en.target)
        }
      })
    }, { threshold: 0.14 })
    reveals.forEach((el) => rio.observe(el))

    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      rio.disconnect()
    }
  }, [])

  // la edición elegida (en Modelos o en el configurador) tiñe la página: var registrada con @property, 600 ms
  useEffect(() => { rootEl.current?.style.setProperty('--ed', ED_COLORS[ed]) }, [ed])
  const goConfigure = () => document.getElementById('engineering')?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' })

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    // Mock: como el resto de demos, NO cablea envío real. Validación propia (WCAG 3.3.1): error junto al campo.
    e.preventDefault()
    if (status !== 'idle') return
    const f = e.currentTarget
    setTestDate(pick)
    const name = (f.elements.namedItem('sv-name') as HTMLInputElement).value.trim()
    const email = (f.elements.namedItem('sv-email') as HTMLInputElement).value.trim()
    const er: { name?: string; email?: string } = {}
    if (!name) er.name = lang === 'es' ? 'Escriba su nombre completo.' : 'Enter your full name.'
    if (!email) er.email = lang === 'es' ? 'Escriba su correo electrónico.' : 'Enter your email address.'
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@.]{2,}$/.test(email)) er.email = lang === 'es' ? 'Use un formato como nombre@dominio.com.' : 'Use a format like name@domain.com.'
    setErrs(er)
    if (er.name || er.email) { (f.elements.namedItem(er.name ? 'sv-name' : 'sv-email') as HTMLInputElement).focus(); return }
    setStatus('sending')
    setTimeout(() => setStatus('sent'), 1100)
  }

  const op = (v: string, fb = 0): CSSProperties => ({ opacity: `var(${v},${fb})` as unknown as number })

  return (
    <div ref={rootEl} id="top" className="dg-t-savera" style={{ position: 'relative', background: CARBON, color: CHALK, fontFamily: "var(--font-inter-demo),system-ui,sans-serif", overflowX: 'clip' }}>
      <style>{`
        @property --ed{ syntax:'<color>'; inherits:true; initial-value:#e50914 }
        @property --sv-m{ syntax:'<percentage>'; inherits:false; initial-value:140% }
        #top{ transition:--ed .6s }
        @keyframes svQuote{ from{ opacity:0; transform:translateY(14px) } to{ opacity:1; transform:none } }
        .sv-sr{ position:absolute; width:1px; height:1px; padding:0; margin:-1px; overflow:hidden; clip:rect(0 0 0 0); white-space:nowrap; border:0 }
        .sv-odo{ transition:transform .6s cubic-bezier(.7,0,.2,1) }
        .sv-edlight{ background:#d4d4d4 }
        .sv-edhead{ max-width:1180px; margin:0 auto; padding:clamp(96px,10vw,140px) clamp(18px,5vw,44px) clamp(12px,2vw,28px); display:grid; grid-template-columns:1.1fr 1fr; gap:clamp(20px,4vw,64px); align-items:end }
        @media (max-width:820px){ .sv-edhead{ grid-template-columns:1fr } }
        .sv-edlight .sv-edtab{ background:rgba(11,11,11,.4) } .sv-edlight .sv-edtab-in{ background:#d4d4d4; color:#0b0b0b } .sv-edlight .sv-edtab-in span{ color:#b3121b }
        .sv-edlight .sv-edtab[aria-pressed=true]{ background:#0b0b0b } .sv-edlight .sv-edtab[aria-pressed=true] .sv-edtab-in{ background:#0b0b0b; color:#f5f5f7 } .sv-edlight .sv-edtab[aria-pressed=true] .sv-edtab-in span{ color:#ff4d4d }
        .sv-edlight .sv-edtab:focus-visible .sv-edtab-in{ box-shadow:inset 0 0 0 2px #b3121b }
        .sv-edstage{ position:relative; aspect-ratio:1600/666; background:#d4d4d4; overflow:hidden }
        .sv-edlayer{ position:absolute; inset:0; transition:clip-path .5s cubic-bezier(.7,0,.2,1) }
        .sv-edfiche{ --g-tint:rgba(14,14,16,.86); position:relative; z-index:5; margin:-64px auto 0; width:min(1180px,calc(100% - 2*clamp(18px,5vw,44px))); padding:clamp(22px,2.6vw,36px); display:grid; grid-template-columns:minmax(0,1.2fr) minmax(0,1fr) auto; gap:clamp(20px,3vw,48px); align-items:end; animation:svFiche .5s cubic-bezier(.7,0,.2,1) both }
        @keyframes svFiche{ from{ opacity:0; transform:translate3d(0,18px,0) } to{ opacity:1; transform:none } }
        .sv-edtab{ display:inline-flex; padding:1px; background:rgba(245,245,247,.3); clip-path:polygon(0 0,calc(100% - 9px) 0,100% 9px,100% 100%,0 100%); color:#f5f5f7; cursor:pointer; transition:background .2s }
        .sv-edtab-in{ display:inline-flex; align-items:center; gap:12px; min-height:46px; padding:0 22px; background:rgba(10,10,12,.86); clip-path:polygon(0 0,calc(100% - 8px) 0,100% 8px,100% 100%,0 100%); font-family:var(--f-syncopate),sans-serif; font-size:13px; font-weight:700; letter-spacing:.08em; transition:background .2s,color .2s }
        .sv-edtab-in span{ color:#ff4d4d; font-size:11px; letter-spacing:.12em }
        .sv-edtab[aria-pressed=true]{ background:#f5f5f7 } .sv-edtab[aria-pressed=true] .sv-edtab-in{ background:#f5f5f7; color:#0b0b0b } .sv-edtab[aria-pressed=true] .sv-edtab-in span{ color:#b3121b }
        .sv-edtab:focus-visible{ outline:none } .sv-edtab:focus-visible .sv-edtab-in{ box-shadow:inset 0 0 0 2px #ff4d4d }
        .sv-edwrap{ padding-bottom:clamp(40px,6vw,72px) }
        @media (max-width:900px){ .sv-edfiche{ grid-template-columns:1fr; margin-top:-36px } }
        .sv-ph{ position:absolute; inset:0; z-index:-1; pointer-events:none; background-size:cover; background-position:var(--pp,50% 50%); background-repeat:no-repeat }
        .sv-ph::after{ content:""; position:absolute; inset:0; background:var(--velo) }
        .sv-ph-fade{ -webkit-mask-image:linear-gradient(180deg,transparent,#000 22%,#000 78%,transparent); mask-image:linear-gradient(180deg,transparent,#000 22%,#000 78%,transparent) }
        .sv-ph-m{ display:none } @media (max-width:820px){ .sv-ph-d{ display:none } .sv-ph-m{ display:block } }
        .sv-stitch{ position:absolute; left:0; right:0; top:0; height:clamp(96px,8vw,110px); z-index:-1; pointer-events:none; background-size:cover; background-position:50% 49.6%; opacity:.9; -webkit-mask-image:linear-gradient(180deg,#000 78%,transparent); mask-image:linear-gradient(180deg,#000 78%,transparent) }
        .sv-form{ --g-tint:rgba(12,12,14,.7); padding:clamp(22px,3vw,40px); display:grid; grid-template-columns:1fr 1fr; gap:clamp(20px,3vw,40px) } .sv-form-col{ display:flex; flex-direction:column; gap:14px; min-width:0 }
        @media (max-width:820px){ .sv-form{ grid-template-columns:1fr } }
        .sv-days{ display:grid; grid-template-columns:repeat(auto-fill,minmax(52px,1fr)); gap:6px }
        .sv-day{ position:relative; display:block } .sv-day input{ position:absolute; opacity:0; width:1px; height:1px; margin:0 }
        .sv-day-b{ display:block; padding:1px; background:rgba(245,245,247,.3); clip-path:polygon(0 0,calc(100% - 8px) 0,100% 8px,100% 100%,0 100%); cursor:pointer; transition:background .2s }
        .sv-day-in{ display:flex; flex-direction:column; align-items:center; justify-content:center; min-height:50px; background:rgba(8,8,10,.86); clip-path:polygon(0 0,calc(100% - 7px) 0,100% 7px,100% 100%,0 100%); color:#f5f5f7; transition:background .2s,color .2s } .sv-day-in small{ font-size:11px; letter-spacing:.06em; text-transform:uppercase; color:rgba(245,245,247,.78) } .sv-day-in b{ font:700 15px var(--f-syncopate),sans-serif }
        .sv-day:hover .sv-day-b{ background:rgba(245,245,247,.7) } .sv-day input:checked+.sv-day-b{ background:#f5f5f7 } .sv-day input:checked+.sv-day-b .sv-day-in{ background:#f5f5f7; color:#0b0b0b } .sv-day input:checked+.sv-day-b small{ color:#2a2a2e }
        .sv-day input:focus-visible+.sv-day-b .sv-day-in{ box-shadow:inset 0 0 0 2px #ff4d4d }
        @media (prefers-reduced-motion:reduce){ .sv-day-b,.sv-day-in{ transition:none } }
        .sv-pressgrid{ display:grid; grid-template-columns:repeat(3,1fr); gap:clamp(20px,3vw,44px) } @media (max-width:820px){ .sv-pressgrid{ grid-template-columns:1fr } }
        .sv-pit{ display:grid; grid-template-columns:repeat(5,1fr); position:relative }
        .sv-pitcell{ position:relative; display:flex; flex-direction:column; gap:10px; padding:clamp(20px,2.4vw,34px) clamp(8px,1.4vw,22px) clamp(20px,2.4vw,30px); border-top:1px solid rgba(245,245,247,.34); border-left:1px dashed rgba(245,245,247,.2) }
        .sv-pitcell:first-child{ border-left:0; padding-left:0 }
        .sv-pitcell::before{ content:""; position:absolute; top:-1px; left:0; width:28px; height:3px; background:#ff4d4d }
        .sv-pitno{ position:absolute; right:clamp(8px,1.4vw,22px); top:10px; font:700 11px var(--f-syncopate),sans-serif; letter-spacing:.12em; color:rgba(245,245,247,.5) }
        @media (max-width:820px){ .sv-pit{ grid-template-columns:repeat(2,1fr) } .sv-pitcell:nth-child(odd){ border-left:0; padding-left:0 } }
        .sv-phbox{ position:absolute; inset:0 }
        @media (max-aspect-ratio:1/1){ .sv-phbox{ inset:auto 0 auto 0; top:11svh; height:48svh; -webkit-mask-image:linear-gradient(180deg,transparent,#000 14%,#000 86%,transparent); mask-image:linear-gradient(180deg,transparent,#000 14%,#000 86%,transparent) } .sv-telebg{ inset:0 0 auto 0!important; height:min(62%,560px)!important; -webkit-mask-image:linear-gradient(180deg,#000 60%,transparent); mask-image:linear-gradient(180deg,#000 60%,transparent) } }
        .sv-herobox{ position:absolute; left:clamp(20px,6vw,96px); right:clamp(20px,6vw,96px); bottom:clamp(24px,6svh,72px); display:flex; flex-wrap:wrap; justify-content:space-between; align-items:flex-end; gap:20px 32px; pointer-events:none }
        .sv-herotxt{ max-width:min(520px,44vw) } .sv-figbox{ margin-left:auto }
        .sv-tline{ margin-top:14px; height:2px; background:rgba(245,245,247,.22) } .sv-tline i{ display:block; height:100%; background:#ff4d4d; transform-origin:0 50%; transform:scaleX(var(--prog,1)) }
        @media (max-width:820px){ .sv-herotxt{ max-width:none; width:100% } .sv-figbox{ margin-left:auto } }
        @media (max-width:1199px){ .sv-hint{ display:none!important } }
        .sv-fig{ font-family:var(--f-syncopate),sans-serif; font-weight:700; font-size:clamp(60px,10.5vw,160px); line-height:.9; letter-spacing:-.03em; color:#f5f5f7; text-shadow:0 2px 40px rgba(0,0,0,.55); white-space:nowrap; text-align:right; font-variant-numeric:tabular-nums }
        .sv-fig-u{ font-size:clamp(14px,1.8vw,26px); letter-spacing:.2em; margin-left:.7em; color:#ff4d4d }
        @media (prefers-reduced-motion:reduce){ figure[aria-live]{ animation:none!important } }
        @keyframes svEmerge{ from{ --sv-m:0% } to{ --sv-m:140% } }
        @keyframes svSweep{ from{ transform:translate3d(-60vw,0,0) skewX(-18deg) } to{ transform:translate3d(130vw,0,0) skewX(-18deg) } }
        .sv-emerge{ -webkit-mask-image:radial-gradient(circle at 50% 56%,#000 calc(var(--sv-m) - 34%),transparent var(--sv-m)); mask-image:radial-gradient(circle at 50% 56%,#000 calc(var(--sv-m) - 34%),transparent var(--sv-m)); animation:svEmerge 1.3s cubic-bezier(.2,.7,.2,1) both }
        .sv-sweep{ position:absolute; top:0; bottom:0; left:0; width:16vw; pointer-events:none; background:linear-gradient(90deg,transparent,rgba(255,255,255,.2),transparent); mix-blend-mode:screen; animation:svSweep 1.6s .7s cubic-bezier(.4,0,.2,1) both }
        @media (prefers-reduced-motion:reduce){ .sv-emerge,.sv-sweep{ animation:none } .sv-sweep{ display:none } #top{ transition:none } }
        @keyframes svDot { 0%{transform:translateY(0);opacity:0} 30%{opacity:1} 70%{opacity:1} 100%{transform:translateY(18px);opacity:0} }
        .sv-social{ transition: color .25s, border-color .25s, background .25s }
        .sv-social:hover{ color:#fff; border-color:${ROSSO}; background:rgba(229,9,20,.12) }
        .sv-cta{ transition: box-shadow .3s, transform .2s, background .22s }
        .sv-cta:active{ transform:scale(.97) }
        .sv-cta:hover{ transform:translateY(-2px); background:#e0141f }
        .sv-spec{ transition: transform .45s cubic-bezier(.16,1,.3,1), border-color .45s, box-shadow .45s }
        .sv-spec:hover{ transform:translateY(-8px); border-color:rgba(229,9,20,.5); box-shadow:0 26px 60px -30px rgba(229,9,20,.5) }
        .sv-nav a{ transition: color .2s } .sv-nav a:hover{ color:#fff }
        .sv-input{ transition: border-color .2s, background .2s }
        .sv-input:focus-visible{ outline:2px solid #ff4d4d; outline-offset:2px; background:rgba(255,255,255,.05) }
                .sv-img{ object-fit:cover }
        .sv-edition{ transition: border-color .4s, box-shadow .4s }
        .sv-tech{ transition: transform .4s cubic-bezier(.16,1,.3,1), border-color .4s, background .4s }
        .sv-tech:hover{ border-color:rgba(255,77,77,.6) }
        .sv-specrow{ transition: background .25s } .sv-specrow:hover{ background:rgba(255,255,255,.03) }
        .sv-perk{ transition: border-color .4s } .sv-perk:hover{ border-color:rgba(255,77,77,.6) }
        .sv-faq summary{ cursor:pointer; list-style:none } .sv-faq summary::-webkit-details-marker{ display:none }
        .sv-faq[open] .sv-faq-x{ transform:rotate(45deg) }
        .sv-nav a:not(.sv-cta){ display:inline-flex; align-items:center; min-height:44px; padding:0 4px }
        .sv-brand{ display:flex; align-items:center; gap:12px; min-height:44px }
        .sv-cta{ clip-path:polygon(0 0,calc(100% - 10px) 0,100% 10px,100% 100%,0 100%); border-radius:0!important; display:inline-flex; align-items:center; justify-content:center; min-height:44px }
        .sv-cta:focus-visible{ outline:none; box-shadow:inset 0 0 0 2px #fff }
        .sv-legal a{ display:inline-flex; align-items:center; min-height:24px }
        @media (prefers-reduced-motion:reduce){ .sv-odo,.sv-edlayer{ transition:none } .sv-edfiche{ animation:none } }
        .sv-veil{ display:none }
        @media (max-width:820px){ .sv-veil{ display:block } .sv-hint{ display:none!important } .sv-desknav{ display:none!important } .sv-menu-btn{ display:flex!important } .sv-phase-card{ right:16px!important; left:16px!important; max-width:none!important; width:auto!important } .sv-specgrid{ grid-template-columns:1fr 1fr!important } .sv-contact-grid{ grid-template-columns:1fr!important } .sv-telemetry{ grid-template-columns:1fr 1fr!important } .sv-wheel-grid{ grid-template-columns:1fr!important } .sv-editions{ grid-template-columns:1fr!important } .sv-techgrid{ grid-template-columns:1fr!important } .sv-atelier{ grid-template-columns:1fr!important } .sv-fullspec{ grid-template-columns:1fr!important } .sv-owner{ grid-template-columns:1fr!important } .sv-press{ grid-template-columns:1fr!important } .sv-wheel-canvas{ height:360px!important; order:-1 } }
        @media (max-width:560px){ .sv-telemetry{ grid-template-columns:1fr!important } .sv-specgrid{ grid-template-columns:1fr!important } .sv-form-row{ grid-template-columns:1fr!important } }
        @media (min-width:821px){ .sv-menu-btn{ display:none!important } }
      `}</style>

      {/* ---------------- TOP BAR ---------------- */}
      <header style={{ position: 'fixed', top: 0, left: 0, right: 0, zIndex: 80, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px clamp(18px,4vw,44px)', background: 'rgba(11,11,11,.55)', backdropFilter: 'blur(14px)', WebkitBackdropFilter: 'blur(14px)', borderBottom: '1px solid rgba(255,255,255,.07)' }}>
        <a href="#top" className="sv-brand">
          <span style={{ width: 26, height: 26, borderRadius: 6, background: ROSSO, transform: 'rotate(45deg)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
            <span style={{ width: 9, height: 9, background: CARBON, transform: 'rotate(-45deg)' }} />
          </span>
          <span style={{ fontFamily: "var(--f-syncopate),sans-serif", fontWeight: 700, fontSize: 17, letterSpacing: '.28em', paddingLeft: '.28em', color: CHALK }}>SAVERA</span>
        </a>
        <nav className="sv-nav sv-desknav" style={{ display: 'flex', gap: 32, alignItems: 'center' }}>
          <a href="#editions" style={{ fontSize: 13, letterSpacing: '.06em', color: 'rgba(245,245,247,.7)' }}>{c.nav.models}</a>
          <a href="#engineering" style={{ fontSize: 13, letterSpacing: '.06em', color: 'rgba(245,245,247,.7)' }}>{c.nav.engineering}</a>
          <a href="#press" style={{ fontSize: 13, letterSpacing: '.06em', color: 'rgba(245,245,247,.7)' }}>{c.nav.experience}</a>
          <a href="#contact" style={{ fontSize: 13, letterSpacing: '.06em', color: 'rgba(245,245,247,.7)' }}>{c.nav.contact}</a>
          <a href="#contact" className="sv-cta" style={{ fontSize: 12.5, letterSpacing: '.08em', fontWeight: 600, color: '#fff', background: ROSSO_BTN, padding: '0 22px' }}>{c.cta}</a>
        </nav>
        <button className="sv-menu-btn" onClick={() => setMenuOpen((s) => !s)} aria-label={lang === 'es' ? 'Menú' : 'Menu'} aria-expanded={menuOpen} style={{ display: 'none', width: 44, height: 44, borderRadius: 0, border: '1px solid rgba(255,255,255,.14)', color: CHALK, alignItems: 'center', justifyContent: 'center' }}>
          {menuOpen
            ? <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round"><line x1="6" y1="6" x2="18" y2="18" /><line x1="18" y1="6" x2="6" y2="18" /></svg>
            : <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round"><line x1="4" y1="7" x2="20" y2="7" /><line x1="4" y1="12" x2="20" y2="12" /><line x1="4" y1="17" x2="20" y2="17" /></svg>}
        </button>
        {menuOpen && (
          <div className="dg" style={{ position: 'absolute', top: 66, right: 16, minWidth: 210, padding: 10, display: 'flex', flexDirection: 'column', gap: 2, zIndex: 90 }}>
            {[c.nav.models, c.nav.engineering, c.nav.experience, c.nav.contact].map((label, i) => (
              <a key={i} href={['#editions', '#engineering', '#press', '#contact'][i]} onClick={() => setMenuOpen(false)} style={{ display: 'flex', alignItems: 'center', minHeight: 44, fontSize: 14, color: 'rgba(245,245,247,.8)', padding: '0 14px' }}>{label}</a>
            ))}
            <a href="#contact" onClick={() => setMenuOpen(false)} style={{ fontSize: 13, textAlign: 'center', fontWeight: 600, color: '#fff', background: ROSSO_BTN, padding: '12px', marginTop: 6 }}>{c.cta}</a>
          </div>
        )}
      </header>

      <main id="main">
      {/* ---------------- SCROLL CINEMATOGRÁFICO (fotos reales) ---------------- */}
      {!reduced && (
        <section ref={trackEl} style={{ position: 'relative', height: '460svh', background: CARBON }}>
          <div ref={stageEl} style={{ position: 'sticky', top: 0, height: '100svh', overflow: 'hidden', background: CARBON }}>
            {/* Capas de foto: cross-fade por --o{n}, Ken Burns por --z{n}. next/image fill. */}
            {STAGE_IMG.map((src, i) => (
              <div key={i} style={{ position: 'absolute', inset: 0, overflow: 'hidden', transform: `scale(var(--z${i},1))`, transformOrigin: KB_ORIGIN[i], willChange: 'transform, opacity', ...op(`--o${i}`, i === 0 ? 1 : 0) }}>
                <div className="sv-phbox">
                <div className={i === 0 ? 'sv-emerge' : undefined} style={{ position: 'absolute', inset: 0 }}>
                <Pic src={src} alt={c.imgAlt[i]} priority={i === 0} />
                {i === 0 && <div aria-hidden className="sv-sweep" />}
                </div>
                </div>
              </div>
            ))}
            {/* overlay para legibilidad del texto */}
            <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', background: 'linear-gradient(180deg, rgba(11,11,11,0) 35%, rgba(11,11,11,.88) 100%)' }} />
            <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', background: 'radial-gradient(120% 100% at 50% 50%, transparent 45%, rgba(0,0,0,.6) 100%)' }} />

            {/* HERO: texto a la izquierda y la CIFRA 0 → 342 km/h abajo a la derecha, alineadas a la misma base, con su línea de telemetría */}
            <div className="sv-herobox">
              <div className="sv-herotxt" style={op('--heroText', 1)}>
                <h1 style={{ margin: 0, fontFamily: "var(--f-syncopate),sans-serif", fontWeight: 700, fontSize: 'clamp(20px,2.4vw,34px)', letterSpacing: '.3em', lineHeight: 1.1, color: CHALK }}>SAVERA GT</h1>
                <p style={{ margin: '16px 0 0', fontSize: 'clamp(15px,1.3vw,17px)', lineHeight: 1.55, color: 'rgba(245,245,247,.88)' }}>{c.heroSub}</p>
                <div style={{ margin: '12px 0 0', fontFamily: "var(--f-syncopate),sans-serif", fontSize: 12, letterSpacing: '.16em', color: 'rgba(245,245,247,.76)' }}>{c.heroModel}</div>
              </div>
              <div aria-hidden className="sv-figbox">
                <div className="sv-fig"><span ref={kmhEl} style={{ display: 'inline-block', minWidth: '3.1ch', textAlign: 'right' }}>0</span><span className="sv-fig-u">KM/H</span></div>
                <div className="sv-tline"><i /></div>
              </div>
            </div>

            {/* SCROLL HINT */}
            <div className="sv-hint" style={{ position: 'absolute', left: '50%', transform: 'translateX(-50%)', bottom: 'clamp(32px,8svh,88px)', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, pointerEvents: 'none', ...op('--hint', 1) }}>
              <span style={{ fontSize: 12, letterSpacing: '.16em', textTransform: 'uppercase', color: 'rgba(245,245,247,.8)' }}>{c.scrollHint}</span>
              <div style={{ width: 24, height: 40, border: '1px solid rgba(245,245,247,.45)', borderRadius: 14, position: 'relative' }}>
                <span style={{ position: 'absolute', left: '50%', top: 7, transform: 'translateX(-50%)', width: 3, height: 7, borderRadius: 3, background: ROSSO, animation: 'svDot 1.8s ease-in-out infinite' }} />
              </div>
            </div>

            <div aria-hidden className="sv-veil" style={{ position: 'absolute', inset: 0, pointerEvents: 'none', background: 'linear-gradient(0deg,rgba(11,11,11,.85),transparent 70%)', opacity: 'var(--vl,0)' as unknown as number }} />

            {/* PHASE CARDS (glassmorphism, opacidad por CSS var — no re-render) */}
            {c.phases.map((ph, i) => (
              <div key={i} className="sv-phase-card dg dg-r-chamfer" style={{ position: 'absolute', right: 'clamp(20px,5vw,72px)', top: '50%', transform: 'translateY(-50%)', maxWidth: 380, width: '42vw', padding: 30, pointerEvents: 'none', ...op(['--c1', '--c2', '--c3'][i]) }}>
                <div style={{ fontFamily: "var(--f-syncopate),sans-serif", fontSize: 12, fontWeight: 700, letterSpacing: '.22em', textTransform: 'uppercase', color: ROSSO_TEXT, marginBottom: 16 }}>{ph.badge}</div>
                <h2 style={{ fontSize: 'clamp(24px,2.8vw,34px)', fontWeight: 600, lineHeight: 1.1, margin: '0 0 14px', letterSpacing: '-.01em' }}>{ph.title}</h2>
                <p style={{ fontSize: 14.5, lineHeight: 1.7, color: 'rgba(245,245,247,.72)', fontWeight: 300, margin: '0 0 22px' }}>{ph.body}</p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10, borderTop: '1px solid rgba(255,255,255,.1)', paddingTop: 18 }}>
                  {ph.specs.map((s) => (
                    <div key={s.k} style={{ display: 'flex', justifyContent: 'space-between', gap: 14 }}>
                      <span style={{ fontSize: 12.5, color: 'rgba(245,245,247,.74)', letterSpacing: '.03em' }}>{s.k}</span>
                      <span style={{ fontSize: 13.5, fontWeight: 500, color: CHALK }}>{s.v}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Reduced-motion: hero fijo + fases como secciones apiladas normales (foto + card) */}
      {reduced && (
        <>
          <section style={{ position: 'relative', height: '100svh', overflow: 'hidden', background: CARBON }}>
            <div className="sv-phbox"><Pic src={HERO_IMG} alt={c.imgAlt[0]} priority /></div>
            <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(11,11,11,0) 35%, rgba(11,11,11,.88) 100%)' }} />
            <div className="sv-herobox">
              <div className="sv-herotxt">
                <h1 style={{ margin: 0, fontFamily: "var(--f-syncopate),sans-serif", fontWeight: 700, fontSize: 'clamp(20px,2.4vw,34px)', letterSpacing: '.3em', lineHeight: 1.1, color: CHALK }}>SAVERA GT</h1>
                <p style={{ margin: '16px 0 0', fontSize: 'clamp(15px,1.3vw,17px)', lineHeight: 1.55, color: 'rgba(245,245,247,.88)' }}>{c.heroSub}</p>
                <div style={{ margin: '12px 0 0', fontFamily: "var(--f-syncopate),sans-serif", fontSize: 12, letterSpacing: '.16em', color: 'rgba(245,245,247,.76)' }}>{c.heroModel}</div>
              </div>
              <div aria-hidden className="sv-figbox"><div className="sv-fig">342<span className="sv-fig-u">KM/H</span></div><div className="sv-tline"><i /></div></div>
            </div>
          </section>
          {c.phases.map((ph, i) => (
            <section key={i} style={{ position: 'relative', minHeight: '80svh', display: 'flex', alignItems: 'flex-end', overflow: 'hidden', background: CARBON }}>
              <div className="sv-phbox"><Pic src={PHASE_IMG[i]} alt={c.imgAlt[i + 1]} /></div>
              <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(11,11,11,.3), rgba(11,11,11,.7))' }} />
              <div className="sv-phase-card dg dg-r-chamfer" style={{ position: 'relative', margin: 'clamp(20px,4vw,48px)', maxWidth: 420, padding: 30 }}>
                <div style={{ fontFamily: "var(--f-syncopate),sans-serif", fontSize: 12, fontWeight: 700, letterSpacing: '.22em', textTransform: 'uppercase', color: ROSSO_TEXT, marginBottom: 16 }}>{ph.badge}</div>
                <h2 style={{ fontSize: 28, fontWeight: 600, margin: '0 0 14px' }}>{ph.title}</h2>
                <p style={{ fontSize: 14.5, lineHeight: 1.7, color: 'rgba(245,245,247,.72)', fontWeight: 300, margin: '0 0 22px' }}>{ph.body}</p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10, borderTop: '1px solid rgba(255,255,255,.1)', paddingTop: 18 }}>
                  {ph.specs.map((s) => (
                    <div key={s.k} style={{ display: 'flex', justifyContent: 'space-between', gap: 14 }}>
                      <span style={{ fontSize: 12.5, color: 'rgba(245,245,247,.74)' }}>{s.k}</span>
                      <span style={{ fontSize: 13.5, fontWeight: 500, color: CHALK }}>{s.v}</span>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          ))}
        </>
      )}

      {/* ---------------- MANIFIESTO / HERENCIA (editorial) ---------------- */}
      <section id="manifesto" style={{ position: 'relative', isolation: 'isolate', overflow: 'hidden', padding: 'clamp(90px,12vw,160px) clamp(18px,5vw,44px)', background: 'radial-gradient(120% 80% at 50% 0%, #141418, #0b0b0b 70%)' }}>
        <Ph f="sv-foto-carretera-nocturna" velo="linear-gradient(180deg,rgba(8,8,10,.55),rgba(8,8,10,.8))" pos="50% 40%" />
        <div style={{ maxWidth: 980, margin: '0 auto' }}>
          <div data-reveal style={{ fontFamily: "var(--f-syncopate),sans-serif", fontSize: 12, fontWeight: 700, letterSpacing: '.22em', textTransform: 'uppercase', color: ROSSO_TEXT, marginBottom: 28, textAlign: 'center' }}>{c.manifesto.eyebrow}</div>
          <h2 data-reveal style={{ fontSize: H2S, fontWeight: 600, letterSpacing: '-.025em', lineHeight: 1.04, textWrap: 'balance', margin: '0 auto 52px', textAlign: 'center', maxWidth: '20ch' }}>{c.manifesto.title}</h2>
          <div data-reveal style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(280px,1fr))', gap: 'clamp(28px,4vw,56px)', maxWidth: 820, margin: '0 auto' }}>
            {c.manifesto.paras.map((p, i) => (
              <p key={i} style={{ fontSize: 16, lineHeight: 1.85, color: 'rgba(245,245,247,.66)', fontWeight: 300, margin: 0 }}>{p}</p>
            ))}
          </div>
          <div data-reveal style={{ marginTop: 44, textAlign: 'center', fontFamily: "var(--f-syncopate),sans-serif", fontSize: 12, letterSpacing: '.2em', color: 'rgba(245,245,247,.78)' }}>— {c.manifesto.sign}</div>
        </div>
      </section>

      {/* ---------------- TELEMETRÍA: foto a sangre + cifra gigante que cuenta ---------------- */}
      <section style={{ position: 'relative', overflow: 'hidden', padding: 'clamp(90px,11vw,150px) clamp(18px,5vw,44px) clamp(60px,7vw,90px)', background: '#08080a', borderTop: '1px solid rgba(255,255,255,.06)', isolation: 'isolate' }}>
        <Ph f="sv-s-pinza" velo="linear-gradient(90deg,rgba(8,8,10,.82),rgba(8,8,10,.4) 55%,rgba(8,8,10,.3))" pos="70% 50%" cls="sv-ph-fade sv-ph-d" />
        <Ph f="sv-s-pinza-v" velo="linear-gradient(90deg,rgba(8,8,10,.82),rgba(8,8,10,.4) 55%,rgba(8,8,10,.3))" pos="70% 50%" cls="sv-ph-fade sv-ph-m" />
        <div style={{ position: 'relative', maxWidth: 1180, margin: '0 auto' }}>
          <div data-reveal style={{ marginBottom: 'clamp(20px,3vw,40px)' }}>
            <div style={{ fontFamily: "var(--f-syncopate),sans-serif", fontSize: 12, fontWeight: 700, letterSpacing: '.22em', textTransform: 'uppercase', color: ROSSO_TEXT, marginBottom: 18 }}>{c.telemetry.eyebrow}</div>
            <h2 style={{ fontSize: H2S, fontWeight: 600, letterSpacing: '-.025em', lineHeight: 1.04, textWrap: 'balance', margin: '0 0 16px', maxWidth: '18ch' }}>{c.telemetry.title}</h2>
            <p style={{ fontSize: 17, lineHeight: 1.6, color: 'rgba(245,245,247,.8)', fontWeight: 400, maxWidth: 560, margin: 0 }}>{c.telemetry.sub}</p>
          </div>
          {/* cifra protagonista: velocidad máxima */}
          <div data-reveal style={{ display: 'flex', alignItems: 'baseline', flexWrap: 'wrap', gap: '0 clamp(12px,2vw,28px)', margin: 'clamp(24px,5vw,64px) 0' }}>
            <span style={{ fontFamily: "var(--f-syncopate),sans-serif", fontWeight: 700, fontSize: 'clamp(88px,21vw,300px)', lineHeight: 0.95, letterSpacing: '-.03em', color: CHALK }}>
              <Counter to={bigM.to} lang={lang} />
            </span>
            <span style={{ fontFamily: "var(--f-syncopate),sans-serif", fontWeight: 700, fontSize: 'clamp(16px,2.4vw,32px)', letterSpacing: '.14em', color: CHALK, background: 'rgba(8,8,10,.62)', padding: '10px 14px 12px', borderRadius: 4 }}>KM/H<span style={{ display: 'block', marginTop: 8, fontFamily: 'var(--font-inter-demo),system-ui,sans-serif', fontWeight: 400, fontSize: 14, letterSpacing: 0, color: 'rgba(245,245,247,.78)' }}>{bigM.label}</span></span>
          </div>
          <div data-reveal style={{ width: 'min(100%,560px)', margin: 'clamp(-24px,-2vw,-8px) 0 clamp(20px,3vw,40px)', opacity: .9 }}><SpeedLines color={ROSSO} /></div>
          <div className="sv-telemetry" data-reveal style={{ display: 'grid', gridTemplateColumns: 'repeat(5,1fr)', gap: 0, borderTop: '1px solid rgba(245,245,247,.2)' }}>
            {smallM.map((m, i) => (
              <div key={i} style={{ padding: 'clamp(20px,2.4vw,30px) clamp(0px,1vw,12px) 8px', display: 'flex', flexDirection: 'column', gap: 10 }}>
                <MaskIcon src={`/demos/savera-gt/iconos/${METRIC_IC[i]}.svg`} size={32} style={{ color: ROSSO_TEXT }} />
                <span style={{ fontFamily: "var(--f-syncopate),sans-serif", fontWeight: 700, fontSize: 'clamp(24px,2.6vw,36px)', whiteSpace: 'nowrap', color: CHALK, lineHeight: 1 }}>
                  <Counter to={m.to} decimals={m.decimals} prefix={m.prefix} suffix={m.suffix} lang={lang} />
                </span>
                <span style={{ fontSize: 13.5, color: 'rgba(245,245,247,.8)', letterSpacing: '.02em' }}>{m.label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------- RIN: escena 3D con GLB de Blender (WheelSection) ---------------- */}
      <WheelSection lang={lang} c={c.wheel} names={c.editions.items.map((it) => it.name)} fontSyncopate="var(--f-syncopate),sans-serif" ed={ed} setEd={setEd} finish={finish} setFinish={setFinish} />

      {/* ---------------- MODELOS: foto a sangre por edición, cambiadas por barrido ---------------- */}
      <Editions lang={lang} c={c.editions} ed={ed} setEd={setEd} onConfigure={goConfigure} />

      {/* ---------------- ATELIER / PERSONALIZACIÓN ---------------- */}
      <section style={{ position: 'relative', isolation: 'isolate', overflow: 'hidden', padding: 'clamp(120px,10vw,130px) clamp(18px,5vw,44px) clamp(80px,10vw,130px)', background: 'linear-gradient(180deg,#0b0b0b,#141418)' }}>
        <Ph f="sv-s-faro" velo="linear-gradient(180deg,rgba(8,8,10,.82),rgba(8,8,10,.9))" pos="50% 60%" cls="sv-ph-fade sv-ph-d" />
        <Ph f="sv-s-faro-v" velo="linear-gradient(180deg,rgba(8,8,10,.82),rgba(8,8,10,.9))" pos="50% 60%" cls="sv-ph-fade sv-ph-m" />
        {/* costura roja del cuero: la línea de hilo del encabezado */}
        <LazyBg className="sv-stitch" src="/demos/savera-gt/sv-tex-cuero-costura-roja.webp" />
        <div style={{ maxWidth: 1180, margin: '0 auto' }}>
          <div data-reveal style={{ marginBottom: 52 }}>
            <div style={{ fontFamily: "var(--f-syncopate),sans-serif", fontSize: 12, fontWeight: 700, letterSpacing: '.22em', textTransform: 'uppercase', color: ROSSO_TEXT, marginBottom: 18 }}>{c.atelier.eyebrow}</div>
            <h2 style={{ fontSize: H2S, fontWeight: 600, letterSpacing: '-.025em', lineHeight: 1.04, textWrap: 'balance', margin: '0 0 16px', maxWidth: '16ch' }}>{c.atelier.title}</h2>
            <p style={{ fontSize: 17, lineHeight: 1.6, color: 'rgba(245,245,247,.74)', fontWeight: 400, maxWidth: 560, margin: 0 }}>{c.atelier.sub}</p>
          </div>
          <div className="sv-atelier" data-reveal style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 18 }}>
            {c.atelier.groups.map((g) => (
              <div key={g.title} style={{ paddingTop: 22, borderTop: '1px solid rgba(245,245,247,.12)' }}>
                <h3 style={{ fontFamily: "var(--f-syncopate),sans-serif", fontSize: 12, letterSpacing: '.12em', color: CHALK, margin: '0 0 20px' }}>{g.title}</h3>
                <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {g.items.map((o) => (
                    <li key={o} style={{ display: 'flex', alignItems: 'baseline', gap: 10, fontSize: 14, lineHeight: 1.5, color: 'rgba(245,245,247,.66)', fontWeight: 300 }}>
                      <span style={{ flex: '0 0 auto', width: 5, height: 5, borderRadius: '50%', background: ROSSO, transform: 'translateY(-2px)' }} />
                      {o}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------- FICHA TÉCNICA COMPLETA (plegada) ---------------- */}
      <section style={{ position: 'relative', isolation: 'isolate', overflow: 'hidden', padding: 'clamp(40px,5vw,70px) clamp(18px,5vw,44px)', background: '#0b0b0b' }}>
        <Ph f="sv-tex-fibra-carbono" velo="rgba(8,8,10,.72)" cls="sv-ph-fade" />
        <details className="sv-faq" style={{ maxWidth: 1180, margin: '0 auto', borderTop: '1px solid rgba(255,255,255,.12)', borderBottom: '1px solid rgba(255,255,255,.12)' }}>
          <summary style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 20, padding: '26px 4px' }}>
            <span>
              <span style={{ display: 'block', fontFamily: "var(--f-syncopate),sans-serif", fontSize: 12, fontWeight: 700, letterSpacing: '.22em', textTransform: 'uppercase', color: ROSSO_TEXT, marginBottom: 12 }}>{c.fullspec.eyebrow}</span>
              <span style={{ display: 'block', fontSize: H2S, fontWeight: 600, letterSpacing: '-.025em', lineHeight: 1.04 }}>{c.fullspec.title}</span>
            </span>
            <span className="sv-faq-x" aria-hidden style={{ flex: '0 0 auto', display: 'inline-flex', transition: 'transform .3s', color: ROSSO_TEXT }}>
              <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round"><line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" /></svg>
            </span>
          </summary>
          <p style={{ margin: '0 4px 28px', fontSize: 15, color: 'rgba(245,245,247,.74)' }}>{c.fullspec.sub}</p>
          <div className="sv-fullspec" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'clamp(24px,4vw,56px) clamp(40px,6vw,80px)', padding: '0 4px 36px' }}>
            {c.fullspec.groups.map((g) => (
              <div key={g.title}>
                <div style={{ fontFamily: "var(--f-syncopate),sans-serif", fontSize: 12, letterSpacing: '.16em', color: ROSSO_TEXT, paddingBottom: 14, marginBottom: 4, borderBottom: '1px solid rgba(229,9,20,.3)' }}>{g.title}</div>
                {g.rows.map((row) => (
                  <div key={row.k} className="sv-specrow" style={{ display: 'flex', justifyContent: 'space-between', gap: 20, padding: '14px 8px', borderBottom: '1px solid rgba(255,255,255,.06)' }}>
                    <span style={{ fontSize: 14, color: 'rgba(245,245,247,.68)', fontWeight: 300 }}>{row.k}</span>
                    <span style={{ fontSize: 14, fontWeight: 500, color: CHALK, textAlign: 'right' }}>{row.v}</span>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </details>
      </section>

      {/* ---------------- PRENSA: una cita grande que rota ---------------- */}
      <section id="press" style={{ position: 'relative', isolation: 'isolate', overflow: 'hidden', padding: 'clamp(80px,10vw,130px) clamp(18px,5vw,44px)', background: '#0b0b0b' }}>
        <Ph f="sv-fondo-vidrio-grafito" velo="rgba(8,8,10,.25)" />
        <PressStrip c={c.press} />
      </section>

      {/* ---------------- FAQ (crawlable) ---------------- */}
      <section id="faq" style={{ position: 'relative', isolation: 'isolate', overflow: 'hidden', padding: 'clamp(80px,10vw,130px) clamp(18px,5vw,44px)', background: 'linear-gradient(180deg,#0b0b0b,#0a0a0c)' }}>
        <Ph f="sv-fondo-vidrio-rojo" velo="rgba(8,8,10,.1)" cls="sv-ph-d" />
        <Ph f="sv-fondo-vidrio-m" velo="rgba(8,8,10,.1)" cls="sv-ph-m" />
        <div style={{ maxWidth: 1180, margin: '0 auto' }}>
          <div data-reveal style={{ marginBottom: 44 }}>
            <div style={{ fontFamily: "var(--f-syncopate),sans-serif", fontSize: 12, fontWeight: 700, letterSpacing: '.22em', textTransform: 'uppercase', color: ROSSO_TEXT, marginBottom: 18 }}>{c.faq.eyebrow}</div>
            <h2 style={{ fontSize: H2S, fontWeight: 600, letterSpacing: '-.025em', lineHeight: 1.04, textWrap: 'balance', margin: 0 }}>{c.faq.title}</h2>
          </div>
          <div data-reveal>
            {c.faq.items.map((f, i) => (
              <details key={i} className="sv-faq" style={{ borderTop: '1px solid rgba(255,255,255,.1)', ...(i === c.faq.items.length - 1 ? { borderBottom: '1px solid rgba(255,255,255,.1)' } : {}) }}>
                <summary style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 20, padding: '22px 4px', fontSize: 'clamp(16px,2vw,19px)', fontWeight: 500, color: CHALK }}>
                  {f.q}
                  <span className="sv-faq-x" aria-hidden style={{ flex: '0 0 auto', display: 'inline-flex', transition: 'transform .3s', color: ROSSO_TEXT }}>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round"><line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" /></svg>
                  </span>
                </summary>
                <p style={{ margin: '0 4px', padding: '0 0 24px', maxWidth: '64ch', fontSize: 15, lineHeight: 1.75, color: 'rgba(245,245,247,.62)', fontWeight: 300 }}>{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------- CONTACTO VIP ---------------- */}
      <section id="contact" style={{ position: 'relative', padding: 'clamp(80px,10vw,130px) clamp(18px,5vw,44px)', background: '#0b0b0b', overflow: 'hidden', isolation: 'isolate' }}>
        <Ph f="sv-foto-tunel-luces" velo="linear-gradient(90deg,rgba(8,8,10,.88),rgba(8,8,10,.55))" pos="50% 55%" />
        <div className="sv-contact-grid" data-reveal style={{ position: 'relative', maxWidth: 1180, margin: '0 auto', display: 'grid', gridTemplateColumns: '.8fr 1.5fr', gap: 'clamp(32px,5vw,72px)', alignItems: 'center' }}>
          <div>
            <div style={{ fontFamily: "var(--f-syncopate),sans-serif", fontSize: 12, fontWeight: 700, letterSpacing: '.22em', textTransform: 'uppercase', color: ROSSO_TEXT, marginBottom: 18 }}>{c.contactEyebrow}</div>
            <h2 style={{ fontSize: H2S, fontWeight: 600, letterSpacing: '-.025em', lineHeight: 1.04, textWrap: 'balance', margin: '0 0 20px' }}>{c.contactTitle}</h2>
            <p style={{ fontSize: 16, lineHeight: 1.75, color: 'rgba(245,245,247,.82)', fontWeight: 300, maxWidth: 440 }}>{c.contactSub}</p>
          </div>

          {status === 'sent' ? (
            <div className="dg dg-r-chamfer" data-dg-live style={{ padding: 'clamp(32px,4vw,48px)', textAlign: 'center' }}>
              {KEY_READY && <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 12 }}><Key play alt={lang === 'es' ? 'Llave del SAVERA' : 'SAVERA key'} /></div>}
              <div style={{ width: 56, height: 56, margin: '0 auto 20px', background: 'rgba(229,9,20,.14)', border: `1px solid ${ROSSO}`, clipPath: 'polygon(0 0,calc(100% - 12px) 0,100% 12px,100% 100%,0 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#ff4d4d" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round"><path d="M20 6 9 17l-5-5" /></svg>
              </div>
              <div style={{ fontFamily: "var(--f-syncopate),sans-serif", fontSize: 12, fontWeight: 700, letterSpacing: '.22em', textTransform: 'uppercase', color: ROSSO_TEXT, marginBottom: 12 }}>{x.driveTitle}</div>
              <div style={{ fontFamily: "var(--f-syncopate),sans-serif", fontSize: 'clamp(18px,2vw,24px)', fontWeight: 700, marginBottom: 18 }}>{testDate ? `${x.driveOn} · ${new Intl.DateTimeFormat(lang === 'es' ? 'es-ES' : 'en-GB', { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(`${testDate}T00:00:00Z`))}` : x.dateTbd}</div>
              <h3 style={{ fontSize: 24, fontWeight: 600, margin: '0 0 12px' }}>{c.sent}</h3>
              <p style={{ fontSize: 15, lineHeight: 1.7, color: 'rgba(245,245,247,.65)', fontWeight: 300, margin: 0 }}>{c.sentNote}</p>
            </div>
          ) : (
            <form onSubmit={onSubmit} noValidate className="dg dg-r-chamfer sv-form">
              <div className="sv-form-col">
                <label style={labelStyle}>{c.form.name}<input className="sv-input" name="sv-name" aria-required="true" aria-invalid={!!errs.name} aria-describedby={errs.name ? 'sv-err-name' : undefined} autoComplete="name" style={{ ...inputStyle, ...(errs.name ? errBorder : {}) }} />{errs.name && <span id="sv-err-name" style={errText}>{errs.name}</span>}</label>
                <label style={labelStyle}>{c.form.email}<input className="sv-input" name="sv-email" type="email" aria-required="true" aria-invalid={!!errs.email} aria-describedby={errs.email ? 'sv-err-email' : undefined} autoComplete="email" style={{ ...inputStyle, ...(errs.email ? errBorder : {}) }} />{errs.email && <span id="sv-err-email" style={errText}>{errs.email}</span>}</label>
                <label style={labelStyle}>{c.form.phone}<input className="sv-input" type="tel" autoComplete="tel" style={inputStyle} /></label>
                <label style={labelStyle}>{c.form.dealer}<input className="sv-input" autoComplete="country-name" style={inputStyle} /></label>
              </div>
              <div className="sv-form-col">
                <fieldset style={{ border: 0, padding: 0, margin: 0, minWidth: 0 }}>
                  <legend style={{ ...labelStyle, padding: 0, marginBottom: 8 }}>{x.date}</legend>
                  <div className="sv-days">
                    {days.map((d) => (
                      <label key={d.iso} className="sv-day">
                        <input type="radio" name="sv-date" value={d.iso} checked={pick === d.iso} onChange={() => setPick(d.iso)} />
                        <span className="sv-day-b"><span className="sv-day-in"><small>{d.wd}</small><b>{d.n}</b></span></span>
                      </label>
                    ))}
                  </div>
                </fieldset>
                <label style={labelStyle}>{c.form.message}<textarea className="sv-input" rows={3} style={{ ...inputStyle, height: 'auto', resize: 'vertical', fontFamily: 'inherit' }} /></label>
                <button type="submit" disabled={status === 'sending'} className="sv-cta" style={{ marginTop: 'auto', minHeight: 52, padding: 16, background: ROSSO_BTN, color: '#fff', fontSize: 14, fontWeight: 600, letterSpacing: '.06em', fontFamily: "var(--f-syncopate),sans-serif" }}>
                  {status === 'sending' ? c.sending : c.send}
                </button>
              </div>
            </form>
          )}
        </div>
      </section>

      </main>
      {/* ---------------- EL FOSO: cierre propio (cifras + llave en reposo + prueba de manejo). Sin logotipo gigante. ---------------- */}
      <footer style={{ position: 'relative', overflow: 'hidden', background: 'radial-gradient(90% 70% at 50% 100%, color-mix(in srgb, var(--ed) 22%, #0b0b0b), #070708 70%)', borderTop: '1px solid rgba(255,255,255,.07)', padding: 'clamp(90px,10vw,150px) clamp(18px,5vw,44px) clamp(28px,3vw,40px)', isolation: 'isolate' }}>
        <Ph f="sv-s-salida" velo="linear-gradient(180deg,rgba(7,7,8,.9),rgba(7,7,8,.72) 60%,rgba(7,7,8,.9))" pos="50% 70%" cls="sv-ph-fade sv-ph-d" />
        <Ph f="sv-s-salida-v" velo="linear-gradient(180deg,rgba(7,7,8,.9),rgba(7,7,8,.72) 60%,rgba(7,7,8,.9))" pos="50% 70%" cls="sv-ph-fade sv-ph-m" />
        <div style={{ maxWidth: 1180, margin: '0 auto' }}>
          <Pit lang={lang} eyebrow={x.pitEyebrow} line={x.pitLine} figures={x.pit}>
            {KEY_READY && <div style={{ marginTop: 24 }}><Key play={false} alt={lang === 'es' ? 'Llave del SAVERA en reposo' : 'SAVERA key at rest'} size={220} /></div>}
            <div style={{ marginTop: 'clamp(28px,3vw,44px)' }}>
              <a href="#contact" className="sv-cta" style={{ fontSize: 13, letterSpacing: '.08em', fontWeight: 600, color: '#fff', background: ROSSO_BTN, padding: '0 32px', minHeight: 52 }}>{c.cta}</a>
            </div>
          </Pit>
          <div style={{ marginTop: 'clamp(36px,5vw,60px)', paddingTop: 22, borderTop: '1px solid rgba(255,255,255,.08)', display: 'flex', flexWrap: 'wrap', gap: '8px 24px', justifyContent: 'space-between', alignItems: 'center' }}>
            <div className="sv-legal" style={{ display: 'flex', gap: 24, flexWrap: 'wrap' }}>
              {c.legal.map((l) => (
                <span key={l} style={{ fontSize: 13, color: 'rgba(245,245,247,.74)' }}>{l}</span>
              ))}
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px 20px', fontSize: 12.5, color: 'rgba(245,245,247,.72)' }}>
              <span>{c.rights}</span>
              <span>{c.builtBy}</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}

const errBorder: CSSProperties = { border: '1px solid #ff4d4d' }
const errText: CSSProperties = { fontSize: 13, color: '#ff6b6b', fontWeight: 500 }
const labelStyle: CSSProperties = { display: 'flex', flexDirection: 'column', gap: 8, fontSize: 13, color: 'rgba(245,245,247,.82)' }
const inputStyle: CSSProperties = {
  width: '100%',
  minHeight: 48,
  padding: '12px 16px',
  background: 'rgba(255,255,255,.03)',
  border: '1px solid rgba(255,255,255,.13)',
  borderRadius: 0,
  color: '#f5f5f7',
  fontSize: 14,
  fontFamily: "var(--font-inter-demo),sans-serif",
}
