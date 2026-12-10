// Contadores de Observability: arrancan UNA vez cuando el panel está ≥50 % visible, cuentan 900 ms con
// ease-out cúbica (rAF) de data-from a data-count y SIEMPRE terminan en el texto original (el valor real,
// ya localizado desde el JSON). Con reduce-motion no se toca nada: el HTML ya trae el valor final.
import { isStill } from './caps'
const DUR = 900
const fmt = (v: number, d: number) =>
  v.toLocaleString(document.documentElement.lang || 'en', { minimumFractionDigits: d, maximumFractionDigits: d })

export function initCounters(root: HTMLElement): () => void {
  const cs = [...root.querySelectorAll<HTMLElement>('[data-count]')]
  if (!cs.length || !('IntersectionObserver' in window) || isStill()) return () => {}
  const orig = new Map(cs.map((c) => [c, c.textContent ?? '']))
  const raf = new Set<number>()
  const at = (c: HTMLElement, e: number) => {
    const to = +(c.dataset.count ?? 0), from = +(c.dataset.from || 0), d = +(c.dataset.dec || 0)
    c.textContent = fmt(from + (to - from) * e, d)
  }
  const run = (c: HTMLElement) => {
    const t0 = performance.now()
    const step = (now: number) => {
      const k = Math.min(1, (now - t0) / DUR)
      if (k >= 1) { c.textContent = orig.get(c)!; return }
      at(c, 1 - (1 - k) ** 3)
      const id = requestAnimationFrame(step); raf.add(id)
    }
    requestAnimationFrame(step)
  }
  // Con el panel asomando (>0 %) las cifras pasan a su valor inicial (el HTML, sin JS y para los rastreadores, ya
  // trae el final); al llegar al 50 % cuentan. Si se salta de golpe, se cebó y se cuenta en el mismo paso.
  const io = new IntersectionObserver((es) => es.forEach((en) => {
    if (!en.isIntersecting) return
    const go = en.intersectionRatio >= 0.5
    en.target.querySelectorAll<HTMLElement>('[data-count]').forEach((c) => { at(c, 0); if (go) run(c) })
    if (go) io.unobserve(en.target)
  }), { threshold: [0, 0.5] })
  new Set(cs.map((c) => c.closest<HTMLElement>('.obs-live') ?? c)).forEach((p) => io.observe(p))
  return () => { io.disconnect(); raf.forEach(cancelAnimationFrame); cs.forEach((c) => { c.textContent = orig.get(c)! }) }
}
