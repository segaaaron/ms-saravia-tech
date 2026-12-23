// Imágenes de fondo de los demos.
//
// Los demos pintan casi todas sus fotos con `background: url(...)` en CSS, que NO pasa por
// next/image: lo que se ponga acá es literalmente lo que baja el teléfono. Medido en iPhone 13
// con CPU 4x y Slow 4G, en los 6 demos lentos el elemento LCP era siempre un div con background
// y su loadTime coincidía con el LCP — o sea, el LCP era puro tiempo de descarga, no JS
// (TBT: 7-100 ms). Las locales pesaban 1600px / 120-196 kB para una caja de ~390px, y a unsplash
// se le pedían anchos de hasta 1900.
//
// `optimized()` mete la URL por el endpoint del optimizador de Next, que sirve avif/webp según el
// Accept y redimensiona. Vale tanto para /showcase local como para unsplash (único host remoto
// en la whitelist de next.config). Sin assets nuevos: despacho.webp 173 kB -> 48 kB, y la foto
// de 544 kB de roman-ashford -> 62 kB.
//
// Anchos que acepta el optimizador (deviceSizes + imageSizes por defecto de Next).
// OJO: un `w` fuera de esta lista NO se redondea — el endpoint responde 400 y la imagen no se
// pinta. Por eso `optimized` sube al siguiente permitido en vez de pasar el número tal cual:
// así ningún caller puede romper una foto pidiendo un ancho arbitrario (w=1400 y w=900 daban 400).
const ALLOWED_W = [16, 32, 48, 64, 96, 128, 256, 384, 640, 750, 828, 1080, 1200, 1920, 2048, 3840]

const snapW = (w: number) => ALLOWED_W.find((a) => a >= w) ?? ALLOWED_W[ALLOWED_W.length - 1]

export function optimized(src: string, w = 828, q = 70) {
  return `/_next/image?url=${encodeURIComponent(src)}&w=${snapW(w)}&q=${q}`
}

// Foto de unsplash ya optimizada. `w` es el ancho de PINTADO real, no el del original: pedirle
// a unsplash w=1900 para una caja de 390px baja 544 kB y tira el 96% de los píxeles.
export function uns(id: string, w = 828, q = 70) {
  return optimized(`https://images.unsplash.com/photo-${id}`, w, q)
}

// Asset local de /public ya optimizado (ej: '/demos/roman-ashford/ra-despacho.webp').
export function local(path: string, w = 828, q = 70) {
  return optimized(path, w, q)
}

// Densidad: `optimized()` pide el ancho que se le da. Los callers pasan el ancho CSS, así que en
// pantallas de DPR 2 se servía la mitad de resolución. Estas dos devuelven el par 1x/2x y el
// navegador elige (el optimizador no amplía: si el origen no alcanza, sirve el origen).
// Fondo CSS (LazyBg / useLazyBg aceptan capas que ya empiezan por `image-set(`).
// Tope de 2048 px en 2x: `image-set` no distingue móvil de escritorio y un iPhone bajaba fondos de 3840 px (≈33 MB en memoria).
export const bgSet = (src: string, cssW: number, q = 70) =>
  `image-set(url("${optimized(src, cssW, q)}") 1x, url("${optimized(src, Math.min(cssW * 2, 2048), q)}") 2x)`

// Atributo `srcSet` de un <img>.
export const imgSet = (src: string, cssW: number, q = 70) =>
  `${optimized(src, cssW, q)} 1x, ${optimized(src, cssW * 2, q)} 2x`

// Id de unsplash -> URL de origen, para bgSet / imgSet.
export const unsSrc = (id: string) => `https://images.unsplash.com/photo-${id}`

// `sizes` de héroes `cover` de foto apaisada: en vertical la caja es más alta que ancha y `cover`
// escala por la ALTURA (~2,3x el ancho de pantalla). Con `100vw` se servían 828 px para una foto
// pintada a ~1700. Hasta tener el recorte vertical (<picture>), se pide el ancho real.
// Teléfono: 160vw (1920 px a DPR 3) en vez de 230vw, que saltaba al archivo de 3840. Entre 1:1 y 16:9 manda también la altura.
export const PORTRAIT_SIZES = '(max-width: 500px) 160vw, (max-aspect-ratio: 1/1) 230vw, (max-aspect-ratio: 16/9) 135vw, 100vw'
