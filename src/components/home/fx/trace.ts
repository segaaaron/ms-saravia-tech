import { INTRO_END, introActive } from './intro'

// La traza: una señal recorre la portada desde el h1 hasta Contacto (>= 1101 px). Port 1:1 de
// interaction.js:149-195. Lecturas y escrituras de draw() separadas; `measure()` solo corre al cambiar
// el layout (ResizeObserver, fuentes, media queries). Bajo 1101 px solo quedan las paradas en línea.
// Proceso lleva además la vía de empalme (`.via-j`): su `top` se mide en `measure()` sobre la línea de pasos.
const TIP = 0.62
const GAP = 36

export function initTrace(root: HTMLElement): () => void {
  const end = root.querySelector<HTMLElement>('#contact')
  const hero = root.querySelector<HTMLElement>('.hero')
  const head = root.querySelector<HTMLElement>('.tr-head')
  const plat = end?.querySelector<HTMLElement>('.plat')
  const banner = end?.querySelector<HTMLElement>('.banner-assembly')
  if (!end || !hero || !head || !plat || !banner) return () => {}

  const wide = matchMedia('(min-width:1101px)')
  const still = matchMedia('(prefers-reduced-motion: reduce)')
  const kids = [...root.children]
  const blocks = kids.slice(0, kids.indexOf(end) + 1).filter((k) => k.matches('.ti'))
  const segs = blocks.map((b) => b.querySelector<HTMLElement>('.tr-seg')).filter((s): s is HTMLElement => !!s)
  const vias = [...root.querySelectorAll<HTMLElement>('.via')]
  const junction = root.querySelector<HTMLElement>('.via-j')
  const procRow = root.querySelector<HTMLElement>('#process .ptrack-row')
  const links = [...document.querySelectorAll<HTMLElement>('.ti-header a[data-section]')]
  const ks = new Map<HTMLElement, number>()
  let raf = 0, here: string | null = null, entering = true, disposed = false

  const draw = () => {
    raf = 0
    const tip = innerHeight * TIP, on = root.classList.contains('trace-on'), live = !still.matches
    // 1) solo lecturas
    const rs = on ? segs.map((s) => s.getBoundingClientRect()) : []
    const vs = vias.map((v) => v.getBoundingClientRect().top + 4.5 <= tip)
    const pr = plat.getBoundingClientRect(), reached = pr.top + 0.42 * pr.height <= tip, arrived = !live || reached
    // 2) solo escrituras
    let mid: HTMLElement | null = null
    rs.forEach((r, i) => {
      const s = segs[i], k = entering ? 0 : live ? Math.min(1, Math.max(0, (tip - r.top) / r.height)) : 1
      if (k > 0 && k < 1) mid = s
      if (ks.get(s) !== k) { ks.set(s, k); (s.firstElementChild as HTMLElement).style.transform = `scaleY(${k.toFixed(4)})` }
    })
    vias.forEach((v, i) => v.classList.toggle('is-on', !live || vs[i]))
    end.classList.toggle('is-arrived', arrived)
    const m = mid as HTMLElement | null
    if (m && live && !arrived) { head.dataset.theme = m.dataset.theme; head.classList.add('is-on') } else head.classList.remove('is-on')
    let cur: string | null = null
    vias.forEach((v, i) => { if (vs[i] && v !== junction) cur = v.closest('section[id]')?.id ?? cur })
    if (reached) cur = 'contact'
    if (cur !== here) { here = cur; links.forEach((a) => a.classList.toggle('is-here', a.dataset.section === cur)) }
  }
  const req = () => { if (!raf && !disposed) raf = requestAnimationFrame(draw) }

  const measure = () => {
    const on = wide.matches
    root.classList.toggle('trace-on', on)
    root.classList.toggle('tr-live', !still.matches)
    if (on) {
      root.style.setProperty('--tr-x', Math.round(root.querySelector('.hero-grid')!.getBoundingClientRect().left - GAP) + 'px')
      // origen: primera línea del h1 (offsetTop no incluye los transform de la escena)
      const h1 = hero.querySelector<HTMLElement>('h1')!
      let oy = 0
      for (let e: HTMLElement | null = h1; e && e !== hero; e = e.offsetParent as HTMLElement | null) oy += e.offsetTop
      segs[0].style.top = Math.round(oy + 0.52 * parseFloat(getComputedStyle(h1).fontSize)) + 'px'
      // llegada: superficie de la plataforma (42 % del alto de .plat); offsetTop ignora el translateY del reveal
      const p = plat.getBoundingClientRect(), b = banner.getBoundingClientRect(), ab = p.top - b.top + 0.42 * p.height
      let yb = ab
      for (let e: HTMLElement | null = banner; e && e !== end; e = e.offsetParent as HTMLElement | null) yb += e.offsetTop
      end.style.setProperty('--tr-ab', ab.toFixed(1) + 'px')
      end.style.setProperty('--tr-yb', yb.toFixed(1) + 'px')
      end.style.setProperty('--tr-aw', (p.left - b.left + 0.085 * p.width).toFixed(1) + 'px')
      segs[segs.length - 1].style.bottom = (end.offsetHeight - yb + 12).toFixed(1) + 'px'
      // empalme: centro de la línea de pasos (su `top` calculado, medido sobre la fila; +1 = mitad de sus 2 px)
      if (junction && procRow && root.classList.contains('scrub-on')) {
        const sec = junction.parentElement!.getBoundingClientRect(), line = parseFloat(getComputedStyle(procRow, '::before').top) || 0
        junction.style.top = (procRow.getBoundingClientRect().top - sec.top + line + 1 - 4.5).toFixed(1) + 'px'
      }
    }
    req()
  }

  let ro: ResizeObserver | undefined, tEnter = 0
  const start = () => {
    if (disposed) return
    measure(); draw()
    // al volver atrás (HomeEffects repone el scroll) la traza ya estaba dibujada: sin animación de entrada
    const restored = root.dataset.restored !== undefined
    delete root.dataset.restored
    requestAnimationFrame(() => requestAnimationFrame(() => {
      entering = false
      if (restored) { draw(); return }
      root.classList.add('tr-enter'); draw()
      tEnter = window.setTimeout(() => root.classList.remove('tr-enter'), 750)
    }))
    addEventListener('scroll', req, { passive: true })
    ro = new ResizeObserver(measure); ro.observe(root)
    wide.addEventListener('change', measure); still.addEventListener('change', measure)
    document.fonts?.ready.then(measure)
  }
  // la traza arranca cuando la intro acaba (o se salta)
  if (introActive()) document.addEventListener(INTRO_END, start, { once: true }); else start()

  return () => {
    disposed = true
    document.removeEventListener(INTRO_END, start)
    removeEventListener('scroll', req); ro?.disconnect(); cancelAnimationFrame(raf); clearTimeout(tEnter)
    wide.removeEventListener('change', measure); still.removeEventListener('change', measure)
    root.classList.remove('trace-on', 'tr-live', 'tr-enter')
    for (const v of ['--tr-x']) root.style.removeProperty(v)
    end.classList.remove('is-arrived'); head.classList.remove('is-on')
    vias.forEach((v) => v.classList.remove('is-on'))
    segs.forEach((s) => { (s.firstElementChild as HTMLElement).style.transform = ''; s.style.top = ''; s.style.bottom = '' })
    if (junction) junction.style.top = ''
    links.forEach((a) => a.classList.remove('is-here'))
  }
}
