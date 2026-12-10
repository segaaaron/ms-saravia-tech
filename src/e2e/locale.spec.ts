import { test, expect } from '@playwright/test'

// Middleware: idioma por cookie, limpieza de tracking y host canónico. Solo HTTP, sin redirects.
const NR = { maxRedirects: 0 }
const es = { cookie: 'NEXT_LOCALE=es' }

test('/ sin cookie y con Accept-Language es-BO → 200 (no redirige a Googlebot ni a nadie)', async ({ request }) => {
  const a = await request.get('/', NR)
  expect(a.status()).toBe(200)
  const b = await request.get('/', { ...NR, headers: { 'accept-language': 'es-BO,es' } })
  expect(b.status()).toBe(200)
})

test('cookie NEXT_LOCALE=es: GET y HEAD / → 307 /es, no-store, Vary Cookie', async ({ request }) => {
  for (const m of ['get', 'head'] as const) {
    const r = await request[m]('/', { ...NR, headers: es })
    expect(r.status(), m).toBe(307)
    expect(new URL(r.headers()['location'], 'http://x').pathname, m).toBe('/es')
    expect(r.headers()['cache-control'], m).toContain('no-store')
    expect(r.headers()['vary'], m).toContain('Cookie')
  }
})

test('cookie es conserva la query en rutas internas', async ({ request }) => {
  const r = await request.get('/blog?utm_source=a', { ...NR, headers: es })
  expect(r.status()).toBe(307)
  const u = new URL(r.headers()['location'], 'http://x')
  expect(u.pathname + u.search).toBe('/es/blog?utm_source=a')
})

test('/?fbclid=x → 307 sin fbclid', async ({ request }) => {
  const r = await request.get('/?fbclid=x', NR)
  expect(r.status()).toBe(307)
  expect(r.headers()['location']).not.toContain('fbclid')
})

test('host apex → 308 a https://www…', async ({ request }) => {
  // x-forwarded-host: el middleware lo lee antes que Host (y Host no se puede forzar en fetch).
  const r = await request.get('/', { ...NR, headers: { 'x-forwarded-host': 'ms-tech-stack.cloud' } })
  expect(r.status()).toBe(308)
  expect(r.headers()['location']).toBe('https://www.ms-tech-stack.cloud/')
})

test('/es → 200', async ({ request }) => {
  expect((await request.get('/es', NR)).status()).toBe(200)
})
