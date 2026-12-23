import { test, expect } from '@playwright/test'

// Safari de iPhone (iOS 18/26) medía la rejilla con la imagen y la tarjeta salía de ~1160 px. El WebKit actual de Playwright no
// lo reproduce, así que además del ancho se comprueba la causa: quitar las imágenes no debe cambiar el tamaño del escenario.
for (const path of ['/', '/es', '/work', '/es/work']) {
  test(`proyectos ${path}: la imagen no dimensiona la tarjeta`, async ({ page }) => {
    await page.goto(path)
    const r = await page.evaluate(() => {
      const stages = [...document.querySelectorAll<HTMLElement>('.project-stage')]
      const size = () => stages.map((s) => [s.offsetWidth, s.offsetHeight])
      const before = size()
      stages.forEach((s) => s.querySelectorAll('img').forEach((i) => { i.style.display = 'none' }))
      return { before, after: size(), vw: innerWidth }
    })
    expect(r.before.length).toBe(3)
    expect(r.after).toEqual(r.before)
    for (const [w] of r.before) expect(w).toBeLessThan(r.vw)
  })
}

test('/demos: las tarjetas entran al hacer scroll y la del centro queda activa', async ({ page }) => {
  await page.goto('/demos')
  await expect(page.locator('.gal-grid.reveal-on')).toHaveCount(1)
  const last = page.locator('.gcard').last()
  expect(await last.evaluate((e) => getComputedStyle(e).opacity)).toBe('0')
  await last.evaluate((e) => e.scrollIntoView({ block: 'center' }))
  await expect(last).toHaveClass(/is-live/)
  await expect.poll(() => last.evaluate((e) => getComputedStyle(e).opacity)).toBe('1')
  await expect(page.locator('.gcard:not(.in)')).toHaveCount(0)
})
