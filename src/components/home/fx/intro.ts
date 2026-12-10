// Intro «Sello»: la animación es solo CSS. Aquí: (1) si se llegó por navegación interna (el DOM lo creó
// React, sin `data-boot`) se oculta ANTES de pintar (se llama desde useLayoutEffect); (2) se salta con
// cualquier gesto; (3) avisa a la traza con `intro:end` cuando termina o se salta.
export const INTRO_END = 'intro:end'

const el = () => document.querySelector<HTMLElement>('.ti-intro')
const active = (i: HTMLElement | null) => !!i && !i.hidden && i.hasAttribute('data-boot') && getComputedStyle(i).display !== 'none'

/** ¿Hay una intro en marcha? Lo usa la traza para esperar a que acabe. */
export const introActive = () => active(el())

/** Una vez por sesión (D9). AUTOCONTENIDA: IntroSeal la serializa con toString() en un <script> que corre al parsear,
 *  antes del primer pintado (la intro es CSS y arranca sola). Marca `data-boot`; si ya salió en esta pestaña, la oculta. */
export function bootIntro(i: HTMLElement): void {
  i.setAttribute('data-boot', '')
  try {
    if (sessionStorage.getItem('ti-intro')) i.hidden = true
    else sessionStorage.setItem('ti-intro', '1')
  } catch { /* almacenamiento bloqueado: la intro sale como siempre */ }
}

/** Rótulos del hero: salen al terminar la intro (INTRO_END) o, si no hay intro, en el siguiente fotograma. */
export function initHeroLabels(root: HTMLElement): () => void {
  const go = () => { root.classList.remove('lbl-wait'); root.classList.add('lbl-ok') }
  if (!introActive()) { const raf = requestAnimationFrame(go); return () => cancelAnimationFrame(raf) }
  document.addEventListener(INTRO_END, go, { once: true })
  return () => document.removeEventListener(INTRO_END, go)
}

export function gateIntro(): void {
  const i = el()
  if (i && !i.hasAttribute('data-boot')) i.hidden = true
}

export function initIntro(): () => void {
  const i = el()
  if (!active(i) || !i) return () => {}
  const events = ['pointerdown', 'keydown', 'wheel', 'touchstart'] as const
  let done = false, t = 0, arm = 0
  const end = () => {
    if (done) return
    done = true
    events.forEach((e) => removeEventListener(e, skip))
    i.hidden = true
    document.dispatchEvent(new Event(INTRO_END))
  }
  const skip = () => {
    if (done) return
    i.classList.add('fade')
    t = window.setTimeout(end, 230)
  }
  const onAnim = (e: AnimationEvent) => { if (e.animationName === 'ti-intro-gone') end() }
  i.addEventListener('animationend', onAnim)
  // los primeros 300 ms no se salta (un clic residual de la carga no debe cortarla)
  arm = window.setTimeout(() => events.forEach((e) => addEventListener(e, skip, { passive: true })), 300)
  return () => {
    clearTimeout(t); clearTimeout(arm); i.removeEventListener('animationend', onAnim)
    events.forEach((e) => removeEventListener(e, skip))
  }
}
