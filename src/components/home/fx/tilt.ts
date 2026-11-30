// Tilt 3D: ±8°, brillo especular que sigue al puntero (variables CSS; nunca setState), regreso con
// resorte por CSS. Solo puntero fino y sin reduce-motion; ignora el toque.
const MAX = 8
export function initTilt(root: HTMLElement): () => void {
  const fine = matchMedia('(hover: hover) and (pointer: fine)')
  const reduce = matchMedia('(prefers-reduced-motion: reduce)')
  const offs: (() => void)[] = []
  root.querySelectorAll<HTMLElement>('[data-tilt]').forEach((el) => {
    const move = (e: PointerEvent) => {
      if (!fine.matches || reduce.matches || e.pointerType === 'touch') return
      const r = el.getBoundingClientRect(), px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height
      el.classList.add('is-tilting')
      el.style.setProperty('--ry', ((px - 0.5) * 2 * MAX).toFixed(2) + 'deg')
      el.style.setProperty('--rx', ((0.5 - py) * 2 * MAX).toFixed(2) + 'deg')
      el.style.setProperty('--mx', (px * 100).toFixed(1) + '%')
      el.style.setProperty('--my', (py * 100).toFixed(1) + '%')
    }
    const leave = () => {
      el.classList.remove('is-tilting')
      el.style.setProperty('--rx', '0deg'); el.style.setProperty('--ry', '0deg')
    }
    el.addEventListener('pointermove', move); el.addEventListener('pointerleave', leave)
    offs.push(() => {
      el.removeEventListener('pointermove', move); el.removeEventListener('pointerleave', leave)
      el.classList.remove('is-tilting'); for (const v of ['--rx', '--ry', '--mx', '--my']) el.style.removeProperty(v)
    })
  })
  return () => offs.forEach((f) => f())
}
