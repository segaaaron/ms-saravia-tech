import type { DemoLang } from '../types'

/* Texto nuevo de las secciones de AURA (tratamientos, doctora, resultados, FAQ, reserva, cierre). El resto vive en AuraClient. */
export const ZONES = ['rostro', 'rostro', 'cuerpo', 'cuerpo', 'piel', 'piel'] as const
export type Zone = (typeof ZONES)[number]

export const X = {
  es: {
    all: 'Todos', zones: { rostro: 'Rostro', cuerpo: 'Cuerpo', piel: 'Piel' } as Record<Zone, string>,
    filterLabel: 'Filtrar tratamientos por zona', count: (n: number) => `${n} tratamientos`,
    bookThis: 'Reservar este', zone: 'Zona',
    quote: 'Una piel sana no se corrige a la fuerza: se escucha, se entiende y se acompaña.',
    quoteBy: 'Dra. Valentina Rivas', quoteRole: 'Dermatóloga · Directora médica',
    credFirst: 'Primera valoración', credFirstV: '45 min · sin costo',
    resEyebrow: 'Resultados', resTitle: 'La diferencia, *a la luz*',
    before: 'Antes', after: 'Después', cmpLabel: 'Comparador antes y después', cmpHint: 'Arrastre o use las flechas',
    cmpNote: 'Imagen ilustrativa de demostración. Los resultados reales varían según cada paciente.',
    spaceEyebrow: 'El espacio',
    faqOpen: 'Abrir', faqClose: 'Cerrar',
    treatLabel: 'Tratamiento (opcional)', treatNone: 'Valoración general',
    apptEyebrow: 'Cita solicitada', apptWith: 'con', apptAt: 'a las', apptNew: 'Nueva cita', apptHonor: 'Valoración sin costo',
    askTitle: '¿Otra pregunta?', askText: 'Escríbanos o llámenos: la doctora y su equipo le responden en minutos.', askWa: 'Escribir por WhatsApp', askCall: 'Llamar',
    reserve: 'Reservar', footNav: 'Navegación', prevMonth: 'Mes anterior', nextMonth: 'Mes siguiente',
  },
  en: {
    all: 'All', zones: { rostro: 'Face', cuerpo: 'Body', piel: 'Skin' } as Record<Zone, string>,
    filterLabel: 'Filter treatments by area', count: (n: number) => `${n} treatments`,
    bookThis: 'Book this one', zone: 'Area',
    quote: 'Healthy skin is not corrected by force: it is listened to, understood and accompanied.',
    quoteBy: 'Dr. Valentina Rivas', quoteRole: 'Dermatologist · Medical director',
    credFirst: 'First assessment', credFirstV: '45 min · free of charge',
    resEyebrow: 'Results', resTitle: 'The difference, *in the light*',
    before: 'Before', after: 'After', cmpLabel: 'Before and after comparison', cmpHint: 'Drag or use the arrow keys',
    cmpNote: 'Illustrative demo image. Real results vary from patient to patient.',
    spaceEyebrow: 'The space',
    faqOpen: 'Open', faqClose: 'Close',
    treatLabel: 'Treatment (optional)', treatNone: 'General assessment',
    apptEyebrow: 'Appointment requested', apptWith: 'with', apptAt: 'at', apptNew: 'New appointment', apptHonor: 'Free assessment',
    askTitle: 'Another question?', askText: 'Write or call us: the doctor and her team reply within minutes.', askWa: 'Message on WhatsApp', askCall: 'Call',
    reserve: 'Book', footNav: 'Navigation', prevMonth: 'Previous month', nextMonth: 'Next month',
  },
} satisfies Record<DemoLang, Record<string, unknown>>
