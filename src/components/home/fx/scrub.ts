// Escenas fijas (sticky) ligadas al scroll: historia del hero, pin de Servicios y zoom de Proyectos.
// Cada [data-scrub] recibe --p (0..1) mientras su bloque fijo recorre la pantalla. Solo escritorio
// (>=901 px) y sin reduce-motion: si no, la bandera `scrub-on` no se pone y queda la maqueta normal.
// El valor mostrado persigue al del scroll con un muelle críticamente amortiguado (tau 110 ms, sin
// depender de los fps); un solo rAF mientras algo se mueve.
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v))
// hold(): cada capítulo se queda quieto el 35 % inicial y final de su tramo; la transición ocurre en
// el 30 % central, con smoothstep.
const hold = (c: number) => { const k = Math.floor(c), f = c - k, x = clamp((f - 0.35) / 0.3, 0, 1); return k + x * x * (3 - 2 * x) }
const TAU = 110

export function initScrub(root: HTMLElement): () => void {
  const scrubs = [...root.querySelectorAll<HTMLElement>('[data-scrub]')]
  if (!scrubs.length) return () => {}
  const mq = matchMedia('(min-width:901px) and (prefers-reduced-motion:no-preference)')
  const all = <T extends HTMLElement>(s: string) => [...root.querySelectorAll<T>(s)]
  const svcCards = all('.svc-scroll .service-grid>li'), svcRail = all('.svc-rail li')
  const heroFrames = all('.hero-art .hf'), heroCh = all('.hs-chapters li'), heroRail = all('.hs-rail li')
  const set = (el: HTMLElement, o: Record<string, string>) => { for (const k in o) el.style.setProperty(k, o[k]) }

  const paint = (el: HTMLElement, p: number) => {
    el.style.setProperty('--p', p.toFixed(4))
    if (el.classList.contains('hero-scroll')) {
      // 0–.14: el texto sale y la imagen va al centro (--i). Luego los capítulos hasta .94; el resto, pausa final.
      const i = clamp(p / 0.14, 0, 1), n = heroFrames.length - 1, c = hold(clamp((p - 0.14) / 0.8, 0, 1) * n), cur = Math.round(c)
      set(el, { '--i': (1 - (1 - i) ** 3).toFixed(4) }); el.classList.toggle('is-story', i > 0.55)
      heroFrames.forEach((f, j) => { const t = clamp(c - j, -1, 1), a = Math.abs(t); set(f, { '--t': t.toFixed(3), '--o': clamp((0.56 - a) / 0.2, 0, 1).toFixed(3) }) })
      heroCh.forEach((li, j) => { const t = clamp(c - j, -1, 1), a = Math.abs(t); set(li, { '--t': t.toFixed(3), '--a': a.toFixed(3), '--o': clamp((0.58 - a) / 0.26, 0, 1).toFixed(3) }) })
      heroRail.forEach((li, j) => li.classList.toggle('is-on', i > 0.5 && j === cur))
    }
    if (el.classList.contains('svc-scroll')) {
      const n = svcCards.length - 1, c = hold(p * n), cur = Math.round(c)
      svcCards.forEach((li, i) => {
        const t = clamp(c - i, -1, 1), a = Math.abs(t)
        set(li, { '--t': t.toFixed(3), '--a': a.toFixed(3), '--o': clamp((0.56 - a) / 0.2, 0, 1).toFixed(3), '--ot': clamp((0.58 - a) / 0.26, 0, 1).toFixed(3) })
        li.classList.toggle('is-on', i === cur)
      })
      svcRail.forEach((li, i) => li.classList.toggle('is-on', i === cur))
    }
  }

  const cur = new Map<HTMLElement, number>()
  let running = false, last = 0, raf = 0
  const frame = (now: number) => {
    const dt = Math.min(64, now - last); last = now
    const vh = innerHeight, k = 1 - Math.exp(-dt / TAU)
    // lecturas primero, escrituras después
    const targets = scrubs.map((el) => { const r = el.getBoundingClientRect(); return { el, target: clamp(-r.top / Math.max(1, r.height - vh), 0, 1) } })
    let moving = false
    for (const { el, target } of targets) {
      let v = cur.has(el) ? cur.get(el)! : target
      v += (target - v) * k
      if (Math.abs(target - v) < 0.0003) v = target; else moving = true
      cur.set(el, v); paint(el, v)
    }
    if (moving && mq.matches) raf = requestAnimationFrame(frame); else running = false
  }
  const onScrub = () => { if (!mq.matches || running) return; running = true; last = performance.now(); raf = requestAnimationFrame(frame) }
  const setMode = () => { root.classList.toggle('scrub-on', mq.matches); cur.clear(); onScrub() }
  mq.addEventListener('change', setMode); addEventListener('scroll', onScrub, { passive: true }); addEventListener('resize', onScrub)
  setMode()
  return () => {
    mq.removeEventListener('change', setMode); removeEventListener('scroll', onScrub); removeEventListener('resize', onScrub)
    cancelAnimationFrame(raf); root.classList.remove('scrub-on')
    scrubs.forEach((el) => el.classList.remove('is-story'))
    ;[...scrubs, ...heroFrames, ...heroCh, ...svcCards].forEach((el) => { for (const v of ['--p', '--i', '--t', '--o', '--a', '--ot']) el.style.removeProperty(v) })
    ;[...heroRail, ...svcRail, ...svcCards].forEach((li) => li.classList.remove('is-on'))
  }
}
