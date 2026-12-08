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
  // Proceso: la fila avanza en X (0 -> ancho sobrante) y cada paso se enciende cuando la punta de la línea pasa por su centro.
  // Solo se desplaza cuando la punta pasa el 60 % del ancho visible y se detiene con un paso alineado al borde del
  // contenedor (nada cortado a media palabra). Con la traza, el paso que cruza la espina se apaga entero (`is-gone`).
  const track = (el: HTMLElement, p: number) => {
    const row = el.firstElementChild as HTMLElement, lis = [...row.children] as HTMLElement[]
    if (!root.classList.contains('scrub-on')) { row.style.transform = ''; return }
    const pl = parseFloat(getComputedStyle(el).paddingLeft) || 0, vis = el.clientWidth - 2 * pl, tip = p * row.scrollWidth
    const pitch = lis[0].offsetWidth, keep = Math.max(1, Math.min(lis.length, Math.floor(vis / pitch)))
    const sh = lis[lis.length - keep].offsetLeft - lis[0].offsetLeft, dx = Math.min(sh, Math.max(0, tip - 0.6 * vis))
    const tx = parseFloat(getComputedStyle(root).getPropertyValue('--tr-x')) || -1e9
    const left0 = row.getBoundingClientRect().left - shift.get(row)!
    let cur = -1
    lis.forEach((li, i) => { if (tip >= (i + 0.5) * pitch) cur = i })
    row.style.transform = `translate3d(${(-dx).toFixed(1)}px,0,0)`; shift.set(row, -dx)
    lis.forEach((li, i) => {
      li.classList.toggle('is-on', i <= cur); li.classList.toggle('is-cur', i === cur)
      li.classList.toggle('is-gone', left0 + li.offsetLeft - lis[0].offsetLeft - dx < tx + 24)
    })
  }
  const shift = new Map<HTMLElement, number>(s3.filter((e) => e.dataset.s3d === 'track').map((e) => [e.firstElementChild as HTMLElement, 0]))
  // Pista de Proceso: el progreso real (del scroll) se persigue con una interpolación por fotograma, así la
  // fila se desliza con inercia en vez de saltar con cada paso de la rueda.
  const tgt = new Map<HTMLElement, number>(), cur = new Map<HTMLElement, number>()
  let glide = 0
  const glideStep = () => {
    glide = 0
    for (const [el, t] of tgt) {
      const c0 = cur.get(el) ?? t, c = Math.abs(t - c0) < 0.0005 ? t : c0 + (t - c0) * 0.12
      cur.set(el, c); el.style.setProperty('--p', c.toFixed(4)); track(el, c)
      if (c !== t) glide = glide || requestAnimationFrame(glideStep)
    }
  }
  let busy = false, raf = 0
  const upd = () => {
    const vh = innerHeight
    const reads = s3.map((el) => { const r = (el.dataset.s3d === 'track' && el.closest<HTMLElement>('.pscroll')) || el; const b = r.getBoundingClientRect(); return { el, top: b.top, height: b.height } })
    const sy = Math.min(scrollY, 700) * 0.04
    if (art && !root.classList.contains('scrub-on')) art.style.setProperty('--sy', sy + 'px')
    else art?.style.setProperty('--sy', '0px')
    for (const { el, top, height } of reads) {
      const end = +(el.dataset.end || 0.6)
      let p = Math.min(1, Math.max(0, (vh - top) / (vh * (1 - end))))
      // pista de Proceso: con la escena fija, el progreso es el recorrido de `.pscroll` (top 0 → su alto menos la ventana)
      const isTrack = el.dataset.s3d === 'track'
      if (isTrack) {
        p = root.classList.contains('scrub-on') ? Math.min(1, Math.max(0, -top / Math.max(1, height - vh))) : 0
        tgt.set(el, p); if (!glide) glide = requestAnimationFrame(glideStep)
        continue
      }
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
    removeEventListener('scroll', onScroll); removeEventListener('resize', onScroll); cancelAnimationFrame(raf); cancelAnimationFrame(glide)
    s3.forEach((el) => { el.style.removeProperty('--p')
      if (el.dataset.s3d === 'track') { (el.firstElementChild as HTMLElement).style.transform = ''; el.querySelectorAll('li').forEach((li) => li.classList.remove('is-on', 'is-cur', 'is-gone')) }
      el.querySelectorAll<HTMLElement>('[data-count]').forEach((c) => { c.textContent = orig.get(c) ?? c.textContent }) })
  })
  return () => offs.forEach((f) => f())
}
