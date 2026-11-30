// Reveal: por defecto TODO visible. Solo si el JS corre se añade `reveal-on` y se oculta lo que queda
// bajo el pliegue; IntersectionObserver lo muestra una vez. Lo ya visible al arrancar se marca `in`
// ANTES de añadir la bandera (sin parpadeo). Red de seguridad a los 4 s.
export function initReveal(root: HTMLElement): () => void {
  if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return () => {}
  const items = [...root.querySelectorAll<HTMLElement>('.reveal')]
  const vh = innerHeight
  for (const el of items) if (el.getBoundingClientRect().top < vh * 0.94) el.classList.add('in')
  const io = new IntersectionObserver(
    (es) => es.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target) } }),
    { rootMargin: '0px 0px -6% 0px' },
  )
  root.classList.add('reveal-on')
  items.forEach((el) => io.observe(el))
  const safety = window.setTimeout(() => items.forEach((el) => el.classList.add('in')), 4000)
  return () => { io.disconnect(); clearTimeout(safety); root.classList.remove('reveal-on'); items.forEach((el) => el.classList.remove('in')) }
}
