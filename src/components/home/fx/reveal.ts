import { isStill } from './caps'

// Reveal: por defecto TODO visible. Solo si el JS corre se añade `reveal-on` y se oculta lo que queda
// bajo el pliegue; IntersectionObserver lo muestra una vez. Lo ya visible al arrancar se marca `in`
// ANTES de añadir la bandera (sin parpadeo). Un salto por #ancla deja elementos arriba que el IO nunca
// reporta: al marcar uno `in` se marcan también todos los anteriores en orden de documento. Red de
// seguridad a los 4 s: solo muestra lo que el usuario ya alcanzó (top < alto de ventana).
export function initReveal(root: HTMLElement): () => void {
  if (!('IntersectionObserver' in window) || isStill()) return () => {}
  const items = [...root.querySelectorAll<HTMLElement>('.reveal')]
  const vh = innerHeight
  for (const el of items) if (el.getBoundingClientRect().top < vh * 0.94) el.classList.add('in')
  const io = new IntersectionObserver(
    (es) => es.forEach((en) => {
      if (!en.isIntersecting) return
      const last = items.indexOf(en.target as HTMLElement)
      for (let i = 0; i <= last; i++) { items[i].classList.add('in'); io.unobserve(items[i]) }
    }),
    { rootMargin: '0px 0px -6% 0px' },
  )
  root.classList.add('reveal-on')
  items.forEach((el) => io.observe(el))

  const safety = window.setTimeout(() => {
    for (const el of items) if (el.getBoundingClientRect().top < innerHeight) el.classList.add('in')
  }, 4000)
  return () => {
    io.disconnect(); clearTimeout(safety)
    root.classList.remove('reveal-on'); items.forEach((el) => el.classList.remove('in'))
  }
}
