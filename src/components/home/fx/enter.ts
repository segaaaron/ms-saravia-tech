import { isStill } from './caps'

// Entrada al hacer scroll sin clases ni CSS (WAAPI): `rise` sube y aparece en cascada; `zoom` asienta una foto dentro de su marco.
// Usa `translate`/`scale` sueltos, así no pisa el `transform` propio de cada pieza. Lo que ya se ve al arrancar no se toca, y sin
// JS o con movimiento reducido todo queda visible. Al terminar, la animación se cancela y no deja estilos.
const EASE = 'cubic-bezier(0.23, 1, 0.32, 1)'

export function initEnter(root: ParentNode, rise: string, zoom?: string): () => void {
  if (!('IntersectionObserver' in window) || isStill()) return () => {}
  const pend = new Map<Element, Animation>()
  const add = (el: Element, frames: Keyframe[], duration: number) => {
    if (el.getBoundingClientRect().top < innerHeight * 0.94) return
    const a = el.animate(frames, { duration, easing: EASE, fill: 'both' })
    a.pause()
    pend.set(el, a)
    io.observe(el)
  }
  const io = new IntersectionObserver((es) => {
    let i = 0
    for (const { isIntersecting, target } of es) {
      const a = pend.get(target)
      if (!isIntersecting || !a) continue
      io.unobserve(target)
      pend.delete(target)
      a.effect?.updateTiming({ delay: Math.min(i++, 5) * 60 })
      a.onfinish = () => a.cancel()
      a.play()
    }
  }, { rootMargin: '0px 0px -6% 0px' })
  const els = [...root.querySelectorAll(rise)]
  const set = new Set(els)
  // Un contenedor y su hijo no se animan a la vez: gana el contenedor.
  const nested = (el: Element) => { for (let p = el.parentElement; p; p = p.parentElement) if (set.has(p)) return true; return false }
  for (const el of els) if (!nested(el)) add(el, [{ opacity: 0, translate: '0 28px' }, { opacity: 1, translate: '0 0' }], 650)
  if (zoom) for (const el of root.querySelectorAll(zoom)) add(el, [{ scale: 1.14 }, { scale: 1 }], 1100)
  return () => { io.disconnect(); pend.forEach((a) => a.cancel()) }
}
