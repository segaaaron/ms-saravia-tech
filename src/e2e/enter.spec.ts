import { test, expect } from '@playwright/test'

// Movimiento en táctil: al bajar, algo entra; y al terminar nada se queda oculto.
const PATHS = ['/services/saas', '/nearshore', '/blog', '/work/valhalla-resume', '/demos/pulse-landing', '/demos/vesper-store', '/demos/qepi', '/demos/escuadra', '/demos/brasa']

for (const path of PATHS) {
  test(`entrada con scroll ${path}`, async ({ page }) => {
    test.skip(!['webkit-390', 'webkit-768'].includes(test.info().project.name))
    await page.goto(path, { waitUntil: 'load' })
    // Animaciones en espera de `initEnter`: pausadas y con `translate` en sus fotogramas.
    const waiting = () => page.evaluate(() => document.getAnimations().filter((a) => a.playState === 'paused' && a.effect instanceof KeyframeEffect && a.effect.getKeyframes().some((k) => 'translate' in k)).length)
    await expect.poll(waiting).toBeGreaterThan(2)
    const before = await waiting()
    const h = await page.evaluate(() => document.documentElement.scrollHeight)
    for (let y = 0; y <= h; y += 300) { await page.evaluate((v) => scrollTo({ top: v, behavior: 'instant' }), y); await page.waitForTimeout(50) }
    await expect.poll(waiting).toBeLessThan(Math.max(4, before / 4)) // lo que quede solo puede estar fuera de un carrusel horizontal
    const hidden = await page.evaluate(() => document.getAnimations().filter((a) => a.playState === 'paused' && a.effect instanceof KeyframeEffect && a.effect.getKeyframes().some((k) => 'translate' in k)).map((a) => (a.effect as KeyframeEffect).target!.getBoundingClientRect()).filter((r) => r.left < innerWidth && r.right > 0 && r.width > 0).length)
    expect(hidden).toBe(0)
  })
}

test('movimiento reducido: nada espera oculto', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/services/saas', { waitUntil: 'load' })
  await page.waitForTimeout(800)
  expect(await page.evaluate(() => document.getAnimations().filter((a) => a.playState === 'paused').length)).toBe(0)
})
