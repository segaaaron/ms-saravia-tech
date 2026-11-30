// Parallax suave del hero (puntero + scroll) y 3D ligado al scroll: cada [data-s3d] recibe --p
// (0 al asomar por abajo, 1 al llegar a `data-end` de la altura). Un solo listener de scroll con rAF.
// Lecturas (getBoundingClientRect) y escrituras de estilo van separadas en cada fotograma.
const fmt = (v: number, d: number) => v.toLocaleString('es', { minimumFractionDigits: d, maximumFractionDigits: d })

export function initScroll3d(root: HTMLElement): () => void {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)')
  if (reduce.matches) return () => {}
  const fine = matchMedia('(hover: hover) and (pointer: fine)')
  const offs: (() => void)[] = []

  const hero = root.querySelector<HTMLElement>('.hero')
  const art = root.querySelector<HTMLElement>('.hero-art .parallax')
  if (hero && art) {
    const move = (e: PointerEvent) => {
      if (!fine.matches) return
      const r = hero.getBoundingClientRect()
      art.style.setProperty('--px', (((e.clientX - r.left) / r.width - 0.5) * -14).toFixed(1) + 'px')
      art.style.setProperty('--py', (((e.clientY - r.top) / r.height - 0.5) * -10).toFixed(1) + 'px')
    }
    const leave = () => { art.style.setProperty('--px', '0px'); art.style.setProperty('--py', '0px') }
    hero.addEventListener('pointermove', move); hero.addEventListener('pointerleave', leave)
    offs.push(() => { hero.removeEventListener('pointermove', move); hero.removeEventListener('pointerleave', leave); for (const v of ['--px', '--py', '--sy']) art.style.removeProperty(v) })
  }

  const s3 = [...root.querySelectorAll<HTMLElement>('[data-s3d]')]
  const orig = new Map<HTMLElement, string>()
  s3.forEach((el) => el.querySelectorAll<HTMLElement>('[data-count]').forEach((c) => orig.set(c, c.textContent ?? '')))
  let busy = false, raf = 0
  const upd = () => {
    const vh = innerHeight
    const reads = s3.map((el) => ({ el, top: el.getBoundingClientRect().top }))
    const sy = Math.min(scrollY, 700) * 0.04
    if (art && !root.classList.contains('scrub-on')) art.style.setProperty('--sy', sy + 'px')
    else art?.style.setProperty('--sy', '0px')
    for (const { el, top } of reads) {
      const end = +(el.dataset.end || 0.6)
      const p = Math.min(1, Math.max(0, (vh - top) / (vh * (1 - end))))
      el.style.setProperty('--p', p.toFixed(3))
      // contadores: van de data-from a data-count con el scroll (ease-out)
      el.querySelectorAll<HTMLElement>('[data-count]').forEach((c) => {
        const to = +(c.dataset.count ?? 0), from = +(c.dataset.from || 0), e = 1 - (1 - p) ** 3, d = +(c.dataset.dec || 0)
        c.textContent = fmt(from + (to - from) * e, d)
      })
    }
    busy = false
  }
  const onScroll = () => { if (!busy) { busy = true; raf = requestAnimationFrame(upd) } }
  addEventListener('scroll', onScroll, { passive: true }); addEventListener('resize', onScroll)
  upd()
  offs.push(() => {
    removeEventListener('scroll', onScroll); removeEventListener('resize', onScroll); cancelAnimationFrame(raf)
    s3.forEach((el) => { el.style.removeProperty('--p'); el.querySelectorAll<HTMLElement>('[data-count]').forEach((c) => { c.textContent = orig.get(c) ?? c.textContent }) })
  })
  return () => offs.forEach((f) => f())
}
