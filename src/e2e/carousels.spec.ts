import { test, expect } from '@playwright/test'

const name = () => test.info().project.name
const phone = () => name() === 'webkit-375' || name() === 'webkit-390'

test.describe('carruseles ≤620 (Servicios y Demos)', () => {
  test('Servicios: carrusel con la siguiente tarjeta asomando, riel y estado activo', async ({ page }) => {
    test.skip(!phone())
    await page.goto('/')
    const sec = page.locator('#services')
    await sec.scrollIntoViewIfNeeded()
    const h = await sec.evaluate((e) => e.getBoundingClientRect().height)
    expect(h / 844 /* referencia del plan: 390×844 (el emulador de Playwright usa 664) */).toBeLessThanOrEqual(1.4)

    const track = page.locator('#svc-track')
    await expect(track).toHaveAttribute('role', 'region')
    await expect(track).toHaveAttribute('tabindex', '0')
    expect(await track.evaluate((e) => e.scrollWidth > e.clientWidth)).toBe(true)
    const vw = await page.evaluate(() => innerWidth)
    const left = await track.locator(':scope > ul > li').nth(1).evaluate((e) => e.getBoundingClientRect().left)
    expect(left).toBeLessThan(vw)

    const tabs = page.locator('.svc-tabs button')
    await expect(tabs).toHaveCount(4)
    for (let i = 0; i < 4; i++) {
      const b = await tabs.nth(i).boundingBox()
      expect(b!.width).toBeGreaterThanOrEqual(44)
      expect(b!.height).toBeGreaterThanOrEqual(44)
    }
    await expect(tabs.nth(0)).toHaveAttribute('aria-current', 'true')

    await tabs.nth(2).click()
    await expect(tabs.nth(2)).toHaveAttribute('aria-current', 'true', { timeout: 1500 })
    const r = await track.locator(':scope > ul > li').nth(2).evaluate((e) => e.getBoundingClientRect())
    expect(r.left).toBeGreaterThanOrEqual(-1)
    expect(r.right).toBeLessThanOrEqual(vw + 1)

    // deslizar: scrollLeft programático a la 2.ª tarjeta
    await track.evaluate((e) => { e.style.scrollBehavior = 'auto'; e.scrollLeft = (e.querySelectorAll(':scope > ul > li')[1] as HTMLElement).offsetLeft })
    await expect(tabs.nth(1)).toHaveAttribute('aria-current', 'true', { timeout: 1500 })
  })

  test('Servicios: Tab por el enlace de una tarjeta la trae a la vista', async ({ page }) => {
    test.skip(!phone())
    await page.goto('/')
    const link = page.locator('#svc-track > ul > li').nth(3).locator('a.link')
    await link.focus()
    await page.waitForTimeout(600)
    const r = await link.evaluate((e) => e.getBoundingClientRect())
    expect(r.left).toBeGreaterThanOrEqual(0)
    expect(r.right).toBeLessThanOrEqual(await page.evaluate(() => innerWidth) + 1)
  })

  test('Demos: dos estanterías desplazables, más cortas que 2,5 pantallas', async ({ page }) => {
    test.skip(!phone())
    await page.goto('/')
    const sec = page.locator('#demos')
    await sec.scrollIntoViewIfNeeded()
    const h = await sec.evaluate((e) => e.getBoundingClientRect().height)
    expect(h / 844 /* referencia del plan: 390×844 (el emulador de Playwright usa 664) */).toBeLessThanOrEqual(2.5)
    const shelves = page.locator('.demo-shelf')
    await expect(shelves).toHaveCount(2)
    for (let i = 0; i < 2; i++) {
      const s = shelves.nth(i)
      await expect(s).toHaveAttribute('role', 'region')
      await expect(s).toHaveAttribute('tabindex', '0')
      expect(await s.evaluate((e) => e.scrollWidth > e.clientWidth)).toBe(true)
    }
  })

  test('escritorio y tablet: Servicios sigue con su escena fija / rejilla, sin carrusel', async ({ page }) => {
    test.skip(phone() || name() === 'webkit-1024-touch' || name() === 'chromium-1024')
    await page.goto('/')
    await page.waitForFunction(() => document.querySelector('.ti-home')?.classList.contains('tr-live'))
    const track = page.locator('#svc-track')
    await expect(track).not.toHaveAttribute('role', 'region')
    await expect(page.locator('.svc-tabs')).toBeHidden()
    const scrub = name() === 'chromium-1440'
    const h = await page.locator('.svc-scroll').evaluate((e) => e.getBoundingClientRect().height)
    if (scrub) expect(h).toBeGreaterThan(2500) // escena fija 360vh
    else {
      expect(h).toBeLessThan(2500)
      expect(await page.locator('.service-grid').evaluate((e) => getComputedStyle(e).display)).toBe('grid')
    }
  })
})
