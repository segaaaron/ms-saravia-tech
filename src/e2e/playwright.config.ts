import path from 'node:path'
import { defineConfig, devices } from '@playwright/test'

// Todo lo que genera Playwright va a comunicacion-ia/ (regla del dueño, gitignored).
const OUT = path.resolve(__dirname, '../../comunicacion-ia/pruebas/playwright')
const PORT = 3100

// Decisión del dueño 2026-12-09: Playwright SÍ. Se prueba contra el build de producción, nunca `dev`.
export default defineConfig({
  testDir: __dirname,
  outputDir: path.join(OUT, 'results'),
  reporter: [['list'], ['html', { outputFolder: path.join(OUT, 'report'), open: 'never' }]],
  fullyParallel: true,
  workers: 4,
  timeout: 90_000,
  use: { baseURL: `http://localhost:${PORT}`, trace: 'retain-on-failure' },
  webServer: {
    command: `pnpm build && pnpm start -p ${PORT}`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: true,
    timeout: 600_000,
  },
  projects: [
    // Solo HTTP (middleware), sin navegador: una sola vez.
    { name: 'api', testMatch: /locale\.spec\.ts/ },
    {
      name: 'chromium-1440',
      testIgnore: /locale\.spec\.ts/,
      use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } },
    },
    {
      name: 'chromium-1024',
      testIgnore: /locale\.spec\.ts/,
      use: { ...devices['Desktop Chrome'], viewport: { width: 1024, height: 768 } },
    },
    { name: 'webkit-375', testIgnore: /locale\.spec\.ts/, use: { ...devices['iPhone SE'] } },
    { name: 'webkit-390', testIgnore: /locale\.spec\.ts/, use: { ...devices['iPhone 14'] } },
    // iPad Pro 11 horizontal (1194 px, táctil): experiencia móvil, sin escenas fijas ni traza.
    { name: 'webkit-1024-touch', testIgnore: /locale\.spec\.ts/, use: { ...devices['iPad Pro 11 landscape'] } },
    { name: 'webkit-768', testIgnore: /locale\.spec\.ts/, use: { ...devices['iPad Mini'] } },
  ],
})
