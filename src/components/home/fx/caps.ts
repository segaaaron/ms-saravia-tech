// Única fuente de capacidades de la portada. Tiers:
//   reduce-motion  → sin `tr-live` ni `scrub-on`; `trace-on` solo si hay puntero fino y ≥1101 px (traza estática).
//   táctil (móvil, iPad) → sin `scrub-on` ni `trace-on`: experiencia móvil (decisión del dueño 2026-12-09).
//   puntero fino ≥901 → `scrub-on`; ≥1101 → además `trace-on`.
// Las banderas viven en `.ti-home` y las leen CSS y fx/*; ningún otro módulo llama a matchMedia.
export const QUERIES = {
  still: '(prefers-reduced-motion: reduce)',
  fine: '(hover: hover) and (pointer: fine)',
  scrub: '(min-width:901px) and (hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)',
  trace: '(min-width:1101px) and (hover:hover) and (pointer:fine)',
  drag: '(min-width:768px) and (hover:hover) and (pointer:fine)',
} as const

export const isStill = () => matchMedia(QUERIES.still).matches
export const isFine = () => matchMedia(QUERIES.fine).matches
export const isScrub = () => matchMedia(QUERIES.scrub).matches
// Arrastre de tickets del panel BRASA: ratón desde 768 px (= breakpoint en que panelStyles.ts muestra 3 rieles, `max-width:767px` colapsa a 1); panelStyles lo importa de aquí (no depende de movimiento reducido: sin animación pero sí arrastra).
export const isDrag = () => matchMedia(QUERIES.drag).matches
export const has = (root: HTMLElement, flag: 'scrub' | 'trace' | 'live') =>
  root.classList.contains(flag === 'live' ? 'tr-live' : `${flag}-on`)

// AUTOCONTENIDA: page.tsx la serializa con toString() en un <script> previo al pintado (sin imports ni
// variables externas; las queries llegan por parámetro). Idempotente: pone y quita.
// `--tr-x` = margen izquierdo del contenedor menos 36 px (GAP de fx/trace.ts). Replica `--wrap` de chrome.css
// (`min(1240px, 100% - 144px)` desde 1101 px); antes del primer pintado no hay DOM que medir. trace.ts lo
// vuelve a medir sobre `.hero-grid` después.
export function applyFlags(root: HTMLElement, q: Record<string, string>) {
  const m = (s: string) => matchMedia(s).matches
  const c = root.classList
  c.toggle('tr-live', !m(q.still))
  // rótulos del hero: ocultos hasta que termine la intro (fx/intro.ts quita la bandera y deja `lbl-ok` para no reponerla)
  c.toggle('lbl-wait', !m(q.still) && !c.contains('lbl-ok'))
  c.toggle('scrub-on', m(q.scrub))
  const tr = m(q.trace)
  c.toggle('trace-on', tr)
  if (tr) {
    const w = document.documentElement.clientWidth
    root.style.setProperty('--tr-x', Math.round((w - Math.min(1240, w - 144)) / 2 - 36) + 'px')
  } else root.style.removeProperty('--tr-x')
}

// WebGL2 disponible (las escenas 3D de las demos la usan para decidir entre escena y póster). Solo en cliente.
// Crea un canvas desechable y lo libera con WEBGL_lose_context para no gastar uno de los ~16 contextos del navegador.
export function canWebGL(): boolean {
  try {
    const gl = document.createElement('canvas').getContext('webgl2')
    gl?.getExtension('WEBGL_lose_context')?.loseContext()
    return !!gl
  } catch {
    return false
  }
}
