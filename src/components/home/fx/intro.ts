// Intro «Sello»: la animación es solo CSS. Aquí: (1) si se llegó por navegación interna (el DOM lo creó
// React, sin `data-boot`) se oculta ANTES de pintar (se llama desde useLayoutEffect); (2) se salta con
// cualquier gesto; (3) avisa a la traza con `intro:end` cuando termina o se salta.
export const INTRO_END = 'intro:end'

const el = () => document.querySelector<HTMLElement>('.ti-intro')
const active = (i: HTMLElement | null) => !!i && !i.hidden && i.hasAttribute('data-boot') && getComputedStyle(i).display !== 'none'

/** ¿Hay una intro en marcha? Lo usa la traza para esperar a que acabe. */
export const introActive = () => active(el())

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
