import { test, expect } from '@playwright/test'

// Presupuesto de imágenes en teléfono: recorre la página entera y suma lo que baja. Si falla, reducir el archivo al tamaño al que
// se pinta (px CSS × 3) o pasarlo por next/image; no subir el límite sin medir.
const PAGE_KB = 2600
const FILE_KB = 300
const DEMOS = ['aura', 'brasa', 'brasa-panel', 'escuadra', 'pulse-dashboard', 'pulse-landing', 'pulse-login', 'pulse-socio', 'qepi', 'roman-ashford', 'savera-gt', 'vesper-dashboard', 'vesper-store']

for (const path of ['/', '/work', '/demos', ...DEMOS.map((d) => `/demos/${d}`)]) {
  test(`imágenes ${path}: peso y nitidez en teléfono`, async ({ page }) => {
    test.skip(test.info().project.name !== 'webkit-390')
    const kb = new Map<string, number>()
    const reads: Promise<void>[] = []
    page.on('response', (r) => {
      if (r.request().resourceType() !== 'image' || r.url().startsWith('blob:')) return
      reads.push(r.body().then((b) => { kb.set(r.url(), b.length / 1024) }, () => {}))
    })
    await page.goto(path, { waitUntil: 'load' })
    await page.waitForTimeout(1500)
    const h = await page.evaluate(() => document.documentElement.scrollHeight)
    for (let y = 0; y < h; y += 600) { await page.evaluate((v) => scrollTo({ top: v, behavior: 'instant' }), y); await page.waitForTimeout(60) }
    await page.waitForTimeout(500)
    await Promise.all(reads)
    const heavy = [...kb].filter(([, n]) => n > FILE_KB).map(([u, n]) => `${Math.round(n)} KB ${u}`)
    expect(heavy, `archivos de más de ${FILE_KB} KB`).toEqual([])
    expect(Math.round([...kb.values()].reduce((a, b) => a + b, 0)), 'KB de imágenes en la página').toBeLessThan(PAGE_KB)
    // Nitidez: ninguna imagen visible se estira por encima de su resolución (1 px de archivo por px CSS, como mínimo).
    const blurry = await page.evaluate(async () => {
      const out: string[] = []
      for (const i of document.querySelectorAll('img')) {
        if (i.offsetWidth < 40 || !i.currentSrc || i.currentSrc.includes('.svg') || !i.complete) continue
        const raw = new Image(); raw.src = i.currentSrc // sin srcset: naturalWidth = px reales del archivo
        await raw.decode().catch(() => {})
        if (raw.naturalWidth && raw.naturalWidth < i.offsetWidth * 0.98) out.push(`${raw.naturalWidth}px en ${i.offsetWidth}px ${i.currentSrc}`)
      }
      return out
    })
    expect(blurry).toEqual([])
  })
}
