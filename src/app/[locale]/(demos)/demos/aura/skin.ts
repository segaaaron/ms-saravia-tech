// Datos del escenario «El estrato» (SkinSection). Las posiciones salen de `public/demos/aura/au-capas-bandas.json` (Blender):
// todas las capas comparten la misma cámara, así que se apilan sin recolocar. Rectángulos [x, y, w, h] en fracción del marco
// maestro 16:9 (3840×2160). Sin cifras clínicas.

export const BASE = '/demos/aura/'
export const FRAME = 16 / 9

// Rectángulo de cada recurso dentro del marco.
export const RECT = {
  peana: [0.3673, 0.2193, 0.3356, 0.7757],
  toxina: [0.4972, 0.2544, 0.0207, 0.0906],
  hialuronico: [0.4383, 0.2908, 0.1681, 0.0592],
  bioestim: [0.4497, 0.1696, 0.1298, 0.1838],
  laser: [0.4362, 0.1936, 0.0681, 0.1575],
  peeling: [0.4807, 0.0813, 0.0415, 0.2715],
  hidratacion: [0.4455, 0.1691, 0.1231, 0.1879],
  'toxina-sombra': [0.4903, 0.2513, 0.0489, 0.1135],
  'hialuronico-sombra': [0.3821, 0.2889, 0.397, 0.0741],
  'bioestim-sombra': [0.4066, 0.1634, 0.3063, 0.2301],
  'laser-sombra': [0.4135, 0.1883, 0.1608, 0.1972],
  'peeling-sombra': [0.467, 0.0722, 0.098, 0.3398],
  'hidratacion-sombra': [0.4046, 0.163, 0.2904, 0.2352],
  'gota-gel': [0.5521, 0.3107, 0.0386, 0.0257],
  gota: [0.5223, 0.1964, 0.0668, 0.0445],
  onda: [0.5365, 0.3328, 0.0375, 0.025],
  brillo: [0.375, 0.2712, 0.2603, 0.1389],
  gotas: [0.5093, 0.3155, 0.0815, 0.0724],
  'luz-puntos': [0.3588, 0.3434, 0.3409, 0.2425],
} as const satisfies Record<string, readonly [number, number, number, number]>
export type RectKey = keyof typeof RECT

// La gota del peeling aterriza en (0.5552, 0.3453) del marco: desde su rectángulo (centro y = 0.2187) cae 0.1266 de alto de marco.
export const DROP_FALL = 0.1266

// Objeto protagonista por tratamiento (mismo orden que `services` de AuraClient).
export const OBJ = ['toxina', 'hialuronico', 'bioestim', 'laser', 'peeling', 'hidratacion'] as const

// Franjas de la peana como polígonos (hexágonos: cara lateral + frontal) en % de la imagen de la peana, para el recorte
// de la franja encendida. `l`/`r`: punto del borde izquierdo/derecho de la franja en el marco (ancla de la línea guía).
export const BANDS = [
  { n: 'superficie', poly: '5.162% 13.387%,19.571% 19.655%,76.986% 17.435%,56.362% 11.669%,56.362% 11.669%,5.162% 13.387%', l: [0.3847, 0.3474], r: [0.6257, 0.3321] },
  { n: 'epidermis', poly: '5.162% 13.387%,19.571% 19.655%,76.986% 17.435%,76.849% 23.02%,19.649% 25.484%,5.279% 18.525%', l: [0.3847, 0.343], r: [0.6257, 0.3762] },
  { n: 'dermis', poly: '5.279% 18.525%,19.649% 25.484%,76.849% 23.02%,76.367% 42.55%,19.917% 45.851%,5.687% 36.516%', l: [0.3851, 0.4327], r: [0.6253, 0.4736] },
  { n: 'hipodermis', poly: '5.687% 36.516%,19.917% 45.851%,76.367% 42.55%,75.911% 60.993%,20.17% 65.065%,6.071% 53.543%', l: [0.3864, 0.5685], r: [0.6237, 0.6208] },
  { n: 'musculo', poly: '6.071% 53.543%,20.17% 65.065%,75.911% 60.993%,75.508% 77.263%,20.394% 81.997%,6.411% 68.591%', l: [0.3877, 0.6929], r: [0.6221, 0.7555] },
] as const

// Franjas que enciende cada tratamiento (índices de BANDS) y retardo (ms) de la primera. La segunda entra 160 ms después.
export const LIT = [
  { bands: [4], delay: 0 }, // toxina: músculo
  { bands: [2], delay: 0 }, // hialurónico: dermis
  { bands: [2, 3], delay: 0 }, // bioestimuladores: dermis y luego hipodermis
  { bands: [1, 2], delay: 0 }, // láser: epidermis + dermis
  { bands: [1], delay: 520 }, // peeling: después de la gota y la onda
  { bands: [0], delay: 0 }, // hidratación: la cara superior
] as const

// Primer plano: integrado (borde derecho, solo ≥1001 px). Gobo: probado sobre el muro real el 2026-12-16 y descartado (segunda
// ventana que choca con la luz horneada del muro y ensucia); el archivo está en public/demos/aura/ y se activa con la bandera.
export const GOBO = false
export const PRIMER_PLANO = true

// Campo de color de cada tratamiento (un capítulo = un color) y palabra gigante de la capa que trabaja.
export const FIELDS = ['#0e131a', '#0f202a', '#241a16', '#1a1730', '#262016', '#0e2a2b'] as const

// Capa que nombra cada tratamiento (la palabra grande y el rótulo). Textos orientativos, sin medidas.
export const SKIN_TEXT = {
  es: {
    eyebrow: 'Por capas',
    title: 'Cada tratamiento actúa en su *capa*.',
    lead: 'Elija un tratamiento y vea dónde trabaja. Es un esquema ilustrativo, no una imagen clínica.',
    layers: ['Epidermis', 'Dermis', 'Hipodermis', 'Músculo'],
    targets: ['Músculo', 'Dermis', 'Dermis profunda e hipodermis', 'Epidermis y dermis', 'Epidermis', 'Superficie de la epidermis'],
    acts: 'Actúa en',
    note: 'Orientativo: la valoración médica define cada caso.',
    figure: 'Esquema de una muestra de piel separada en cuatro capas: epidermis, dermis, hipodermis y músculo.',
    list: 'Tratamientos',
    words: ['Músculo', 'Dermis', 'Hipodermis', 'Dermis', 'Epidermis', 'Superficie'],
  },
  en: {
    eyebrow: 'Layer by layer',
    title: 'Each treatment works at its own *layer*.',
    lead: 'Pick a treatment and see where it works. This is an illustrative diagram, not a clinical image.',
    layers: ['Epidermis', 'Dermis', 'Hypodermis', 'Muscle'],
    targets: ['Muscle', 'Dermis', 'Deep dermis and hypodermis', 'Epidermis and dermis', 'Epidermis', 'Epidermis surface'],
    acts: 'Works on',
    note: 'Indicative only: the medical assessment defines each case.',
    figure: 'Diagram of a skin sample separated into four layers: epidermis, dermis, hypodermis and muscle.',
    list: 'Treatments',
    words: ['Muscle', 'Dermis', 'Hypodermis', 'Dermis', 'Epidermis', 'Surface'],
  },
} as const
