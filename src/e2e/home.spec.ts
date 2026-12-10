import { test, expect, type Page } from '@playwright/test'

const name = () => test.info().project.name

const flags = (page: Page) =>
  page.evaluate(() => {
    const c = document.querySelector('.ti-home')!.classList
    return { scrub: c.contains('scrub-on'), trace: c.contains('trace-on'), live: c.contains('tr-live') }
  })

async function scrollToEnd(page: Page) {
  let stable = 0
  for (let i = 0; i < 200 && stable < 3; i++) {
    const atEnd = await page.evaluate(() => {
      scrollBy(0, Math.round(innerHeight * 0.5))
      return scrollY + innerHeight >= document.documentElement.scrollHeight - 2
    })
    stable = atEnd ? stable + 1 : 0
    await page.waitForTimeout(120)
  }
}

test.describe('home', () => {
  test('reveal: sin scroll no se destapa todo; al recorrer, todo .in', async ({ page }) => {
    await page.goto('/')
    await page.waitForTimeout(5000)
    const total = await page.locator('.reveal').count()
    expect(total).toBeGreaterThan(10) // hizo algo: hay elementos .reveal
    expect(await page.locator('.reveal.in').count()).toBeLessThan(total)
    await scrollToEnd(page)
    await page.waitForTimeout(500)
    expect(await page.locator('.reveal:not(.in)').count()).toBe(0)
  })

  test('banderas por tier', async ({ page }) => {
    await page.goto('/')
    await page.waitForFunction(() => document.querySelector('.ti-home')?.classList.contains('tr-live'))
    const f = await flags(page)
    const n = name()
    if (n === 'chromium-1440') expect(f).toMatchObject({ scrub: true, trace: true })
    else if (n === 'chromium-1024') expect(f).toMatchObject({ scrub: true, trace: false })
    else expect(f).toMatchObject({ scrub: false, trace: false }) // táctil (375/390/768 y iPad Pro 1194): experiencia móvil
  })

  test('cambio de tamaño 1440→600→1440 quita y repone las banderas, sin errores', async ({ page }) => {
    test.skip(name() !== 'chromium-1440')
    const errs: string[] = []
    page.on('pageerror', (e) => errs.push(e.message))
    page.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()) })
    await page.goto('/')
    await page.waitForFunction(() => document.querySelector('.ti-home')?.classList.contains('tr-live'))
    expect(await flags(page)).toMatchObject({ scrub: true, trace: true })
    await page.setViewportSize({ width: 600, height: 900 })
    await expect.poll(() => flags(page)).toMatchObject({ scrub: false, trace: false })
    expect(await page.evaluate(() => document.querySelector<HTMLElement>('.ti-home')!.style.getPropertyValue('--tr-x'))).toBe('')
    await page.setViewportSize({ width: 1440, height: 900 })
    await expect.poll(() => flags(page)).toMatchObject({ scrub: true, trace: true })
    await page.waitForTimeout(500)
    expect(errs).toEqual([])
  })

  test('reveal: salto por ancla marca .in lo que queda arriba', async ({ page }) => {
    await page.goto('/')
    await page.waitForFunction(() => document.querySelector('.ti-home')?.classList.contains('reveal-on'))
    await page.waitForTimeout(500)
    await page.evaluate(() => { location.hash = '#contact' })
    await page.waitForTimeout(800)
    await page.evaluate(() => scrollBy(0, 40))
    await page.waitForTimeout(600)
    const r = await page.evaluate(() => {
      const above = [...document.querySelectorAll('.reveal')].filter((e) => e.getBoundingClientRect().bottom < 0)
      return { n: above.length, missing: above.filter((e) => !e.classList.contains('in')).length, y: scrollY }
    })
    expect(r.y).toBeGreaterThan(1000) // el salto ocurrió
    expect(r.n).toBeGreaterThan(5) // hay .reveal por encima
    expect(r.missing).toBe(0)
  })

  test('sin desborde horizontal', async ({ page }) => {
    await page.goto('/')
    await page.waitForTimeout(1500)
    const d = await page.evaluate(() => ({ s: document.documentElement.scrollWidth, c: document.documentElement.clientWidth }))
    expect(d.c).toBeGreaterThan(300) // hizo algo: viewport real
    expect(d.s).toBeLessThanOrEqual(d.c)
  })

  test('CLS < 0.1 (solo chromium)', async ({ page, browserName }) => {
    test.skip(browserName !== 'chromium', 'layout-shift solo existe en Chromium')
    await page.addInitScript(() => {
      const w = window as unknown as { __cls: number; __n: number }
      w.__cls = 0; w.__n = 0
      new PerformanceObserver((l) => {
        for (const e of l.getEntries() as unknown as { value: number; hadRecentInput: boolean }[]) {
          w.__n++
          if (!e.hadRecentInput) w.__cls += e.value
        }
      }).observe({ type: 'layout-shift', buffered: true })
    })
    await page.goto('/')
    expect(await page.evaluate(() => PerformanceObserver.supportedEntryTypes.includes('layout-shift'))).toBe(true)
    await page.waitForTimeout(3000)
    expect(await page.locator('h1').count()).toBeGreaterThan(0)
    const cls = await page.evaluate(() => (window as unknown as { __cls: number }).__cls)
    expect(cls).toBeLessThan(0.1)
  })

  for (const [path, txt] of [['/', '99.95'], ['/es', '99,95']] as const) {
    test(`contador ${path} termina en ${txt}`, async ({ page }) => {
      await page.goto(path)
      expect(await page.locator('.obs-live [data-count]').count()).toBeGreaterThan(0) // hay contadores
      await page.locator('.obs-live').scrollIntoViewIfNeeded()
      await page.locator('.obs-live').evaluate((e) => e.scrollIntoView({ block: 'center' }))
      await page.waitForTimeout(2000)
      expect(await page.locator('.obs-live').innerText()).toContain(txt)
    })
  }

  test.describe('reduce-motion', () => {
    test.use({ reducedMotion: 'reduce' })
    test('sin scrub-on ni tr-live', async ({ page }) => {
      await page.goto('/')
      await page.waitForTimeout(1500)
      expect(await page.locator('.ti-home').count()).toBe(1)
      expect(await flags(page)).toMatchObject({ scrub: false, live: false })
    })
  })

  test('presupuesto de capas a 390', async ({ page }) => {
    test.skip(name() !== 'webkit-390')
    await page.goto('/')
    await page.waitForTimeout(2000)
    await scrollToEnd(page)
    const n = await page.evaluate(() => {
      let c = 0
      for (const el of document.querySelectorAll('*')) {
        const s = getComputedStyle(el)
        const bf = s.getPropertyValue('backdrop-filter') || s.getPropertyValue('-webkit-backdrop-filter')
        if ((bf && bf !== 'none') || (s.willChange && s.willChange !== 'auto') || s.transform.includes('matrix3d')) c++
      }
      return { c, all: document.querySelectorAll('*').length }
    })
    expect(n.all).toBeGreaterThan(100)
    // ver LAYER_BASELINE
    expect(n.c).toBeLessThanOrEqual(LAYER_BASELINE)
  })

  // ===== Fase 4: móvil con lenguaje propio =====
  const isIdentity = (t: string) => t === 'none' || /^matrix\(1, 0, 0, 1, 0, 0\)$/.test(t)

  test('s3d: sin listener de scroll que escriba estilos y estado final limpio (webkit-390)', async ({ page }) => {
    test.skip(name() !== 'webkit-390')
    await page.goto('/')
    await page.waitForTimeout(1500)
    await page.evaluate(() => {
      const w = window as unknown as { __mut: number }
      w.__mut = 0
      const mo = new MutationObserver((l) => { w.__mut += l.length })
      for (const el of document.querySelectorAll('.ti-home [data-s3d]')) mo.observe(el, { attributes: true, attributeFilter: ['style'] })
    })
    await scrollToEnd(page)
    const r = await page.evaluate(async () => {
      const els = [...document.querySelectorAll<HTMLElement>('.ti-home [data-s3d]')]
      const bad: string[] = []
      for (const el of els) {
        el.scrollIntoView({ block: 'center' })
        await new Promise((res) => setTimeout(res, 120))
        const t = getComputedStyle(el).transform
        if (!(t === 'none' || t === 'matrix(1, 0, 0, 1, 0, 0)')) bad.push(`${el.dataset.s3d}:${t}`)
      }
      return { n: els.length, bad, mut: (window as unknown as { __mut: number }).__mut }
    })
    expect(r.n).toBeGreaterThan(8) // hizo algo: hay elementos s3d
    expect(r.bad).toEqual([])
    expect(r.mut).toBe(0)
  })

  test('intro: la segunda carga completa en la misma pestaña no la muestra', async ({ page }) => {
    await page.goto('/', { waitUntil: 'commit' })
    await expect(page.locator('.ti-intro')).toBeVisible() // la primera sí sale
    await page.waitForTimeout(2500)
    await page.goto('/')
    await expect(page.locator('.ti-intro')).toBeHidden()
    await page.reload()
    await expect(page.locator('.ti-intro')).toBeHidden()
  })

  test('faq: al abrir un details el contenido queda visible', async ({ page }) => {
    await page.goto('/')
    const d = page.locator('.faq details').first()
    await d.scrollIntoViewIfNeeded()
    await d.locator('summary').click()
    await expect(d).toHaveAttribute('open', '')
    await page.waitForTimeout(300)
    // 200 ms nominales; con 4 trabajadores en paralelo WebKit headless puede ir a medias a los 300 ms: se espera hasta 1,5 s.
    await expect.poll(() => d.locator('p').evaluate((e) => getComputedStyle(e).opacity), { timeout: 1500 }).toBe('1')
    expect(await d.locator('p').isVisible()).toBe(true)
  })

  test('hero: los rótulos (4 + etiqueta AI) entran tras la intro y el LCP no es un rótulo', async ({ page, browserName }) => {
    await page.addInitScript(() => {
      const w = window as unknown as { __lcp: string }
      w.__lcp = ''
      new PerformanceObserver((l) => {
        for (const e of l.getEntries() as unknown as { element?: Element }[]) w.__lcp = e.element ? e.element.tagName + '.' + (e.element.className || '') : ''
      }).observe({ type: 'largest-contentful-paint', buffered: true })
    })
    await page.goto('/')
    const lbl = page.locator('.hf-intro .lbl')
    const n = await lbl.count()
    expect(n).toBe(5)
    await page.waitForTimeout(3500)
    for (let i = 0; i < n; i++) expect(await lbl.nth(i).evaluate((e) => getComputedStyle(e).opacity)).toBe('1')
    expect(await page.evaluate(() => document.querySelector('.ti-home')!.classList.contains('lbl-wait'))).toBe(false)
    if (browserName === 'chromium') {
      const lcp = await page.evaluate(() => (window as unknown as { __lcp: string }).__lcp)
      expect(lcp).not.toBe('')
      expect(lcp).not.toContain('lbl')
    }
  })

  test.describe('reduce-motion móvil', () => {
    test.use({ reducedMotion: 'reduce' })
    test('todo visible al cargar: sin opacity:0 residual en .reveal, rótulos ni pasos', async ({ page }) => {
      await page.goto('/')
      await page.waitForTimeout(1200)
      const r = await page.evaluate(() => {
        const sel = '.reveal, .hf-intro .lbl, .steps .step-n'
        const els = [...document.querySelectorAll<HTMLElement>(sel)]
        const hid = els.filter((e) => getComputedStyle(e).opacity === '0' || getComputedStyle(e).animationName !== 'none' && !getComputedStyle(e).animationName.includes('faq')).map((e) => e.className)
        const rail = [...document.querySelectorAll('.steps')].map((e) => getComputedStyle(e, '::after').transform)
        const stepAfter = [...document.querySelectorAll('.steps .step-n')].map((e) => getComputedStyle(e, '::after').transform)
        return { n: els.length, hid, rail, stepAfter, wait: document.querySelector('.ti-home')!.classList.contains('lbl-wait') }
      })
      expect(r.n).toBeGreaterThan(20)
      expect(r.hid).toEqual([])
      expect(r.wait).toBe(false)
      for (const t of [...r.rail, ...r.stepAfter]) expect(isIdentity(t)).toBe(true)
    })
  })

  // view() (scroll-driven animations): el WebKit de Playwright (27.2) y Chromium lo soportan; si un motor no, se salta con motivo.
  test.describe('móvil con view() (webkit-390 y chromium emulando 390)', () => {
    test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 })
    test.beforeEach(() => test.skip(name() !== 'chromium-1440' && name() !== 'webkit-390', 'solo webkit-390 y un Chromium con emulación móvil'))

    test('Proceso: la línea se llena con el scroll', async ({ page }) => {
      await page.goto('/')
      expect(await page.evaluate(() => document.querySelector('.ti-home')!.classList.contains('scrub-on'))).toBe(false)
      test.skip(!(await page.evaluate(() => CSS.supports('animation-timeline', 'view()'))), 'este motor no soporta view()')
      const scale = () => page.evaluate(() => {
        const m = getComputedStyle(document.querySelector('.steps')!, '::after').transform
        return m === 'none' ? 1 : parseFloat(m.split(',')[3])
      })
      expect(await scale()).toBeLessThan(0.05) // arriba de la página: aún sin llenar
      await page.locator('#process').evaluate((e) => e.scrollIntoView({ block: 'start' }))
      await page.waitForTimeout(300)
      const mid = await scale()
      expect(mid).toBeGreaterThan(0)
      expect(mid).toBeLessThan(1)
      await scrollToEnd(page)
      expect(await scale()).toBe(1)
      // la raya superior del último paso también termina encendida
      const last = await page.evaluate(() => { const l = [...document.querySelectorAll('.steps .step-n')].pop()!; const m = getComputedStyle(l, '::after').transform; return m === 'none' ? 1 : parseFloat(m.split(',')[0].replace('matrix(', '')) })
      expect(last).toBe(1)
    })

    test('Nearshore: entra inclinada y termina sin transform; ornamentos quietos', async ({ page }) => {
      await page.goto('/')
      test.skip(!(await page.evaluate(() => CSS.supports('animation-timeline', 'view()'))), 'este motor no soporta view()')
      const el = page.locator('[data-s3d=x]').first()
      const t = () => el.evaluate((e) => getComputedStyle(e).transform)
      expect(await t()).not.toBe('none') // debajo del pliegue: inclinada
      await el.evaluate((e) => e.scrollIntoView({ block: 'center' }))
      await page.waitForTimeout(300)
      expect(isIdentity(await t())).toBe(true)
      for (const e of await page.locator('[data-s3d=drift],[data-s3d=spin]').all()) expect(await e.evaluate((n) => getComputedStyle(n).transform)).toBe('none')
    })

    test('Contacto: los cubos terminan montados antes de que entre el formulario', async ({ page }) => {
      await page.goto('/')
      test.skip(!(await page.evaluate(() => CSS.supports('animation-timeline', 'view()'))), 'este motor no soporta view()')
      await page.locator('.assembly').evaluate((e) => e.scrollIntoView({ block: 'center' }))
      await page.waitForTimeout(300)
      const r = await page.evaluate(() => ({
        cubes: [...document.querySelectorAll('.assembly .cube')].map((e) => getComputedStyle(e).opacity),
        glow: getComputedStyle(document.querySelector('.assembly')!, '::after').opacity,
        formTop: document.querySelector('.closing-form')!.getBoundingClientRect().top,
        vh: innerHeight,
      }))
      expect(r.cubes).toEqual(['1', '1', '1'])
      expect(r.glow).toBe('1')
    })
  })

  test.describe('LocaleSuggest', () => {
    test.use({ locale: 'es-ES' })
    test('aparece sin tapar el h1 y se oculta al bajar', async ({ page }) => {
      await page.goto('/')
      const s = page.locator('.loc-suggest[data-open]')
      await expect(s).toBeVisible({ timeout: 20_000 })
      const a = (await s.boundingBox())!
      const b = (await page.locator('main h1').first().boundingBox())!
      const hit = a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y
      expect(hit, 'el aviso no debe cubrir el h1').toBe(false)
      // Con scrub-on el h1 sigue pinned; el centinela a 60vh lo oculta igual: basta 1500 px en todos los tiers.
      await page.evaluate((y) => scrollTo(0, y), 1500)
      await expect(page.locator('.loc-suggest')).not.toHaveAttribute('data-open', /.*/)
      await expect(page.locator('.loc-suggest')).toHaveAttribute('inert', '')
    })
  })
})

// línea base 2026-12-09 fase 4 (webkit 390, / recorrida entera): 1 elemento (el header con backdrop-filter). Antes: 5
// (will-change del parallax del hero y matrix3d de s3d). Si sube, hay capas de GPU nuevas en móvil.
const LAYER_BASELINE = 1
