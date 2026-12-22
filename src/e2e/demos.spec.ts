import { test, expect } from '@playwright/test'

// Humo de las 13 demos: cada ruta carga en en y es, sin errores de JS, sin peticiones rotas
// a recursos propios y sin desbordamiento horizontal.
const SLUGS = [
  'savera-gt', 'aura', 'brasa', 'brasa-panel', 'vesper-dashboard', 'vesper-store',
  'pulse-landing', 'pulse-dashboard', 'pulse-login', 'pulse-socio', 'roman-ashford', 'qepi', 'escuadra',
]

test.describe('demos: carga limpia', () => {
  test('galería /demos lista las 13 demos', async ({ page }) => {
    const r = await page.goto('/demos')
    expect(r?.status()).toBe(200)
    for (const s of SLUGS) await expect(page.locator(`a[href$="/demos/${s}"]`).first()).toBeAttached()
  })

  for (const slug of SLUGS) {
    for (const loc of ['', '/es']) {
      test(`${loc || '/en'} ${slug}`, async ({ page, baseURL }) => {
        const errs: string[] = []
        const bad: string[] = []
        page.on('pageerror', (e) => errs.push(e.message))
        page.on('response', (r) => { if (r.status() >= 400 && r.url().startsWith(baseURL!)) bad.push(`${r.status()} ${r.url()}`) })
        const r = await page.goto(`${loc}/demos/${slug}`, { waitUntil: 'load' })
        expect(r?.status()).toBe(200)
        await page.waitForTimeout(800)
        const ox = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)
        expect(ox, 'desbordamiento horizontal').toBeLessThanOrEqual(1)
        expect(errs, 'errores de JS').toEqual([])
        expect(bad, 'recursos propios rotos').toEqual([])
      })
    }
  }
})
